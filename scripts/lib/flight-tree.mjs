/**
 * Tree-level editing of a page's RSC flight payload, with matching HTML rendering.
 * Used together with Site from ./next-export.mjs.
 *
 *   const t = new FlightTree(site, site.page("/some/route/"));
 *   const hit = t.findOne((n) => n[1] === "h1", "page h1");
 *   const next = t.materialize(hit.n); next[3].children = "New title";
 *   t.replace(hit, next, "h1");   // edits flight + swaps the rendered HTML (must match once)
 *   t.commit();                   // writes edited rows back; then site.save()
 */
import { htmlEsc } from "./next-export.mjs";

export const isEl = (n) => Array.isArray(n) && n[0] === "$" && typeof n[1] === "string";
export const cls = (n) => (n && n[3] && n[3].className) || "";
export const clone = (x) => JSON.parse(JSON.stringify(x));
export const el = (type, props, key = null) => ["$", type, key, props];

/** Visit every element node: fn(node). */
export function walk(n, fn) {
  if (Array.isArray(n)) {
    if (isEl(n)) {
      fn(n);
      walk(n[3], fn);
    } else n.forEach((c) => walk(c, fn));
  } else if (n && typeof n === "object") for (const k of Object.keys(n)) walk(n[k], fn);
}

function modelRows(pg) {
  const entries = [];
  for (const row of pg.rows || []) {
    if (row.t) continue;
    const raw = row.text.endsWith("\n") ? row.text.slice(0, -1) : row.text;
    if (!/^[[{"]/.test(raw)) continue;
    try {
      entries.push({ row, v: JSON.parse(raw), nl: row.text.endsWith("\n"), dirty: false });
    } catch {
      /* not a model row */
    }
  }
  return entries;
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const ATTR = { className: "class", htmlFor: "for", strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin", fillRule: "fill-rule", clipRule: "clip-rule", tabIndex: "tabindex" };
const slash = (h) => (typeof h === "string" && h.startsWith("/") && !/[#?]/.test(h) && !h.endsWith("/") ? h + "/" : h);
const isTextChild = (c) => typeof c === "number" || (typeof c === "string" && c !== "$undefined" && !/^\$L?[0-9a-f]+$/.test(c));

export class FlightTree {
  constructor(site, pg) {
    this.site = site;
    this.pg = pg;
    this.entries = modelRows(pg);
    this.values = new Map(this.entries.map((e) => [e.row.id, e.v]));
    this.tText = new Map((pg.rows || []).filter((r) => r.t).map((r) => [r.id, r.text]));
  }

  /** Exactly one element matching pred across all model rows -> { n, e }. */
  findOne(pred, label) {
    const hits = [];
    for (const e of this.entries) walk(e.v, (n) => pred(n) && hits.push({ n, e }));
    if (hits.length !== 1) throw new Error(`${label}: expected 1 node, found ${hits.length}`);
    return hits[0];
  }

  /**
   * Deep copy with "$L<id>" references to other model rows inlined (the payload is streamed
   * in fragments). Client-module references (I rows, e.g. next/link) are kept.
   */
  materialize(x, values = this.values) {
    const go = (y) => {
      if (typeof y === "string") {
        const m = y.match(/^\$L([0-9a-f]+)$/);
        return m && values.has(m[1]) ? go(clone(values.get(m[1]))) : y;
      }
      if (Array.isArray(y)) return y.map(go);
      if (y && typeof y === "object") return Object.fromEntries(Object.entries(y).map(([k, v]) => [k, go(v)]));
      return y;
    };
    return go(clone(x));
  }

  /** React-SSR-equivalent HTML for a node (next/link refs render as <a class href ...rest>). */
  render(n) {
    if (n == null || n === false || n === true || n === "$undefined") return "";
    if (typeof n === "number") return String(n);
    if (typeof n === "string") {
      let m;
      if ((m = n.match(/^\$L([0-9a-f]+)$/))) return this.render(this.values.get(m[1]));
      if ((m = n.match(/^\$([0-9a-f]+)$/))) return this.tText.has(m[1]) ? htmlEsc(this.tText.get(m[1])) : this.render(this.values.get(m[1]));
      return htmlEsc(n);
    }
    if (Array.isArray(n) && !isEl(n)) {
      let out = "";
      let prevText = false;
      for (const c of n) {
        if (c == null || c === false || c === true || c === "$undefined") continue;
        const t = isTextChild(c);
        if (t && prevText) out += "<!-- -->";
        out += this.render(c);
        prevText = t;
      }
      return out;
    }
    let [, type, , props] = n;
    let tag = type;
    if (type.startsWith("$L")) {
      if (props.href === undefined) throw new Error("cannot render client component " + type);
      tag = "a";
      const { className, href, ...rest } = props;
      props = { ...(className !== undefined ? { className } : {}), href: slash(href), ...rest };
    } else if (type.startsWith("$")) throw new Error("cannot render " + type);
    let attrs = "";
    for (const [k, v] of Object.entries(props)) {
      if (k === "children" || k === "ref" || k === "key" || k === "dangerouslySetInnerHTML") continue;
      if (v == null || v === false || v === "$undefined") continue;
      attrs += v === true ? ` ${ATTR[k] || k}=""` : ` ${ATTR[k] || k}="${htmlEsc(String(v))}"`;
    }
    if (VOID.has(tag)) return `<${tag}${attrs}/>`;
    const inner = props.dangerouslySetInnerHTML ? props.dangerouslySetInnerHTML.__html : this.render(props.children);
    return `<${tag}${attrs}>${inner}</${tag}>`;
  }

  /** Swap HTML `from` -> `to`; `from` must occur exactly once. */
  htmlReplaceOnce(from, to, label) {
    const n = this.pg.html.split(from).length - 1;
    if (n !== 1) throw new Error(`${label}: original HTML found ${n} times (renderer mismatch?)`);
    this.pg.html = this.pg.html.replace(from, () => to);
  }

  /** Replace an element in place in the flight tree and in the HTML. */
  replace(hit, next, label) {
    this.htmlReplaceOnce(this.render(hit.n), this.render(next), label);
    hit.n.splice(0, hit.n.length, ...next);
    hit.e.dirty = true;
    console.log("ok  " + label);
  }

  /** A lucide <svg> node copied from any page of the site (materialized there). */
  lucide(name, className) {
    for (const [, p] of this.site.pages) {
      if (!p.rows || !p.rows.some((r) => !r.t && r.text.includes(`lucide-${name}`))) continue;
      const t = p === this.pg ? this : new FlightTree(this.site, p);
      for (const e of t.entries) {
        let found = null;
        walk(e.v, (x) => {
          if (!found && x[1] === "svg" && new RegExp(`(^| )lucide-${name}( |$)`).test(cls(x))) found = x;
        });
        if (found) {
          const svg = t.materialize(found);
          svg[3].className = `lucide lucide-${name} ${className}`;
          return svg;
        }
      }
    }
    throw new Error("icon not found on site: " + name);
  }

  /** Write edited rows back to the page (call site.save() afterwards). */
  commit() {
    let any = false;
    for (const e of this.entries) {
      if (!e.dirty) continue;
      e.row.text = JSON.stringify(e.v) + (e.nl ? "\n" : "");
      any = true;
    }
    if (any) (this.pg.txtDirty = true), (this.pg.htmlDirty = true);
    return any;
  }
}

/** Throw if any class is missing from the page's compiled stylesheet(s). */
export function assertClassesExist(fs, path, root, pg, nodes, allow = /^$/) {
  const files = [...new Set([...pg.html.matchAll(/href="(\/_next\/static\/css\/[^"]+\.css)"/g)].map((m) => m[1]))];
  const css = files.map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n");
  const used = new Set();
  for (const n of nodes) walk(n, (x) => cls(x).split(/\s+/).filter(Boolean).forEach((c) => used.add(c)));
  const esc = (c) => c.replace(/[^a-zA-Z0-9_-]/g, (ch) => "\\" + ch).replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
  const missing = [...used].filter((c) => !allow.test(c) && !new RegExp("\\." + esc(c) + "(?![a-zA-Z0-9_\\\\-])").test(css));
  if (missing.length) throw new Error("CSS classes not in the compiled stylesheet: " + missing.join(" "));
  return used.size;
}
