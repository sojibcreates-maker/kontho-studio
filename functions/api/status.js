import { json, pickKey, gemini, errMsg } from "../../lib/gemini.js";
// GET /api/status -> checks whether a key works (own key header, or the site key)
export async function onRequestGet({ request, env }) {
  const k = pickKey(request, env);
  if (!k) return json({ ok: false, siteKey: false, own: false });
  const r = await gemini("/models?page_size=1", k.key, { method: "GET" });
  return json({ ok: r.ok, own: k.own, siteKey: !!env.GEMINI_API_KEY, message: r.ok ? "OK" : errMsg(r.body) });
}
