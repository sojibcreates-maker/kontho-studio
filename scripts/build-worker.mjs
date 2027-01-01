// Bundles public/ into a single Cloudflare Worker (worker/_assets.js) so it can be deployed
// with `wrangler deploy` as well as with Cloudflare Pages.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".json": "application/json" };
const files = {};
(function walk(dir, base = "") {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f); if (statSync(p).isDirectory()) { walk(p, base + "/" + f); continue; }
    if (f.startsWith("_")) continue;
    files[base + "/" + f] = { type: TYPES[extname(f)] || "application/octet-stream", body: readFileSync(p, "utf8") };
  }
})("public");
writeFileSync("worker/_assets.js", "export default " + JSON.stringify(files) + ";\n");
console.log("bundled", Object.keys(files).length, "files");
