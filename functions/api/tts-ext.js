import { json } from "../../lib/gemini.js";
import { extTTS } from "../../lib/providers.js";
// POST /api/tts-ext  { provider: cartesia|elevenlabs|custom, voice, text, model, speed, language, baseUrl, format }
// header x-ext-key: the visitor's own provider key (never stored)
export async function onRequestPost({ request }) {
  const key = request.headers.get("x-ext-key") || "";
  let p; try { p = await request.json(); } catch { return json({ error: "BAD_JSON" }, 400); }
  if (!key && p.provider !== "custom") return json({ error: "NO_EXT_KEY", message: "Add this provider's API key in Settings." }, 401);
  try { return await extTTS(p, key); } catch (e) { return json({ error: "UPSTREAM", message: String(e.message || e).slice(0, 200) }, 502); }
}
