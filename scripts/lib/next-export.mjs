/**
 * Helpers for editing a Next.js static export (public_html) in place.
 *
 * Each page's visible text lives in three places that must stay in sync,
 * otherwise React hydration either fails or silently restores the old text:
 *   1. index.html markup (server-rendered HTML)
 *   2. the RSC "flight" payload, stored in index.txt AND inlined in index.html
 *      as self.__next_f.push([1,"..."]) scripts (identical content)
 *   3. client-component JS chunks under _next/static/chunks
 *
 * Site loads everything, lets you edit, then save() writes:
 *   - index.txt rebuilt from rows (T-row byte lengths recomputed)
 *   - index.html with the flight scripts regenerated from index.txt
 *   - modified JS chunks under a new content hash, with every reference updated
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// ---------------------------------------------------------------- escaping
export const jsonInner = (s) => JSON.stringify(s).slice(1, -1);
export const htmlEsc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

// ---------------------------------------------------------------- flight rows
/** Split an RSC payload into rows; T rows keep their text separately. */
export function parseFlight(str) {
  const buf = Buffer.from(str, "utf8");
  const rows = [];
  let pos = 0;
  while (pos < buf.length) {
    const colon = buf.indexOf(0x3a, pos); // ':'
    if (colon === -1) throw new Error("flight: no colon at " + pos);
    const id = buf.toString("utf8", pos, colon);
    if (!/^[0-9a-f]*$/.test(id)) throw new Error(`flight: bad row id "${id.slice(0, 20)}" at ${pos}`);
    let p = colon + 1;
    if (buf[p] === 0x54 /* T */) {
      const comma = buf.indexOf(0x2c, p);
      const len = parseInt(buf.toString("utf8", p + 1, comma), 16);
      const text = buf.toString("utf8", comma + 1, comma + 1 + len);
      rows.push({ id, t: true, text });
      pos = comma + 1 + len;
    } else {
      const nl = buf.indexOf(0x0a, p);
      const end = nl === -1 ? buf.length : nl + 1;
      rows.push({ id, t: false, text: buf.toString("utf8", p, end) });
      pos = end;
    }
  }
  return rows;
}

export function serializeFlight(rows) {
  return rows
    .map((r) => (r.t ? `${r.id}:T${Buffer.byteLength(r.text, "utf8").toString(16)},${r.text}` : `${r.id}:${r.text}`))
    .join("");
}

// Some pages were rewritten with a space after the comma (`[1, "...`); accept both.
const PUSH_RE = /<script>self\.__next_f\.push\(\[1,\s*("(?:[^"\\]|\\.)*")\]\)<\/script>/g;
const scriptEsc = (s) =>
  JSON.stringify(s).replace(/[<>&\u2028\u2029]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));

// ---------------------------------------------------------------- site
export class Site {
  constructor(root) {
    this.root = path.resolve(root);
    this.pages = new Map(); // route -> { dir, html, rows, htmlDirty, txtDirty }
    this.chunks = new Map(); // rel path -> { file, src, dirty }
    this.log = [];
    this.load();
  }

  load() {
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) {
          if (p === path.join(this.root, "_next") || p === path.join(this.root, "out")) continue;
          walk(p);
        } else if (e.name === "index.html" || (d === this.root && e.name.endsWith(".html"))) {
          // index.html pages, plus standalone top-level pages such as 404.html
          const isIndex = e.name === "index.html";
          const txtFile = isIndex ? path.join(d, "index.txt") : null;
          const rel = path.relative(this.root, d).replace(/\\/g, "/");
          const route = isIndex ? (rel ? `/${rel}/` : "/") : `/${e.name}`;
          const html = fs.readFileSync(p, "utf8");
          const hasTxt = !!txtFile && fs.existsSync(txtFile);
          const inline = [...html.matchAll(PUSH_RE)].map((m) => JSON.parse(m[1])).join("");
          let txt = hasTxt ? fs.readFileSync(txtFile, "utf8") : inline || null;
          // Windows checkouts with core.autocrlf turn index.txt into CRLF; the repo (and the
          // inline payload) use LF, so treat a CRLF-only difference as identical.
          if (hasTxt && inline !== txt && txt.replace(/\r\n/g, "\n") === inline) txt = inline;
          if (hasTxt && inline !== txt) throw new Error(`${route}: inline flight differs from index.txt`);
          this.pages.set(route, {
            dir: d,
            htmlFile: p,
            txtFile: hasTxt ? txtFile : null,
            html,
            rows: txt ? parseFlight(txt) : null,
            htmlDirty: false,
            txtDirty: false,
          });
        }
      }
    };
    walk(this.root);
    const cdir = path.join(this.root, "_next/static/chunks");
    const walkJs = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) walkJs(p);
        else if (e.name.endsWith(".js")) {
          this.chunks.set(path.relative(cdir, p).replace(/\\/g, "/"), { file: p, src: fs.readFileSync(p, "utf8"), dirty: false });
        }
      }
    };
    walkJs(cdir);
  }

  page(route) {
    const p = this.pages.get(route);
    if (!p) throw new Error("No page " + route);
    return p;
  }

  /** Pages matching a filter: undefined = all, string route, RegExp, array, or fn. */
  selectPages(filter) {
    const all = [...this.pages.entries()];
    if (!filter) return all;
    const test = (r) =>
      typeof filter === "function" ? filter(r) : filter instanceof RegExp ? filter.test(r) : Array.isArray(filter) ? filter.includes(r) : r === filter;
    return all.filter(([r]) => test(r));
  }

  /** Chunk files whose relative path matches. */
  selectChunks(filter) {
    const all = [...this.chunks.entries()];
    if (!filter) return all;
    const test = (r) => (filter instanceof RegExp ? filter.test(r) : typeof filter === "function" ? filter(r) : r === filter);
    return all.filter(([r]) => test(r));
  }

  /**
   * Replace a piece of plain text everywhere it is rendered: HTML markup
   * (React-escaped), JSON-LD, the flight payload (JSON-escaped, also double-
   * escaped inside JSON-LD strings) and client JS string literals.
   *
   * opts.pages / opts.chunks restrict scope; opts.expect = minimum total (default 1);
   * opts.html = false to skip HTML markup (e.g. when only data changes).
   */
  text(from, to, opts = {}) {
    if (from === to) return;
    const variants = uniquePairs([
      [jsonInner(from), jsonInner(to)],
      [jsonInner(jsonInner(from)), jsonInner(jsonInner(to))],
      [from, to],
      [htmlEsc(from), htmlEsc(to)],
    ]);
    const counts = { html: 0, txt: 0, js: 0 };
    for (const [, pg] of this.selectPages(opts.pages)) {
      if (opts.html !== false) {
        const { body, restore } = splitFlightScripts(pg.html);
        let out = body;
        for (const [a, b] of variants) out = countReplace(out, a, b, (n) => (counts.html += n));
        if (out !== body) (pg.html = restore(out)), (pg.htmlDirty = true);
      }
      if (pg.rows && opts.txt !== false) {
        for (const row of pg.rows) {
          let out = row.text;
          for (const [a, b] of variants) out = countReplace(out, a, b, (n) => (counts.txt += n));
          if (out !== row.text) (row.text = out), (pg.txtDirty = true);
        }
      }
    }
    if (opts.js !== false) {
      for (const [, ch] of this.selectChunks(opts.chunks)) {
        let out = ch.src;
        for (const [a, b] of variants) out = countReplace(out, a, b, (n) => (counts.js += n));
        if (out !== ch.src) (ch.src = out), (ch.dirty = true);
      }
    }
    this.record(opts.label || `text: ${short(from)} → ${short(to)}`, counts, opts.expect ?? 1);
    return counts;
  }

  /** Raw regex/string replace in HTML markup (flight scripts excluded). */
  html(find, repl, opts = {}) {
    const counts = { html: 0, txt: 0, js: 0 };
    for (const [, pg] of this.selectPages(opts.pages)) {
      const { body, restore } = splitFlightScripts(pg.html);
      const out = countReplace(body, find, repl, (n) => (counts.html += n));
      if (out !== body) (pg.html = restore(out)), (pg.htmlDirty = true);
    }
    this.record(opts.label || `html: ${short(String(find))}`, counts, opts.expect ?? 1);
    return counts;
  }

  /** Raw regex/string replace in flight rows (index.txt + inline payload). */
  flight(find, repl, opts = {}) {
    const counts = { html: 0, txt: 0, js: 0 };
    for (const [, pg] of this.selectPages(opts.pages)) {
      if (!pg.rows) continue;
      for (const row of pg.rows) {
        const out = countReplace(row.text, find, repl, (n) => (counts.txt += n));
        if (out !== row.text) (row.text = out), (pg.txtDirty = true);
      }
    }
    this.record(opts.label || `flight: ${short(String(find))}`, counts, opts.expect ?? 1);
    return counts;
  }

  /** Raw regex/string replace in JS chunks. */
  js(find, repl, opts = {}) {
    const counts = { html: 0, txt: 0, js: 0 };
    for (const [, ch] of this.selectChunks(opts.chunks)) {
      const out = countReplace(ch.src, find, repl, (n) => (counts.js += n));
      if (out !== ch.src) (ch.src = out), (ch.dirty = true);
    }
    this.record(opts.label || `js: ${short(String(find))}`, counts, opts.expect ?? 1);
    return counts;
  }

  /**
   * Transform JSON-LD blocks. fn(data, route) mutates/returns the parsed value;
   * it is re-serialised in both the HTML <script type="application/ld+json">
   * and the flight payload's dangerouslySetInnerHTML string.
   */
  jsonld(fn, opts = {}) {
    const counts = { html: 0, txt: 0, js: 0 };
    const apply = (raw, route) => {
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        return null;
      }
      const before = JSON.stringify(data);
      const out = fn(data, route) ?? data;
      const after = JSON.stringify(out);
      return after === before ? null : after;
    };
    for (const [route, pg] of this.selectPages(opts.pages)) {
      const { body, restore } = splitFlightScripts(pg.html);
      const out = body.replace(/(<script type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (m, a, raw, c) => {
        const r = apply(raw, route);
        return r === null ? m : (counts.html++, a + r + c);
      });
      if (out !== body) (pg.html = restore(out)), (pg.htmlDirty = true);
      if (!pg.rows) continue;
      for (const row of pg.rows) {
        if (row.t) {
          // Long JSON-LD strings are emitted as T rows and referenced by "$id".
          if (/^\s*[[{]/.test(row.text) && row.text.includes("schema.org")) {
            const r = apply(row.text, route);
            if (r !== null) (row.text = r), counts.txt++, (pg.txtDirty = true);
          }
          continue;
        }
        const o = row.text.replace(/"__html":"((?:[^"\\]|\\.)*)"/g, (m, inner) => {
          const raw = JSON.parse(`"${inner}"`);
          if (!raw.includes("schema.org")) return m;
          const r = apply(raw, route);
          return r === null ? m : (counts.txt++, `"__html":${JSON.stringify(r)}`);
        });
        if (o !== row.text) (row.text = o), (pg.txtDirty = true);
      }
    }
    this.record(opts.label || "jsonld", counts, opts.expect ?? 1);
    return counts;
  }

  record(label, counts, expect) {
    const total = counts.html + counts.txt + counts.js;
    const ok = typeof expect === "function" ? expect(counts) : total >= expect;
    this.log.push({ label, ...counts, ok });
    if (!ok) throw new Error(`Expectation failed for "${label}": ${JSON.stringify(counts)}`);
  }

  report() {
    for (const l of this.log) console.log(`${l.ok ? "ok " : "!! "} html=${l.html} txt=${l.txt} js=${l.js}  ${l.label}`);
  }

  save() {
    let pagesWritten = 0;
    // 1. Chunks: write under new hash, delete old file.
    const renames = [];
    for (const [rel, ch] of this.chunks) {
      if (!ch.dirty) continue;
      const m = path.basename(ch.file).match(/^(.*)-([0-9a-f]{16})\.js$/);
      if (!m) throw new Error("Unexpected chunk name " + rel);
      const newHash = createHash("sha256").update(ch.src).digest("hex").slice(0, 16);
      const newFile = path.join(path.dirname(ch.file), `${m[1]}-${newHash}.js`);
      fs.writeFileSync(newFile, ch.src);
      execFileSync(process.execPath, ["--check", newFile]);
      if (newFile !== ch.file) fs.unlinkSync(ch.file);
      renames.push([m[2], newHash]);
    }
    // 2. Pages.
    for (const [route, pg] of this.pages) {
      let flight = pg.rows ? serializeFlight(pg.rows) : null;
      let html = pg.html;
      let dirtyHtml = pg.htmlDirty;
      let dirtyTxt = pg.txtDirty;
      for (const [a, b] of renames) {
        if (flight && flight.includes(a)) (flight = flight.split(a).join(b)), (dirtyTxt = true);
        if (html.includes(a)) (html = html.split(a).join(b)), (dirtyHtml = true);
      }
      if (dirtyTxt) {
        // Regenerate inline flight scripts from the (edited) payload.
        let first = true;
        html = html.replace(PUSH_RE, () => {
          if (!first) return "";
          first = false;
          return `<script>self.__next_f.push([1,${scriptEsc(flight)}])</script>`;
        });
        if (first) throw new Error(route + ": no flight scripts found");
        if (pg.txtFile) fs.writeFileSync(pg.txtFile, flight);
        dirtyHtml = true;
      }
      if (dirtyHtml) fs.writeFileSync(pg.htmlFile, html), pagesWritten++;
    }
    console.log(`Saved: ${renames.length} chunks renamed, ${pagesWritten} pages written.`);
    return renames;
  }
}

// ---------------------------------------------------------------- utils
function uniquePairs(pairs) {
  const seen = new Set();
  return pairs.filter(([a]) => (seen.has(a) ? false : (seen.add(a), true)));
}

function countReplace(src, find, repl, add) {
  if (typeof find === "string") {
    if (!find) return src;
    const parts = src.split(find);
    if (parts.length > 1) add(parts.length - 1);
    return typeof repl === "function" ? parts.reduce((acc, p, i) => (i ? acc + repl(find) + p : p), "") : parts.join(repl);
  }
  const re = new RegExp(find.source, find.flags.includes("g") ? find.flags : find.flags + "g");
  let n = 0;
  const out = src.replace(re, (...a) => (n++, typeof repl === "function" ? repl(...a) : a[0].replace(new RegExp(find.source, find.flags.replace("g", "")), repl)));
  if (n) add(n);
  return out;
}

/** Hide flight push scripts from markup edits; restore afterwards. */
function splitFlightScripts(html) {
  const saved = [];
  const body = html.replace(PUSH_RE, (m) => (saved.push(m), `\u0000F${saved.length - 1}\u0000`));
  return { body, restore: (s) => s.replace(/\u0000F(\d+)\u0000/g, (_, i) => saved[+i]) };
}

const short = (s) => (s.length > 60 ? s.slice(0, 57) + "…" : s).replace(/\n/g, " ");
