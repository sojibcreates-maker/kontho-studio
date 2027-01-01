import ASSETS from "./_assets.js";
import * as tts from "../functions/api/tts.js";
import * as voices from "../functions/api/voices.js";
import * as status from "../functions/api/status.js";
import * as analyze from "../functions/api/analyze.js";
const ROUTES = { "/api/tts": tts, "/api/voices": voices, "/api/status": status, "/api/analyze": analyze };
const SEC = { "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin" };
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const mod = ROUTES[url.pathname];
    if (mod) {
      const m = request.method[0] + request.method.slice(1).toLowerCase();
      const h = mod["onRequest" + m];
      if (!h) return new Response("Method not allowed", { status: 405 });
      return h({ request, env });
    }
    const a = ASSETS[url.pathname === "/" ? "/index.html" : url.pathname] || (url.pathname.includes(".") ? null : ASSETS["/index.html"]);
    if (!a) return new Response("Not found", { status: 404 });
    return new Response(a.body, { headers: { "content-type": a.type, "cache-control": a.type.startsWith("text/html") ? "no-cache" : "public, max-age=3600", ...SEC } });
  },
};
