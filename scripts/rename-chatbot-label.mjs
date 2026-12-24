#!/usr/bin/env node
/**
 * Renames the AI-ML "Chatbot" service label to "Chatbot / AI Voicebot" in:
 *   - the header AI-ML menu (JS chunk, client-rendered)
 *   - the chatbot page breadcrumb (HTML + flight) and its BreadcrumbList JSON-LD
 *   - the "Chatbot" service card heading on the AI-ML hub page
 * Page titles, H1s and the footer "Chatbot Development" link are left unchanged.
 *
 * Usage: node scripts/rename-chatbot-label.mjs [public_html]
 */
import { Site, htmlEsc } from "./lib/next-export.mjs";

const OLD = "Chatbot";
const NEW = "Chatbot / AI Voicebot";
const BASE = "/services/ai-ml-development-services";
const CHATBOT = `${BASE}/chatbot-services/`;
const HUB = `${BASE}/`;

const s = new Site(process.argv[2] || "public_html");

if ([...s.chunks.values()].some((c) => c.src.includes(`{label:${JSON.stringify(NEW)},href:"${BASE}/chatbot-services"}`))) {
  console.log("Chatbot label already renamed; nothing to do.");
  process.exit(0);
}

// Header AI-ML menu
s.js(`{label:"${OLD}",href:"${BASE}/chatbot-services"}`, `{label:${JSON.stringify(NEW)},href:"${BASE}/chatbot-services"}`, {
  chunks: (r) => !r.startsWith("app/"), expect: (c) => c.js === 1, label: "header menu label (js)",
});

// Chatbot page breadcrumb
s.html(`font-semibold">${OLD}</li>`, `font-semibold">${htmlEsc(NEW)}</li>`, {
  pages: CHATBOT, expect: (c) => c.html === 1, label: "breadcrumb (html)",
});
s.flight(`font-semibold","children":"${OLD}"}`, `font-semibold","children":${JSON.stringify(NEW)}}`, {
  pages: CHATBOT, expect: (c) => c.txt === 1, label: "breadcrumb (flight)",
});
s.jsonld(
  (data) => {
    for (const d of Array.isArray(data) ? data : [data]) {
      if (d["@type"] !== "BreadcrumbList") continue;
      for (const item of d.itemListElement) if (item.name === OLD) item.name = NEW;
    }
    return data;
  },
  { pages: CHATBOT, expect: (c) => c.html >= 1 && c.txt >= 1, label: "breadcrumb (JSON-LD)" }
);

// AI-ML hub page service card heading
s.html(new RegExp(`(<h3 class="[^"]*">)${OLD}(</h3>)`), (_m, a, b) => `${a}${htmlEsc(NEW)}${b}`, {
  pages: HUB, expect: (c) => c.html === 1, label: "hub card heading (html)",
});
s.flight(`"children":"${OLD}"}],["$","p"`, `"children":${JSON.stringify(NEW)}}],["$","p"`, {
  pages: HUB, expect: (c) => c.txt === 1, label: "hub card heading (flight)",
});

s.report();
s.save();
