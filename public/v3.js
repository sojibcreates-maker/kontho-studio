/* Kontho Studio v3 — home page, number reading, voice compare, audiobook/batch, reel video. Loaded after app.js. */
"use strict";
const INITIAL_HASH = (location.hash || "").slice(1).replace(/[^a-z]/g, "");

Object.assign(EN, {
  t_home: "Home", t_book: "Audiobook & batch", t_compare: "Compare voices", usenums: "Read numbers in Bangla",
  h_badge: "AI casts voices from your script automatically", h_t1: "Your words,", h_t2: "in a living voice", h_t3: "— in Bangla.",
  h_p: "30 natural Bangla voices, emotion and style control, multi-character dramas and reel videos with subtitles — all in one place, free.",
  h_start: "Start now", h_listen: "Listen to a sample", h_tr1: "Long text auto-splits", h_tr2: "No sign-up", h_tr3: "Files stay on your device", h_open: "Open in Studio",
  m_story: "Story", m_news: "News", m_ad: "Advert", h_s1: "natural Bangla voices", h_s2: "reading styles & emotions", h_s3: "text — auto-split into chunks", h_s4: "exports: MP3 · WAV · SRT · VTT · TXT · video",
  h_e1: "USE CASES", h_uses: "What you can make", u1: "YouTube & reels", u1p: "Make a voice-over and download it as a vertical video with subtitles.", u2: "Audiobooks & stories", u2p: "Paste a whole book — split by chapter, one file each.", u3: "Audio dramas", u3p: "Paste a script; AI finds the characters and casts fitting voices.", u4: "Ads & promos", u4p: "Excited, confident ads — with background music.", u5: "Education", u5p: "Clear, slow narration for lectures and courses.", u6: "Batch audio", u6p: "One file per line — notifications, IVR, question banks at once.",
  h_e2: "HOW IT WORKS", h_steps: "Ready in three steps", st1: "Add a free key", st1p: "Get a free key from Google AI Studio in a minute. It stays in your browser.", st1b: "Add key →", st2: "Write, pick a voice", st2p: "Add text or a script, choose a voice and style, add laughs or pauses.", st2b: "Numbers are read in Bangla automatically — 125 → একশো পঁচিশ", st3: "Listen & download", st3p: "Audio in seconds. MP3, WAV, subtitles or a reel video.", st3b: "All history is saved on this device",
  h_e3: "VOICES", h_voices: "Find your voice", h_e4: "FEATURES", h_feat: "Everything professional work needs", f1: "Auto-casting from a script", f1p: "Paste a play or story. AI understands characters, gender, age and mood and gives each line the right voice. Remake any single line.", f2: "Reel video export", f2p: "Audio + word-highlighted subtitles as a 9:16 video — straight to Facebook/TikTok.", f3: "Compare voices", f3p: "Hear one line in three voices side by side and pick the best.", f4: "Audiobook mode", f4p: "Detects chapters — one file each, or all in one.", f5: "Design your own voice", f5p: "Describe a voice to create it, or remix an existing one.",
  h_e5: "FAQ", h_faq: "Common questions", q1: "Is it really free?", a1: "Yes. It runs on your own free Gemini key. Within Google's free quota there is no cost, and we charge nothing.", q2: "Is my text or audio stored anywhere?", a2: "No. Text passes through our server to Google to make audio — it is never stored or logged there; history lives only in your browser.", q3: "A word is pronounced wrong — what now?", a3: "Add it to the Pronunciation dictionary with how it should be read, e.g. AI → এআই.", q4: "Can I make long text or a whole book?", a4: "Yes. Long text is split automatically, within Google's free quota limits. For books use Audiobook & batch to get one file per chapter.", q5: "Can I use the audio on YouTube or for business?", a5: "Generally yes, under Google's Gemini API terms. Never clone someone's voice or deceive.", q6: "Can I install it on my phone?", a6: "Yes — use “Add to Home screen” in your browser menu.",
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
let homeMood = "story", homeAudio = null, homeBusy = false;
function renderHome() {
  const v = voiceById(selVoice);
  $("#hDemoAv").src = avatarURL(v.id, v.g); $("#hDemoName").textContent = vName(v); $("#hDemoTrait").textContent = vTrait(v) + " · " + (v.g === "f" || v.g === "female" ? T("নারী", "Female") : T("পুরুষ", "Male"));
  const wf = $("#hDemoWave"); if (!wf.childElementCount) { let h = ""; for (let i = 0; i < 56; i++) h += `<i style="height:${18 + Math.abs(Math.sin(i * 0.45) * Math.cos(i * 0.13)) * 82}%"></i>`; wf.innerHTML = h; }
  const hv = $("#hVoices"); hv.innerHTML = "";
  ["Zephyr", "Charon", "Vindemiatrix", "Puck", "Achernar", "Algenib"].forEach((id) => {
    const x = voiceById(id); const el = document.createElement("div"); el.className = "card hv";
    el.innerHTML = `<img src="${avatarURL(x.id, x.g)}" alt=""><b></b><small></small><button class="pb" aria-label="play"><svg><use href="#i-play"/></svg></button>`;
    $("b", el).textContent = vName(x); $("small", el).textContent = vTrait(x);
    $(".pb", el).dataset.pv = x.id; $(".pb", el).onclick = (e) => { e.stopPropagation(); previewVoice(x, e.currentTarget); };
    el.onclick = () => { pickVoice(x.id); renderHome(); };
    hv.appendChild(el);
  });
  const cast = [["Fenrir", T("রাফি", "Rafi"), T("শিশু · অভিমানে", "child · sulking")], ["Zephyr", T("মা", "Mother"), T("প্রাপ্তবয়স্ক · কড়া সুরে", "adult · stern")], ["Rasalgethi", T("দাদু", "Grandpa"), T("বয়স্ক · হেসে", "old · laughing")]];
  $("#hCast").innerHTML = cast.map(([id, n, d]) => `<div><img src="${avatarURL(id, voiceById(id).g)}" alt=""><span><b>${n}</b> <small>· ${d}</small></span></div>`).join("");
}
async function playHomeDemo() {
  const btn = $("#hDemoPlay"); const setI = (i) => ($("use", btn) ? $("use", btn).setAttribute("href", "#i-" + i) : 0);
  if (homeAudio && !homeAudio.paused) { homeAudio.pause(); return; }
  const text = $("#hDemoTxt").value.trim(); if (!text || homeBusy) return;
  const key = [selVoice, homeMood, text, $("#optNums")?.checked ? 1 : 0].join("|");
  if (!homeAudio || homeAudio.dataset.k !== key) {
    homeBusy = true; btn.innerHTML = "…";
    try {
      const parts = [];
      for (const c of chunkText(applyDict(text))) parts.push(trimSilence(await synth({ text: c, voice: selVoice, style: buildStyle(homeMood), model: "gemini-3.8-flash-tts" })));
      if (homeAudio) { homeAudio.pause(); URL.revokeObjectURL(homeAudio.src); }
      homeAudio = new Audio(URL.createObjectURL(encodeWAV(concat(parts)))); homeAudio.dataset.k = key;
    } catch (e) { btn.innerHTML = '<svg><use href="#i-play"/></svg>'; if (e.message !== "NO_KEY" && e.message !== "BAD_KEY") toast("⚠ " + e.message); return; }
    finally { homeBusy = false; }
    btn.innerHTML = '<svg><use href="#i-play"/></svg>';
  }
  const bars = $$("#hDemoWave i");
  homeAudio.onplay = () => { setI("pause"); const f = () => { const p = homeAudio.currentTime / (homeAudio.duration || 1); bars.forEach((b, i) => b.classList.toggle("p", i / bars.length <= p)); if (!homeAudio.paused) requestAnimationFrame(f); }; f(); };
  homeAudio.onpause = homeAudio.onended = () => setI("play");
  homeAudio.play();
}

/* ---------------- compare ---------------- */
let cmpLang = "";
function renderCompare() {
  const box = $("#cmpSel"); if (box.childElementCount && cmpLang === lang) return;
  cmpLang = lang; box.innerHTML = ""; $("#cmpMood").innerHTML = "";
  let picks = LS.get("cmpVoices", ["Fenrir", "Puck", "Sadachbia"]);
  if (!Array.isArray(picks)) picks = [];
  picks = picks.filter((id) => typeof id === "string" && allVoices().some((v) => v.id === id));
  while (picks.length < 3) picks.push(["Fenrir", "Puck", "Sadachbia"][picks.length]);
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
  const out = $("#cmpOut"); $$("audio", out).forEach((a) => URL.revokeObjectURL(a.src)); out.innerHTML = ""; $("#cmpBtn").disabled = true;
  const cards = ids.map((id) => {
    const v = voiceById(id); const el = document.createElement("div"); el.className = "card cmpc";
    el.innerHTML = `<div class="hd"><img src="${avatarURL(v.id, v.g)}" alt=""><div><b></b><small></small></div></div><div class="muted small st">${T("বানানো হচ্ছে…", "Making…")}</div>`;
    $("b", el).textContent = vName(v); $("small", el).textContent = vTrait(v); out.appendChild(el); return el;
  });
  await Promise.all(ids.map(async (id, i) => {
    const el = cards[i];
    try {
      const parts = [];
      for (const c of chunkText(applyDict(text))) parts.push(trimSilence(await synth({ text: c, voice: id, style, model: "gemini-3.8-flash-tts" })));
      const a = concat(parts);
      $(".st", el).outerHTML = `<audio controls src="${URL.createObjectURL(encodeWAV(a))}"></audio><button class="btn-ghost pick">✓ ${T("এটাই নিন", "Use this voice")}</button>`;
      $(".pick", el).onclick = () => { $$(".cmpc").forEach((c) => c.classList.toggle("win", c === el)); pickVoice(id); };
    } catch (e) { $(".st", el).textContent = e.message === "NO_KEY" || e.message === "BAD_KEY" ? T("key লাগবে", "Key needed") : "⚠ " + e.message; }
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
  if (parts.length > 50 && !confirm(T(`${bnNum(parts.length)}টি ফাইল বানানো হবে — Google-এর ফ্রি quota অনেকটা খরচ হতে পারে। চালিয়ে যাবেন?`, `${parts.length} files will be made — this can use much of Google's free quota. Continue?`))) return;
  bookAbort = new AbortController(); bookResults = []; const list = $("#bookList"); $$("audio", list).forEach((a) => URL.revokeObjectURL(a.src)); list.innerHTML = "";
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
        $(".dl button", el).onclick = async (e) => { const btn = e.currentTarget; btn.disabled = true; try { download(await encodeMP3([audio], SR, 128), name + ".mp3"); } catch (err) { toast("⚠ " + err.message); } finally { btn.disabled = false; } };
      } catch (e) { if (e.name === "AbortError" || e.message === "NO_KEY" || e.message === "BAD_KEY") throw e; el.classList.add("err"); $(".m", el).textContent = "⚠ " + e.message; }
    }
    if (bookResults.filter(Boolean).length > 1) $("#bookAll").classList.remove("hide");
    toast(T("সব তৈরি ✓", "All done ✓"));
  } catch (e) { if (e.name === "AbortError") toast(T("থামানো হয়েছে — তৈরি ফাইলগুলো নিচে আছে", "Stopped — finished files are below")); else if (e.message !== "NO_KEY" && e.message !== "BAD_KEY") toast("⚠ " + e.message); }
  finally { prog("#progress4", null); $("#bookBtn").disabled = false; $("#bookStop").classList.add("hide"); if (bookResults.filter(Boolean).length > 1) $("#bookAll").classList.remove("hide"); }
}
async function bookAllMp3() {
  const parts = []; bookResults.forEach((a) => { if (a) parts.push(a, silence(1200)); });
  const b = $("#bookAll"); b.disabled = true; try { download(await encodeMP3([concat(parts)], SR, 128), `kontho-${bookMode}-all.mp3`); } catch (e) { toast("⚠ " + e.message); } finally { b.disabled = false; }
}

/* ---------------- reel video ---------------- */
let reelRes = null, reelStyle = "dark", reelBusy = false, reelCancel = false;
const REEL_BG = { dark: ["#1B1E25", "#0E1014"], sunset: ["#F5A54A", "#F26B3A"], ocean: ["#3A6FF2", "#8B5CF6"], paper: ["#FBFAF7", "#ECEAE4"] };
function wrapWords(c, words, maxW) { const lines = []; let cur = []; for (const w of words) { const t = [...cur, w].join(" "); if (c.measureText(t).width > maxW && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); } if (cur.length) lines.push(cur); return lines; }
function drawReel(c, res, t, pieces, W, H) {
  const [a, b] = REEL_BG[reelStyle]; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const light = reelStyle === "paper"; const fg = light ? "#111318" : "#ffffff"; const hl = light ? "#F26B3A" : reelStyle === "sunset" ? "#1B1E25" : "#FFC15C";
  // brand
  c.fillStyle = light ? "rgba(17,19,24,.55)" : "rgba(255,255,255,.7)"; c.font = `600 ${W * 0.035}px "Tiro Bangla", serif`; c.textAlign = "center"; c.fillText("কণ্ঠ স্টুডিও", W / 2, H * 0.08);
  // speaker avatar
  const p = pieces.find((x) => t >= x.start && t < x.end) || pieces[pieces.length - 1];
  // waveform (live amplitude)
  const x = res.audio; const idx = Math.floor(t * SR); const bars = 36; const bw = W * 0.6 / bars;
  for (let i = 0; i < bars; i++) { let m = 0; const off = idx + (i - bars / 2) * 400; for (let j = 0; j < 400; j += 20) m = Math.max(m, Math.abs(x[off + j] || 0)); const h = Math.max(6, m * H * 0.12); c.fillStyle = i < bars / 2 ? hl : (light ? "rgba(17,19,24,.35)" : "rgba(255,255,255,.55)"); c.fillRect(W * 0.2 + i * bw, H * 0.72 - h / 2, bw * 0.55, h); }
  if (!p) return;
  // subtitle with word highlight
  let txt = p.text, spk = ""; const mm = txt.match(/^([^:]{1,24}):\s(.+)$/); if (mm) { spk = mm[1]; txt = mm[2]; }
  const words = txt.split(" "); const frac = Math.min(1, (t - p.start) / Math.max(0.01, p.end - p.start)); const cur = Math.floor(frac * words.length);
  c.font = `700 ${W * 0.068}px "Tiro Bangla", serif`; const lines = wrapWords(c, words, W * 0.84); const lh = W * 0.1; let y = H * 0.45 - ((lines.length - 1) * lh) / 2; let k = 0;
  if (spk) { c.font = `600 ${W * 0.042}px "Tiro Bangla", serif`; c.fillStyle = hl; c.fillText(spk, W / 2, y - lh * 0.95); c.font = `700 ${W * 0.068}px "Tiro Bangla", serif`; }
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
  if (reelBusy || !reelRes) return; const res = reelRes; reelBusy = true; reelCancel = false; $("#reelGo").disabled = true; let ac = null;
  const cv = $("#reelCanvas"); const c = cv.getContext("2d"); const W = 720, H = 1280; const pieces = subPieces(res.segs); const dur = res.audio.length / SR;
  try {
    await document.fonts?.ready;
    ac = new AudioContext(); await ac.resume(); const buf = ac.createBuffer(1, res.audio.length, SR); buf.copyToChannel(res.audio, 0);
    const src = ac.createBufferSource(); src.buffer = buf; const dest = ac.createMediaStreamDestination(); src.connect(dest);
    const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)); if (!mime) throw new Error(T("এই ব্রাউজারে ভিডিও রেকর্ড হয় না", "This browser can't record video"));
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_000_000 }); const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise((resolve, reject) => { rec.onstop = resolve; rec.onerror = (e) => reject(new Error(e.error?.message || T("রেকর্ড ব্যর্থ", "Recording failed"))); });
    rec.start(250); const t0 = ac.currentTime + 0.15; src.start(t0);
    await new Promise((resolve) => { const f = () => { const t = ac.currentTime - t0; drawReel(c, res, Math.max(0, t), pieces, W, H); $("#reelStatus").textContent = T(`রেকর্ড হচ্ছে… ${Math.min(100, Math.round((t / dur) * 100))}%`, `Recording… ${Math.min(100, Math.round((t / dur) * 100))}%`); if (t < dur + 0.3 && !reelCancel) requestAnimationFrame(f); else resolve(); }; f(); });
    try { src.stop(); } catch {}
    if (rec.state !== "inactive") rec.stop();
    await done;
    if (reelCancel) { $("#reelStatus").textContent = T("বাতিল করা হয়েছে", "Cancelled"); return; }
    const blob = new Blob(chunks, { type: mime.split(";")[0] }); const ext = mime.includes("mp4") ? "mp4" : "webm";
    download(blob, "kontho-reel." + ext);
    $("#reelStatus").textContent = T(`তৈরি ✓ (${ext.toUpperCase()})`, `Done ✓ (${ext.toUpperCase()})`) + (ext === "webm" ? T(" — ফেসবুক/ইউটিউব WebM নেয়; দরকার হলে টুলস থেকে কনভার্ট করুন।", " — Facebook/YouTube accept WebM.") : "");
  } catch (e) { $("#reelStatus").textContent = "⚠ " + e.message; }
  finally { reelBusy = false; $("#reelGo").disabled = false; if (ac && ac.state !== "closed") ac.close().catch(() => {}); }
}
// add "reel video" button to every result
const _showResult = showResult;
showResult = function (sel, res, regen) {
  _showResult(sel, res, regen);
  const dl = $(sel + " .dl"); if (!dl) return;
  const b = document.createElement("button"); b.innerHTML = `<svg><use href="#i-video"/></svg>${T("রিল ভিডিও", "Reel video")}`; b.onclick = () => openReel(res);
  dl.insertBefore(b, dl.children[2] || null);
};

/* Per-line regenerate lives in app.js (renderLines ↻ button) — one implementation only. */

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

const _applyLang = applyLang;
applyLang = function () { _applyLang(); if (curTab === "home") renderHome(); if (curTab === "compare") renderCompare(); if (curTab === "book") renderBookInfo(); renderNumHint(); };

function initV3() {
  if (LS.get("theme", "light") === "light") document.documentElement.classList.add("light"); else document.documentElement.classList.remove("light");
  $("#themeBtn").onclick = $("#themeBtn2").onclick = () => { document.documentElement.classList.toggle("light"); LS.set("theme", document.documentElement.classList.contains("light") ? "light" : "dark"); };
  $$("[data-tab]").forEach((b) => (b.onclick = () => showTab(b.dataset.tab, true)));
  $$("[data-goto]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); showTab(b.dataset.goto, true); }));
  $("#optNums").checked = LS.get("optNums", true); $("#optNums").onchange = (e) => { LS.set("optNums", e.target.checked); renderNumHint(); };
  // home
  $("#hDemoPlay").onclick = playHomeDemo; $("#hDemoBtn").onclick = playHomeDemo;
  $$("#hDemoMoods button").forEach((b) => (b.onclick = () => { homeMood = b.dataset.m; $$("#hDemoMoods button").forEach((x) => x.classList.toggle("on", x === b)); }));
  // compare
  $("#cmpBtn").onclick = runCompare;
  // book
  const savedBook = LS.get("bookTxt", ""); $("#bookTxt").value = (typeof savedBook === "string" && savedBook) || BOOK_EX.book; $("#bookTxt").oninput = () => { LS.set("bookTxt", $("#bookTxt").value); renderBookInfo(); };
  $$("#bookSeg button").forEach((b) => (b.onclick = () => { bookMode = b.dataset.m; $$("#bookSeg button").forEach((x) => x.classList.toggle("on", x === b)); renderBookInfo(); }));
  $("#bookExample").onclick = () => { $("#bookTxt").value = BOOK_EX[bookMode]; LS.set("bookTxt", $("#bookTxt").value); renderBookInfo(); };
  $("#bookBtn").onclick = runBook; $("#bookStop").onclick = () => bookAbort?.abort(); $("#bookAll").onclick = bookAllMp3;
  // reel
  $("#reelGo").onclick = recordReel;
  $("#reelDlg").addEventListener("close", () => { reelCancel = true; });
  applyLang(); renderNumHint();
  const h = INITIAL_HASH;
  showTab(h || (LS.get("visited", false) ? "studio" : "home")); LS.set("visited", true);
  if (curTab === "script") renderScript();
}
document.addEventListener("DOMContentLoaded", initV3);

/* ---------------- studio polish (v3.1) ---------------- */
Object.assign(EN, { tpl: "Templates", ph_proj: "Untitled project", addtag: "Add" });
const stripEmoji = (s) => s.replace(/[\p{Extended_Pictographic}\u200d\ufe0f⏸]+/gu, "").trim();
renderMoods = function () {
  const box = $("#moods"); if (!box) return; box.innerHTML = ""; box.className = "moods pills";
  const selIdx = MOODS.findIndex((m) => m[0] === selMood);
  const list = moodsOpen || selIdx >= 8 ? MOODS : MOODS.slice(0, 8);
  list.forEach(([id, bn, en]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = lang === "en" ? en : bn; b.className = id === selMood ? "on" : ""; b.onclick = () => { selMood = id; LS.set("mood", id); renderMoods(); renderInspector(); renderDock(); }; box.appendChild(b); });
  const mm = $("#moreMoods"); if (mm) mm.textContent = list.length < MOODS.length ? T(`আরো ${bnNum(MOODS.length - 8)}টি ধরন`, `${MOODS.length - 8} more styles`) : T("কম দেখান", "Show less");
};
const TAG_CLR = { "<short pause>": "#8A8F99", "<long pause>": "#8A8F99", "<laugh>": "#F5A54A", "<chuckle>": "#F5A54A", "<giggle>": "#F5A54A", "<sigh>": "#3A6FF2", "<breath>": "#3A6FF2", "<yawn>": "#3A6FF2", "<gasp>": "#8B5CF6", "<cry>": "#8B5CF6", "<whispers>": "#1F9D6B", "<shout>": "#F26B3A", "<cough>": "#8A8F99", "<throat-clearing>": "#8A8F99" };
renderTagbar = function () {
  const bar = $("#tagbar"); bar.innerHTML = `<span class="tglbl">${T("যোগ করুন", "Add")}</span>`;
  (tagsOpen ? TAGS : TAGS.slice(0, 6)).forEach(([tag, bn, en]) => {
    const b = document.createElement("button"); b.type = "button"; b.title = tag; b.innerHTML = `<i style="background:${TAG_CLR[tag] || "#8A8F99"}"></i>`; b.append(stripEmoji(lang === "en" ? en : bn));
    b.onclick = () => insertAtCursor($("#txt"), " " + tag + " "); bar.appendChild(b);
  });
  const m = document.createElement("button"); m.type = "button"; m.className = "more";
  m.textContent = tagsOpen ? T("কম", "Less") : T(`+${bnNum(TAGS.length - 6)}`, `+${TAGS.length - 6}`);
  m.onclick = () => { tagsOpen = !tagsOpen; renderTagbar(); }; bar.appendChild(m);
};
renderSamples = function () {
  const box = $("#samples"); if (!box) return; box.innerHTML = "";
  SAMPLE_LABELS.forEach(([k, bn, en]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = stripEmoji(lang === "en" ? en : bn); b.onclick = () => { $("#txt").value = SAMPLES[k]; renderCounter(); saveDraft(); }; box.appendChild(b); });
};
function renderDock() {
  if (!$("#dockVoice")) return;
  const v = voiceById(selVoice); const m = MOODS.find((x) => x[0] === selMood);
  $("#dockAv").src = avatarURL(v.id, v.g); $("#dockVoice").textContent = vName(v) + (m ? " · " + (lang === "en" ? m[2] : m[1]) : "");
  const t = $("#txt").value; const secs = Math.round(t.replace(/<[^>]+>/g, "").length / 14); const words = t.trim() ? t.trim().split(/\s+/).length : 0;
  $("#dockMeta").textContent = t.trim() ? T(`${bnNum(words)} শব্দ · প্রায় ${fmtDur(secs)}`, `${words} words · about ${secs}s`) : T("লিখলেই তৈরি", "Start typing");
}
const _rc2 = renderCounter;
renderCounter = function () { _rc2(); renderDock(); const s = $("#savedAt"); if (s && $("#txt").value) s.textContent = T("অটো-সেভ ✓", "Auto-saved ✓"); };
const _ri2 = renderInspector;
renderInspector = function () { _ri2(); const sm = $("#voiceNowM small"); if (sm) sm.textContent = stripEmoji(sm.textContent).replace(/·\s+/, "· "); renderDock(); };
document.addEventListener("DOMContentLoaded", () => {
  const pt = $("#projTitle"); if (pt) { pt.value = LS.get("projTitle", ""); pt.oninput = () => LS.set("projTitle", pt.value); }
  renderMoods(); renderTagbar(); renderSamples(); renderDock();
});

/* ---------------- other providers: Cartesia, ElevenLabs, custom (v3.2) ---------------- */
Object.assign(EN, {
  prov_h: "Other voice providers", prov_custom: "Custom API", seg_ext: "Other providers",
  prov_p: "Add Cartesia, ElevenLabs or any OpenAI-style TTS API next to Gemini. Keys stay in your browser; voices appear under Voice hub → Other providers and work in Studio, Multi-character and Compare.",
});
const PROV_INFO = {
  cartesia: { name: "Cartesia", keyUrl: "https://play.cartesia.ai/keys", ph: "sk_car_…", models: [["sonic-3.6", "Sonic 3.6 — সেরা"], ["sonic-3.5", "Sonic 3.5"], ["sonic-3", "Sonic 3"], ["sonic-latest", "Sonic latest"]], tag: "ct" },
  elevenlabs: { name: "ElevenLabs", keyUrl: "https://elevenlabs.io/app/settings/api-keys", ph: "sk_…", models: [["eleven_v3", "Eleven v3 — সবচেয়ে অভিব্যক্তিময়"], ["eleven_multilingual_v2", "Multilingual v2"], ["eleven_flash_v2_5", "Flash v2.5 — দ্রুত"], ["eleven_turbo_v2_5", "Turbo v2.5"]], tag: "el" },
};
const provState = () => { const s = LS.get("providers", {}); return s && typeof s === "object" ? s : {}; };
const saveProv = (s) => LS.set("providers", s);
// Pre-made demo voice catalogs (public/demos/cartesia.json, elevenlabs.json): listed for everyone, playable without a key.
window.DEMO_CAT = window.DEMO_CAT || { cartesia: [], elevenlabs: [] };
["cartesia", "elevenlabs"].forEach((p) => fetch(`/demos/${p}.json`, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : [])).then((a) => { if (Array.isArray(a) && a.length) { DEMO_CAT[p] = a; try { renderVoices(); window.KA?.refresh?.(); } catch (e) {} } }).catch(() => {}));
function extVoiceList() {
  const s = provState(), out = [], seen = new Set();
  for (const p of ["cartesia", "elevenlabs"]) for (const v of DEMO_CAT[p] || []) { const id = `${PROV_INFO[p].tag}:${v.id}`; seen.add(id); out.push({ id, name: v.name, g: normGender(v.g), desc: v.trait || PROV_INFO[p].name, builtin: false, ext: true, provider: p, demo: true }); }
  for (const p of ["cartesia", "elevenlabs"]) {
    const st = s[p]; if (!st?.key || !Array.isArray(st.voices)) continue;
    for (const v of st.voices) if (v && v.id && !seen.has(`${PROV_INFO[p].tag}:${v.id}`)) out.push({ id: `${PROV_INFO[p].tag}:${v.id}`, name: String(v.name || v.id).slice(0, 80), g: normGender(v.g), desc: (PROV_INFO[p].name + (v.desc ? " · " + v.desc : "")).slice(0, 120), builtin: false, ext: true, provider: p });
  }
  for (const c of Array.isArray(s.custom) ? s.custom : []) {
    for (const vn of String(c.voices || "").split(",").map((x) => x.trim()).filter(Boolean)) out.push({ id: `cx:${c.id}:${vn}`, name: vn, g: "neutral", desc: (c.name || "Custom") + " · " + (c.model || ""), builtin: false, ext: true, provider: "custom" });
  }
  return out;
}
const _customVoices = customVoices;
customVoices = function () { return [..._customVoices(), ...extVoiceList()]; };
const _renderVoices3 = renderVoices;
renderVoices = function () { _renderVoices3(); const c = $("#extCount"); if (c) c.textContent = bnNum(extVoiceList().length); const mc = $("#myCount"); if (mc) mc.textContent = bnNum(_customVoices().length); };

// Gemini-style inline tags → each provider's own syntax
function tagsFor(provider, model, text) {
  const map = provider === "elevenlabs" && model === "eleven_v3"
    ? { "short pause": "…", "long pause": "… …", laugh: "[laughs]", chuckle: "[chuckles]", giggle: "[giggles]", sigh: "[sighs]", whispers: "[whispers]", shout: "[shouting]", cry: "[crying]", gasp: "[gasps]", breath: "[breathes]", cough: "[coughs]", yawn: "[yawns]" }
    : provider === "cartesia"
      ? { "short pause": '<break time="400ms"/>', "long pause": '<break time="1s"/>', laugh: "[laughter]", chuckle: "[laughter]", giggle: "[laughter]" }
      : { "short pause": "…", "long pause": "… …" };
  return text.replace(/<([a-z][a-z -]*)>/gi, (m, t) => map[t.toLowerCase()] ?? "").replace(/\s{2,}/g, " ").trim();
}
async function extFetch(path, body, key, signal) {
  for (let i = 0; i < 3; i++) {
    let r;
    try { r = await fetch(path, { method: "POST", headers: { "content-type": "application/json", ...(key ? { "x-ext-key": key } : {}) }, body: JSON.stringify(body), signal }); }
    catch (e) { if (signal?.aborted) throw new DOMException("Aborted", "AbortError"); if (i < 2) { await sleep(1200 * (i + 1) ** 2, signal); continue; } throw new Error(T("নেটওয়ার্কে সমস্যা", "Network problem")); }
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    if (r.status === 429 && i < 2) { await sleep(1500 * (i + 1) ** 2, signal); continue; }
    if (j.error === "NO_EXT_KEY" || j.error === "BAD_EXT_KEY") { toast("⚠ " + (j.message || j.error), 6000); showTab("settings"); }
    throw new Error(j.message || j.error || "HTTP " + r.status);
  }
}
const _synth = synth;
// No Gemini key but another provider is set up → automatically use a matching voice from that provider
// (same gender, Bangla voices first; each Gemini voice maps to its own stable substitute so characters stay distinct).
let autoProvNote = false;
function autoExtVoice(gid) {
  const s = provState(); const gv = voiceById(gid) || {}; const g = gv.g === "female" ? "female" : gv.g === "male" ? "male" : "";
  let pool = [];
  for (const p of ["cartesia", "elevenlabs"]) { const st = s[p]; if (st?.key && Array.isArray(st.voices)) for (const v of st.voices) if (v && v.id) pool.push({ id: `${PROV_INFO[p].tag}:${v.id}`, name: v.name, g: normGender(v.g), bn: /^(bn|bengali)/i.test(v.lang || ""), p }); }
  if (!pool.length) { const cx = extVoiceList().filter((v) => /^cx:/.test(v.id)); if (cx.length) return cx[0]; return null; }
  const first = pool[0].p; pool = pool.filter((v) => v.p === first);
  // Sonic/Eleven models speak Bangla with any voice, so use every voice of the right gender (Bangla-tagged first)
  // rather than only the few Bangla-tagged ones — otherwise every character ends up with the same voice.
  const rank = (v) => (v.g === g ? 0 : v.g === "neutral" ? 2 : 4) + (v.bn ? 0 : 1);
  pool = pool.filter((v) => !g || v.g === g || v.g === "neutral").sort((a, b) => rank(a) - rank(b));
  if (!pool.length) pool = [first].length ? (provState()[first].voices || []).map((v) => ({ id: `${PROV_INFO[first].tag}:${v.id}` })) : pool;
  const order = VOICES.filter((v) => v.g === gv.g).map((v) => v.id); const i = Math.max(0, order.indexOf(gid));
  return pool[i % pool.length];
}
function effVoice(id) { if (/^(ct|el|cx):/.test(String(id)) || getKey()) return id; const v = autoExtVoice(id); return v ? v.id : id; }
synth = async function (o) {
  let m = String(o.voice || "").match(/^(ct|el|cx):(.+)$/);
  if (!m && !getKey()) {
    const sub = autoExtVoice(o.voice);
    if (sub) {
      if (!autoProvNote) { autoProvNote = true; toast(T("Gemini key নেই — তাই আপনার অন্য প্রোভাইডারের মানানসই কণ্ঠ দিয়ে বানানো হচ্ছে", "No Gemini key — using a matching voice from your other provider"), 5000); }
      o = { ...o, voice: sub.id }; m = o.voice.match(/^(ct|el|cx):(.+)$/);
    }
  }
  if (!m) return _synth(o);
  const s = provState();
  let body, key;
  if (m[1] === "cx") {
    const [pid, ...rest] = m[2].split(":"); const c = (s.custom || []).find((x) => x.id === pid);
    if (!c) throw new Error(T("এই কাস্টম API আর নেই — সেটিংসে দেখুন", "That custom API was removed"));
    key = c.key || ""; body = { provider: "custom", baseUrl: c.baseUrl, model: c.model, format: c.format, voice: rest.join(":"), text: tagsFor("custom", c.model, o.text), instructions: c.useStyle ? o.style : "" };
  } else {
    const p = m[1] === "ct" ? "cartesia" : "elevenlabs"; const st = s[p] || {};
    key = st.key; const model = st.model || PROV_INFO[p].models[0][0];
    body = { provider: p, model, voice: m[2], language: st.language || "bn", text: tagsFor(p, model, o.text) };
  }
  if (!body.text) return new Float32Array(0);
  const r = await extFetch("/api/tts-ext", body, key, o.signal);
  return audioFromResponse(r);
};

let provTab = "cartesia";
function renderProviders() {
  const box = $("#provBody"); if (!box) return; box.innerHTML = "";
  $$("#provSeg button").forEach((b) => b.classList.toggle("on", b.dataset.p === provTab));
  const s = provState();
  if (provTab !== "custom") {
    const info = PROV_INFO[provTab], st = s[provTab] || {};
    box.innerHTML = `<div class="provform">
      <a class="btn-ghost sm" target="_blank" rel="noopener"></a>
      <div class="keyrow"><input type="password" class="px-pk" autocomplete="off"><button class="btn-ghost px-pshow">👁</button></div>
      <div class="grid2"><label class="fld"><span>${T("মডেল", "Model")}</span><select class="px-pm"></select></label>
      <label class="fld"><span>${T("ভাষা কোড", "Language code")}</span><input class="px-pl" value="bn" maxlength="10"></label></div>
      <div class="row"><button class="btn-primary sm px-psave">${T("সেভ ও কণ্ঠ আনুন", "Save & load voices")}</button><button class="btn-ghost danger px-pdel">${T("মুছুন", "Remove")}</button></div>
      <p class="small px-pstat"></p></div>`;
    const a = $("a", box); a.href = info.keyUrl; a.textContent = info.keyUrl.replace("https://", "") + " ↗";
    $(".px-pk", box).placeholder = info.ph; $(".px-pk", box).value = st.key || "";
    info.models.forEach(([v, l]) => $(".px-pm", box).add(new Option(l, v, false, v === (st.model || info.models[0][0]))));
    $(".px-pl", box).value = st.language || "bn";
    $(".px-pshow", box).onclick = () => { const k = $(".px-pk", box); k.type = k.type === "password" ? "text" : "password"; };
    const stat = $(".px-pstat", box);
    if (st.voices?.length) stat.textContent = T(`✓ ${bnNum(st.voices.length)}টি কণ্ঠ যুক্ত আছে`, `✓ ${st.voices.length} voices added`);
    $(".px-psave", box).onclick = async (e) => {
      const key = $(".px-pk", box).value.trim(); if (!key) return toast(T("আগে key দিন", "Enter a key first"));
      const btn = e.currentTarget; btn.disabled = true; stat.textContent = T("কণ্ঠ আনা হচ্ছে…", "Loading voices…");
      try {
        let j;
        try { j = await extFetch("/api/voices-ext", { provider: provTab }, key); }
        catch (er) {
          // ElevenLabs keys without the voices_read permission can still speak: fall back to the premade voices.
          if (provTab !== "elevenlabs" || !/voices_read|permission|unauthori/i.test(er.message)) throw er;
          const pm = await fetch("/demos/el-premade.json").then((r) => r.json()).catch(() => []);
          j = { voices: pm.map((v) => ({ id: v.id, name: v.en, g: v.g, desc: [v.age, v.d].filter(Boolean).join(" · "), lang: "" })) };
          toast(T("এই key-তে কণ্ঠের তালিকা দেখার অনুমতি নেই — ElevenLabs-এর মূল কণ্ঠগুলো যোগ করা হলো", "This key can't list voices — added ElevenLabs' default voices"), 6000);
        }
        let vs = (j.voices || []).filter((v) => v && v.id);
        vs.sort((x, y) => (/^(bn|bengali)/i.test(y.lang) ? 1 : 0) - (/^(bn|bengali)/i.test(x.lang) ? 1 : 0));
        vs = vs.slice(0, 300);
        const ns = provState(); ns[provTab] = { key, model: $(".px-pm", box).value, language: $(".px-pl", box).value.trim() || "bn", voices: vs };
        if (!saveProv(ns)) throw new Error(T("ব্রাউজারে সেভ করা গেল না", "Could not save in browser"));
        stat.textContent = T(`✓ সেভ হয়েছে — ${bnNum(vs.length)}টি কণ্ঠ এসেছে। কণ্ঠ হাব → অন্য প্রোভাইডার দেখুন।`, `✓ Saved — ${vs.length} voices. See Voice hub → Other providers.`);
        renderVoices(); renderInspector();
        const first = vs[0]; if (first && (!/^(ct|el|cx):/.test(selVoice))) { pickVoice(`${PROV_INFO[provTab].tag}:${first.id}`); toast(T(`✓ এখন থেকে ${PROV_INFO[provTab].name}-র “${first.name}” কণ্ঠে বানাবে। স্টুডিওর “অন্যান্য কণ্ঠ” থেকে বদলাতে পারবেন।`, `✓ Now using ${PROV_INFO[provTab].name} voice “${first.name}”. Change it under “Other voices” in the studio.`), 7000); }
        if (window.KA && window.KA.refresh) window.KA.refresh();
      } catch (err) { stat.textContent = "⚠ " + err.message; }
      finally { btn.disabled = false; }
    };
    $(".px-pm", box).onchange = () => { const ns = provState(); if (ns[provTab]) { ns[provTab].model = $(".px-pm", box).value; saveProv(ns); } };
    $(".px-pl", box).onchange = () => { const ns = provState(); if (ns[provTab]) { ns[provTab].language = $(".px-pl", box).value.trim() || "bn"; saveProv(ns); } };
    $(".px-pdel", box).onclick = () => { const ns = provState(); delete ns[provTab]; saveProv(ns); if (/^(ct|el):/.test(selVoice)) pickVoice("Sulafat"); renderProviders(); renderVoices(); };
    return;
  }
  // custom OpenAI-compatible APIs (several allowed)
  const list = Array.isArray(s.custom) ? s.custom : [];
  const wrap = document.createElement("div"); wrap.className = "provform";
  wrap.innerHTML = `<p class="muted small">${T("যেকোনো OpenAI-ধরনের /audio/speech API — যেমন OpenAI, Groq, Together, OpenRouter, নিজের সার্ভার (Kokoro, Piper, XTTS ইত্যাদি)। Base URL শেষে /v1 পর্যন্ত দিন।", "Any OpenAI-style /audio/speech API — OpenAI, Groq, Together, your own server (Kokoro, Piper, XTTS…). Base URL up to /v1.")}</p><div class="cxlist"></div>
    <details class="cxadd"><summary class="btn-ghost sm">+ ${T("নতুন কাস্টম API", "Add custom API")}</summary>
    <div class="grid2"><label class="fld"><span>${T("নাম", "Name")}</span><input class="px-cn" placeholder="OpenAI"></label>
    <label class="fld"><span>Base URL</span><input class="px-cb" placeholder="https://api.openai.com/v1"></label>
    <label class="fld"><span>API key</span><input class="px-ck" type="password" autocomplete="off" placeholder="${T("না লাগলে খালি রাখুন", "Leave empty if none")}"></label>
    <label class="fld"><span>${T("মডেল", "Model")}</span><input class="px-cm" placeholder="gpt-4o-mini-tts"></label>
    <label class="fld"><span>${T("কণ্ঠ (কমা দিয়ে)", "Voices (comma-separated)")}</span><input class="px-cv" placeholder="alloy, nova, shimmer"></label>
    <label class="fld"><span>${T("অডিও ফরম্যাট", "Audio format")}</span><select class="px-cf"><option value="mp3">mp3</option><option value="wav">wav</option><option value="pcm">pcm (24kHz)</option></select></label></div>
    <label class="tg"><span>${T("পড়ার ধরন instructions হিসেবে পাঠান", "Send reading style as instructions")}</span><input type="checkbox" class="px-cs"><i></i></label>
    <div class="row"><button class="btn-primary sm px-cadd">${T("যোগ করুন", "Add")}</button><button class="btn-ghost sm px-ctest">${T("পরীক্ষা করুন", "Test")}</button></div><p class="small px-cstat"></p></details>`;
  box.appendChild(wrap);
  const cl = $(".cxlist", wrap);
  if (!list.length) cl.innerHTML = `<div class="muted small">${T("এখনো কোনো কাস্টম API নেই।", "No custom APIs yet.")}</div>`;
  list.forEach((c) => {
    const row = document.createElement("div"); row.className = "cxrow";
    row.innerHTML = `<div><b></b><small></small></div><button class="btn-ghost danger sm">${T("মুছুন", "Remove")}</button>`;
    $("b", row).textContent = c.name || c.baseUrl; $("small", row).textContent = `${c.baseUrl} · ${c.model} · ${String(c.voices).split(",").filter((x) => x.trim()).length} ${T("কণ্ঠ", "voices")}`;
    $("button", row).onclick = () => { const ns = provState(); ns.custom = (ns.custom || []).filter((x) => x.id !== c.id); saveProv(ns); if (selVoice.startsWith("cx:" + c.id + ":")) pickVoice("Sulafat"); renderProviders(); renderVoices(); };
    cl.appendChild(row);
  });
  const read = () => ({ id: Math.random().toString(36).slice(2, 8), name: $(".px-cn", wrap).value.trim() || "Custom", baseUrl: $(".px-cb", wrap).value.trim().replace(/\/+$/, ""), key: $(".px-ck", wrap).value.trim(), model: $(".px-cm", wrap).value.trim() || "tts-1", voices: $(".px-cv", wrap).value, format: $(".px-cf", wrap).value, useStyle: $(".px-cs", wrap).checked });
  const valid = (c) => { if (!/^https:\/\/[^/]+/.test(c.baseUrl)) return T("Base URL https:// দিয়ে শুরু হতে হবে", "Base URL must start with https://"); if (!String(c.voices).split(",").some((x) => x.trim())) return T("অন্তত একটি কণ্ঠের নাম দিন", "Add at least one voice name"); return ""; };
  const stat = $(".px-cstat", wrap);
  $(".px-ctest", wrap).onclick = async (e) => {
    const c = read(); const err = valid(c); if (err) return (stat.textContent = "⚠ " + err);
    const btn = e.currentTarget; btn.disabled = true; stat.textContent = T("পরীক্ষা হচ্ছে…", "Testing…");
    try { const r = await extFetch("/api/tts-ext", { provider: "custom", baseUrl: c.baseUrl, model: c.model, format: c.format, voice: c.voices.split(",")[0].trim(), text: "আসসালামু আলাইকুম, এটি একটি পরীক্ষা।" }, c.key); const a = await audioFromResponse(r); new Audio(URL.createObjectURL(encodeWAV(a))).play(); stat.textContent = T("✓ কাজ করছে — শুনুন", "✓ Works — listen"); }
    catch (er) { stat.textContent = "⚠ " + er.message; } finally { btn.disabled = false; }
  };
  $(".px-cadd", wrap).onclick = () => {
    const c = read(); const err = valid(c); if (err) return (stat.textContent = "⚠ " + err);
    const ns = provState(); ns.custom = [...(ns.custom || []), c]; if (!saveProv(ns)) return (stat.textContent = "⚠ " + T("সেভ করা গেল না", "Could not save"));
    toast(T("কাস্টম API যোগ হয়েছে ✓", "Custom API added ✓")); renderProviders(); renderVoices();
  };
}
document.addEventListener("DOMContentLoaded", () => {
  $$("#provSeg button").forEach((b) => (b.onclick = () => { provTab = b.dataset.p; renderProviders(); }));
  renderProviders(); renderVoices();
});
