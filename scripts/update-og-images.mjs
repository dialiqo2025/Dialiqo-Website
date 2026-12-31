#!/usr/bin/env node
/**
 * Branded Open Graph / Twitter images for every indexable page.
 *  1. Renders scripts/og/template.html per page (headline, section label, tagline, the page's own
 *     hero visual) to a 1200x630 WebP under public_html/images/og/ (each < 100 KB).
 *  2. Points og:image / twitter:image at it, and sets og:image:width/height, og:image:alt and
 *     og:site_name ("Dialiqo Technologies LLP") in both the HTML and the flight payload.
 * Real estate keeps the file name and the copy from its SEO brief (see OVERRIDES).
 *
 * Usage: node scripts/update-og-images.mjs [public_html] [--only=<route>[,<route>]] [--no-render] [--render-only]
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Site, htmlEsc } from "./lib/next-export.mjs";
import { FlightTree } from "./lib/flight-tree.mjs";
import { ogPages } from "./lib/og-pages.mjs";

const args = process.argv.slice(2);
const ROOT = path.resolve(args.find((a) => !a.startsWith("--")) || "public_html");
const ONLY = (args.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const RENDER = !args.includes("--no-render");
const ORIGIN = "https://dialiqo.com";
const SITE_NAME = "Dialiqo Technologies LLP";
const TEMPLATE = path.resolve("scripts/og/template.html");
const MAX_BYTES = 100 * 1024;

// Pages without a hero image of their own borrow a fitting one; the rest get the logo mark.
const FALLBACK_VISUAL = {
  "/": "/images/hero/Voip_dev_section_1-1200.webp",
  "/services/ai-ml-development-services/speech-to-text-services/": "/images/hero/Ai_voicebot_section_1-1200.webp",
  "/services/ai-ml-development-services/text-to-speech-services/": "/images/hero/Ai_vb_connector_section_1-1200.webp",
  "/services/devops/": "/images/hero/Devops_services_section_1-1200.webp",
  "/services/qa-testing/": "/images/hero/QA_auto_section_1-1200.webp",
  "/services/qa-testing-services/": "/images/hero/QA_auto_section_1-1200.webp",
};

const OVERRIDES = {
  "/voip-solutions-for-real-estate/": {
    file: "images/real-estate-voip-social.webp",
    title: "AI-Powered VoIP Solutions for Real Estate",
    highlight: "VoIP Solutions",
    section: "Real Estate & PropTech",
    tagline: "Connect more buyers. Capture more leads. Close more opportunities.",
    image: "/images/hero/voip-solutions-for-real-estate-b-1200.webp",
    meta: {
      "og:title": "AI-Powered VoIP Solutions for Real Estate",
      "og:description": "Connect real estate agents, capture property enquiries and automate communication with Dialiqo\u2019s intelligent VoIP solutions.",
      "twitter:title": "AI-Powered VoIP Solutions for Real Estate",
      "twitter:description": "Smarter cloud communication for real estate businesses.",
    },
  },
};

const hasAlpha = (file) => {
  if (!/\.webp$/i.test(file)) return /\.png$/i.test(file);
  const b = fs.readFileSync(file);
  return b.toString("ascii", 12, 16) === "VP8X" && !!(b[20] & 0x10);
};

/** Card spec for a page. */
function card(p) {
  const o = OVERRIDES[p.route] || {};
  const headline = o.title || p.title.split(/\s+\|\s+|\s+[–—]\s+/)[0].trim();
  let image = o.image;
  if (!image && p.route.startsWith("/voip-solutions-for-")) {
    const slug = p.route.slice(1, -1);
    image = [`/images/hero/${slug}-b-1200.webp`, `/images/hero/${slug}-1200.webp`].find((f) => fs.existsSync(path.join(ROOT, f)));
  }
  image ||= (p.hero && p.hero.startsWith("/images/hero/") ? p.hero : null) || FALLBACK_VISUAL[p.route] || null;
  const abs = image && path.join(ROOT, image);
  if (abs && !fs.existsSync(abs)) throw new Error(`${p.route}: visual not found ${image}`);
  const tagline = o.tagline || p.desc.replace(/\s+/g, " ").trim();
  return {
    route: p.route,
    file: o.file || `images/og/${p.slug}.webp`,
    alt: `${headline} | ${SITE_NAME}`,
    meta: o.meta || {},
    spec: {
      title: headline,
      highlight: o.highlight,
      section: o.section || p.section,
      tagline,
      visual: !abs ? "mark" : hasAlpha(abs) ? "art" : "photo",
      image: abs ? pathToFileURL(abs).href : null,
    },
  };
}

async function renderAll(cards) {
  const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
  const PORT = 9342;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "og-chrome-"));
  const proc = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    let targets;
    for (let i = 0; i < 50 && !targets; i++) {
      try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch { await sleep(200); }
    }
    const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener("open", r));
    let id = 0;
    const pending = new Map();
    ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (pending.has(m.id)) pending.get(m.id)(m), pending.delete(m.id); });
    const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
    for (const c of cards) {
      await send("Page.navigate", { url: "about:blank" });
      await send("Page.navigate", { url: pathToFileURL(TEMPLATE).href + "#" + encodeURIComponent(JSON.stringify(c.spec)) });
      await sleep(300);
      await send("Runtime.evaluate", { expression: "window.__ready", awaitPromise: true });
      await sleep(150);
      let buf;
      for (const quality of [82, 74, 66, 58]) {
        const r = await send("Page.captureScreenshot", { format: "webp", quality, clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
        buf = Buffer.from(r.result.data, "base64");
        if (buf.length < MAX_BYTES) break;
      }
      if (buf.length >= MAX_BYTES) throw new Error(`${c.route}: image still ${buf.length} bytes`);
      const out = path.join(ROOT, c.file);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, buf);
      console.log(`img ${c.file}  ${(buf.length / 1024).toFixed(1)} KB  [${c.spec.visual}]`);
    }
    ws.close();
  } finally {
    proc.kill();
  }
}

// ------------------------------------------------------------------ meta
function setMeta(t, pg, key, content, label) {
  const attr = key.startsWith("og:") ? "property" : "name";
  let hit;
  try {
    hit = t.findOne((n) => n[1] === "meta" && n[3][attr] === key, label);
  } catch {
    return false; // tag not present on this page
  }
  if (hit.n[3].content === content) return false;
  const next = JSON.parse(JSON.stringify(hit.n));
  next[3].content = content;
  try {
    t.replace(hit, next, label);
  } catch {
    // Pages whose HTML was reformatted across lines: whitespace-tolerant match.
    const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/>`, "g");
    const n = (pg.html.match(re) || []).length;
    if (n !== 1) throw new Error(`${label}: HTML tag found ${n} times`);
    pg.html = pg.html.replace(re, () => `<meta ${attr}="${key}" content="${htmlEsc(content)}"/>`);
    hit.n.splice(0, hit.n.length, ...next);
    hit.e.dirty = true;
    console.log("ok  " + label + " (multi-line html)");
  }
  return true;
}

const cards = ogPages(ROOT).filter((p) => !ONLY.length || ONLY.includes(p.route)).map(card);
if (!cards.length) throw new Error("no pages matched");
if (RENDER) await renderAll(cards);
if (args.includes("--render-only")) process.exit(0);

const s = new Site(ROOT);
let pagesChanged = 0;
for (const c of cards) {
  if (!fs.existsSync(path.join(ROOT, c.file))) throw new Error(`${c.route}: ${c.file} missing (run without --no-render)`);
  const pg = s.page(c.route);
  const t = new FlightTree(s, pg);
  const url = `${ORIGIN}/${c.file}`;
  const want = {
    ...c.meta,
    "og:site_name": SITE_NAME,
    "og:image": url,
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": c.alt,
    "twitter:card": "summary_large_image",
    "twitter:image": url,
  };
  let changed = 0;
  for (const [k, v] of Object.entries(want)) changed += setMeta(t, pg, k, v, `${c.route} ${k}`) ? 1 : 0;
  for (const k of ["og:image", "og:image:alt", "og:site_name", "twitter:image"]) {
    if (!new RegExp(`<meta\\s+(property|name)="${k}"\\s+content="`).test(pg.html)) throw new Error(`${c.route}: ${k} missing from page`);
  }
  if (changed) (t.commit(), pagesChanged++);
}
if (pagesChanged) s.save();
console.log(`${cards.length} cards, ${pagesChanged} pages updated`);
