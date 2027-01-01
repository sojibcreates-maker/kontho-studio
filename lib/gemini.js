// Shared helpers for Kontho Studio API (Cloudflare Pages Functions)
export const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
export const MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"];

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

// The user's own key travels in a header on each request and is never stored server-side.
// If the site owner sets GEMINI_API_KEY, it is used as a fallback for visitors without a key.
export function pickKey(request, env) {
  const k = request.headers.get("x-user-key");
  if (k && k.trim().length > 20) return { key: k.trim(), own: true };
  if (env.GEMINI_API_KEY) return { key: env.GEMINI_API_KEY, own: false };
  return null;
}

export function findAudio(obj) {
  // Walk the Interactions response and return the last base64 audio block.
  let found = null;
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) return o.forEach(walk);
    if (o.type === "audio" && typeof o.data === "string") found = o.data;
    for (const v of Object.values(o)) if (v && typeof v === "object") walk(v);
  };
  walk(obj);
  return found;
}

export async function gemini(path, key, init = {}) {
  const r = await fetch(GEMINI + path, {
    ...init,
    headers: { "x-goog-api-key": key, "content-type": "application/json", ...(init.headers || {}) },
  });
  const text = await r.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  return { ok: r.ok, status: r.status, body };
}

export function errMsg(body) {
  if (Array.isArray(body)) body = body[0];
  return body?.error?.message || body?.raw?.slice(0, 300) || "Unknown error from Gemini";
}
