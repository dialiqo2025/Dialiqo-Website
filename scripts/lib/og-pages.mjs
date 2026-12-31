/**
 * Indexable pages of the export and what their Open Graph card needs:
 * route, title (og:title minus the " | Dialiqo" suffix), description, section label, hero visual.
 */
import fs from "node:fs";
import path from "node:path";

const attr = (h, re) => (h.match(re) || [])[1];
const unesc = (s) => s && s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (h, key) => unesc(attr(h, new RegExp(`<meta\\s+(?:property|name)="${key}"\\s+content="([^"]*)"`)));

export const SECTIONS = [
  [/^\/$/, "VoIP & AI Development"],
  [/^\/services\/ai-ml-development-services/, "AI & ML Services"],
  [/^\/services\/qa-testing/, "QA & Testing"],
  [/^\/services\/mobile-web/, "Web & Mobile"],
  [/^\/services\/voip\//, "VoIP Development"],
  [/^\/(services|hire-)/, "Services"],
  [/^\/voip-solutions-for-/, "Industries"],
  [/^\/voip-solution/, "VoIP Solutions"],
  [/^\/products\//, "Products"],
  [/^\/resources\/./, "Engineering Blog"],
  [/^\/resources\/$/, "Resources"],
  [/^\/voip-(consulting|migration)/, "Consulting"],
  [/./, "Dialiqo"],
];

export function ogPages(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (!["_next", "out", "api", "images", "node_modules"].includes(e.name)) walk(path.join(dir, e.name));
      } else if (e.name === "index.html") {
        const html = fs.readFileSync(path.join(dir, e.name), "utf8");
        if (!/rel="canonical"/.test(html) || /name="robots"\s+content="noindex/.test(html)) continue;
        const route = "/" + path.relative(root, dir).replace(/\\/g, "/") + (dir === root ? "" : "/");
        const ogTitle = meta(html, "og:title") || unesc(attr(html, /<title>([^<]*)<\/title>/));
        const title = ogTitle.replace(/\s*\|\s*Dialiqo.*$/i, "").trim();
        const desc = meta(html, "description") || "";
        const hero = [...html.matchAll(/<img[^>]+src="(\/images\/[^"]+)"/g)].map((m) => m[1]).find((s) => !/logo/i.test(s));
        const slug = route === "/" ? "home" : route.slice(1, -1).replace(/\//g, "-");
        const section = SECTIONS.find(([re]) => re.test(route.replace(/\/{2,}/g, "/")))[1];
        out.push({ route: route.replace(/\/{2,}/g, "/"), slug, title, desc, hero, section });
      }
    }
  };
  walk(root);
  return out.sort((a, b) => a.route.localeCompare(b.route));
}
