import { json, pickKey, gemini, errMsg, geminiError, guardSiteKey } from "../../lib/gemini.js";

// POST /api/analyze { text } -> AI detects characters and splits a free-form script/story into speaker lines.
const TRAITS = ["Bright", "Upbeat", "Informative", "Firm", "Excitable", "Youthful", "Breezy", "Easy-going", "Breathy", "Clear", "Smooth", "Gravelly", "Soft", "Even", "Mature", "Forward", "Friendly", "Casual", "Gentle", "Lively", "Knowledgeable", "Warm"];
const MODELS = ["gemini-flash-latest", "gemini-helium", "gemini-4-neon"];
const PROMPT = `You are a casting director for an audio drama. Read the script or story below (usually Bangla) and return JSON only.
Rules:
- If the text starts with a cast list ("চরিত্র তালিকা:" with "Name — description" lines) followed by "স্ক্রিপ্ট:", use the descriptions for gender/age/role and do NOT speak the cast list; only the part after "স্ক্রিপ্ট:" becomes lines. Lines written as "Name (mood): text" mean that speaker with that emotion.
- Identify every speaking character. If there is narration (text outside dialogue), add a character named exactly "কথক" (narrator).
- Split the whole text, in order, into lines. Each line is spoken by ONE character. Narration goes to "কথক". Dialogue goes to the character who says it (infer from context like "বলল রহিম", "—মা বললেন").
- Keep each line's words verbatim from the source (only remove surrounding quote marks, dashes and speaker labels). Do not translate, summarize or skip anything.
- For each character give: name (as written), gender ("female" | "male"), age ("child" | "young" | "adult" | "old"), role (2-4 Bangla words, e.g. "রাগী বাবা"), traits (1-2 from this list: ${TRAITS.join(", ")}), style (short English delivery direction, e.g. "calm and wise").
- For each line give emotion: a short English delivery direction for that line only (e.g. "angry", "whispering", "excited"), or "" if neutral.
Return: {"characters":[{"name","gender","age","role","traits":[],"style"}],"lines":[{"speaker","text","emotion"}]}

SCRIPT:
`;

export async function onRequestPost({ request, env }) {
  const k = pickKey(request, env);
  if (!k) return json({ error: "NO_KEY", message: "Add your free Gemini API key first." }, 401);
  const blocked = guardSiteKey(request, k); if (blocked) return blocked;
  const p = await request.json().catch(() => ({}));
  const text = String(p.text || "").trim();
  if (text.length < 10) return json({ error: "EMPTY", message: "Paste a script first." }, 400);
  if (text.length > 12000) return json({ error: "TOO_LONG", message: "Max 12,000 characters at a time. Split the script into parts." }, 413);
  let last = "";
  for (const model of MODELS) {
    const r = await gemini(`/models/${model}:generateContent`, k.key, {
      method: "POST",
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: PROMPT + text }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
    });
    if (!r.ok) { last = errMsg(r.body); if (r.status === 404) continue; return geminiError(r); }
    const out = (r.body.candidates?.[0]?.content?.parts || []).map((x) => x.text || "").join("");
    try {
      const data = JSON.parse(out.replace(/^```json\s*|```$/g, ""));
      if (!Array.isArray(data.characters) || !Array.isArray(data.lines)) throw new Error("shape");
      return json({ ...data, model });
    } catch { return json({ error: "BAD_AI_ANSWER", message: "AI returned an unreadable answer. Try the simple parse instead." }, 502); }
  }
  return json({ error: "GEMINI", message: last || "AI analysis failed" }, 502);
}
