import { json, pickKey, gemini, findAudio, geminiError, guardSiteKey, MODELS } from "../../lib/gemini.js";

// POST /api/tts
// Single voice: { text, voice, style, model }
// Two-speaker turn batch: { turns:[{speaker,text,style}], speakers:[{speaker,voice}], model }
// Returns { audio: base64 raw PCM 16-bit LE mono 24kHz, sampleRate: 24000 }
export async function onRequestPost({ request, env }) {
  const k = pickKey(request, env);
  if (!k) return json({ error: "NO_KEY", message: "Add your free Gemini API key first." }, 401);
  const blocked = guardSiteKey(request, k); if (blocked) return blocked;

  let p;
  try { p = await request.json(); } catch { return json({ error: "BAD_JSON" }, 400); }
  const model = MODELS.includes(p.model) ? p.model : MODELS[0];
  const maxChars = k.own ? 8000 : 3000; // per request; the client splits long scripts into chunks

  let content, speech_config;
  if (Array.isArray(p.turns) && p.turns.length) {
    const total = p.turns.reduce((n, t) => n + String(t.text || "").length, 0);
    if (total > maxChars) return json({ error: "TOO_LONG", message: `Max ${maxChars} characters per request.` }, 413);
    content = p.turns.map((t) => ({
      type: "text",
      text: String(t.text),
      annotations: [{ type: "speech_metadata", speaker: String(t.speaker).slice(0, 60), ...(t.style ? { style: String(t.style).slice(0, 400) } : {}) }],
    }));
    speech_config = { speakers: (p.speakers || []).slice(0, 2).map((s) => ({ speaker: String(s.speaker), voice: String(s.voice) })) };
  } else {
    const text = String(p.text || "").trim();
    if (!text) return json({ error: "EMPTY" }, 400);
    if (text.length > maxChars) return json({ error: "TOO_LONG", message: `Max ${maxChars} characters per request.` }, 413);
    content = [{
      type: "text",
      text,
      ...(p.style ? { annotations: [{ type: "speech_metadata", style: String(p.style).slice(0, 400) }] } : {}),
    }];
    speech_config = [{ voice: String(p.voice || "Kore") }];
  }

  const r = await gemini("/interactions", k.key, {
    method: "POST",
    body: JSON.stringify({
      model,
      input: [{ type: "user_input", content }],
      response_format: { type: "audio", mime_type: "audio/l16", sample_rate: 24000 },
      generation_config: { speech_config },
    }),
  });
  if (!r.ok) return geminiError(r);
  const audio = findAudio(r.body);
  if (!audio) return json({ error: "NO_AUDIO", message: "Gemini returned no audio. Try again." }, 502);
  return json({ audio: audio.data, sampleRate: audio.sampleRate || 24000, mime: audio.mime || "audio/l16", model, ownKey: k.own });
}
