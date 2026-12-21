<?php
/**
 * TEMPLATE ONLY — contains no real credentials.
 *
 * Copy this file to:  domains/dialiqo.com/dialiqo-mail-config.php
 * (one folder ABOVE public_html, so it can never be downloaded from the web)
 * and fill in the real values.
 *
 * smtp_pass must be a Google "App Password" (16 characters) for smtp_user,
 * created at https://myaccount.google.com/apppasswords after enabling
 * 2-Step Verification. Do not use the normal account password.
 */
return [
    'smtp_host'  => 'smtp.gmail.com',
    'smtp_port'  => 587,
    'smtp_user'  => 'chetan.patel@dialiqo.com',
    'smtp_pass'  => 'xxxx xxxx xxxx xxxx',
    'from_email' => 'chetan.patel@dialiqo.com', // must be smtp_user or one of its Gmail "Send mail as" aliases
    'from_name'  => 'Dialiqo Website',
    'to_email'   => ['chetan.patel@dialiqo.com'], // add more recipients if needed
];
