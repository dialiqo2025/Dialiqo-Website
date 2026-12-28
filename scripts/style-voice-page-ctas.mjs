#!/usr/bin/env node
/**
 * Text to Speech + Speech to Text pages: swap the two CTA buttons and highlight "Learn More".
 *   - hero:  "Connect With Us" (/contact)  ->  "Learn More" (EBMA AI product page, new tab),
 *            styled as an animated gradient button with glow, shine and hover lift
 *   - intro: "Learn More"                  ->  "Connect With Us" (/contact), outline style
 * Run after scripts/add-ai-ml-voice-pages.mjs (which creates the pages).
 *
 * Usage: node scripts/style-voice-page-ctas.mjs [public_html]
 */
import fs from "node:fs";
import path from "node:path";
import { Site } from "./lib/next-export.mjs";
import { FlightTree, el, cls, walk, assertClassesExist } from "./lib/flight-tree.mjs";
import { TTS_PAGE, STT_PAGE } from "./data/ai-ml-voice-pages.mjs";

const ROOT = path.resolve(process.argv[2] || "public_html");
const BASE = "/services/ai-ml-development-services";
const s = new Site(ROOT);

// Effects the precompiled Tailwind build lacks (glow, ring, lift, animation). Scoped to .ebma-cta.
const CTA_CSS = [
  ".ebma-cta{background:linear-gradient(110deg,#2563eb 0%,#4f46e5 35%,#06b6d4 65%,#2563eb 100%);background-size:250% 100%;",
  "animation:ebma-cta-shift 6s ease-in-out infinite;box-shadow:0 12px 32px -10px rgba(6,182,212,.65),0 0 0 2px rgba(103,232,249,.35);",
  "transition:transform .2s ease,box-shadow .2s ease}",
  ".ebma-cta:hover{transform:translateY(-2px);box-shadow:0 18px 44px -10px rgba(6,182,212,.8),0 0 0 2px rgba(103,232,249,.7)}",
  ".ebma-cta::after{content:\"\";position:absolute;inset:0;pointer-events:none;",
  "background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);",
  "transform:translateX(-120%);animation:ebma-cta-shine 3.5s ease-in-out infinite}",
  "@keyframes ebma-cta-shift{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}",
  "@keyframes ebma-cta-shine{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}",
  "@media (prefers-reduced-motion:reduce){.ebma-cta,.ebma-cta::after{animation:none}.ebma-cta:hover{transform:none}}",
].join("");

const LEARN_CLASS =
  "ebma-cta group relative overflow-hidden inline-flex items-center justify-center font-semibold rounded-xl cursor-pointer " +
  "focus:outline-none focus:ring-2 focus:ring-blue-500/40 whitespace-nowrap text-base px-7 py-4 gap-2.5 text-white mt-8";

let changed = 0;
for (const page of [TTS_PAGE, STT_PAGE]) {
  const route = `${BASE}/${page.slug}/`;
  const pg = s.page(route);
  if (pg.html.includes("ebma-cta")) {
    console.log(`[${page.slug}] already updated; skipping`);
    continue;
  }
  const t = new FlightTree(s, pg);
  const tag = (l) => `[${page.slug}] ${l}`;

  // The two buttons as they are now
  const heroBox = t.findOne((n) => n[1] === "div" && cls(n) === "order-1 lg:order-2", tag("hero text column"));
  const intro = t.findOne((n) => n[1].startsWith("$L") && n[3].href === page.learnMoreUrl, tag("intro Learn More"));
  const heroNext = t.materialize(heroBox.n);
  const kids = heroNext[3].children;
  const ci = kids.findIndex((k) => Array.isArray(k) && k[1]?.startsWith("$L") && k[3].href === "/contact");
  if (ci < 0) throw new Error(tag("hero Connect With Us button not found"));
  const connect = kids[ci];
  let connectLabel = 0;
  walk(connect, (x) => x[1] === "span" && x[3].children === "Connect With Us" && connectLabel++);
  if (connectLabel !== 1) throw new Error(tag("hero button is not 'Connect With Us'"));
  const linkType = connect[1]; // next/link client reference
  const arrow = (() => {
    let a = null;
    walk(connect, (x) => !a && x[1] === "svg" && /lucide-arrow-right/.test(cls(x)) && (a = x));
    return a;
  })();

  // Hero: eye-catching Learn More -> EBMA (new tab)
  const learnMore = el(linkType, {
    href: page.learnMoreUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    className: LEARN_CLASS,
    children: [
      el("span", { className: "relative shrink-0", "aria-hidden": "true", children: t.lucide("sparkles", "w-5 h-5 text-cyan-200") }),
      el("span", { className: "relative", children: "Learn More" }),
      el("span", {
        className: "relative shrink-0 transition-transform group-hover:translate-x-1",
        children: JSON.parse(JSON.stringify(arrow)),
      }),
    ],
  });
  kids.splice(ci, 1, el("style", { dangerouslySetInnerHTML: { __html: CTA_CSS } }), learnMore);

  // Intro: Connect With Us -> /contact, in the outline style Learn More had there
  const connectNext = el(linkType, {
    href: "/contact",
    className: intro.n[3].className,
    children: [false, el("span", { children: "Connect With Us" }), el("span", { className: "shrink-0", children: JSON.parse(JSON.stringify(arrow)) })],
  });

  assertClassesExist(fs, path, ROOT, pg, [heroNext, connectNext], /^(ebma-cta|lucide.*)$/);
  t.replace(heroBox, heroNext, tag("hero: Learn More (highlighted, EBMA)"));
  t.replace(intro, connectNext, tag("intro: Connect With Us (/contact)"));
  t.commit();
  changed++;
}

if (changed) s.save();
