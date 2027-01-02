// Generate one demo per built-in voice (+ hero demos) into public/demos/*.mp3. Resumable; stops on quota.
import fs from "fs"; import { execFileSync } from "child_process";
const src = fs.readFileSync("public/app.js", "utf8");
const block = src.slice(src.indexOf("const VOICES = ["), src.indexOf("].map(([id, bn, en, g, tb, te])"));
const V = [...block.matchAll(/\["(\w+)", "([^"]+)", "([^"]+)", "([fm])", "([^"]+)", "([^"]+)"\]/g)].map((m) => ({ id: m[1], bn: m[2], g: m[4], tb: m[5] }));
const jobs = V.map((v) => ({ file: v.id, voice: v.id, style: "natural, warm and friendly, at a relaxed unhurried pace",
  text: `আসসালামু আলাইকুম, আমি ${v.bn}। আমার কণ্ঠ ${v.tb}। আপনার লেখা গল্প, খবর কিংবা বিজ্ঞাপন — সবকিছু আমি যত্ন করে পড়ে শোনাব।` }));
const HERO = "শীতের সকালে কুয়াশা ভেদ করে সূর্য উঠল। গ্রামের মেঠোপথে তখন খেজুর রসের হাঁড়ি নিয়ে ফিরছে গাছিরা। আজ যেন সবকিছুই একটু ধীর।";
jobs.unshift(
  { file: "hero-story", voice: "Sulafat", style: "storytelling, immersive and warm, with expressive pauses", text: HERO },
  { file: "hero-news", voice: "Sulafat", style: "professional Bangla news anchor, clear and authoritative", text: HERO },
  { file: "hero-ad", voice: "Sulafat", style: "energetic, persuasive advertisement voice", text: HERO });
const models = (process.env.MODELS || "gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts").split(",");
const dead = new Set();
for (const j of jobs) {
  const out = `public/demos/${j.file}.mp3`; if (fs.existsSync(out)) continue;
  let ok = false;
  for (const model of models) {
    if (dead.has(model)) continue;
    const body = JSON.stringify({ model, input: [{ type: "user_input", content: [{ type: "text", text: j.text, annotations: [{ type: "speech_metadata", style: j.style }] }] }],
        response_format: { type: "audio", mime_type: "audio/l16", sample_rate: 24000 }, generation_config: { speech_config: [{ voice: j.voice }] } });
    fs.writeFileSync("/tmp/body.json", body);
    const raw = execFileSync("curl", ["-s", "-w", "\n%{http_code}", "-X", "POST", "https://generativelanguage.googleapis.com/v1beta/interactions", "-H", "content-type: application/json", "--data-binary", "@/tmp/body.json"], { maxBuffer: 1 << 28 }).toString();
    const code = +raw.slice(raw.lastIndexOf("\n") + 1); const t = raw.slice(0, raw.lastIndexOf("\n")); const r = { ok: code >= 200 && code < 300, status: code };
    if (!r.ok) { console.log(j.file, model, r.status, t.slice(0, 160).replace(/\s+/g, " ")); if (r.status === 429) { if (/per day|daily/i.test(t)) dead.add(model); else { const w = +(t.match(/retry in (\d+)/) || [0, 30])[1] + 2; await new Promise((z) => setTimeout(z, w * 1000)); } } continue; }
    const m = t.match(/"data"\s*:\s*"([A-Za-z0-9+/=]{1000,})"/); if (!m) { console.log(j.file, model, "no audio", t.slice(0, 200)); continue; }
    fs.writeFileSync("/tmp/d.pcm", Buffer.from(m[1], "base64"));
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "/tmp/d.pcm", "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5", "-ar", "24000", "-b:a", "64k", out]);
    console.log("OK", j.file, model); ok = true; break;
  }
  if (!ok && models.every((m) => dead.has(m))) { console.log("QUOTA_DONE"); break; }
}
const have = fs.readdirSync("public/demos").filter((f) => f.endsWith(".mp3")).map((f) => f.replace(".mp3", ""));
fs.writeFileSync("public/demos/index.json", JSON.stringify(have));
console.log("have", have.length, "/", jobs.length);
