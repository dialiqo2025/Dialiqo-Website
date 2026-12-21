#!/usr/bin/env node
/**
 * Footer social links (Dec 2026):
 *  - LinkedIn -> https://www.linkedin.com/company/dialiqo-technologies/
 *  - Twitter, Facebook, Instagram, YouTube hidden for now. Their entries stay in
 *    the footer data with `hidden:!0`; to show one again, remove that flag in the
 *    layout chunk (and re-add its <a> in the page HTML, or re-run the build).
 *
 * Usage: node scripts/patch-social.mjs [public_html]
 */
import { Site } from "./lib/next-export.mjs";

const s = new Site(process.argv[2] || "public_html");
const LINKEDIN = "https://www.linkedin.com/company/dialiqo-technologies/";
const HIDE = ["Twitter", "Facebook", "Instagram", "YouTube"];
const layout = /^app\/layout-/;

if ([...s.chunks.values()].some((c) => c.src.includes("D.filter(e=>!e.hidden).map("))) {
  console.log("Social patch already applied; nothing to do.");
  process.exit(0);
}

// --- JS (footer data D in the layout chunk)
s.js('{label:"LinkedIn",href:"https://linkedin.com/company/dialiqo",', `{label:"LinkedIn",href:"${LINKEDIN}",`, {
  chunks: layout, expect: (c) => c.js === 1, label: "LinkedIn URL (js)",
});
for (const label of HIDE) {
  s.js(new RegExp(`\\{label:"${label}",href:"[^"]+",Icon:\\w+(?:\\.A)?`), (m) => m + ",hidden:!0", {
    chunks: layout, expect: (c) => c.js === 1, label: `hide ${label} (js)`,
  });
}
s.js('children:D.map(e=>{let{label:t,href:s,Icon:a}=e;', 'children:D.filter(e=>!e.hidden).map(e=>{let{label:t,href:s,Icon:a}=e;', {
  chunks: layout, expect: (c) => c.js === 1, label: "footer renders only visible profiles (js)",
});

// --- HTML (server-rendered footer on every page)
s.html('<a href="https://linkedin.com/company/dialiqo" target="_blank"', `<a href="${LINKEDIN}" target="_blank"`, {
  expect: (c) => c.html >= 64, label: "LinkedIn URL (html)",
});
for (const label of HIDE) {
  s.html(new RegExp(`<a href="[^"]+" target="_blank" rel="noopener noreferrer" aria-label="${label}"[^>]*>[\\s\\S]*?</a>`), "", {
    expect: (c) => c.html >= 64, label: `hide ${label} (html)`,
  });
}

s.report();
s.save();
