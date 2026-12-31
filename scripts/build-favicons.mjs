#!/usr/bin/env node
/**
 * Favicons from the speech-bubble mark in public_html/header-logo.png (left part of the logo):
 *   icon.svg (every page links /icon.svg; embeds a 96px PNG), favicon.ico (16/32/48),
 *   apple-touch-icon.png (180px on a dark tile; iOS requests it automatically).
 * Cropping/scaling runs in headless Chrome (canvas), so no image library is needed.
 * Usage: node scripts/build-favicons.mjs [public_html]
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(process.argv[2] || "public_html");
const LOGO = fs.readFileSync(path.join(ROOT, "header-logo.png")).toString("base64");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9343;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "fav-chrome-"));
const proc = spawn(CHROME, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let out;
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
  const expr = `(async () => {
    const img = new Image(); img.src = "data:image/png;base64,${LOGO}"; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const { data, width, height } = g.getImageData(0, 0, c.width, c.height);
    // The mark is the first opaque column run from the left; the wordmark starts after a transparent gap.
    const colHas = (x) => { for (let y = 0; y < height; y++) if (data[(y * width + x) * 4 + 3] > 8) return true; return false; };
    let x0 = 0; while (!colHas(x0)) x0++;
    let x1 = x0; while (x1 < width && colHas(x1)) x1++;
    let y0 = height, y1 = 0;
    for (let y = 0; y < height; y++) for (let x = x0; x < x1; x++) if (data[(y * width + x) * 4 + 3] > 8) { y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    const bw = x1 - x0, bh = y1 - y0;
    const make = (size, pad, bg) => {
      const k = document.createElement("canvas"); k.width = k.height = size;
      const q = k.getContext("2d"); q.imageSmoothingQuality = "high";
      if (bg) { q.fillStyle = bg; q.fillRect(0, 0, size, size); }
      const inner = size * (1 - 2 * pad), s = inner / Math.max(bw, bh);
      q.drawImage(img, x0, y0, bw, bh, (size - bw * s) / 2, (size - bh * s) / 2, bw * s, bh * s);
      return k.toDataURL("image/png").split(",")[1];
    };
    return { box: [x0, y0, bw, bh],
      p16: make(16, 0, null), p32: make(32, 0, null), p48: make(48, 0.02, null),
      svg: make(96, 0.02, null),
      apple: make(180, 0.16, "#020617") };
  })()`;
  out = (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result.result.value;
  ws.close();
} finally {
  proc.kill();
}
const buf = (b64) => Buffer.from(b64, "base64");
console.log("mark box in header-logo.png:", out.box.join(","));

// favicon.ico with PNG-compressed entries (supported by every current browser)
const entries = [[16, buf(out.p16)], [32, buf(out.p32)], [48, buf(out.p48)]];
const head = Buffer.alloc(6 + 16 * entries.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(entries.length, 4);
let offset = head.length;
entries.forEach(([size, png], i) => {
  const o = 6 + 16 * i;
  head.writeUInt8(size, o); head.writeUInt8(size, o + 1); head.writeUInt8(0, o + 2); head.writeUInt8(0, o + 3);
  head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(png.length, o + 8); head.writeUInt32LE(offset, o + 12);
  offset += png.length;
});
const write = (name, data) => { fs.writeFileSync(path.join(ROOT, name), data); console.log(`${name}  ${(data.length / 1024).toFixed(1)} KB`); };
write("favicon.ico", Buffer.concat([head, ...entries.map((e) => e[1])]));
write("icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 96 96" width="96" height="96"><image width="96" height="96" xlink:href="data:image/png;base64,${out.svg}"/></svg>\n`);
write("apple-touch-icon.png", buf(out.apple));
