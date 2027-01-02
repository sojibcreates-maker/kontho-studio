// Shared helpers for Kontho Studio API (Cloudflare Worker / Pages Functions)
export const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
export const MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"];

// Security headers, shared by the Worker static route (Pages uses public/_headers — keep in sync).
export const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
export const SEC_HEADERS = {
  "content-security-policy": CSP,
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "x-frame-options": "DENY",
};

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SEC_HEADERS },
  });
}

// The user's own key travels in a header on each request (through this Worker) and is never stored server-side.
// WARNING: if the site owner sets GEMINI_API_KEY, visitors without a key spend the owner's quota.
// Do not enable it without the rate limit below (and ideally a real limiter / Turnstile in front).
export function pickKey(request, env) {
  const k = request.headers.get("x-user-key");
  if (k && k.trim()) return { key: k.trim(), own: true };
  if (env.GEMINI_API_KEY) return { key: env.GEMINI_API_KEY, own: false };
  return null;
}

// Best-effort per-IP rate limit for site-key (non-BYOK) traffic only. In-memory per isolate:
// not a hard guarantee, but stops casual quota draining. Own-key requests are never limited here.
const RL = new Map(); // ip -> {n, reset}
export function siteKeyRateLimited(request, limit = 30, windowMs = 60000) {
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
  const now = Date.now();
  let e = RL.get(ip);
  if (!e || now > e.reset) { e = { n: 0, reset: now + windowMs }; RL.set(ip, e); }
  if (RL.size > 5000) RL.clear(); // bound memory
  return ++e.n > limit;
}
export function guardSiteKey(request, k) {
  // Returns an error Response if this is site-key traffic that should be refused, else null.
  if (!k || k.own) return null;
  const origin = request.headers.get("origin");
  if (origin) { try { if (new URL(origin).host !== new URL(request.url).host) return json({ error: "FORBIDDEN", message: "Cross-site use of the site key is not allowed." }, 403); } catch { return json({ error: "FORBIDDEN" }, 403); } }
  if (siteKeyRateLimited(request)) return json({ error: "RATE_LIMIT", message: "Too many requests. Add your own free Gemini key in Settings." }, 429);
  return null;
}

// Walk a Gemini response and return the last audio block, tolerating the shapes the
// Interactions / generateContent APIs have used: {type:"audio",data}, {inlineData:{data,mimeType}},
// {inline_data:{data,mime_type}}, {output_audio:{data,...}}. Returns {data, mime, sampleRate} or null.
export function findAudio(obj) {
  let found = null;
  const rateOf = (o, mime) => {
    const r = o.sample_rate || o.sampleRate || o.rate;
    if (Number(r) > 0) return Number(r);
    const m = /rate=(\d+)/.exec(mime || "");
    return m ? Number(m[1]) : null;
  };
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) return o.forEach(walk);
    const inline = o.inlineData || o.inline_data;
    if (inline && typeof inline.data === "string") {
      const mime = inline.mimeType || inline.mime_type || "";
      if (!mime || mime.startsWith("audio")) found = { data: inline.data, mime, sampleRate: rateOf(inline, mime) };
    } else if (o.output_audio && typeof o.output_audio.data === "string") {
      const mime = o.output_audio.mime_type || o.output_audio.mimeType || "";
      found = { data: o.output_audio.data, mime, sampleRate: rateOf(o.output_audio, mime) };
    } else if (o.type === "audio" && typeof o.data === "string") {
      const mime = o.mime_type || o.mimeType || "";
      found = { data: o.data, mime, sampleRate: rateOf(o, mime) };
    }
    for (const v of Object.values(o)) if (v && typeof v === "object") walk(v);
  };
  walk(obj);
  return found;
}

export async function gemini(path, key, init = {}) {
  let r;
  try {
    r = await fetch(GEMINI + path, {
      ...init,
      signal: init.signal || AbortSignal.timeout(60000),
      headers: { "x-goog-api-key": key, "content-type": "application/json", ...(init.headers || {}) },
    });
  } catch (e) {
    const timeout = e && (e.name === "TimeoutError" || e.name === "AbortError");
    return { ok: false, status: timeout ? 504 : 502, body: { error: { message: timeout ? "Gemini took too long to answer. Try again." : "Could not reach Gemini. Try again." } } };
  }
  const text = await r.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  return { ok: r.ok, status: r.status, body };
}

export function errMsg(body) {
  if (Array.isArray(body)) body = body[0];
  return body?.error?.message || body?.raw?.slice(0, 300) || "Unknown error from Gemini";
}

// Map a Gemini failure to our response: pass 4xx through (bad key/voice/model must not be
// retried as if it were a server error), keep 429, collapse other 5xx to 502.
export function geminiError(r) {
  const status = r.status === 429 || (r.status >= 400 && r.status < 500) ? r.status : 502;
  return json({ error: status === 401 || status === 403 ? "BAD_KEY" : "GEMINI", status: r.status, message: errMsg(r.body) }, status);
}
