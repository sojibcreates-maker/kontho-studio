import ASSETS from "./_assets.js";
import * as tts from "../functions/api/tts.js";
import * as voices from "../functions/api/voices.js";
import * as status from "../functions/api/status.js";
import * as analyze from "../functions/api/analyze.js";
import * as ttsExt from "../functions/api/tts-ext.js";
import * as voicesExt from "../functions/api/voices-ext.js";
import { SEC_HEADERS, json } from "../lib/gemini.js";
const ROUTES = { "/api/tts": tts, "/api/voices": voices, "/api/status": status, "/api/analyze": analyze, "/api/tts-ext": ttsExt, "/api/voices-ext": voicesExt };
const b64ToBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const mod = ROUTES[url.pathname];
    if (mod) {
      const m = request.method[0] + request.method.slice(1).toLowerCase();
      const h = mod["onRequest" + m];
      if (!h) return json({ error: "METHOD_NOT_ALLOWED" }, 405);
      return h({ request, env });
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "NOT_FOUND" }, 404);
    const a = ASSETS[url.pathname === "/" ? "/index.html" : url.pathname] || (url.pathname.includes(".") ? null : ASSETS["/index.html"]);
    if (!a) return new Response("Not found", { status: 404, headers: SEC_HEADERS });
    const noCache = a.type.startsWith("text/html") || url.pathname === "/sw.js";
    return new Response(a.b64 ? b64ToBytes(a.b64) : a.body, {
      headers: { "content-type": a.type, "cache-control": noCache ? "no-cache" : "public, max-age=3600", ...SEC_HEADERS },
    });
  },
};
