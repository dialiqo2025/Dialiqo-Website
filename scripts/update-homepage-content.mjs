#!/usr/bin/env node
/**
 * Homepage content update (copy in scripts/data/homepage-content.mjs):
 *   - hero: H1, sub-headline, CTA labels, trust strip (replaces the six tech chips)
 *   - "Our Services": new heading + six new cards (title, text, link, icon)
 *   - new "Why Global Companies Choose Dialiqo" section after "Our Services"
 *   - new FAQ section (+ FAQPage JSON-LD) before "Ready To Get Started?"
 *
 * Every edit is made on the RSC flight tree (index.txt + inline payload) and the matching
 * HTML is rendered from that same tree. Before a node is replaced, the original node is
 * rendered and must be found exactly once in index.html, which validates the renderer.
 *
 * Usage: node scripts/update-homepage-content.mjs [public_html]
 */
import fs from "node:fs";
import path from "node:path";
import { Site, htmlEsc } from "./lib/next-export.mjs";
import { HERO, SERVICES, WHY, FAQS } from "./data/homepage-content.mjs";

const ROOT = path.resolve(process.argv[2] || "public_html");
const s = new Site(ROOT);
const pg = s.page("/");

if (pg.html.includes(htmlEsc(HERO.title))) {
  console.log("Homepage content already updated; nothing to do.");
  process.exit(0);
}

// ------------------------------------------------------------------ flight tree
const isEl = (n) => Array.isArray(n) && n[0] === "$" && typeof n[1] === "string";
const entries = []; // { row, v, raw, dirty }
for (const row of pg.rows) {
  if (row.t) continue;
  const raw = row.text.endsWith("\n") ? row.text.slice(0, -1) : row.text;
  if (!/^[[{"]/.test(raw)) continue;
  try {
    entries.push({ row, v: JSON.parse(raw), raw, nl: row.text.endsWith("\n"), dirty: false });
  } catch {
    /* not a model row */
  }
}
const rowValue = new Map(entries.map((e) => [e.row.id, e.v]));
const tText = new Map(pg.rows.filter((r) => r.t).map((r) => [r.id, r.text]));

function walk(n, fn, parent = null, idx = -1) {
  if (Array.isArray(n)) {
    if (isEl(n)) {
      fn(n, parent, idx);
      walk(n[3], fn, n, -1);
    } else n.forEach((c, i) => walk(c, fn, n, i));
  } else if (n && typeof n === "object") {
    for (const k of Object.keys(n)) walk(n[k], fn, n, k);
  }
}

/** Find exactly one element matching pred across all model rows. */
function findOne(pred, label) {
  const hits = [];
  for (const e of entries) walk(e.v, (n) => pred(n) && hits.push({ n, e }));
  if (hits.length !== 1) throw new Error(`${label}: expected 1 node, found ${hits.length}`);
  return hits[0];
}
const cls = (n) => (n[3] && n[3].className) || "";
const clone = (x) => JSON.parse(JSON.stringify(x));
/**
 * The payload is streamed in fragments: "$L<id>" points at another model row (even single
 * <path>s). Inline those so an edited subtree is self-contained; references to client
 * modules (I rows, e.g. next/link) are not model rows and are kept as-is.
 */
function deref(x, values = rowValue) {
  if (typeof x === "string") {
    const m = x.match(/^\$L([0-9a-f]+)$/);
    return m && values.has(m[1]) ? deref(clone(values.get(m[1])), values) : x;
  }
  if (Array.isArray(x)) return x.map((c) => deref(c, values));
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deref(v, values)]));
  return x;
}

// ------------------------------------------------------------------ renderer (React SSR subset)
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const ATTR = { className: "class", htmlFor: "for", strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin", fillRule: "fill-rule", clipRule: "clip-rule", tabIndex: "tabindex" };
const slash = (h) => (typeof h === "string" && h.startsWith("/") && !/[#?]/.test(h) && !h.endsWith("/") ? h + "/" : h);
const isTextChild = (c) => typeof c === "number" || (typeof c === "string" && c !== "$undefined" && !/^\$L?[0-9a-f]+$/.test(c));

function render(n) {
  if (n == null || n === false || n === true || n === "$undefined") return "";
  if (typeof n === "number") return String(n);
  if (typeof n === "string") {
    let m;
    if ((m = n.match(/^\$L([0-9a-f]+)$/))) return render(rowValue.get(m[1]));
    if ((m = n.match(/^\$([0-9a-f]+)$/))) return tText.has(m[1]) ? htmlEsc(tText.get(m[1])) : render(rowValue.get(m[1]));
    return htmlEsc(n);
  }
  if (Array.isArray(n) && !isEl(n)) {
    let out = "";
    let prevText = false;
    for (const c of n) {
      if (c == null || c === false || c === true || c === "$undefined") continue;
      const t = isTextChild(c);
      if (t && prevText) out += "<!-- -->";
      out += render(c);
      prevText = t;
    }
    return out;
  }
  let [, type, , props] = n;
  let tag = type;
  if (type.startsWith("$L")) {
    // only next/link client references are rendered here (as <a>, with trailingSlash)
    if (props.href === undefined) throw new Error("cannot render client component " + type);
    tag = "a";
    // next/link renders <a class=".." href=".." ...rest>, whatever the prop order
    const { className, href, ...rest } = props;
    props = { ...(className !== undefined ? { className } : {}), href: slash(href), ...rest };
  } else if (type.startsWith("$")) throw new Error("cannot render " + type);
  let attrs = "";
  for (const [k, v] of Object.entries(props)) {
    if (k === "children" || k === "ref" || k === "key" || k === "dangerouslySetInnerHTML") continue;
    if (v == null || v === false || v === "$undefined") continue;
    const name = ATTR[k] || k;
    attrs += v === true ? ` ${name}=""` : ` ${name}="${htmlEsc(String(v))}"`;
  }
  if (VOID.has(tag)) return `<${tag}${attrs}/>`;
  const inner = props.dangerouslySetInnerHTML ? props.dangerouslySetInnerHTML.__html : render(props.children);
  return `<${tag}${attrs}>${inner}</${tag}>`;
}

// ------------------------------------------------------------------ edit primitives
function htmlReplaceOnce(from, to, label) {
  const n = pg.html.split(from).length - 1;
  if (n !== 1) throw new Error(`${label}: original HTML found ${n} times (renderer mismatch?)`);
  pg.html = pg.html.replace(from, () => to);
}
/** Replace an element in place (flight) and its rendered HTML. */
function replaceNode({ n, e }, next, label) {
  htmlReplaceOnce(render(n), render(next), label);
  n.splice(0, n.length, ...next);
  e.dirty = true;
  console.log("ok  " + label);
}
const el = (type, props, key = null) => ["$", type, key, props];

// ------------------------------------------------------------------ icons
function lucideFromSite(name) {
  for (const [, p] of s.pages) {
    if (!p.rows) continue;
    const values = new Map();
    for (const r of p.rows) {
      if (r.t) continue;
      try {
        values.set(r.id, JSON.parse(r.text.trim()));
      } catch {
        /* not a model row */
      }
    }
    for (const r of p.rows) {
      if (r.t || !r.text.includes(`lucide lucide-${name}`)) continue;
      const v = values.get(r.id);
      if (!v) continue;
      let found = null;
      walk(v, (x) => {
        if (!found && x[1] === "svg" && new RegExp(`(^| )lucide-${name}( |$)`).test(cls(x))) found = x;
      });
      if (found) return deref(clone(found), values);
    }
  }
  throw new Error("icon not found on site: " + name);
}
const icon = (name, extra = "w-5 h-5") => {
  const svg = lucideFromSite(name);
  svg[3].className = `lucide lucide-${name} ${extra}`;
  return svg;
};
const chevronDown = el("svg", {
  ref: "$undefined", xmlns: "http://www.w3.org/2000/svg", width: 24, height: 24, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
  className: "lucide lucide-chevron-down faq-chevron w-5 h-5 shrink-0 text-slate-400 transition-transform", "aria-hidden": "true",
  children: [el("path", { d: "m6 9 6 6 6-6" }, "qrunsl"), "$undefined"],
});

// ------------------------------------------------------------------ 1. hero
{
  const h1 = findOne((n) => n[1] === "h1" && n[3].id === "hero-heading", "hero h1");
  const next = deref(clone(h1.n));
  next[3].children = HERO.title;
  replaceNode(h1, next, "hero H1");

  const sub = findOne((n) => n[1] === "p" && typeof n[3].children === "string" && n[3].children.startsWith("Carrier-grade VoIP, sub-300ms"), "hero sub-headline");
  const subNext = deref(clone(sub.n));
  subNext[3].children = HERO.subtitle;
  replaceNode(sub, subNext, "hero sub-headline");

  const ctas = findOne((n) => n[1] === "div" && cls(n) === "mt-8 flex flex-wrap justify-center gap-3", "hero CTA row");
  const ctasNext = deref(clone(ctas.n));
  const labels = { "Book Consultation": HERO.primaryCta, "Explore Services": HERO.secondaryCta };
  let swapped = 0;
  walk(ctasNext, (x) => {
    if (x[1] === "span" && labels[x[3].children]) (x[3].children = labels[x[3].children]), swapped++;
  });
  if (swapped !== 2) throw new Error("hero CTA labels: swapped " + swapped);
  replaceNode(ctas, ctasNext, "hero CTA labels");

  const strip = findOne((n) => n[1] === "ul" && cls(n).startsWith("mt-12 mx-auto max-w-4xl"), "hero trust strip");
  const stripNext = el("ul", {
    className: cls(strip.n).replace("grid-cols-3 sm:grid-cols-6", "grid-cols-2 sm:grid-cols-4"),
    children: HERO.trust.map((t) =>
      el("li", {
        className: "flex flex-col items-center gap-1 text-center",
        children: [
          el("span", { className: "text-2xl font-bold text-white", children: t.value }),
          el("span", { className: "text-xs font-semibold uppercase tracking-wide text-slate-200", children: t.label }),
        ],
      }, t.label)
    ),
  });
  if (!cls(stripNext).includes("grid-cols-2 sm:grid-cols-4")) throw new Error("trust strip grid class not found");
  replaceNode(strip, stripNext, "hero trust strip");
}

// ------------------------------------------------------------------ 2. services section
const services = findOne((n) => n[1] === "section" && n[3]["aria-labelledby"] === "services-heading", "services section");
{
  const next = deref(clone(services.n));
  const h2 = [];
  const cards = [];
  walk(next, (x) => {
    if (x[1] === "h2" && x[3].id === "services-heading") h2.push(x);
    if (x[1] === "article" && cls(x).startsWith("service-card")) cards.push(x);
  });
  if (h2.length !== 1 || cards.length !== SERVICES.items.length) throw new Error(`services: h2=${h2.length} cards=${cards.length}`);
  h2[0][3].children = SERVICES.title;

  // current card icons, by lucide name
  const icons = {};
  for (const c of cards) walk(c, (x) => {
    const m = x[1] === "svg" && cls(x).match(/lucide-([a-z-]+) w-5 h-5/);
    if (m) icons[m[1]] = x;
  });

  cards.forEach((card, i) => {
    const item = SERVICES.items[i];
    const link = card[3].children;
    if (!isEl(link) || link[3].href === undefined) throw new Error("services: card link not found");
    card[2] = item.href;
    link[3].href = item.href;
    const [iconBox, h3, p] = link[3].children;
    if (!icons[item.icon]) throw new Error("services: no existing card icon " + item.icon);
    iconBox[3].children = clone(icons[item.icon]);
    h3[3].children = item.title;
    p[3].children = item.desc;
    p[3].className = p[3].className.replace(/ ?line-clamp-3/, ""); // longer copy: show it in full
  });
  replaceNode(services, next, "services section (heading + 6 cards)");
}

// ------------------------------------------------------------------ 3 + 4. new sections
const whySection = el("section", {
  className: "py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800",
  "aria-labelledby": "why-dialiqo-heading",
  children: el("div", {
    className: "container max-w-7xl mx-auto",
    children: [
      el("header", {
        className: "text-center max-w-3xl mx-auto mb-12",
        children: [
          el("h2", { id: "why-dialiqo-heading", className: "text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white", children: WHY.title }),
          el("h3", { className: "mt-4 text-lg font-semibold text-slate-600 dark:text-slate-400", children: WHY.subtitle }),
        ],
      }),
      el("div", {
        className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6",
        children: WHY.items.map((it) =>
          el("article", {
            className: "rounded-2xl bg-slate-950 text-white p-7 border border-slate-800",
            children: [
              el("div", { className: "w-11 h-11 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-5", "aria-hidden": "true", children: icon(it.icon) }),
              el("h4", { className: "text-lg font-bold", children: it.title }),
              el("p", { className: "mt-3 text-sm text-slate-300 leading-relaxed", children: it.desc }),
            ],
          }, it.title)
        ),
      }),
    ],
  }),
});

const FAQ_CSS =
  ".home-faq summary{list-style:none}.home-faq summary::-webkit-details-marker{display:none}" +
  ".home-faq details[open] .faq-chevron{transform:rotate(180deg);color:#3b82f6}";
const faqJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
}).replace(/</g, "\\u003c");

const faqSection = el("section", {
  className: "home-faq py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950",
  "aria-labelledby": "home-faq-heading",
  children: [
    el("style", { dangerouslySetInnerHTML: { __html: FAQ_CSS } }),
    el("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: faqJsonLd } }),
    el("div", {
      className: "max-w-7xl mx-auto",
      children: [
        el("h2", { id: "home-faq-heading", className: "text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-center mb-12", children: "Frequently Asked Questions" }),
        el("div", {
          className: "grid grid-cols-1 md:grid-cols-2 gap-4 items-start",
          children: FAQS.map((f, i) =>
            el("details", {
              className: "rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden",
              ...(i === 0 ? { open: true } : {}),
              children: [
                el("summary", {
                  className: "w-full p-5 text-left flex items-start justify-between gap-3 cursor-pointer list-none",
                  children: [el("span", { className: "text-lg font-bold text-slate-900 dark:text-white", children: f.question }), clone(chevronDown)],
                }),
                el("p", { className: "px-5 pb-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed", children: f.answer }),
              ],
            }, f.question)
          ),
        }),
      ],
    }),
  ],
});

{
  // the page's section list: [..., "$Lf" (services), "$L10" (about), "$L11" (cta), "$L12" (contact)]
  const servicesRef = "$L" + services.e.row.id;
  const contact = findOne((n) => n[1] === "section" && n[3]["aria-labelledby"] === "contact-heading", "contact section");
  const contactRef = "$L" + contact.e.row.id;
  let list = null;
  let listEntry = null;
  for (const e of entries) {
    const visit = (n) => {
      if (Array.isArray(n)) {
        if (!list && n.includes(servicesRef) && n.includes(contactRef)) list = n;
        n.forEach(visit);
      } else if (n && typeof n === "object") Object.values(n).forEach(visit);
    };
    visit(e.v);
    if (list) {
      listEntry = e;
      break;
    }
  }
  if (!list) throw new Error("page section list not found");
  list.splice(list.indexOf(servicesRef) + 1, 0, whySection);
  list.splice(list.indexOf(contactRef), 0, faqSection);
  listEntry.dirty = true;

  const servicesHtml = render(services.n); // already the new markup
  htmlReplaceOnce(servicesHtml, servicesHtml + render(whySection), "insert Why Dialiqo section");
  console.log("ok  insert Why Dialiqo section");
  const contactStart = pg.html.match(/<section[^>]*aria-labelledby="contact-heading"[^>]*>/g) || [];
  if (contactStart.length !== 1) throw new Error("contact section start found " + contactStart.length + " times");
  htmlReplaceOnce(contactStart[0], render(faqSection) + contactStart[0], "insert FAQ section");
  console.log("ok  insert FAQ section (+ FAQPage JSON-LD)");
}

// ------------------------------------------------------------------ CSS class check
{
  const cssFiles = [...new Set([...pg.html.matchAll(/href="(\/_next\/static\/css\/[^"]+\.css)"/g)].map((m) => m[1]))];
  const css = cssFiles.map((f) => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
  const custom = /^(home-faq|faq-chevron|lucide.*|container|hero-section|services-section|services-grid|service-card)$/; // marker classes, not Tailwind
  const used = new Set();
  const nodes = [whySection, faqSection];
  for (const e of entries) if (e.dirty) nodes.push(e.v);
  for (const n of nodes) walk(n, (x) => cls(x).split(/\s+/).filter(Boolean).forEach((c) => used.add(c)));
  const esc = (c) => c.replace(/[^a-zA-Z0-9_-]/g, (ch) => "\\" + ch);
  const missing = [...used].filter((c) => !custom.test(c) && !new RegExp("\\." + esc(c).replace(/[\\^$.*+?()[\]{}|]/g, "\\$&") + "(?![a-zA-Z0-9_\\\\-])").test(css));
  if (missing.length) throw new Error("CSS classes not in the compiled stylesheet: " + missing.join(" "));
  console.log(`ok  all ${used.size} CSS classes exist in the stylesheet`);
}

// ------------------------------------------------------------------ save
for (const e of entries) {
  if (!e.dirty) continue;
  e.row.text = JSON.stringify(e.v) + (e.nl ? "\n" : "");
}
pg.txtDirty = true;
pg.htmlDirty = true;
s.save();
