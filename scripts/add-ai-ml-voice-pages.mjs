#!/usr/bin/env node
/**
 * Adds two AI-ML service pages to the static export, cloned from the chatbot page:
 *   /services/ai-ml-development-services/text-to-speech-services/
 *   /services/ai-ml-development-services/speech-to-text-services/
 *
 * For each page it:
 *   - copies chatbot-services/index.html + index.txt and the page JS chunk
 *     (module / chunk ids remapped so the clone never collides with the chatbot page
 *     during client-side navigation)
 *   - swaps every chatbot string for the new copy (scripts/data/ai-ml-voice-pages.mjs)
 *     in HTML, the RSC flight payload, JSON-LD and the page chunk's data module
 * and then adds both pages to the AI-ML header menu, the footer and sitemap.xml.
 *
 * Usage: node scripts/add-ai-ml-voice-pages.mjs [public_html]
 */
import fs from "node:fs";
import path from "node:path";
import { Site, htmlEsc } from "./lib/next-export.mjs";
import { TTS_PAGE, STT_PAGE } from "./data/ai-ml-voice-pages.mjs";

const ROOT = path.resolve(process.argv[2] || "public_html");
const BASE = "/services/ai-ml-development-services";
const ORIGIN = "https://dialiqo.com";
const SRC_SLUG = "chatbot-services";
const SRC_DIR = path.join(ROOT, BASE, SRC_SLUG);
const CHUNK_DIR = path.join(ROOT, "_next/static/chunks/app/services/ai-ml-development-services");

// Module / chunk ids of the chatbot page chunk (asserted below).
const SRC_IDS = { chunk: 3166, entry: 569, data: 812, pillars: 2184, faq: 4563 };

const PAGES = [
  { ...TTS_PAGE, ids: { chunk: 97100, entry: 97101, data: 97102, pillars: 97103, faq: 97104 }, ph: "00000000000a7101" },
  { ...STT_PAGE, ids: { chunk: 97200, entry: 97201, data: 97202, pillars: 97203, faq: 97204 }, ph: "00000000000a7201" },
];

// ------------------------------------------------------------------ guards
const existing = PAGES.filter((p) => fs.existsSync(path.join(ROOT, BASE, p.slug)));
if (existing.length === PAGES.length) {
  console.log("AI-ML voice pages already exist; nothing to do.");
  process.exit(0);
}
if (existing.length) throw new Error("Partially applied: " + existing.map((p) => p.slug).join(", "));

// ------------------------------------------------------------------ old (chatbot) copy
const OLD = await loadChatbotData();
// Strings that changed in the deployed build vs. the archived source:
OLD.seo = {
  title: "AI Chatbot Development Services | Dialiqo",
  description:
    "Custom RAG chatbots and AI agents for web and WhatsApp, connected to your CRM and databases to automate support and lead qualification.",
};
OLD.hero.title = "AI Chatbot Development Company: Custom RAG Chatbots & Enterprise AI Agents";
OLD.hero.description =
  "Don\u2019t let poor customer interactions or missed sales targets hold your business back. Our chatbots answer common questions and route complex requests to your team. Chatbot is your ultimate solution to taking your customer conversations to the next level, increase your sales and outcompete your rivals.";

// ------------------------------------------------------------------ clone files
const srcChunks = fs.readdirSync(path.join(CHUNK_DIR, SRC_SLUG)).filter((f) => /^page-[0-9a-f]{16}\.js$/.test(f));
if (srcChunks.length !== 1) throw new Error("Expected one chatbot page chunk, found " + srcChunks.length);
const srcChunkRel = `app/services/ai-ml-development-services/${SRC_SLUG}/${srcChunks[0]}`;
const srcChunk = fs.readFileSync(path.join(CHUNK_DIR, SRC_SLUG, srcChunks[0]), "utf8");

const siteSrc = (() => {
  // all other chunks, to make sure the new ids are unused
  const all = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".js")) all.push(fs.readFileSync(p, "utf8"));
    }
  };
  walk(path.join(ROOT, "_next/static/chunks"));
  return all.join("\n");
})();

for (const pg of PAGES) {
  for (const id of Object.values(pg.ids)) {
    if (new RegExp(`[{,\\[]${id}[:,\\]]`).test(siteSrc)) throw new Error(`Module/chunk id ${id} already in use`);
  }
  const map = (a, b) => [a, b];
  const swaps = [
    map(`push([[${SRC_IDS.chunk}],{${SRC_IDS.entry}:(e,t,s)=>`, `push([[${pg.ids.chunk}],{${pg.ids.entry}:(e,t,s)=>`),
    map(`,${SRC_IDS.data}:(e,t,s)=>`, `,${pg.ids.data}:(e,t,s)=>`),
    map(`,${SRC_IDS.pillars}:(e,t,s)=>`, `,${pg.ids.pillars}:(e,t,s)=>`),
    map(`,${SRC_IDS.faq}:(e,t,s)=>`, `,${pg.ids.faq}:(e,t,s)=>`),
    map(`s.bind(s,${SRC_IDS.pillars})`, `s.bind(s,${pg.ids.pillars})`),
    map(`s.bind(s,${SRC_IDS.faq})`, `s.bind(s,${pg.ids.faq})`),
    map(`=s(${SRC_IDS.data})`, `=s(${pg.ids.data})`, 2),
    map(`e.s=${SRC_IDS.entry})`, `e.s=${pg.ids.entry})`),
  ];
  const expected = [1, 1, 1, 1, 1, 1, 2, 1];
  let src = srcChunk;
  swaps.forEach(([a, b], i) => {
    const n = src.split(a).length - 1;
    if (n !== expected[i]) throw new Error(`chunk remap "${a}": expected ${expected[i]}, found ${n}`);
    src = src.split(a).join(b);
  });
  const dir = path.join(CHUNK_DIR, pg.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `page-${pg.ph}.js`), src);

  const pageDir = path.join(ROOT, BASE, pg.slug);
  fs.mkdirSync(pageDir, { recursive: true });
  for (const f of ["index.html", "index.txt"]) fs.copyFileSync(path.join(SRC_DIR, f), path.join(pageDir, f));
}

// ------------------------------------------------------------------ edit
// If anything below fails, remove the clones so the script can simply be re-run.
const removeClones = () => {
  for (const pg of PAGES) {
    fs.rmSync(path.join(ROOT, BASE, pg.slug), { recursive: true, force: true });
    fs.rmSync(path.join(CHUNK_DIR, pg.slug), { recursive: true, force: true });
  }
};
process.on("uncaughtException", (err) => {
  removeClones();
  console.error(err);
  process.exit(1);
});

const s = new Site(ROOT);

for (const pg of PAGES) {
  const route = `${BASE}/${pg.slug}/`;
  const chunkRel = `app/services/ai-ml-development-services/${pg.slug}/page-${pg.ph}.js`;
  const P = { pages: route };
  const tag = (l) => `[${pg.slug}] ${l}`;
  const both = (c) => c.html >= 1 && c.txt >= 1;

  // 1. wiring: page chunk path + ids, route segment, breadcrumb
  s.flight(`"${SRC_IDS.chunk}","static/chunks/${srcChunkRel}"`, `"${pg.ids.chunk}","static/chunks/${chunkRel}"`, { ...P, label: tag("flight chunk refs") });
  s.html(srcChunkRel, chunkRel, { ...P, label: tag("html script src") });
  s.flight(`I[${SRC_IDS.pillars},`, `I[${pg.ids.pillars},`, { ...P, expect: (c) => c.txt === 1, label: tag("pillars module ref") });
  s.flight(`I[${SRC_IDS.faq},`, `I[${pg.ids.faq},`, { ...P, expect: (c) => c.txt === 1, label: tag("faq module ref") });
  s.flight(`"${SRC_SLUG}"`, `"${pg.slug}"`, { ...P, label: tag("route segment") });
  s.flight('font-semibold","children":"Chatbot"}', `font-semibold","children":${JSON.stringify(pg.crumb)}}`, { ...P, expect: (c) => c.txt === 1, label: tag("breadcrumb (flight)") });
  s.html('font-semibold">Chatbot</li>', `font-semibold">${htmlEsc(pg.crumb)}</li>`, { ...P, expect: (c) => c.html === 1, label: tag("breadcrumb (html)") });

  // 1b. intro "Learn More" button -> external product page (new tab)
  if (pg.learnMoreUrl) {
    const ext = { href: pg.learnMoreUrl, target: "_blank", rel: "noopener noreferrer" };
    s.flight(
      '"href":"#cb-features","className":"',
      `"href":${JSON.stringify(ext.href)},"target":"_blank","rel":"noopener noreferrer","className":"`,
      { ...P, expect: (c) => c.txt === 1, label: tag("Learn More link (flight)") }
    );
    s.html(
      'href="#cb-features"><span>Learn More</span>',
      `href="${htmlEsc(ext.href)}" target="_blank" rel="noopener noreferrer"><span>Learn More</span>`,
      { ...P, expect: (c) => c.html === 1, label: tag("Learn More link (html)") }
    );
  }

  // 2. client data module (pillars + FAQ) in the cloned chunk
  const dataRe = new RegExp(`,${pg.ids.data}:\\(e,t,s\\)=>\\{"use strict";s\\.d\\(t,\\{A1:\\(\\)=>i,Kv:\\(\\)=>a\\}\\);let a=[\\s\\S]*?\\},(\\d+):\\(e,t,s\\)=>`);
  s.js(
    dataRe,
    (_m, next) =>
      `,${pg.ids.data}:(e,t,s)=>{"use strict";s.d(t,{A1:()=>i,Kv:()=>a});let a=${JSON.stringify(pg.pillars)},i=${JSON.stringify(pg.faqs)}},${next}:(e,t,s)=>`,
    { chunks: chunkRel, expect: (c) => c.js === 1, label: tag("pillars + FAQ data module") }
  );

  // 3. JSON-LD (breadcrumb, service, FAQ)
  const url = `${ORIGIN}${route}`;
  s.jsonld(
    (data) => {
      const fix = (d) => {
        if (d["@type"] === "BreadcrumbList") {
          const last = d.itemListElement[d.itemListElement.length - 1];
          last.name = pg.crumb;
          last.item = url;
        } else if (d["@type"] === "Service") {
          d.name = pg.serviceName;
          d.description = pg.seo.description;
          d.url = url;
        } else if (d["@type"] === "FAQPage") {
          d.mainEntity = pg.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: faqPlain(f) },
          }));
        }
        return d;
      };
      return Array.isArray(data) ? data.map(fix) : fix(data);
    },
    { ...P, expect: both, label: tag("JSON-LD") }
  );

  // 4. metadata
  const T = (from, to, label, expect = both) => s.text(from, to, { ...P, js: false, expect, label: tag(label) });
  T(`${ORIGIN}${SRC_DIR_ROUTE()}`, url, "canonical / og:url");
  T(OLD.seo.title, pg.seo.title, "title");
  T(OLD.seo.description, pg.seo.description, "description");

  // 5. server-rendered sections
  T(OLD.hero.title, pg.hero.title, "hero title");
  T(OLD.hero.description, pg.hero.description, "hero description");
  T(OLD.intro.title, pg.intro.title, "intro title");
  pairs(OLD.intro.paragraphs, pg.intro.paragraphs, "intro paragraphs").forEach(([a, b], i) => T(a, b, `intro p${i + 1}`));
  T(OLD.features.title, pg.features.title, "features title");
  T(OLD.features.description, pg.features.description, "features description");
  pairs(OLD.features.items, pg.features.items, "feature items").forEach(([a, b], i) => T(a, b, `feature ${i + 1}`));
  T(OLD.whyHire.title, pg.whyHire.title, "why-hire title");
  pairs(OLD.whyHire.items, pg.whyHire.items, "why-hire items").forEach(([a, b], i) => {
    T(a.title, b.title, `why-hire ${i + 1} title`);
    T(a.desc, b.desc, `why-hire ${i + 1} desc`);
  });
  T(OLD.best.title, pg.best.title, "best title");
  T(OLD.best.description, pg.best.description, "best description");
  pairs(OLD.best.steps, pg.best.steps, "best steps").forEach(([a, b], i) => T(a, b, `step ${i + 1}`));
  T(OLD.ctaBand.title, pg.ctaBand.title, "CTA band");
  T(OLD.pillars.title, pg.pillars.title, "pillars title");
  T(OLD.automated.title, pg.automated.title, "automated title");
  T(OLD.automated.description, pg.automated.description, "automated description");

  // 6. client components' server-rendered HTML (first pillar + FAQ list, first FAQ open)
  const HT = (from, to, label) => s.text(from, to, { ...P, js: false, txt: false, expect: (c) => c.html >= 1, label: tag(label) });
  pairs(OLD.pillars.items, pg.pillars.items, "pillars").forEach(([a, b], i) => HT(a.title, b.title, `pillar ${i + 1} title`));
  pairs(OLD.pillars.items[0].paragraphs, pg.pillars.items[0].paragraphs, "pillar 1 paragraphs").forEach(([a, b]) => HT(a, b, "pillar 1 text"));
  pairs(OLD.faqs, pg.faqs, "FAQs").forEach(([a, b], i) => HT(a.question, b.question, `FAQ ${i + 1} question`));
  s.html(faqBodyHtml(OLD.faqs[0]), faqBodyHtml(pg.faqs[0]), { ...P, expect: (c) => c.html === 1, label: tag("FAQ 1 answer (html)") });
}

// ------------------------------------------------------------------ navigation
const links = PAGES.map((p) => ({ label: p.navLabel, href: `${BASE}/${p.slug}` }));
s.js(
  `{label:"Chatbot",href:"${BASE}/chatbot-services"}`,
  (m) => m + links.map((l) => `,{label:${JSON.stringify(l.label)},href:${JSON.stringify(l.href)}}`).join(""),
  { chunks: (r) => !r.startsWith("app/"), expect: (c) => c.js === 1, label: "header AI-ML menu (js)" }
);
s.js(
  `["Sentiment Analysis","${BASE}/sentiment-analysis"]`,
  (m) => m + links.map((l) => `,[${JSON.stringify(l.label)},${JSON.stringify(l.href)}]`).join(""),
  { chunks: /^app\/layout-/, expect: (c) => c.js === 1, label: "footer links (js)" }
);
const footerLi = (label, href) => `<li><a class="text-slate-400 hover:text-white transition-colors" href="${href}/">${htmlEsc(label)}</a></li>`;
s.html(
  footerLi("Sentiment Analysis", `${BASE}/sentiment-analysis`),
  (m) => m + links.map((l) => footerLi(l.label, l.href)).join(""),
  { expect: (c) => c.html >= 64, label: "footer links (html)" }
);

s.report();
s.save();

// ------------------------------------------------------------------ sitemap
const smFile = path.join(ROOT, "sitemap.xml");
let sm = fs.readFileSync(smFile, "utf8");
const anchor = `<loc>${ORIGIN}${BASE}/chatbot-services</loc>`;
const at = sm.indexOf(anchor);
if (at === -1) throw new Error("sitemap: chatbot entry not found");
const end = sm.indexOf("</url>", at) + "</url>".length;
const now = new Date().toISOString();
const entries = PAGES.map(
  (p) => `\n<url>\n<loc>${ORIGIN}${BASE}/${p.slug}</loc>\n<lastmod>${now}</lastmod>\n<changefreq>monthly</changefreq>\n<priority>0.7</priority>\n</url>`
).join("");
sm = sm.slice(0, end) + entries + sm.slice(end);
fs.writeFileSync(smFile, sm);
console.log("sitemap.xml: added", PAGES.length, "entries");

// ------------------------------------------------------------------ helpers
function SRC_DIR_ROUTE() {
  return `${BASE}/${SRC_SLUG}/`;
}

function faqPlain(f) {
  return f.bullets?.length ? `${f.answer}\n${f.bullets.map((b) => `- ${b}`).join("\n")}` : f.answer;
}

function faqBodyHtml(f) {
  const ul = f.bullets?.length
    ? `<ul class="mt-3 list-disc pl-5 space-y-1">${f.bullets.map((b) => `<li>${htmlEsc(b)}</li>`).join("")}</ul>`
    : "";
  return `<p>${htmlEsc(f.answer)}</p>${ul}`;
}

function pairs(a, b, what) {
  if (a.length !== b.length) throw new Error(`${what}: chatbot has ${a.length}, new page has ${b.length}`);
  return a.map((x, i) => [x, b[i]]);
}

/** Read the archived chatbot copy (TypeScript) as plain data. */
async function loadChatbotData() {
  const file = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "../_archive/next-src/lib/chatbotPageData.ts");
  let ts = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  ts = ts
    .replace(/export type [\s\S]*?\n};\n/, "")
    .replace(/export function [\s\S]*?\n}\n/, "")
    .replace(/: readonly \w+\[\]/g, "")
    .replace(/ as const/g, "");
  const m = await import("data:text/javascript;base64," + Buffer.from(ts).toString("base64"));
  return {
    seo: { ...m.CHATBOT_PAGE_SEO },
    hero: { ...m.CHATBOT_HERO },
    intro: m.CHATBOT_INTRO,
    features: m.CHATBOT_FEATURES,
    whyHire: m.CHATBOT_WHY_HIRE,
    best: m.CHATBOT_BEST,
    ctaBand: m.CHATBOT_CTA_BAND,
    pillars: m.CHATBOT_PILLARS,
    automated: m.CHATBOT_AUTOMATED,
    faqs: m.CHATBOT_FAQS,
  };
}
