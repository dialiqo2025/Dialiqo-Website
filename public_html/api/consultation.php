<?php
/**
 * Dialiqo website form endpoint.
 *
 * Receives JSON from the site's enquiry, consultation and newsletter forms and
 * emails it through Google Workspace SMTP. Responds with success only after the
 * email has actually been accepted by the SMTP server.
 *
 * Credentials live OUTSIDE the web root in dialiqo-mail-config.php
 * (see api/mail-config.sample.php for the template).
 */

declare(strict_types=1);

use PHPMailer\PHPMailer\Exception as MailException;
use PHPMailer\PHPMailer\PHPMailer;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(int $status, string $message): void
{
    respond($status, ['success' => false, 'error' => $message]);
}

const GENERIC_ERROR = 'We could not send your message right now. Please try again or email info@dialiqo.com.';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    fail(405, 'Method not allowed.');
}

// ---- Same-site check (browsers always send Origin on cross-site POSTs) ----
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
    $allowedHosts = ['dialiqo.com', 'www.dialiqo.com', 'localhost', '127.0.0.1'];
    if (!in_array($originHost, $allowedHosts, true)) {
        fail(403, 'Forbidden.');
    }
}

// ---- Config (outside public_html) ----
$configPath = dirname(__DIR__, 2) . '/dialiqo-mail-config.php';
if (!is_readable($configPath)) {
    error_log('[dialiqo-forms] Mail config not found at ' . $configPath);
    fail(503, GENERIC_ERROR);
}
$config = require $configPath;
foreach (['smtp_user', 'smtp_pass', 'to_email'] as $key) {
    if (empty($config[$key])) {
        error_log('[dialiqo-forms] Mail config is missing "' . $key . '"');
        fail(503, GENERIC_ERROR);
    }
}

// ---- Parse input ----
$raw = file_get_contents('php://input', false, null, 0, 20000);
$data = json_decode($raw === false ? '' : $raw, true);
if (!is_array($data)) {
    fail(400, 'Invalid request.');
}

function field(array $data, string $key, int $max = 200): string
{
    $value = $data[$key] ?? '';
    if (!is_string($value) && !is_numeric($value)) {
        return '';
    }
    $value = trim((string) $value);
    // Strip control characters except newlines/tabs.
    $value = preg_replace('/[^\P{C}\n\t]/u', '', $value) ?? '';
    return mb_substr($value, 0, $max);
}

// Honeypot: real users never fill this hidden field. Pretend success for bots.
if (field($data, 'website') !== '') {
    respond(200, ['success' => true, 'reference' => 'DLQ-' . random_int(100000, 999999)]);
}

$type = field($data, 'type', 20) === 'newsletter' ? 'newsletter' : 'enquiry';
$email = field($data, 'email', 254);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail(422, 'Please enter a valid email address.');
}

$name = field($data, 'name', 120);
if ($type === 'enquiry' && $name === '') {
    fail(422, 'Please enter your name.');
}

// ---- Simple per-IP rate limit: 5 submissions per 10 minutes ----
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/dialiqo-forms-' . hash('sha256', $ip) . '.json';
$now = time();
$hits = [];
if (is_readable($rateFile)) {
    $hits = json_decode((string) file_get_contents($rateFile), true) ?: [];
}
$hits = array_values(array_filter($hits, static fn($t) => is_int($t) && $t > $now - 600));
if (count($hits) >= 5) {
    fail(429, 'Too many submissions. Please wait a few minutes or email info@dialiqo.com.');
}

// ---- Build email ----
$reference = 'DLQ-' . random_int(100000, 999999);

$labels = $type === 'newsletter'
    ? ['email' => 'Email', 'pageUrl' => 'Subscribed from']
    : [
        'name' => 'Name',
        'email' => 'Email',
        'phone' => 'Phone',
        'company' => 'Company / Phone',
        'service' => 'Service',
        'estimatedBudget' => 'Estimated budget',
        'callVolume' => 'Call volume',
        'date' => 'Requested date',
        'time' => 'Requested time',
        'notes' => 'Message',
        'message' => 'Message',
        'pageUrl' => 'Page',
        'source' => 'Form',
    ];

$rows = [];
foreach ($labels as $key => $label) {
    $value = field($data, $key, in_array($key, ['notes', 'message'], true) ? 5000 : 300);
    if ($value !== '' && $value !== 'TBD') {
        $rows[$label] = $value;
    }
}
$referer = $_SERVER['HTTP_REFERER'] ?? '';
if (!isset($rows['Page']) && !isset($rows['Subscribed from']) && $referer !== '') {
    $rows['Page'] = mb_substr($referer, 0, 300);
}
$rows['Reference'] = $reference;
$rows['Received'] = gmdate('Y-m-d H:i') . ' UTC';
$rows['IP address'] = $ip;

$service = field($data, 'service', 100);
$subject = $type === 'newsletter'
    ? "New newsletter subscriber: {$email} [{$reference}]"
    : 'New enquiry' . ($service !== '' ? ": {$service}" : '') . " — {$name} [{$reference}]";

$html = '<table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">';
$text = '';
foreach ($rows as $label => $value) {
    $html .= '<tr><th align="left" valign="top" style="background:#f3f4f6">' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8')
        . '</th><td>' . nl2br(htmlspecialchars($value, ENT_QUOTES, 'UTF-8')) . '</td></tr>';
    $text .= "{$label}: {$value}\n";
}
$html .= '</table>';

// ---- Send ----
require __DIR__ . '/lib/PHPMailer/Exception.php';
require __DIR__ . '/lib/PHPMailer/PHPMailer.php';
require __DIR__ . '/lib/PHPMailer/SMTP.php';

$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host = $config['smtp_host'] ?? 'smtp.gmail.com';
    $mail->Port = (int) ($config['smtp_port'] ?? 587);
    $mail->SMTPAuth = true;
    $mail->SMTPSecure = $mail->Port === 465 ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Username = $config['smtp_user'];
    $mail->Password = $config['smtp_pass'];
    $mail->Timeout = 20;
    $mail->CharSet = PHPMailer::CHARSET_UTF8;

    $mail->setFrom($config['from_email'] ?? $config['smtp_user'], $config['from_name'] ?? 'Dialiqo Website');
    foreach ((array) $config['to_email'] as $to) {
        $mail->addAddress($to);
    }
    $mail->addReplyTo($email, $name !== '' ? $name : $email);

    $mail->Subject = $subject;
    $mail->isHTML(true);
    $mail->Body = $html;
    $mail->AltBody = $text;

    $mail->send();
} catch (MailException $e) {
    error_log('[dialiqo-forms] Send failed (' . $reference . '): ' . $mail->ErrorInfo);
    fail(502, GENERIC_ERROR);
}

$hits[] = $now;
@file_put_contents($rateFile, json_encode($hits), LOCK_EX);

respond(200, ['success' => true, 'reference' => $reference]);
