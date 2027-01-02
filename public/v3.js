/* Kontho Studio v3 — home page, number reading, voice compare, audiobook/batch, reel video. Loaded after app.js. */
"use strict";
const INITIAL_HASH = (location.hash || "").slice(1).replace(/[^a-z]/g, "");

Object.assign(EN, {
  t_home: "Home", t_book: "Audiobook & batch", t_compare: "Compare voices", usenums: "Read numbers in Bangla",
  h_badge: "AI casts voices from your script automatically", h_t1: "Your words,", h_t2: "in a living voice", h_t3: "— in Bangla.",
  h_p: "30 natural Bangla voices, emotion and style control, multi-character dramas and reel videos with subtitles — all in one place, free.",
  h_start: "Start now", h_listen: "Listen to a sample", h_tr1: "No character limit", h_tr2: "No sign-up", h_tr3: "Files stay on your device", h_open: "Open in Studio",
  m_story: "Story", m_news: "News", m_ad: "Advert", h_s1: "natural Bangla voices", h_s2: "reading styles & emotions", h_s3: "characters — long text auto-split", h_s4: "exports: MP3 · WAV · SRT · VTT · TXT · video",
  h_e1: "USE CASES", h_uses: "What you can make", u1: "YouTube & reels", u1p: "Make a voice-over and download it as a vertical video with subtitles.", u2: "Audiobooks & stories", u2p: "Paste a whole book — split by chapter, one file each.", u3: "Audio dramas", u3p: "Paste a script; AI finds the characters and casts fitting voices.", u4: "Ads & promos", u4p: "Excited, confident ads — with background music.", u5: "Education", u5p: "Clear, slow narration for lectures and courses.", u6: "Batch audio", u6p: "One file per line — notifications, IVR, question banks at once.",
  h_e2: "HOW IT WORKS", h_steps: "Ready in three steps", st1: "Add a free key", st1p: "Get a free key from Google AI Studio in a minute. It stays in your browser.", st1b: "Add key →", st2: "Write, pick a voice", st2p: "Add text or a script, choose a voice and style, add laughs or pauses.", st2b: "Numbers are read in Bangla automatically — 125 → একশো পঁচিশ", st3: "Listen & download", st3p: "Audio in seconds. MP3, WAV, subtitles or a reel video.", st3b: "All history is saved on this device",
  h_e3: "VOICES", h_voices: "Find your voice", h_e4: "FEATURES", h_feat: "Everything professional work needs", f1: "Auto-casting from a script", f1p: "Paste a play or story. AI understands characters, gender, age and mood and gives each line the right voice. Remake any single line.", f2: "Reel video export", f2p: "Audio + word-highlighted subtitles as a 9:16 video — straight to Facebook/TikTok.", f3: "Compare voices", f3p: "Hear one line in three voices side by side and pick the best.", f4: "Audiobook mode", f4p: "Detects chapters — one file each, or all in one.", f5: "Design your own voice", f5p: "Describe a voice to create it, or remix an existing one.",
  h_e5: "FAQ", h_faq: "Common questions", q1: "Is it really free?", a1: "Yes. It runs on your own free Gemini key. Within Google's free quota there is no cost, and we charge nothing.", q2: "Is my text or audio stored anywhere?", a2: "No. Text goes straight to Google to make audio; history lives only in your browser. Our server keeps nothing.", q3: "A word is pronounced wrong — what now?", a3: "Add it to the Pronunciation dictionary with how it should be read, e.g. AI → এআই.", q4: "Can I make long text or a whole book?", a4: "Yes. Long text is split automatically. For books use Audiobook & batch to get one file per chapter.", q5: "Can I use the audio on YouTube or for business?", a5: "Generally yes, under Google's Gemini API terms. Never clone someone's voice or deceive.", q6: "Can I install it on my phone?", a6: "Yes — use “Add to Home screen” in your browser menu.",
  reel_h: "Reel video (9:16)", reel_p: "Vertical video with word-highlighted subtitles and a waveform — for Facebook Reels, TikTok and Shorts.", reel_style: "Background", rs_dark: "Dark", rs_sunset: "Sunset", rs_ocean: "Ocean", rs_paper: "Paper", reel_go: "Make & download video", close: "Close",
  cmp_p: "Make one line in three voices, listen side by side, then send your favourite to the Studio.", cmp_txt: "Line", cmp_go: "Compare",
  bk_book: "📚 Audiobook (by chapter)", bk_batch: "🗂 Batch (one file per line)", bk_ex: "Insert example", bk_uses: "Voice and style follow the Studio:", bk_change: "Change →", bk_go: "Make all", bk_all: "All in one MP3",
});

/* ---------------- Bangla number reading ---------------- */
const BN_UNDER100 = "শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চোদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আঠাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই".split(" ");
const BN_DIG = "শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয়".split(" ");
function bnWords(n) {
  if (n < 100) return BN_UNDER100[n];
  const parts = []; const push = (v, w) => { if (v) parts.push(bnWords(v) + " " + w); };
  const kot = Math.floor(n / 1e7); n %= 1e7; if (kot) parts.push(bnWords(kot) + " কোটি");
  push(Math.floor(n / 1e5), "লাখ"); n %= 1e5;
  push(Math.floor(n / 1000), "হাজার"); n %= 1000;
  const h = Math.floor(n / 100); n %= 100;
  if (h) parts.push(h === 1 ? "একশো" : BN_UNDER100[h] + "শো");
  if (n) parts.push(BN_UNDER100[n]);
  return parts.join(" ");
}
const toAsciiDigits = (s) => s.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
function readNumber(raw) {
  let s = toAsciiDigits(raw).replace(/,/g, "");
  let [int, dec] = s.split(".");
  if (int.length > 15) return raw;
  if (int.length > 1 && int.startsWith("0")) return [...int].map((d) => BN_DIG[+d]).join(" ");
  let out = bnWords(+int);
  if (dec) out += " দশমিক " + [...dec].map((d) => BN_DIG[+d]).join(" ");
  return out;
}
function normalizeNumbers(t) {
  return t
    .replace(/(?:৳|Tk\.?\s?)\s*([০-৯\d][০-৯\d,]*(?:\.[০-৯\d]+)?)/g, (_, n) => readNumber(n) + " টাকা")
    .replace(/([০-৯\d][০-৯\d,]*(?:\.[০-৯\d]+)?)\s*%/g, (_, n) => "শতকরা " + readNumber(n))
    .replace(/(^|[^০-৯\d<\w])([০-৯\d][০-৯\d,]*(?:\.[০-৯\d]+)?)(?![০-৯\d])/g, (m, pre, n) => pre + readNumber(n));
}
const _applyDict = applyDict;
applyDict = function (t) { t = _applyDict(t); if ($("#optNums")?.checked) t = normalizeNumbers(t); return t; };
function renderNumHint() {
  const box = $("#numHint"); if (!box) return;
  const m = ($("#txt").value || "").match(/(?:৳\s*)?[০-৯\d][০-৯\d,]*(?:\.[০-৯\d]+)?%?/);
  if (!m || !$("#optNums").checked) return box.classList.add("hide");
  box.classList.remove("hide");
  $("span", box).textContent = T(`“${m[0]}” পড়া হবে “${normalizeNumbers(m[0])}” — সংখ্যা, টাকা ও শতাংশ নিজে থেকেই বাংলায় পড়া হয়।`, `“${m[0]}” will be read as “${normalizeNumbers(m[0])}”.`);
}
const _renderCounter = renderCounter;
renderCounter = function () { _renderCounter(); renderNumHint(); };

/* ---------------- home ---------------- */
let homeMood = "story", homeAudio = null;
function renderHome() {
  const v = voiceById(selVoice);
  $("#hDemoAv").src = avatarURL(v.id, v.g); $("#hDemoName").textContent = vName(v); $("#hDemoTrait").textContent = vTrait(v) + " · " + (v.g === "f" || v.g === "female" ? T("নারী", "Female") : T("পুরুষ", "Male"));
  const wf = $("#hDemoWave"); if (!wf.childElementCount) { let h = ""; for (let i = 0; i < 56; i++) h += `<i style="height:${18 + Math.abs(Math.sin(i * 0.45) * Math.cos(i * 0.13)) * 82}%"></i>`; wf.innerHTML = h; }
  const hv = $("#hVoices"); hv.innerHTML = "";
  ["Zephyr", "Charon", "Vindemiatrix", "Puck", "Achernar", "Algenib"].forEach((id) => {
    const x = voiceById(id); const el = document.createElement("div"); el.className = "card hv";
    el.innerHTML = `<img src="${avatarURL(x.id, x.g)}" alt=""><b></b><small></small><button class="pb" aria-label="play"><svg><use href="#i-play"/></svg></button>`;
    $("b", el).textContent = vName(x); $("small", el).textContent = vTrait(x);
    $(".pb", el).onclick = (e) => { e.stopPropagation(); previewVoice(x, e.currentTarget); };
    el.onclick = () => { pickVoice(x.id); renderHome(); };
    hv.appendChild(el);
  });
  const cast = [["Fenrir", T("রাফি", "Rafi"), T("শিশু · অভিমানে", "child · sulking")], ["Zephyr", T("মা", "Mother"), T("প্রাপ্তবয়স্ক · কড়া সুরে", "adult · stern")], ["Rasalgethi", T("দাদু", "Grandpa"), T("বয়স্ক · হেসে", "old · laughing")]];
  $("#hCast").innerHTML = cast.map(([id, n, d]) => `<div><img src="${avatarURL(id, voiceById(id).g)}" alt=""><span><b>${n}</b> <small>· ${d}</small></span></div>`).join("");
}
async function playHomeDemo() {
  const btn = $("#hDemoPlay"); const setI = (i) => ($("use", btn) ? $("use", btn).setAttribute("href", "#i-" + i) : 0);
  if (homeAudio && !homeAudio.paused) { homeAudio.pause(); return; }
  const text = $("#hDemoTxt").value.trim(); if (!text) return;
  const key = [selVoice, homeMood, text].join("|");
  if (!homeAudio || homeAudio.dataset.k !== key) {
    btn.innerHTML = "…";
    try {
      const a = await synth({ text: applyDict(text), voice: selVoice, style: buildStyle(homeMood), model: "gemini-3.8-flash-tts" });
      homeAudio = new Audio(URL.createObjectURL(encodeWAV(trimSilence(a)))); homeAudio.dataset.k = key;
    } catch (e) { btn.innerHTML = '<svg><use href="#i-play"/></svg>'; if (e.message !== "NO_KEY") toast("⚠ " + e.message); return; }
    btn.innerHTML = '<svg><use href="#i-play"/></svg>';
  }
  const bars = $$("#hDemoWave i");
  homeAudio.onplay = () => { setI("pause"); const f = () => { const p = homeAudio.currentTime / (homeAudio.duration || 1); bars.forEach((b, i) => b.classList.toggle("p", i / bars.length <= p)); if (!homeAudio.paused) requestAnimationFrame(f); }; f(); };
  homeAudio.onpause = homeAudio.onended = () => setI("play");
  homeAudio.play();
}

/* ---------------- compare ---------------- */
function renderCompare() {
  const box = $("#cmpSel"); if (box.childElementCount) return;
  const picks = LS.get("cmpVoices", ["Fenrir", "Puck", "Sadachbia"]);
  picks.forEach((id, i) => {
    const s = document.createElement("select"); s.className = "cmpv";
    allVoices().forEach((v) => s.add(new Option(`${vName(v)} · ${vTrait(v)}`, v.id, false, v.id === id)));
    s.onchange = () => { const p = $$(".cmpv").map((x) => x.value); LS.set("cmpVoices", p); };
    const l = document.createElement("label"); l.className = "fld"; l.innerHTML = `<span>${T("কণ্ঠ", "Voice")} ${bnNum(i + 1)}</span>`; l.appendChild(s); box.appendChild(l);
  });
  const ms = $("#cmpMood"); MOODS.forEach(([id, bn, en]) => ms.add(new Option(lang === "en" ? en : bn, id, false, id === selMood)));
}
async function runCompare() {
  const text = $("#cmpTxt").value.trim(); if (!text) return;
  const ids = $$(".cmpv").map((x) => x.value); const style = buildStyle($("#cmpMood").value);
  const out = $("#cmpOut"); out.innerHTML = ""; $("#cmpBtn").disabled = true;
  const cards = ids.map((id) => {
    const v = voiceById(id); const el = document.createElement("div"); el.className = "card cmpc";
    el.innerHTML = `<div class="hd"><img src="${avatarURL(v.id, v.g)}" alt=""><div><b></b><small></small></div></div><div class="muted small st">${T("বানানো হচ্ছে…", "Making…")}</div>`;
    $("b", el).textContent = vName(v); $("small", el).textContent = vTrait(v); out.appendChild(el); return el;
  });
  await Promise.all(ids.map(async (id, i) => {
    const el = cards[i];
    try {
      const a = trimSilence(await synth({ text: applyDict(text), voice: id, style, model: "gemini-3.8-flash-tts" }));
      $(".st", el).outerHTML = `<audio controls src="${URL.createObjectURL(encodeWAV(a))}"></audio><button class="btn-ghost pick">✓ ${T("এটাই নিন", "Use this voice")}</button>`;
      $(".pick", el).onclick = () => { $$(".cmpc").forEach((c) => c.classList.toggle("win", c === el)); pickVoice(id); };
    } catch (e) { $(".st", el).textContent = e.message === "NO_KEY" ? T("key লাগবে", "Key needed") : "⚠ " + e.message; }
  }));
  $("#cmpBtn").disabled = false;
}

/* ---------------- audiobook & batch ---------------- */
let bookMode = "book", bookResults = [], bookAbort = null;
const BOOK_EX = {
  book: "অধ্যায় ১: পথের শুরু\nভোরের আলো ফুটতেই রহিম বেরিয়ে পড়ল। হাতে ছোট্ট একটা পুঁটলি, চোখে অনেক স্বপ্ন। গ্রামের শেষ মাথায় এসে সে একবার পেছন ফিরে তাকাল।\n\nঅধ্যায় ২: শহরে প্রথম দিন\nশহরের কোলাহল রহিমকে অবাক করে দিল। চারদিকে মানুষ আর গাড়ির ভিড়। সে ভাবল, এখানেই হয়তো তার নতুন জীবন শুরু হবে।",
  batch: "আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে।\nআপনার পার্সেলটি আজ বিকেলে পৌঁছে যাবে।\nআমাদের সাথে থাকার জন্য ধন্যবাদ।",
};
function splitBook(t) {
  t = t.replace(/\r/g, "").trim(); if (!t) return [];
  if (bookMode === "batch") return t.split(/\n+/).map((x) => x.trim()).filter(Boolean).map((x, i) => ({ title: x.slice(0, 60), text: x, n: i + 1 }));
  const re = /^\s*(?:অধ্যায়|পরিচ্ছেদ|পর্ব|Chapter|CHAPTER|#{1,3})\s*[^\n]*$/gm;
  const heads = [...t.matchAll(re)];
  if (!heads.length) return [{ title: t.split("\n")[0].slice(0, 60), text: t, n: 1 }];
  const out = []; const pre = t.slice(0, heads[0].index).trim(); if (pre) out.push({ title: T("ভূমিকা", "Intro"), text: pre });
  heads.forEach((h, i) => { const end = i + 1 < heads.length ? heads[i + 1].index : t.length; const title = h[0].replace(/^#+\s*/, "").trim(); const body = t.slice(h.index + h[0].length, end).trim(); out.push({ title, text: title + "। <short pause> " + body }); });
  return out.map((x, i) => ({ ...x, n: i + 1 }));
}
function renderBookInfo() {
  const parts = splitBook($("#bookTxt").value); const chars = $("#bookTxt").value.length;
  $("#bookInfo").textContent = parts.length ? T(`${bnNum(parts.length)}টি ${bookMode === "book" ? "অধ্যায়" : "ফাইল"} · ${bnNum(chars)} অক্ষর · প্রায় ${fmtDur(Math.round(chars / 14))}`, `${parts.length} ${bookMode === "book" ? "chapters" : "files"} · ${chars} chars`) : "";
  const v = voiceById(selVoice); const m = MOODS.find((x) => x[0] === selMood);
  $("#bookVoice").textContent = vName(v) + (m ? " · " + (lang === "en" ? m[2] : m[1]) : "");
  $("#bookHelp").textContent = bookMode === "book" ? T("পুরো বই বা লম্বা লেখা পেস্ট করুন। “অধ্যায় ১”, “পর্ব ২”, “Chapter 3” বা “#” দিয়ে শুরু হওয়া লাইন ধরে ভাগ হবে — প্রতিটি অধ্যায় আলাদা ফাইল।", "Paste a book. Lines starting with “অধ্যায়”, “Chapter” or “#” split it into chapters — one file each.") : T("প্রতিটি লাইন আলাদা অডিও ফাইল হবে — নোটিফিকেশন, প্রশ্ন, ঘোষণা একসাথে বানাতে।", "Each line becomes its own audio file.");
}
async function runBook() {
  const parts = splitBook($("#bookTxt").value); if (!parts.length) return toast(T("আগে লেখা দিন", "Add text first"));
  bookAbort = new AbortController(); bookResults = []; const list = $("#bookList"); list.innerHTML = "";
  $("#bookBtn").disabled = true; $("#bookStop").classList.remove("hide"); $("#bookAll").classList.add("hide");
  const style = buildStyle(selMood, $("#customStyle").value.trim()); const model = $("#model").value;
  const rows = parts.map((p) => { const el = document.createElement("div"); el.className = "bk"; el.innerHTML = `<span class="n">${bnNum(p.n)}</span><div style="min-width:0"><div class="t"></div><div class="m">${T("অপেক্ষায়", "Waiting")}</div></div><div class="dl"></div>`; $(".t", el).textContent = p.title; list.appendChild(el); return el; });
  try {
    for (let i = 0; i < parts.length; i++) {
      const el = rows[i]; $(".m", el).textContent = T("বানানো হচ্ছে…", "Making…");
      prog("#progress4", i / parts.length, T(`${bnNum(i + 1)}/${bnNum(parts.length)}`, `${i + 1}/${parts.length}`));
      try {
        const chunks = chunkText(applyDict(parts[i].text)); const a = [];
        for (const c of chunks) { a.push(trimSilence(await synth({ text: c, voice: selVoice, style, model, signal: bookAbort.signal }), 0.012, 60)); a.push(silence(250)); }
        const audio = await postProcess(concat(a)); bookResults[i] = audio;
        const name = `kontho-${bookMode}-${String(parts[i].n).padStart(2, "0")}`;
        $(".m", el).innerHTML = `<audio controls src="${URL.createObjectURL(encodeWAV(audio))}"></audio>`;
        $(".dl", el).innerHTML = `<button><svg><use href="#i-down"/></svg>MP3</button>`;
        $(".dl button", el).onclick = async (e) => { e.currentTarget.disabled = true; download(await encodeMP3([audio], SR, 128), name + ".mp3"); e.currentTarget.disabled = false; };
      } catch (e) { if (e.name === "AbortError" || e.message === "NO_KEY") throw e; el.classList.add("err"); $(".m", el).textContent = "⚠ " + e.message; }
    }
    if (bookResults.filter(Boolean).length > 1) $("#bookAll").classList.remove("hide");
    toast(T("সব তৈরি ✓", "All done ✓"));
  } catch (e) { if (e.name !== "AbortError" && e.message !== "NO_KEY") toast("⚠ " + e.message); }
  finally { prog("#progress4", null); $("#bookBtn").disabled = false; $("#bookStop").classList.add("hide"); }
}
async function bookAllMp3() {
  const parts = []; bookResults.forEach((a) => { if (a) parts.push(a, silence(1200)); });
  const b = $("#bookAll"); b.disabled = true; download(await encodeMP3([concat(parts)], SR, 128), `kontho-${bookMode}-all.mp3`); b.disabled = false;
}

/* ---------------- reel video ---------------- */
let reelRes = null, reelStyle = "dark", reelBusy = false;
const REEL_BG = { dark: ["#1B1E25", "#0E1014"], sunset: ["#F5A54A", "#F26B3A"], ocean: ["#3A6FF2", "#8B5CF6"], paper: ["#FBFAF7", "#ECEAE4"] };
function wrapWords(c, words, maxW) { const lines = []; let cur = []; for (const w of words) { const t = [...cur, w].join(" "); if (c.measureText(t).width > maxW && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); } if (cur.length) lines.push(cur); return lines; }
function drawReel(c, res, t, pieces, W, H) {
  const [a, b] = REEL_BG[reelStyle]; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const light = reelStyle === "paper"; const fg = light ? "#111318" : "#ffffff"; const hl = light ? "#F26B3A" : reelStyle === "sunset" ? "#1B1E25" : "#FFC15C";
  // brand
  c.fillStyle = light ? "rgba(17,19,24,.55)" : "rgba(255,255,255,.7)"; c.font = `600 ${W * 0.035}px "Hind Siliguri", sans-serif`; c.textAlign = "center"; c.fillText("কণ্ঠ স্টুডিও", W / 2, H * 0.08);
  // speaker avatar
  const p = pieces.find((x) => t >= x.start && t < x.end) || pieces[pieces.length - 1];
  // waveform (live amplitude)
  const x = res.audio; const idx = Math.floor(t * SR); const bars = 36; const bw = W * 0.6 / bars;
  for (let i = 0; i < bars; i++) { let m = 0; const off = idx + (i - bars / 2) * 400; for (let j = 0; j < 400; j += 20) m = Math.max(m, Math.abs(x[off + j] || 0)); const h = Math.max(6, m * H * 0.12); c.fillStyle = i < bars / 2 ? hl : (light ? "rgba(17,19,24,.35)" : "rgba(255,255,255,.55)"); c.fillRect(W * 0.2 + i * bw, H * 0.72 - h / 2, bw * 0.55, h); }
  if (!p) return;
  // subtitle with word highlight
  let txt = p.text, spk = ""; const mm = txt.match(/^([^:]{1,24}):\s(.+)$/); if (mm) { spk = mm[1]; txt = mm[2]; }
  const words = txt.split(" "); const frac = Math.min(1, (t - p.start) / Math.max(0.01, p.end - p.start)); const cur = Math.floor(frac * words.length);
  c.font = `700 ${W * 0.068}px "Hind Siliguri", sans-serif`; const lines = wrapWords(c, words, W * 0.84); const lh = W * 0.1; let y = H * 0.45 - ((lines.length - 1) * lh) / 2; let k = 0;
  if (spk) { c.font = `600 ${W * 0.042}px "Hind Siliguri", sans-serif`; c.fillStyle = hl; c.fillText(spk, W / 2, y - lh * 0.95); c.font = `700 ${W * 0.068}px "Hind Siliguri", sans-serif`; }
  for (const ln of lines) { const full = ln.join(" "); let xx = W / 2 - c.measureText(full).width / 2; c.textAlign = "left"; for (const w of ln) { c.fillStyle = k <= cur ? (k === cur ? hl : fg) : (light ? "rgba(17,19,24,.35)" : "rgba(255,255,255,.45)"); c.fillText(w, xx, y); xx += c.measureText(w + " ").width; k++; } c.textAlign = "center"; y += lh; }
}
function openReel(res) {
  reelRes = res; const d = $("#reelDlg"); const cv = $("#reelCanvas"); cv.width = 720; cv.height = 1280;
  const pieces = subPieces(res.segs); drawReel(cv.getContext("2d"), res, Math.min(1.2, res.audio.length / SR / 3), pieces, 720, 1280);
  $("#reelStatus").textContent = T(`দৈর্ঘ্য ${fmtDur(Math.round(res.audio.length / SR))} — ভিডিও বানাতে ততটুকু সময় লাগবে।`, `Length ${Math.round(res.audio.length / SR)}s — recording takes that long.`);
  $$("#reelStyles button").forEach((b) => { b.classList.toggle("on", b.dataset.s === reelStyle); b.onclick = () => { reelStyle = b.dataset.s; openReel(res); }; });
  if (!d.open) d.showModal();
}
async function recordReel() {
  if (reelBusy || !reelRes) return; const res = reelRes; reelBusy = true; $("#reelGo").disabled = true;
  const cv = $("#reelCanvas"); const c = cv.getContext("2d"); const W = 720, H = 1280; const pieces = subPieces(res.segs); const dur = res.audio.length / SR;
  try {
    await document.fonts?.ready;
    const ac = new AudioContext(); const buf = ac.createBuffer(1, res.audio.length, SR); buf.copyToChannel(res.audio, 0);
    const src = ac.createBufferSource(); src.buffer = buf; const dest = ac.createMediaStreamDestination(); src.connect(dest);
    const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)); if (!mime) throw new Error(T("এই ব্রাউজারে ভিডিও রেকর্ড হয় না", "This browser can't record video"));
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_000_000 }); const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise((r) => (rec.onstop = r));
    rec.start(250); const t0 = ac.currentTime + 0.15; src.start(t0);
    await new Promise((resolve) => { const f = () => { const t = ac.currentTime - t0; drawReel(c, res, Math.max(0, t), pieces, W, H); $("#reelStatus").textContent = T(`রেকর্ড হচ্ছে… ${Math.min(100, Math.round((t / dur) * 100))}%`, `Recording… ${Math.min(100, Math.round((t / dur) * 100))}%`); if (t < dur + 0.3) requestAnimationFrame(f); else resolve(); }; f(); });
    rec.stop(); await done; ac.close();
    const blob = new Blob(chunks, { type: mime.split(";")[0] }); const ext = mime.includes("mp4") ? "mp4" : "webm";
    download(blob, "kontho-reel." + ext);
    $("#reelStatus").textContent = T(`তৈরি ✓ (${ext.toUpperCase()})`, `Done ✓ (${ext.toUpperCase()})`) + (ext === "webm" ? T(" — ফেসবুক/ইউটিউব WebM নেয়; দরকার হলে টুলস থেকে কনভার্ট করুন।", " — Facebook/YouTube accept WebM.") : "");
  } catch (e) { $("#reelStatus").textContent = "⚠ " + e.message; }
  finally { reelBusy = false; $("#reelGo").disabled = false; }
}
// add "reel video" button to every result
const _showResult = showResult;
showResult = function (sel, res, regen) {
  _showResult(sel, res, regen);
  const dl = $(sel + " .dl"); if (!dl) return;
  const b = document.createElement("button"); b.innerHTML = `<svg><use href="#i-video"/></svg>${T("রিল ভিডিও", "Reel video")}`; b.onclick = () => openReel(res);
  dl.insertBefore(b, dl.children[2] || null);
};

/* ---------------- per-line regenerate ---------------- */
const _renderLines = renderLines;
renderLines = function () {
  _renderLines();
  $$("#lineList .line").forEach((el) => {
    const l = script.lines.find((x) => x.id === el.dataset.id); if (!l) return;
    const acts = $(".acts", el); const b = document.createElement("button"); b.title = T("আবার বানান", "Remake"); b.innerHTML = '<svg><use href="#i-regen"/></svg>';
    const mark = () => { try { b.classList.toggle("ok", charById(l.c) && lineCache.has(lineKey(l))); } catch {} };
    mark();
    b.onclick = async () => {
      try { lineCache.delete(lineKey(l)); } catch {}
      b.innerHTML = "…"; el.classList.remove("err");
      try { const x = await lineAudio(l); new Audio(URL.createObjectURL(encodeWAV(x))).play(); } catch (e) { if (e.message !== "NO_KEY") { el.classList.add("err"); toast("⚠ " + e.message); } }
      b.innerHTML = '<svg><use href="#i-regen"/></svg>'; mark();
    };
    acts.insertBefore(b, acts.children[1]);
  });
};

/* ---------------- routing & init ---------------- */
Object.assign(TITLES, {
  home: ["কণ্ঠ স্টুডিও", "Kontho Studio", "বাংলা AI ভয়েস স্টুডিও", "Bangla AI voice studio"],
  compare: ["কণ্ঠ", "Voices", "কণ্ঠ তুলনা", "Compare voices"],
  book: ["তৈরি করুন", "Create", "অডিওবুক ও ব্যাচ", "Audiobook & batch"],
});
const _showTab = showTab;
showTab = function (name) {
  _showTab(name);
  if (curTab === "home") renderHome(); if (curTab === "compare") renderCompare(); if (curTab === "book") renderBookInfo();
  document.body.dataset.tab = curTab;
};
const _pickVoice = pickVoice;
pickVoice = function (id) { _pickVoice(id); if (curTab === "book") renderBookInfo(); };

function initV3() {
  if (LS.get("theme", "light") === "light") document.documentElement.classList.add("light"); else document.documentElement.classList.remove("light");
  $("#themeBtn").onclick = $("#themeBtn2").onclick = () => { document.documentElement.classList.toggle("light"); LS.set("theme", document.documentElement.classList.contains("light") ? "light" : "dark"); };
  $$("[data-tab]").forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
  $$("[data-goto]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); showTab(b.dataset.goto); }));
  $("#optNums").checked = LS.get("optNums", true); $("#optNums").onchange = (e) => { LS.set("optNums", e.target.checked); renderNumHint(); };
  // home
  $("#hDemoPlay").onclick = playHomeDemo; $("#hDemoBtn").onclick = playHomeDemo;
  $$("#hDemoMoods button").forEach((b) => (b.onclick = () => { homeMood = b.dataset.m; $$("#hDemoMoods button").forEach((x) => x.classList.toggle("on", x === b)); }));
  // compare
  $("#cmpBtn").onclick = runCompare;
  // book
  $("#bookTxt").value = LS.get("bookTxt", "") || BOOK_EX.book; $("#bookTxt").oninput = () => { LS.set("bookTxt", $("#bookTxt").value); renderBookInfo(); };
  $$("#bookSeg button").forEach((b) => (b.onclick = () => { bookMode = b.dataset.m; $$("#bookSeg button").forEach((x) => x.classList.toggle("on", x === b)); renderBookInfo(); }));
  $("#bookExample").onclick = () => { $("#bookTxt").value = BOOK_EX[bookMode]; LS.set("bookTxt", $("#bookTxt").value); renderBookInfo(); };
  $("#bookBtn").onclick = runBook; $("#bookStop").onclick = () => bookAbort?.abort(); $("#bookAll").onclick = bookAllMp3;
  // reel
  $("#reelGo").onclick = recordReel;
  applyLang(); renderNumHint();
  const h = INITIAL_HASH;
  showTab(h || (LS.get("visited", false) ? "studio" : "home")); LS.set("visited", true);
  if (curTab === "script") renderScript();
}
document.addEventListener("DOMContentLoaded", initV3);
