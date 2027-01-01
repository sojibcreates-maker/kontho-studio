import { json, pickKey, gemini, errMsg } from "../../lib/gemini.js";

// GET /api/voices?search=&language_code=&gender=&type=&page_token=  -> Extended Voice Library + your designed voices
export async function onRequestGet({ request, env }) {
  const k = pickKey(request, env);
  if (!k) return json({ error: "NO_KEY" }, 401);
  const u = new URL(request.url);
  const q = new URLSearchParams();
  for (const name of ["search", "language_code", "gender", "type", "pitch", "page_token"]) {
    for (const v of u.searchParams.getAll(name)) if (v) q.append(name, v);
  }
  q.set("page_size", "60");
  const r = await gemini("/voices?" + q.toString(), k.key, { method: "GET" });
  if (!r.ok) return json({ error: "GEMINI", message: errMsg(r.body) }, 502);
  return json(r.body);
}

// POST /api/voices  { description, name, gender, language_code, base_voice? } -> Voice design / remix
export async function onRequestPost({ request, env }) {
  const k = pickKey(request, env);
  if (!k || !k.own) return json({ error: "NO_KEY", message: "Voice design needs your own Gemini key." }, 401);
  const p = await request.json().catch(() => ({}));
  const description = String(p.description || "").trim();
  if (description.length < 10) return json({ error: "SHORT", message: "Describe the voice in a sentence or two." }, 400);
  const prompted = { input: description.slice(0, 600) };
  if (p.base_voice) prompted.base_voice = String(p.base_voice);
  const voice = {
    model: "gemini-3.8-flash-tts",
    type: "prompted",
    display_name: String(p.name || "My voice").slice(0, 60),
    ...(p.gender ? { gender: String(p.gender) } : {}),
    language_code: String(p.language_code || "bn-BD"),
    prompted,
  };
  const r = await gemini("/voices", k.key, { method: "POST", body: JSON.stringify({ store: true, voice }) });
  if (!r.ok) return json({ error: "GEMINI", message: errMsg(r.body) }, 502);
  const b = r.body.voice || r.body;
  return json({ id: b.id || b.name, display_name: b.display_name, sample: b.sample_audio?.data || null });
}

// DELETE /api/voices?id=voice_...
export async function onRequestDelete({ request, env }) {
  const k = pickKey(request, env);
  if (!k || !k.own) return json({ error: "NO_KEY" }, 401);
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^voice_[\w-]+$/.test(id)) return json({ error: "BAD_ID" }, 400);
  const r = await gemini("/voices/" + id, k.key, { method: "DELETE" });
  if (!r.ok) return json({ error: "GEMINI", message: errMsg(r.body) }, 502);
  return json({ ok: true });
}
