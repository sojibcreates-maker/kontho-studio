import { json, pickKey, gemini, errMsg, guardSiteKey } from "../../lib/gemini.js";
// GET /api/status -> checks whether Google accepts the key (lists models; does NOT prove
// TTS access or remaining quota — the UI labels it that way). Spends no TTS quota.
export async function onRequestGet({ request, env }) {
  const k = pickKey(request, env);
  if (!k) return json({ ok: false, siteKey: false, own: false });
  const blocked = guardSiteKey(request, k); if (blocked) return blocked;
  const r = await gemini("/models?page_size=1", k.key, { method: "GET" });
  return json({ ok: r.ok, own: k.own, siteKey: !!env.GEMINI_API_KEY, status: r.status, message: r.ok ? "OK" : errMsg(r.body) });
}
