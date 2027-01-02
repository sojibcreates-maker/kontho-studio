// Other TTS providers (bring-your-own-key). Keys arrive per request in `x-ext-key`
// and are never stored or logged. Every provider returns raw PCM 16-bit LE mono 24 kHz
// where it can, or a WAV/MP3 the browser decodes.
import { json } from "./gemini.js";

const CARTESIA_VERSION = "2026-08-14";
const CT_MODELS = ["sonic-3.6", "sonic-3.5", "sonic-3", "sonic-latest"];
const EL_MODELS = ["eleven_v3", "eleven_multilingual_v2", "eleven_flash_v2_5", "eleven_turbo_v2_5"];

function bytesToB64(buf) {
  const u = new Uint8Array(buf); let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
async function upstreamError(r, name) {
  let msg = ""; try { const t = await r.text(); try { const j = JSON.parse(t); msg = j.detail?.message || j.detail?.status || (typeof j.detail === "string" ? j.detail : "") || j.error?.message || j.message || j.error || t; } catch { msg = t; } } catch {}
  msg = String(msg || "").slice(0, 300);
  if (r.status === 401 || r.status === 403) return json({ error: "BAD_EXT_KEY", message: `${name} key টা গ্রহণ করেনি। ${msg}`.trim() }, 401);
  if (r.status === 429) return json({ error: "RATE_LIMIT", message: `${name}: সীমা শেষ/বেশি অনুরোধ। ${msg}`.trim() }, 429);
  return json({ error: "UPSTREAM", message: `${name} (${r.status}): ${msg}` }, r.status >= 500 ? 502 : 400);
}
// Only public https endpoints for the custom provider.
export function safeBase(u) {
  let url; try { url = new URL(String(u || "")); } catch { return null; }
  if (url.protocol !== "https:") return null;
  const h = url.hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^(10|127|0|169\.254|192\.168)\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || h.includes(":")) return null;
  return url.toString().replace(/\/+$/, "");
}

export async function extTTS(p, key) {
  const text = String(p.text || "").trim();
  if (!text) return json({ error: "EMPTY" }, 400);
  if (text.length > 5000) return json({ error: "TOO_LONG", message: "Max 5000 characters per request." }, 413);
  const voice = String(p.voice || "").slice(0, 200);
  if (!voice) return json({ error: "NO_VOICE" }, 400);
  const speed = Math.min(1.5, Math.max(0.6, Number(p.speed) || 1));

  if (p.provider === "cartesia") {
    const model = CT_MODELS.includes(p.model) ? p.model : CT_MODELS[0];
    const r = await fetch("https://api.cartesia.ai/tts/bytes", {
      method: "POST",
      headers: { authorization: "Bearer " + key, "cartesia-version": CARTESIA_VERSION, "content-type": "application/json" },
      body: JSON.stringify({
        model_id: model, transcript: text, voice,
        output_format: { container: "raw", encoding: "pcm_s16le", sample_rate: 24000 },
        language: String(p.language || "bn").slice(0, 10),
        ...(model.startsWith("sonic-3") ? { generation_config: { speed, volume: 1 } } : {}),
      }),
    });
    if (!r.ok) return upstreamError(r, "Cartesia");
    return json({ audio: bytesToB64(await r.arrayBuffer()), mime: "audio/l16", sampleRate: 24000, model });
  }

  if (p.provider === "elevenlabs") {
    const model = EL_MODELS.includes(p.model) ? p.model : EL_MODELS[0];
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=pcm_24000`, {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json", accept: "audio/*" },
      body: JSON.stringify({
        text, model_id: model,
        ...(model !== "eleven_multilingual_v2" ? { language_code: String(p.language || "bn").slice(0, 10) } : {}),
        voice_settings: { stability: model === "eleven_v3" ? 0.5 : 0.45, similarity_boost: 0.75, speed },
      }),
    });
    if (!r.ok) return upstreamError(r, "ElevenLabs");
    return json({ audio: bytesToB64(await r.arrayBuffer()), mime: "audio/l16", sampleRate: 24000, model });
  }

  if (p.provider === "custom") {
    const base = safeBase(p.baseUrl);
    if (!base) return json({ error: "BAD_URL", message: "Base URL must be a public https:// address." }, 400);
    const fmt = ["pcm", "wav", "mp3"].includes(p.format) ? p.format : "mp3";
    const r = await fetch(base + "/audio/speech", {
      method: "POST",
      headers: { ...(key ? { authorization: "Bearer " + key } : {}), "content-type": "application/json" },
      body: JSON.stringify({ model: String(p.model || "tts-1").slice(0, 100), input: text, voice, response_format: fmt, speed, ...(p.instructions ? { instructions: String(p.instructions).slice(0, 400) } : {}) }),
    });
    if (!r.ok) return upstreamError(r, "Custom API");
    const mime = fmt === "pcm" ? "audio/l16" : fmt === "wav" ? "audio/wav" : "audio/mpeg";
    return json({ audio: bytesToB64(await r.arrayBuffer()), mime, sampleRate: 24000, model: p.model });
  }
  return json({ error: "BAD_PROVIDER" }, 400);
}

export async function extVoices(p, key) {
  if (p.provider === "cartesia") {
    const out = []; let after = "";
    for (let page = 0; page < 5; page++) {
      const u = new URL("https://api.cartesia.ai/voices"); u.searchParams.set("limit", "100"); if (after) u.searchParams.set("starting_after", after);
      const r = await fetch(u, { headers: { authorization: "Bearer " + key, "cartesia-version": CARTESIA_VERSION } });
      if (!r.ok) return upstreamError(r, "Cartesia");
      const j = await r.json(); const data = Array.isArray(j) ? j : j.data || [];
      for (const v of data) out.push({ id: v.id, name: v.name, desc: String(v.description || "").slice(0, 120), g: v.gender || "", lang: v.language || "" });
      if (!j.has_more || !data.length) break; after = data[data.length - 1].id;
    }
    return json({ voices: out });
  }
  if (p.provider === "elevenlabs") {
    const out = []; let token = "";
    for (let page = 0; page < 5; page++) {
      const u = new URL("https://api.elevenlabs.io/v2/voices"); u.searchParams.set("page_size", "100"); if (token) u.searchParams.set("next_page_token", token);
      const r = await fetch(u, { headers: { "xi-api-key": key } });
      if (!r.ok) return upstreamError(r, "ElevenLabs");
      const j = await r.json();
      for (const v of j.voices || []) out.push({ id: v.voice_id, name: v.name, desc: [v.labels?.accent, v.labels?.age, v.labels?.descriptive || v.labels?.description, v.labels?.use_case].filter(Boolean).join(" · ").slice(0, 120), g: v.labels?.gender || "", lang: v.labels?.language || "" });
      if (!j.has_more || !j.next_page_token) break; token = j.next_page_token;
    }
    return json({ voices: out });
  }
  return json({ error: "BAD_PROVIDER" }, 400);
}
