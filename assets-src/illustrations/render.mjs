// Renders illustration specs to WebP (1200x900 and 640x480).
//   node assets-src/illustrations/render.mjs [name ...]     (default: all specs)
// Output: assets-src/hero-images/<name>-1200.webp and <name>-640.webp
// Needs Google Chrome (or Edge) and ffmpeg on PATH.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(DIR, "../hero-images");
const engineSrc = fs.readFileSync(path.join(DIR, "engine.js"), "utf8");
new Function(engineSrc)(); // defines globalThis.DQIllustration
const { SPECS } = await import(pathToFileURL(path.join(DIR, "specs.mjs")).href);

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => fs.existsSync(p));
if (!CHROME) throw new Error("Chrome/Edge not found");

const want = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dq-ill-"));
let n = 0;
for (const [name, spec] of Object.entries(SPECS)) {
  if (want.length && !want.includes(name)) continue;
  const svg = globalThis.DQIllustration.render(spec);
  const html = path.join(tmp, `${name}.html`);
  fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#050816}svg{display:block}</style></head><body>${svg}</body></html>`);
  const png = path.join(tmp, `${name}.png`);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1200,900", `--screenshot=${png}`, pathToFileURL(html).href], { stdio: "ignore" });
  if (!process.env.PREVIEW) for (const w of [1200, 640]) {
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", png, "-vf", `scale=${w}:-2:flags=lanczos`,
      "-c:v", "libwebp", "-quality", "86", path.join(OUT, `${name}-${w}.webp`)]);
  }
  fs.mkdirSync(path.join(DIR, "preview"), { recursive: true });
  fs.copyFileSync(png, path.join(DIR, "preview", `${name}.png`));
  n++;
}
console.log(`rendered ${n} illustration(s) -> ${OUT}`);
console.log(`previews: ${path.join(DIR, "preview")}`);
