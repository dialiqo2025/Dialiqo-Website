// Replaces the shared "Carrier SIP Telephony Fabric" diagram card (it was identical on 39 pages,
// usually twice per page) with unique, topic-specific WebP images.
//
//   node scripts/replace-hero-diagram.mjs [site] [public_html] ...   (default: site public_html)
//
// - Images: assets-src/hero-images/<key>[-b]-{1200,640}.webp (Unsplash licence, free for commercial use),
//   copied to <target>/images/hero/. <key> is the page's last URL segment.
// - scripts/hero-images.json maps <key> -> [alt for 1st slot, 2nd, 3rd, 4th]. Slots are the cards in page
//   order and use <key>, <key>-b, <key>-c, <key>-d, so no page shows the same photo twice.
// - Static HTML: each card <div> is replaced by an <img>.
// - Next.js export (public_html): the ServiceIllustration component in the JS chunk renders the same
//   <img> so hydration and client-side navigation don't bring the card back. Each page's React payload
//   (inline in index.html, and index.txt for client-side navigation) names its image explicitly as
//   slug "<original>#<key>#<slot>". Don't derive it from window.location: during client-side navigation
//   Next renders the new page before the URL changes, so the previous page's images would show.
// Idempotent: safe to re-run; already-inserted images are re-assigned to the right slot.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAP = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/hero-images.json"), "utf8"));
const SRC_DIR = path.join(ROOT, "assets-src/hero-images");
const MARKER = "Carrier SIP Telephony Fabric";
const CARD_OPEN = '<div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white relative overflow-hidden shadow-2xl">';
const IMG_CLASS = "relative block w-full h-auto rounded-3xl border border-slate-800 shadow-2xl";
// "blend": true in the map: transparent artwork shown without border, rounded corners or shadow.
const BLEND_CLASS = "relative block w-full h-auto";
const SIZES = "(min-width: 1024px) 600px, 100vw";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const SUFFIX = ["", "-b", "-c", "-d"];
// A slot is either an alt string (uses <key><suffix>-{1200,640}.webp at 3:2), or an object
// { alt, file, width, height } for a custom image, e.g. { file: "FS_Section_1", width: 1200, height: 900 }.
// null leaves that slot's original card in place.
const slotInfo = (key, slot) => {
  const v = MAP[key][slot];
  if (!v) return null;
  const o = typeof v === "string" ? { alt: v } : v;
  return { alt: o.alt, file: o.file || key + SUFFIX[slot], width: o.width || 1200, height: o.height || 800, blend: !!o.blend };
};
const RESOLVED = Object.fromEntries(Object.keys(MAP).map((k) => [k, MAP[k].map((_, i) => slotInfo(k, i))]));
const imgHtml = (key, slot) => {
  const { alt, file: f, width, height, blend } = RESOLVED[key][slot];
  return `<img src="/images/hero/${f}-1200.webp" srcset="/images/hero/${f}-640.webp 640w, /images/hero/${f}-1200.webp 1200w" ` +
    `sizes="${SIZES}" alt="${esc(alt)}" width="${width}" height="${height}" decoding="async" ` +
    (slot ? 'loading="lazy" ' : 'fetchpriority="high" ') +
    `class="${blend ? BLEND_CLASS : IMG_CLASS}" style="aspect-ratio:${width} / ${height};object-fit:cover">`;
};

// [start, end) of the <div> element that opens at `start`, by counting nested divs.
function divExtent(html, start) {
  const re = /<div\b|<\/div>/g;
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    depth += m[0] === "</div>" ? -1 : 1;
    if (depth === 0) return re.lastIndex;
  }
  throw new Error("unbalanced div");
}

// All slots in document order: original cards, or <img> tags this script inserted earlier.
function findSlots(html, f) {
  const slots = [];
  let i = 0;
  while ((i = html.indexOf(CARD_OPEN, i)) >= 0) {
    const end = divExtent(html, i);
    if (html.slice(i, end).includes(MARKER)) slots.push([i, end]);
    i = end;
  }
  for (const m of html.matchAll(/<img src="\/images\/hero\/[^>]*>/g)) slots.push([m.index, m.index + m[0].length]);
  slots.sort((a, b) => a[0] - b[0]);
  if (html.includes(MARKER) && !slots.length) throw new Error(`card wrapper not found in ${f}`);
  return slots;
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!["_next", "images", "assets", "node_modules"].includes(e.name)) walk(p, out); }
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

function patchHtml(target) {
  let pages = 0, images = 0;
  const problems = [];
  for (const f of walk(target)) {
    let html = fs.readFileSync(f, "utf8");
    const slots = findSlots(html, f);
    if (!slots.length) continue;
    const key = path.relative(target, path.dirname(f)).replace(/\\/g, "/").split("/").pop();
    if (!MAP[key]) { problems.push(`${key}: no images mapped`); continue; }
    if (slots.length > MAP[key].length) problems.push(`${key}: ${slots.length} slots but ${MAP[key].length} image(s)`);
    for (let s = slots.length - 1; s >= 0; s--) {
      const slot = Math.min(s, MAP[key].length - 1);
      html = html.slice(0, slots[s][0]) + imgHtml(key, slot) + html.slice(slots[s][1]);
    }
    fs.writeFileSync(f, html);
    pages++; images += slots.length;
  }
  return { pages, images, problems };
}

// Slot of each illustration slug, listed in payload text order. React moves some subtrees into separate rows
// ("1a:[...]", referenced as "$L1a"), so text order can differ from page order; follow the references from row 0.
function slotOrder(src, escaped) {
  let t = src;
  if (escaped) {
    t = [...src.matchAll(/self\.__next_f\.push\(\[1,\s*"((?:[^"\\]|\\.)*)"\]\)/g)].map((m) => JSON.parse(`"${m[1]}"`)).join("");
  }
  // Row 0 can follow a raw text row directly, without a newline.
  const starts = [...t.matchAll(/(?:^|\n)([0-9a-f]+):(?=[[{"I])|(?<=\])(0):(?=\{"P":)/g)];
  const slugs = [...t.matchAll(/\["\$","\$L\w+",null,\{"slug":"/g)].map((m) => m.index);
  const rows = new Map(starts.map((m, i) => [m[1] ?? m[2], [m.index, starts[i + 1]?.index ?? t.length]]));
  const order = new Map(), seen = new Set();
  (function visit(id) {
    if (seen.has(id) || !rows.has(id)) return;
    seen.add(id);
    const [from, to] = rows.get(id);
    for (const m of t.slice(from, to).matchAll(/\["\$","\$L\w+",null,\{"slug":"|"\$L?([0-9a-f]+)"/g)) {
      if (m[1]) visit(m[1]);
      else order.set(from + m.index, order.size);
    }
  })("0");
  if (order.size !== slugs.length) throw new Error(`payload order: reached ${order.size} of ${slugs.length} illustrations`);
  return slugs.map((i) => order.get(i));
}

// Tags every ServiceIllustration slug in the pages' React payloads with its image key and slot.
function patchPayloads(target) {
  // Quotes are escaped (\\") in index.html and plain in index.txt.
  const SLUG = /(\["\$","\$L\w+",null,\{"slug":")([^"#]+)(?:#[^"]*)?(")/g;
  const SLUG_ESC = /(\[\\"\$\\",\\"\$L\w+\\",null,\{\\"slug\\":\\")([^"#\\]+)(?:#[^"\\]*)?(\\")/g;
  const problems = [];
  let files = 0;
  for (const html of walk(target)) {
    const key = path.relative(target, path.dirname(html)).replace(/\\/g, "/").split("/").pop();
    if (!MAP[key] || path.basename(html) !== "index.html") continue;
    for (const [f, re] of [[html, SLUG_ESC], [html.replace(/html$/, "txt"), SLUG]]) {
      if (!fs.existsSync(f)) continue;
      const src = fs.readFileSync(f, "utf8");
      if (!src.includes("ServiceIllustration")) continue;
      const order = slotOrder(src, re === SLUG_ESC);
      let n = 0;
      const out = src.replace(re, (_, a, slug, b) => `${a}${slug}#${key}#${Math.min(order[n++], MAP[key].length - 1)}${b}`);
      if (!n) problems.push(`${path.relative(target, f)}: no illustration slug found in payload`);
      if (out !== src) { fs.writeFileSync(f, out); files++; }
    }
  }
  return { files, problems };
}

function patchChunks(target) {
  const dir = path.join(target, "_next/static/chunks");
  if (!fs.existsSync(dir)) return 0;
  const HOOK = "N=e=>{let{slug:s}=e,t=s.toLowerCase();return ";
  // Earlier injected versions of this patch, removed before re-injecting.
  const OLD = /N=e=>\{let\{slug:s\}=e,t=s\.toLowerCase\(\),__dqHero=[\s\S]*?\/\*dq-end\*\/return |N=e=>\{let\{slug:s\}=e,t=s\.toLowerCase\(\),__dqHero=[\s\S]*?objectFit:"cover"\}\}\);return /;
  // Per page: [[file, alt, width, height], ...] in slot order.
  const data = JSON.stringify(Object.fromEntries(Object.entries(RESOLVED).map(([k, v]) => [k, v.map((x) => x && [x.file, x.alt, x.width, x.height, ...(x.blend ? [1] : [])])])));
  const inject =
    `N=e=>{let{slug:s}=e,t=s.toLowerCase(),__dqHero=${data};` +
    `let __p=s.split("#"),__a=__p.length===3&&Object.prototype.hasOwnProperty.call(__dqHero,__p[1])?__dqHero[__p[1]]:null,__j=+__p[2],__x=__a&&__a[__j];` +
    `if(__x){let __f="/images/hero/"+__x[0];` +
    `return(0,l.jsx)("img",{src:__f+"-1200.webp",srcSet:__f+"-640.webp 640w, "+__f+"-1200.webp 1200w",sizes:${JSON.stringify(SIZES)},` +
    `alt:__x[1],width:__x[2],height:__x[3],decoding:"async",loading:__j?"lazy":void 0,fetchPriority:__j?void 0:"high",` +
    `className:__x[4]?${JSON.stringify(BLEND_CLASS)}:${JSON.stringify(IMG_CLASS)},style:{aspectRatio:__x[2]+" / "+__x[3],objectFit:"cover"}})}/*dq-end*/return `;
  let n = 0;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".js")) continue;
    const p = path.join(dir, f);
    let js = fs.readFileSync(p, "utf8");
    if (!js.includes(MARKER)) continue;
    js = js.replace(OLD, HOOK);
    if (js.split(HOOK).length !== 2) throw new Error(`ServiceIllustration hook not found exactly once in ${f}`);
    js = js.replace(HOOK, () => inject);
    fs.writeFileSync(p, js);
    n++;
  }
  return n;
}

const targets = process.argv.slice(2).length ? process.argv.slice(2) : ["site", "public_html"];
for (const t of targets) {
  const target = path.resolve(ROOT, t);
  const out = path.join(target, "images/hero");
  fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(SRC_DIR)) fs.copyFileSync(path.join(SRC_DIR, f), path.join(out, f));
  const { pages, images, problems } = patchHtml(target);
  const chunks = patchChunks(target);
  const payloads = patchPayloads(target);
  problems.push(...payloads.problems);
  console.log(`${t}: ${pages} pages / ${images} images, ${chunks} JS chunk(s) patched, ${payloads.files} payload(s) tagged` + (problems.length ? `\n  ! ${problems.join("\n  ! ")}` : ""));
}
