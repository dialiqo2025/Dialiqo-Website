#!/usr/bin/env node
/**
 * /voip-solutions-for-real-estate/: page copy from the Dec 2026 SEO brief.
 * Copy lives in scripts/data/real-estate-content.mjs. Edits the flight payload and the
 * server-rendered HTML together (FlightTree.replace checks the rendered original exists once).
 * FAQ, images and layout are unchanged; OG/Twitter meta is handled by scripts/update-og-images.mjs.
 *
 * Usage: node scripts/update-real-estate-content.mjs [public_html]
 */
import fs from "node:fs";
import path from "node:path";
import { Site } from "./lib/next-export.mjs";
import { FlightTree, el, cls, walk, assertClassesExist } from "./lib/flight-tree.mjs";
import { ROUTE, HERO, SMARTER, WHY, FEATURES, PROPERTY, SCALE, CTA_BAND } from "./data/real-estate-content.mjs";

const ROOT = path.resolve(process.argv[2] || "public_html");
const s = new Site(ROOT);
const pg = s.page(ROUTE);
if (pg.html.includes(HERO.tagline)) {
  console.log("already updated; nothing to do");
  process.exit(0);
}
const t = new FlightTree(s, pg);
const touched = [];

const section = (id) => t.findOne((n) => n[1] === "section" && n[3]["aria-labelledby"] === id, id);
/** Exactly one descendant of `root` matching pred. */
const only = (root, pred, label) => {
  const hits = [];
  walk(root, (x) => pred(x) && hits.push(x));
  if (hits.length !== 1) throw new Error(`${label}: expected 1, found ${hits.length}`);
  return hits[0];
};
const setLinkLabel = (link, label) => {
  only(link, (x) => x[1] === "span" && typeof x[3].children === "string" && !x[3].className, "link label")[3].children = label;
};
/** Rebuild a checkmark list from its first <li> template. */
const rebuildList = (ul, items) => {
  const tpl = ul[3].children[0];
  ul[3].children = items.map((text) => {
    const li = JSON.parse(JSON.stringify(tpl));
    li[2] = text;
    only(li, (x) => x[1] === "span", "li text span")[3].children = text;
    return li;
  });
};
const commitNode = (hit, next, label) => {
  touched.push(next);
  t.replace(hit, next, label);
};
/** Text column of a two-column section (the image column is a client component and stays as is). */
const column = (hid) => {
  const hit = t.findOne(
    (n) => n[1] === "div" && !n[3].className && Array.isArray(n[3].children) && n[3].children.some((c) => c && c[3] && c[3].id === hid),
    hid + " text column"
  );
  return { hit, next: t.materialize(hit.n) };
};

// 1. Hero: new H1 + tagline
{
  const hit = t.findOne((n) => n[1] === "div" && cls(n) === "relative z-10 max-w-7xl mx-auto text-center", "hero text");
  const next = t.materialize(hit.n);
  const h1 = next[3].children;
  if (h1[1] !== "h1") throw new Error("hero: h1 not found");
  h1[3].children = HERO.title;
  next[3].children = [
    h1,
    el("p", { className: "mt-4 max-w-3xl mx-auto text-base sm:text-lg font-medium text-slate-100", children: HERO.tagline }),
  ];
  commitNode(hit, next, "hero: title + tagline");
}

// 2. Smarter VoIP (3 paragraphs, internal link, CTA)
{
  const { hit, next } = column("re-how-heading");
  const kids = next[3].children;
  kids[0][3].children = SMARTER.title;
  const paras = kids[1];
  if (!Array.isArray(paras) || paras.length !== 2 || paras[0][1] !== "p") throw new Error("how: paragraph list changed");
  const pTpl = paras[0];
  const link = kids[2];
  kids[1] = SMARTER.paragraphs.map((p) => {
    const node = JSON.parse(JSON.stringify(pTpl));
    if (typeof p === "string") {
      node[2] = p;
      node[3].children = p;
    } else {
      node[2] = p.join("");
      node[3].children = [
        p[0],
        el(link[1], { href: SMARTER.linkHref, className: "font-semibold text-cyan-300 underline hover:text-white", children: p[1] }),
        p[2],
      ];
    }
    return node;
  });
  setLinkLabel(link, SMARTER.cta);
  commitNode(hit, next, "smarter VoIP section");
}

// 3. Why VoIP (5 checkmarks)
{
  const { hit, next } = column("re-why-heading");
  const kids = next[3].children;
  kids[0][3].children = WHY.title;
  rebuildList(kids[1], WHY.items);
  setLinkLabel(kids[2], WHY.cta);
  commitNode(hit, next, "why VoIP section (5 checkmarks)");
}

// 4. Features: five H3 cards (icons kept)
{
  const hit = section("re-features-heading");
  const next = t.materialize(hit.n);
  only(next, (x) => x[1] === "h2", "features h2")[3].children = FEATURES.title;
  const cards = [];
  walk(next, (x) => x[1] === "article" && cards.push(x));
  if (cards.length !== FEATURES.items.length) throw new Error(`features: ${cards.length} cards`);
  cards.forEach((card, i) => {
    const { title, desc } = FEATURES.items[i];
    card[2] = title;
    only(card, (x) => x[1] === "h3", "card h3")[3].children = title;
    only(card, (x) => x[1] === "p", "card p")[3].children = desc;
  });
  commitNode(hit, next, "features (5 H3 cards)");
}

// 5. Property management
{
  const { hit, next } = column("re-property-heading");
  const kids = next[3].children;
  kids[0][3].children = PROPERTY.title;
  if (kids[1][1] !== "p") throw new Error("property: intro paragraph not found");
  kids[1][3].children = PROPERTY.intro;
  rebuildList(kids[2], PROPERTY.items);
  commitNode(hit, next, "property management section");
}

// 6. Scaling
{
  const hit = section("re-scaling-heading");
  const next = t.materialize(hit.n);
  const box = next[3].children;
  const [h2, p, link] = box[3].children;
  h2[3].children = SCALE.title;
  box[3].children = [h2, ...SCALE.paragraphs.map((text) => el("p", { ...p[3], children: text })), link];
  setLinkLabel(link, SCALE.cta);
  commitNode(hit, next, "scaling section");
}

// 7. CTA banner: new copy in high-contrast colours, darker overlay behind it
{
  const overlay = t.findOne((n) => n[1] === "div" && cls(n) === "absolute inset-0 bg-slate-950/85", "cta overlay");
  const ov = t.materialize(overlay.n);
  ov[3].className = "absolute inset-0 bg-slate-950/90";
  commitNode(overlay, ov, "cta banner: darker overlay");

  const hit = t.findOne((n) => n[1] === "div" && cls(n) === "relative z-10 max-w-3xl mx-auto text-center", "cta text");
  const next = t.materialize(hit.n);
  const kids = next[3].children;
  const h2 = kids[0];
  const link = kids[kids.length - 1];
  h2[3].children = CTA_BAND.title;
  setLinkLabel(link, CTA_BAND.cta);
  next[3].children = [
    h2,
    el("p", { className: "mt-4 text-lg font-semibold text-cyan-200", children: CTA_BAND.subtitle }),
    el("p", { className: "mt-4 text-base sm:text-lg leading-relaxed text-slate-100", children: CTA_BAND.desc }),
    link,
  ];
  commitNode(hit, next, "cta banner copy");
}

assertClassesExist(fs, path, ROOT, pg, touched, /^(lucide.*)$/);
t.commit();
s.save();
