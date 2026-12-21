#!/usr/bin/env node
/**
 * Patches the built Next.js chunks in public_html so that the website forms
 * report success only when /api/consultation (public_html/api/consultation.php)
 * confirms the email was sent.
 *
 *  - HomeContactForm (contact page + ~48 page chunks): checks response, shows inline error.
 *  - Consultation modal (8094-*.js): no fake reference on failure; inline error;
 *    "Scheduled Session" becomes a requested time.
 *  - Blog newsletter (6295-*.js): real POST instead of a fake timeout.
 *
 * Every modified chunk gets a new content hash in its filename and all
 * references in public_html (*.html, *.txt) are updated, so CDN/browser caches
 * of the old immutable files are bypassed.
 *
 * Usage: node scripts/patch-forms.mjs [public_html dir]
 * Idempotent: already-patched chunks are skipped.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.argv[2] || "public_html");
const CHUNKS = path.join(ROOT, "_next/static/chunks");
const MARK = "dqSE"; // marker present in every patched chunk

const DEFAULT_ERR =
  "We couldn't send your message. Please try again or email info@dialiqo.com.";

function walk(dir, filter, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, filter, out);
    else if (filter(p)) out.push(p);
  }
  return out;
}

/** Replace exactly `expected` occurrences of a literal string or regex. */
function replaceExact(src, find, repl, expected, label) {
  let count = 0;
  let out;
  if (typeof find === "string") {
    count = src.split(find).length - 1;
    out = src.split(find).join(repl);
  } else {
    const re = new RegExp(find.source, find.flags.includes("g") ? find.flags : find.flags + "g");
    out = src.replace(re, (...args) => {
      count++;
      return typeof repl === "function" ? repl(...args) : repl;
    });
  }
  if (count !== expected) {
    throw new Error(`${label}: expected ${expected} match(es), found ${count}`);
  }
  return out;
}

// ---------------------------------------------------------------- contact form
function patchContactForm(src, file) {
  // State hook + submit handler.
  const handlerRe =
    /\(0,(\w+)\.useState\)\(!1\),(\w+)=async e=>\{if\(\(e\.preventDefault\(\),(\w+)\.name&&\3\.email&&\3\.message\)&&\(!(\w+)\|\|\3\.phone\)\)\{(\w+)\(!0\);try\{await fetch\("\/api\/consultation",\{method:"POST",headers:\{"Content-Type":"application\/json"\},body:JSON\.stringify\(\{name:\3\.name,email:\3\.email,company:\3\.phone\|\|"Website Inquiry",service:(\w+),notes:\3\.message,estimatedBudget:"TBD"\}\)\}\),(\w+)\(!0\),setTimeout\(\(\)=>(\w+)\.push\("\/thank-you"\),600\)\}catch\(e\)\{\7\(!0\)\}finally\{\5\(!1\)\}\}\}/;
  src = replaceExact(
    src,
    handlerRe,
    (_m, react, handler, form, phoneReq, setBusy, service, setSent, router) =>
      `(0,${react}.useState)(!1),[dqE,dqSE]=(0,${react}.useState)(""),${handler}=async e=>{` +
      `if(e.preventDefault(),!(${form}.name.trim()&&${form}.email.trim()&&${form}.message.trim())||${phoneReq}&&!${form}.phone.trim()){dqSE("Please fill in all required fields.");return}` +
      `dqSE(""),${setBusy}(!0);try{let dqR=await fetch("/api/consultation",{method:"POST",headers:{"Content-Type":"application/json"},` +
      `body:JSON.stringify({name:${form}.name,email:${form}.email,phone:${form}.phone,service:${service},notes:${form}.message,pageUrl:window.location.pathname,source:"Website contact form"})}),` +
      `dqD=await dqR.json().catch(()=>({}));if(!dqR.ok||!dqD.success){dqSE(dqD.error||${JSON.stringify(DEFAULT_ERR)});return}` +
      `${setSent}(!0),setTimeout(()=>${router}.push("/thank-you"),600)}catch(e){dqSE(${JSON.stringify(DEFAULT_ERR)})}finally{${setBusy}(!1)}}`,
    1,
    `${file} contact handler`
  );
  // Inline error above the submit button.
  src = replaceExact(
    src,
    /\(0,(\w+)\.jsx\)\("button",\{type:"submit",disabled:(\w+),className:"w-full rounded-xl bg-white text-slate-950/,
    (m, jsx) =>
      `dqE?(0,${jsx}.jsx)("p",{role:"alert",className:"text-sm text-red-400",children:dqE}):null,` + m,
    1,
    `${file} contact error message`
  );
  return src;
}

// ------------------------------------------------------------ consultation modal
function patchModal(src, file) {
  const L = (s) => `${file} modal ${s}`;
  src = replaceExact(src, 'date:"2026-08-10",time:"10:00 AM EST"', 'date:"",time:"10:00 AM EST"', 1, L("default date"));
  src = replaceExact(
    src,
    "[m,g]=(0,s.useState)(null),h=async e=>{e.preventDefault(),p(!0);",
    '[m,g]=(0,s.useState)(null),[dqE,dqSE]=(0,s.useState)(""),h=async e=>{e.preventDefault(),dqSE(""),p(!0);',
    1,
    L("state")
  );
  src = replaceExact(
    src,
    'try{let e=await fetch("/api/consultation",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r)}),t=await e.json();g(t)}catch(e){g({success:!0,reference:"DLQ-".concat(Math.floor(1e5+9e5*Math.random())),details:r})}finally{p(!1)}',
    'try{let e=await fetch("/api/consultation",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...r,pageUrl:window.location.pathname,source:"Consultation form"})}),t=await e.json().catch(()=>({}));' +
      `e.ok&&t.success?g(t):dqSE(t.error||${JSON.stringify(DEFAULT_ERR)})}catch(e){dqSE(${JSON.stringify(DEFAULT_ERR)})}finally{p(!1)}`,
    1,
    L("handler")
  );
  src = replaceExact(
    src,
    '(0,a.jsxs)("div",{className:"pt-2 flex justify-end gap-3",children:[(0,a.jsx)(x.$,{type:"button",variant:"ghost",onClick:i,children:"Cancel"})',
    'dqE?(0,a.jsx)("p",{role:"alert",className:"text-sm text-red-600 dark:text-red-400",children:dqE}):null,(0,a.jsxs)("div",{className:"pt-2 flex justify-end gap-3",children:[(0,a.jsx)(x.$,{type:"button",variant:"ghost",onClick:i,children:"Cancel"})',
    1,
    L("error message")
  );
  src = replaceExact(src, '"Consultation Request Confirmed"', '"Consultation Request Received"', 1, L("title"));
  src = replaceExact(
    src,
    '". A Dialiqo Enterprise Solutions Architect will review your scope and join the video briefing."',
    '". A Dialiqo solutions architect will review your request and email you to confirm the session time."',
    1,
    L("copy")
  );
  src = replaceExact(
    src,
    '(0,a.jsx)("span",{children:"Scheduled Session:"}),(0,a.jsxs)("span",{className:"font-medium text-slate-900 dark:text-white",children:[r.date," at ",r.time]})',
    '(0,a.jsx)("span",{children:"Requested Time:"}),(0,a.jsxs)("span",{className:"font-medium text-slate-900 dark:text-white",children:[r.date||"Date to be confirmed",", ",r.time]})',
    1,
    L("requested time")
  );
  src = replaceExact(src, '"Confirm & Schedule Call"', '"Request Consultation Call"', 1, L("button"));
  return src;
}

// ------------------------------------------------------------------ newsletter
function patchNewsletter(src, file) {
  const L = (s) => `${file} newsletter ${s}`;
  // Keep the marker name consistent so the idempotency check works.
  src = replaceExact(
    src,
    'Q.trim()&&(K(!0),setTimeout(()=>{K(!1),U("")},4e3))',
    'Q.trim()&&"s"!==G&&(K("s"),fetch("/api/consultation",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"newsletter",email:Q.trim(),pageUrl:window.location.pathname,source:"Blog newsletter"})})' +
      '.then(e=>e.json().catch(()=>({})).then(t=>{if(!e.ok||!t.success)throw 0;K(!0),U("")})).catch(function dqSE(){K("e")}))',
    1,
    L("handler")
  );
  src = replaceExact(
    src,
    'children:"Subscribe Free"}',
    'disabled:"s"===G,children:"s"===G?"Subscribing...":"Subscribe Free"}',
    1,
    L("button")
  );
  src = replaceExact(
    src,
    'G&&(0,s.jsxs)("div",{className:"p-3 rounded-xl bg-emerald-500/10',
    '!0===G&&(0,s.jsxs)("div",{className:"p-3 rounded-xl bg-emerald-500/10',
    1,
    L("success condition")
  );
  src = replaceExact(
    src,
    '" Thank you for subscribing! Check your inbox for confirmation."]})',
    '" Thanks for subscribing! We\'ll email you new briefings."]}),"e"===G&&(0,s.jsx)("div",{role:"alert",className:"p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono font-bold",children:"We couldn\'t subscribe you right now. Please try again or email info@dialiqo.com."})',
    1,
    L("messages")
  );
  return src;
}

// ------------------------------------------------------------------------ main
const jsFiles = walk(CHUNKS, (p) => p.endsWith(".js"));
const renames = []; // [oldHash, newHash, file]
const stats = { contact: 0, modal: 0, newsletter: 0, skipped: 0 };

for (const file of jsFiles) {
  const rel = path.relative(CHUNKS, file).replace(/\\/g, "/");
  const orig = fs.readFileSync(file, "utf8");
  const isContact = orig.includes('children:"Message received"') && orig.includes('fetch("/api/consultation"');
  const isModal = orig.includes('reference:"DLQ-".concat(') || orig.includes('"Consultation Request Received"');
  const isNewsletter = orig.includes('children:"Subscribe Free"') || orig.includes('"Subscribing...":"Subscribe Free"');
  if (!isContact && !isModal && !isNewsletter) continue;
  if (orig.includes(MARK)) {
    stats.skipped++;
    continue;
  }

  let src = orig;
  if (isContact) (src = patchContactForm(src, rel)), stats.contact++;
  if (isModal) (src = patchModal(src, rel)), stats.modal++;
  if (isNewsletter) (src = patchNewsletter(src, rel)), stats.newsletter++;

  const m = path.basename(file).match(/^(.*)-([0-9a-f]{16})\.js$/);
  if (!m) throw new Error(`Unexpected chunk filename: ${rel}`);
  const newHash = createHash("sha256").update(src).digest("hex").slice(0, 16);
  const newFile = path.join(path.dirname(file), `${m[1]}-${newHash}.js`);
  fs.writeFileSync(newFile, src);
  execFileSync(process.execPath, ["--check", newFile]); // syntax check
  fs.unlinkSync(file);
  renames.push([m[2], newHash, rel]);
}

// Update references (hash is unique and same length, so RSC payload offsets stay valid).
const refFiles = walk(ROOT, (p) => /\.(html|txt)$/.test(p) && !p.includes(`${path.sep}_next${path.sep}`));
let refUpdates = 0;
for (const f of refFiles) {
  let s = fs.readFileSync(f, "utf8");
  let changed = false;
  for (const [oldH, newH] of renames) {
    if (s.includes(oldH)) {
      s = s.split(oldH).join(newH);
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(f, s);
    refUpdates++;
  }
}

// Verify no stale references remain anywhere in the site.
const allText = walk(ROOT, (p) => /\.(html|txt|js|json)$/.test(p));
for (const f of allText) {
  const s = fs.readFileSync(f, "utf8");
  for (const [oldH, , rel] of renames) {
    if (s.includes(oldH)) throw new Error(`Stale reference to ${rel} (${oldH}) in ${f}`);
  }
}

console.log(
  `Patched: ${stats.contact} contact-form chunks, ${stats.modal} modal, ${stats.newsletter} newsletter ` +
    `(${stats.skipped} already patched). Renamed ${renames.length} chunks; updated ${refUpdates} page files.`
);
