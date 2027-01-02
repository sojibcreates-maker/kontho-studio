import { json } from "../../lib/gemini.js";
import { extVoices } from "../../lib/providers.js";
// POST /api/voices-ext { provider } + header x-ext-key → { voices:[{id,name,desc,g,lang}] }
export async function onRequestPost({ request }) {
  const key = request.headers.get("x-ext-key") || "";
  if (!key) return json({ error: "NO_EXT_KEY", message: "Add this provider's API key first." }, 401);
  let p; try { p = await request.json(); } catch { return json({ error: "BAD_JSON" }, 400); }
  try { return await extVoices(p, key); } catch (e) { return json({ error: "UPSTREAM", message: String(e.message || e).slice(0, 200) }, 502); }
}
