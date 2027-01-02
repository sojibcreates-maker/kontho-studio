// Bundles public/ into a single Cloudflare Worker (worker/_assets.js) so it can be deployed
// with `wrangler deploy -c wrangler.worker.toml` as well as with Cloudflare Pages.
// Binary files (PNG icons) are stored base64; text files as-is.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".json": "application/json", ".png": "image/png", ".ico": "image/x-icon", ".mp3": "audio/mpeg" };
const BINARY = new Set([".mp3", ".png", ".ico", ".jpg", ".jpeg", ".webp", ".woff2"]);
const files = {};
(function walk(dir, base = "") {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f); if (statSync(p).isDirectory()) { walk(p, base + "/" + f); continue; }
    if (f.startsWith("_")) continue;
    const ext = extname(f);
    files[base + "/" + f] = BINARY.has(ext)
      ? { type: TYPES[ext] || "application/octet-stream", b64: readFileSync(p).toString("base64") }
      : { type: TYPES[ext] || "application/octet-stream", body: readFileSync(p, "utf8") };
  }
})("public");
writeFileSync("worker/_assets.js", "export default " + JSON.stringify(files) + ";\n");
console.log("bundled", Object.keys(files).length, "files");
