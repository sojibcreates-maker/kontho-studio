/* Kontho Studio — client app. No build step. */
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SR = 24000;
const LS = {
  get(k, d) { try { const v = localStorage.getItem("kontho:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  // Returns false instead of throwing when storage is full/blocked, so a quota
  // failure never breaks typing, saving a draft, or a finished generation.
  set(k, v) { try { localStorage.setItem("kontho:" + k, JSON.stringify(v)); return true; } catch { return false; } },
};
// Escape anything user/AI/imported before it goes near innerHTML (the API key lives
// in localStorage, so an XSS here would steal it). Prefer textContent where possible.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cacheSet = (m,k,v,max=300) => { m.set(k,v); while(m.size>max) m.delete(m.keys().next().value); };
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

/* ---------------- i18n ---------------- */
const EN = {
  brand: "Kontho Studio", t_studio: "Studio", t_script: "Multi-character", t_design: "Voice design", t_library: "Library", t_history: "History", t_settings: "Settings",
  studio_h: "Type it. Hear it.", sample: "Sample text…", s_story: "Story", s_news: "News", s_ad: "Advert", s_lesson: "Lesson", s_waz: "Islamic talk", clear: "Clear",
  ph_txt: "Type or paste here… long text is fine, we split it automatically.", mood: "Reading style", ph_style: "Your own direction (e.g. whispering, mysterious)",
  pace: "Pace", pitch: "Pitch", energy: "Energy", finehint: "Pace/pitch/energy are directions to the AI — they colour the voice but are not exact controls. For a guaranteed speed change use Export speed.", model: "Model", speedExport: "Export speed", vol: "Volume", trim: "Trim silence", norm: "Normalize volume", usedict: "Use pronunciation dictionary",
  gen: "Make voice", stop: "Stop", voices: "Voices", ph_vsearch: "Search name or trait…", f_all: "All", f_female: "Female", f_male: "Male", f_fav: "★ Favourites", f_custom: "My voices",
  previewNote: "▶ makes a sample once, then it's saved for next time.",
  script_h: "One script, many characters", paste: "Paste script", export: "Export", import: "Import", clearall: "Clear all", chars: "Characters", newchar: "New character", lines: "Lines",
  gap: "Pause between lines", parallel: "Lines at once", genscene: "Make the whole scene",
  design_h: "Describe it, get a brand-new voice", design_p: "Describe age, timbre, accent and mood. The voice is saved to your Gemini project and works in Studio and Multi-character.",
  vname: "Voice name", vdesc: "Description", vgender: "Gender", vlang: "Language", vbase: "Base voice (remix)", create: "Create voice", myvoices: "My voices",
  lib_h: "Extended voice library", lib_p: "Hundreds of Google voices. Filter by language, gender and type; add the ones you like.", search: "Search", more: "More",
  hist_h: "Your clips — saved in this browser", conv_h: "Video to audio, format change, trim", conv_p: "Everything runs in your browser; nothing is uploaded.",
  drop: "Drop a file or tap here (MP4, MOV, WebM, MKV, MP3, M4A, WAV, OGG)", cstart: "Start (s)", cend: "End (s)", cfmt: "Format", cbr: "Quality (kbps)", cch: "Channels", convert: "Convert",
  key_h: "Your own free Gemini key", k1: "Open aistudio.google.com/apikey (sign in with Google)", k2: "Press “Create API key” and copy it", k3: "Paste below and press “Save & test”",
  savetest: "Save & test", delkey: "Delete key", keyNote: "The key is saved in your browser. Each request sends it through this site's server to Google; the server never stores or logs it. Usage follows Google's free quota.",
  dict_h: "Pronunciation dictionary", dict_p: "Write what to read instead of a word that comes out wrong. e.g. AI → এআই", addword: "Add word",
  bg_h: "Background music", bgchoose: "Choose music file", nofile: "No file chosen", bg_p: "Add a music file; it's mixed under the voice on export.", bgvol: "Music volume", bgon: "Add music",
  aipaste: "Arrange script with AI", g_title: "How to write so AI detects it best", g1a: "One line per speech.", g1b: "Press Enter when a speaker finishes.", g2a: "Say who speaks.", g2b: "“Rafi said”, “Mother said” — or best: “Rafi: …”", g3a: "Introduce characters.", g3b: "Mention age and gender the first time: “70-year-old grandpa”, “little girl Mim”.", g4a: "Mood in brackets.", g4b: "“Rafi (angry): …”, “Mother (whispering): …”", g5a: "Keep narration separate.", g5b: "Text outside dialogue is read by the narrator (কথক).", g6a: "Sounds and pauses.", g6b: "Use <laugh>, <sigh>, <short pause>.", g_best: "Most accurate format:", g_example: "Insert example", g_prompt: "Copy prompt for ChatGPT/Gemini", g_prompt_p: "Copy the prompt into ChatGPT or Gemini with your story topic — it writes the script in exactly this format. Then paste it here.", aidetect: "Detect characters with AI", use: "Read as “Name: line”",
  g_make: "Create", g_voice: "Voices", g_tools: "Tools", g_mine: "Mine", new: "New", t_voices: "Voice hub", t_dict: "Pronunciation", one: "Single voice", voice: "Voice", allvoices: "All voices →", ownstyle: "Own direction", fine: "Fine-tune", reset: "Reset", output: "Output",
  seg_builtin: "Studio voices", seg_mine: "My voices", seg_lib: "Google library", alllang: "All languages", b_script: "Script", b_voices: "Voices", b_more: "More", word: "Word", readas: "Read as", appear: "Look & language", theme: "Dark / Light", scripthint: "Only changed lines are re-made", ph_hsearch: "Search history…", t_convert: "Video → Audio",
  foot: "Voices made with Google Gemini. Don't clone anyone's voice or use it to deceive.", paste_p: "Paste any story, play or script. AI finds the characters, who says each line, and casts matching voices by gender, age and mood.", cancel: "Cancel",
};
const BN = {};
let lang = LS.get("lang", "bn");
function applyLang() {
  document.documentElement.lang = lang;
  $$("[data-i]").forEach((el) => {
    const k = el.dataset.i;
    if (!(k in BN)) BN[k] = el.textContent;
    el.textContent = lang === "en" ? (EN[k] || BN[k]) : BN[k];
  });
  $$("[data-ph]").forEach((el) => {
    const k = el.dataset.ph;
    if (!("ph:" + k in BN)) BN["ph:" + k] = el.placeholder;
    el.placeholder = lang === "en" ? (EN[k] || BN["ph:" + k]) : BN["ph:" + k];
  });
  $("#langBtn").textContent = lang === "en" ? "বাং" : "EN";
  renderMoods(); renderVoices(); updateSliders(); renderCounter(); refreshKeyBadge();
}
const T = (bn, en) => (lang === "en" ? en : bn);
const bnNum = (n) => (lang === "en" ? String(n) : String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]));

/* ---------------- voices ---------------- */
const VOICES = [
  // female
  ["Zephyr", "রূপা", "Rupa", "f", "উজ্জ্বল", "Bright"], ["Kore", "সাবরিনা", "Sabrina", "f", "দৃঢ়", "Firm"], ["Leda", "পুষ্প", "Pushpo", "f", "তরুণ", "Youthful"],
  ["Aoede", "মেঘলা", "Meghla", "f", "হালকা মেজাজ", "Breezy"], ["Callirrhoe", "নদী", "Nodi", "f", "সহজ-সরল", "Easy-going"], ["Autonoe", "তারা", "Tara", "f", "উজ্জ্বল", "Bright"],
  ["Despina", "জারা", "Zara", "f", "মসৃণ", "Smooth"], ["Erinome", "রিমি", "Rimi", "f", "স্পষ্ট", "Clear"], ["Laomedeia", "দোলা", "Dola", "f", "চনমনে", "Upbeat"],
  ["Achernar", "স্নিগ্ধা", "Snigdha", "f", "কোমল", "Soft"], ["Gacrux", "রোকেয়া", "Rokeya", "f", "পরিণত", "Mature"], ["Pulcherrima", "তৃষা", "Trisha", "f", "সপ্রতিভ", "Forward"],
  ["Vindemiatrix", "সুমাইয়া", "Sumaiya", "f", "নম্র", "Gentle"], ["Sulafat", "মিতালি", "Mitali", "f", "উষ্ণ", "Warm"],
  // male
  ["Puck", "রবি", "Robi", "m", "চনমনে", "Upbeat"], ["Charon", "আরিফ", "Arif", "m", "তথ্যবহুল", "Informative"], ["Fenrir", "সাকিব", "Sakib", "m", "উত্তেজিত", "Excitable"],
  ["Orus", "জামিল", "Jamil", "m", "দৃঢ়", "Firm"], ["Enceladus", "অনিক", "Anik", "m", "নিঃশ্বাস-মাখা", "Breathy"], ["Iapetus", "সৌরভ", "Sourav", "m", "স্পষ্ট", "Clear"],
  ["Umbriel", "নাঈম", "Nayeem", "m", "সহজ-সরল", "Easy-going"], ["Algieba", "সাদমান", "Sadman", "m", "মসৃণ", "Smooth"], ["Algenib", "বাবর", "Babor", "m", "ভারী খসখসে", "Gravelly"],
  ["Rasalgethi", "মিজান", "Mizan", "m", "তথ্যবহুল", "Informative"], ["Alnilam", "শাহেদ", "Shahed", "m", "দৃঢ়", "Firm"], ["Schedar", "রাশেদ", "Rashed", "m", "সমান তাল", "Even"],
  ["Achird", "তাহমিদ", "Tahmid", "m", "বন্ধুসুলভ", "Friendly"], ["Zubenelgenubi", "রাজু", "Raju", "m", "ঘরোয়া", "Casual"], ["Sadachbia", "ইমন", "Emon", "m", "প্রাণবন্ত", "Lively"],
  ["Sadaltager", "হাবিব", "Habib", "m", "জ্ঞানী", "Knowledgeable"],
].map(([id, bn, en, g, tb, te]) => ({ id, bn, en, g: g === "f" ? "female" : "male", tb, te, builtin: true }));
const COLORS = ["#f5b63c", "#ff7a59", "#7ad3ff", "#b794f6", "#3ecf8e", "#f687b3", "#fbd38d", "#90cdf4"];
const normGender = (g) => { g = String(g || "").toLowerCase(); return g.startsWith("f") ? "female" : g.startsWith("m") ? "male" : "neutral"; };
// Custom voices come from localStorage / the library API: never trust their shape.
// Samples are NOT kept here (IndexedDB previews store) — base64 in localStorage blew the quota.
function customVoices() {
  const raw = LS.get("customVoices", []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((v) => v && typeof v.id === "string" && v.id).map((v) => ({
    id: v.id, name: String(v.name || v.id).slice(0, 80), g: normGender(v.g ?? v.gender),
    desc: String(v.desc || "").slice(0, 120), builtin: false,
  }));
}
const allVoices = () => [...VOICES, ...customVoices()];
const voiceById = (id) => allVoices().find((v) => v.id === id) || VOICES[13];
const vName = (v) => (v.builtin ? (lang === "en" ? v.en : v.bn) : v.name);
const vTrait = (v) => (v.builtin ? (lang === "en" ? v.te : v.tb) : v.desc || T("আমার কণ্ঠ", "My voice"));

let selVoice = LS.get("voice", "Sulafat");
let vFilter = "all";
let favs = new Set(LS.get("favs", []));

let hubSeg = "builtin";
const avColor = (v, i = 0) => { const c = [["#f7c15c","#ff7a59"],["#8b7bff","#b794f6"],["#7ad3ff","#3b82f6"],["#3ecf8e","#10b981"],["#f687b3","#ec4899"],["#fbd38d","#f59e0b"],["#90cdf4","#8b7bff"],["#ff7a59","#f687b3"]]; let h = 0; for (const ch of v.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const [x, y] = c[h % c.length]; return `linear-gradient(135deg,${x},${y})`; };
const USE = { Sulafat: "গল্প, বিজ্ঞাপন", Zephyr: "বিজ্ঞাপন", Charon: "সংবাদ, পাঠ", Achernar: "কবিতা", Schedar: "ডকুমেন্টারি", Sadaltager: "বয়ান, পাঠ", Laomedeia: "শিশুতোষ", Algenib: "ভৌতিক", Achird: "পডকাস্ট", Gacrux: "গল্প", Kore: "সংবাদ", Puck: "বিজ্ঞাপন", Rasalgethi: "পাঠ", Iapetus: "সংবাদ", Erinome: "পাঠ", Vindemiatrix: "বয়ান", Enceladus: "গল্প", Fenrir: "বিজ্ঞাপন", Sadachbia: "পডকাস্ট", Leda: "শিশুতোষ" };
function waveBars(id) { let h = 7; for (const ch of id) h = (h * 17 + ch.charCodeAt(0)) % 997; let o = ""; for (let j = 0; j < 26; j++) o += `<i style="height:${20 + Math.abs(Math.sin(h + j * 0.7)) * 80}%"></i>`; return o; }
function voiceCard(v, opts = {}) {
  const el = document.createElement("div");
  el.className = "vc" + (!opts.noSelect && v.id === selVoice ? " sel" : "");
  el.innerHTML = `<button class="st ${favs.has(v.id) ? "on" : ""}" title="favourite"><svg><use href="#i-star"/></svg></button>
    <img class="av" src="${avatarURL(v.id, v.g)}" alt="" loading="lazy">${v.g === "female" ? '<span class="g f">♀</span>' : v.g === "male" ? '<span class="g m">♂</span>' : ""}
    <b></b><small></small><div class="mw">${waveBars(v.id)}</div>
    <button class="pb" title="preview"><svg><use href="#i-play"/></svg></button>`;
  $("b", el).textContent = vName(v);
  $("small", el).textContent = vTrait(v) + (v.builtin && USE[v.id] && lang === "bn" ? " · " + USE[v.id] : "");
  el.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    if (opts.onPick) return opts.onPick(v);
    pickVoice(v.id);
  });
  $(".st", el).onclick = () => { favs.has(v.id) ? favs.delete(v.id) : favs.add(v.id); LS.set("favs", [...favs]); renderVoices(); renderInspector(); };
  $(".pb", el).dataset.pv = v.id; $(".pb", el).onclick = (e) => { e.stopPropagation(); previewVoice(v, e.currentTarget); };
  return el;
}
const voiceRow = (v, i, opts) => voiceCard(v, opts || {});
function pickVoice(id) { selVoice = id; LS.set("voice", id); const r = LS.get("recent", []).filter((x) => x !== id); r.unshift(id); LS.set("recent", r.slice(0, 6)); renderVoices(); renderInspector(); toast(T("কণ্ঠ বাছাই: ", "Voice: ") + vName(voiceById(id))); }
function renderVoices() {
  const list = $("#vList"); if (!list) return;
  const q = ($("#vSearch").value || "").trim().toLowerCase();
  const items = allVoices().filter((v) => {
    if (hubSeg === "builtin" && !v.builtin) return false;
    if (hubSeg === "custom" && (v.builtin || v.ext)) return false;
    if (hubSeg === "ext" && !v.ext) return false;
    if (vFilter === "female" && v.g !== "female") return false;
    if (vFilter === "male" && v.g !== "male") return false;
    if (vFilter === "fav" && !favs.has(v.id)) return false;
    if (!q) return true;
    return [v.bn, v.en, v.name, v.tb, v.te, v.desc, v.id, USE[v.id]].filter(Boolean).join(" ").toLowerCase().includes(q);
  });
  list.innerHTML = "";
  const groups = [["female", T("নারী কণ্ঠ", "Female voices"), "♀", "f"], ["male", T("পুরুষ কণ্ঠ", "Male voices"), "♂", "m"], ["other", T("অন্যান্য", "Other"), "◎", "o"]];
  list.classList.remove("vgrid");
  for (const [g, label, icon, cls] of groups) {
    const gi = items.filter((v) => (g === "other" ? v.g !== "female" && v.g !== "male" : v.g === g)); if (!gi.length) continue;
    const h = document.createElement("div"); h.className = "vsec " + cls; h.innerHTML = `<span class="ico">${icon}</span><span></span><span class="pill">${bnNum(gi.length)}</span><span class="ln"></span>`; $("span:nth-child(2)", h).textContent = label; list.appendChild(h);
    const grid = document.createElement("div"); grid.className = "vgrid"; gi.forEach((v) => grid.appendChild(voiceCard(v))); list.appendChild(grid);
  }
  if (!items.length) list.innerHTML = `<div class="empty">${hubSeg === "custom" ? T("এখনো নিজের কণ্ঠ নেই — ভয়েস ডিজাইনে তৈরি করুন বা Google লাইব্রেরি থেকে যোগ করুন।", "No voices yet — create one in Voice design or add from the Google library.") : T("কিছু পাওয়া যায়নি", "Nothing found")}</div>`;
  const mc = $("#myCount"); if (mc) mc.textContent = bnNum(customVoices().length);
}
function voiceNowHTML(v) {
  return `<img class="av" src="${avatarURL(v.id, v.g)}" alt=""><div class="nm"><b></b><small></small></div><span class="pb"><svg><use href="#i-play"/></svg></span>`;
}
function renderInspector() {
  const v = voiceById(selVoice);
  for (const box of [$("#voiceNow"), $("#voiceNowM")]) {
    if (!box) continue;
    box.innerHTML = box.id === "voiceNow" ? `<div class="voice-now">${voiceNowHTML(v)}</div>` : voiceNowHTML(v);
    $("b", box).textContent = vName(v) + (v.g === "female" ? " ♀" : v.g === "male" ? " ♂" : "");
    const m = MOODS.find((x) => x[0] === selMood);
    $("small", box).textContent = vTrait(v) + (box.id === "voiceNowM" && m ? " · " + m[4] + " " + (lang === "en" ? m[2] : m[1]) : "");
    const pb = $(".pb", box); pb.onclick = (e) => { e.stopPropagation(); previewVoice(v, pb); };
  }
  const mini = $("#voiceMini"); if (!mini) return; mini.innerHTML = "";
  const ids = [...new Set([...favs, ...LS.get("recent", []), "Sulafat", "Zephyr", "Charon", "Achernar", "Sadaltager"])].filter((id) => allVoices().some((x) => x.id === id)).slice(0, 7);
  ids.forEach((id) => { const x = voiceById(id); const b = document.createElement("button"); b.innerHTML = `<img src="${avatarURL(x.id, x.g)}" alt="">`; b.title = vName(x); if (id === selVoice) b.className = "sel"; b.onclick = () => pickVoice(id); mini.appendChild(b); });
}

/* ---------------- moods & style ---------------- */
const MOODS = [
  ["natural", "স্বাভাবিক", "Natural", "natural and conversational, like talking to a friend", "💬"],
  ["story", "গল্প বলা", "Storytelling", "storytelling, slow and immersive with a little mystery, expressive pauses", "📖"],
  ["news", "সংবাদ", "News", "professional TV news presenter, crisp, neutral and authoritative", "📰"],
  ["ad", "বিজ্ঞাপন", "Advert", "energetic advert voice-over, quick, catchy and persuasive", "📣"],
  ["teach", "শেখানো", "Teaching", "patient teacher, clear and well articulated, friendly", "🎓"],
  ["emotional", "আবেগী", "Emotional", "deeply emotional and heartfelt, tender", "💗"],
  ["motivate", "অনুপ্রেরণা", "Motivational", "strong, inspiring motivational speaker, building energy", "🔥"],
  ["podcast", "পডকাস্ট", "Podcast", "relaxed podcast host, warm and intimate close-mic delivery", "🎧"],
  ["kids", "শিশুতোষ", "Kids", "playful and animated for children, bright and fun", "🧸"],
  ["poem", "কবিতা আবৃত্তি", "Poetry", "Bengali poetry recitation (abritti), rhythmic, dramatic and lyrical", "✍️"],
  ["horror", "ভৌতিক", "Horror", "eerie horror narration, low, tense whispering suspense", "👻"],
  ["waz", "বয়ান", "Sermon", "calm, respectful Islamic lecture tone, gentle and sincere", "🕌"],
  ["sad", "দুঃখী", "Sad", "sad and melancholic, subdued", "🌧️"],
  ["angry", "রাগী", "Angry", "angry and intense, forceful", "😠"],
  ["whisper", "ফিসফিস", "Whisper", "whispering softly and intimately", "🤫"],
  ["doc", "ডকুমেন্টারি", "Documentary", "calm nature documentary narrator, awe-inspired and measured", "🌿"],
];
let selMood = LS.get("mood", "natural");
let moodsOpen = false;
function renderMoods() {
  const box = $("#moods"); if (!box) return;
  box.innerHTML = "";
  const selIdx = MOODS.findIndex((m) => m[0] === selMood);
  const list = moodsOpen || selIdx >= 8 ? MOODS : MOODS.slice(0, 8);
  list.forEach(([id, bn, en, , e]) => {
    const b = document.createElement("button");
    b.innerHTML = `<em>${e || "🎙"}</em>`; b.append(lang === "en" ? en : bn);
    b.className = id === selMood ? "on" : "";
    b.onclick = () => { selMood = id; LS.set("mood", id); renderMoods(); renderInspector(); };
    box.appendChild(b);
  });
  const mm = $("#moreMoods"); if (mm) mm.textContent = list.length < MOODS.length ? T(`+ আরো ${bnNum(MOODS.length - 8)}টি ধরন`, `+ ${MOODS.length - 8} more styles`) : T("কম দেখান", "Show less");
}
const PACE = [["খুব ধীর", "Very slow", "speaking very slowly"], ["ধীর", "Slow", "speaking slowly"], ["স্বাভাবিক", "Normal", ""], ["দ্রুত", "Fast", "speaking fast"], ["খুব দ্রুত", "Very fast", "speaking rapidly"]];
const PITCH = [["খুব নিচু", "Very low", "very low, deep pitch"], ["নিচু", "Low", "low pitch"], ["স্বাভাবিক", "Normal", ""], ["উঁচু", "High", "higher pitch"], ["খুব উঁচু", "Very high", "very high pitch"]];
const ENERGY = [["শান্ত", "Calm", "very calm and soft"], ["নরম", "Relaxed", "relaxed"], ["স্বাভাবিক", "Normal", ""], ["প্রাণবন্ত", "Lively", "lively and animated"], ["উচ্ছ্বসিত", "Excited", "highly energetic and excited"]];
function fillRange(el) { const p = ((el.value - el.min) / (el.max - el.min)) * 100; el.style.setProperty("--p", p + "%"); }
function updateSliders() {
  $$('input[type=range]').forEach(fillRange);
  const f = (arr, id) => { const a = arr[+$("#" + id).value]; $("#" + id + "Out").textContent = lang === "en" ? a[1] : a[0]; };
  if (!$("#pace")) return;
  f(PACE, "pace"); f(PITCH, "pitch"); f(ENERGY, "energy");
  $("#rateOut").textContent = (+$("#rate").value).toFixed(2) + "×";
  $("#volOut").textContent = Math.round($("#vol").value * 100) + "%";
  $("#gapOut").textContent = $("#gap").value + " ms";
  $("#bgVolOut").textContent = Math.round($("#bgVol").value * 100) + "%";
}
function buildStyle(moodId, extra = "") {
  const m = MOODS.find((x) => x[0] === moodId) || MOODS[0];
  const parts = [m[3], PACE[+$("#pace").value][2], PITCH[+$("#pitch").value][2], ENERGY[+$("#energy").value][2], extra].filter(Boolean);
  return parts.join(", ");
}

/* ---------------- inline tags ---------------- */
const TAGS = [["<short pause>", "⏸ ছোট বিরতি", "⏸ short pause"], ["<long pause>", "⏸⏸ লম্বা বিরতি", "⏸⏸ long pause"], ["<laugh>", "😄 হাসি", "😄 laugh"], ["<chuckle>", "🙂 মুচকি", "🙂 chuckle"],
  ["<sigh>", "😮‍💨 দীর্ঘশ্বাস", "😮‍💨 sigh"], ["<gasp>", "😲 হাঁপ", "😲 gasp"], ["<breath>", "🌬 শ্বাস", "🌬 breath"], ["<cough>", "🤧 কাশি", "🤧 cough"], ["<cry>", "😢 কান্না", "😢 cry"],
  ["<whispers>", "🤫 ফিসফিস", "🤫 whispers"], ["<shout>", "📣 চিৎকার", "📣 shout"], ["<yawn>", "🥱 হাই", "🥱 yawn"], ["<giggle>", "🤭 খিলখিল", "🤭 giggle"], ["<throat-clearing>", "গলা খাঁকারি", "throat clear"]];
let tagsOpen = false;
function renderTagbar() {
  const bar = $("#tagbar"); bar.innerHTML = "";
  (tagsOpen ? TAGS : TAGS.slice(0, 6)).forEach(([tag, bn, en]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = lang === "en" ? en : bn; b.title = tag;
    b.onclick = () => insertAtCursor($("#txt"), " " + tag + " ");
    bar.appendChild(b);
  });
  const m = document.createElement("button"); m.type = "button"; m.className = "more";
  m.textContent = tagsOpen ? T("কম", "Less") : T(`+ আরো ${bnNum(TAGS.length - 6)}`, `+ ${TAGS.length - 6} more`);
  m.onclick = () => { tagsOpen = !tagsOpen; renderTagbar(); }; bar.appendChild(m);
}
function insertAtCursor(ta, s) {
  const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
  ta.value = ta.value.slice(0, a) + s + ta.value.slice(b);
  ta.selectionStart = ta.selectionEnd = a + s.length; ta.focus(); renderCounter(); saveDraft();
}

/* ---------------- samples ---------------- */
const SAMPLES = {
  story: "অনেক দিন আগের কথা। এক ছোট্ট গ্রামে থাকত এক বুড়ো জেলে। <short pause> প্রতিদিন ভোরে সে নদীতে জাল ফেলত, আর গুনগুন করে গান গাইত। একদিন জালে উঠে এলো এক সোনালি মাছ... <gasp> মাছটা কথা বলে উঠল!",
  news: "শুভ সন্ধ্যা। আজকের প্রধান খবর। রাজধানীতে আজ থেকে শুরু হয়েছে সপ্তাহব্যাপী আন্তর্জাতিক বইমেলা। আয়োজকরা জানিয়েছেন, এবার পাঁচ শতাধিক প্রকাশনা সংস্থা অংশ নিচ্ছে।",
  ad: "আর অপেক্ষা কেন? আজই ঘরে আনুন নতুন স্বাদের চা! এক চুমুকেই জেগে উঠবে আপনার পুরো দিন। এখনই অর্ডার করুন, পেয়ে যান বিশেষ ছাড়!",
  lesson: "আজ আমরা শিখব সালোকসংশ্লেষণ। সহজ কথায়, গাছ সূর্যের আলো, পানি আর কার্বন ডাই-অক্সাইড ব্যবহার করে নিজের খাবার তৈরি করে। <short pause> আর এই প্রক্রিয়ায় বাতাসে ছেড়ে দেয় অক্সিজেন।",
  waz: "প্রিয় ভাই ও বোনেরা, ধৈর্য এমন এক গুণ, যা মানুষকে কঠিন সময়েও স্থির রাখে। <short pause> যে ধৈর্য ধরে, সে কখনো খালি হাতে ফেরে না।",
};

const SAMPLE_LABELS = [["story", "📖 গল্প", "📖 Story"], ["news", "📰 সংবাদ", "📰 News"], ["ad", "📣 বিজ্ঞাপন", "📣 Advert"], ["lesson", "🎓 পাঠ", "🎓 Lesson"], ["waz", "🕌 বয়ান", "🕌 Talk"]];
function renderSamples() {
  const box = $("#samples"); if (!box) return; box.innerHTML = "";
  SAMPLE_LABELS.forEach(([k, bn, en]) => { const b = document.createElement("button"); b.textContent = lang === "en" ? en : bn; b.onclick = () => { $("#txt").value = SAMPLES[k]; renderCounter(); saveDraft(); }; box.appendChild(b); });
}

/* ---------------- API ---------------- */
const getKey = () => LS.get("key", "");
async function api(path, opts = {}, tries = 3) {
  const headers = { "content-type": "application/json", ...(opts.headers || {}) };
  const k = getKey(); if (k) headers["x-user-key"] = k;
  // Retry ONLY what can succeed on a second try: 429 (quota), network failure, timeout.
  // A bad key/voice/model (4xx) fails identically every time — surface it at once.
  for (let i = 0; i < tries; i++) {
    let r;
    try {
      const timeout = AbortSignal.timeout(90000);
      const signal = opts.signal && AbortSignal.any ? AbortSignal.any([opts.signal, timeout]) : (opts.signal || timeout);
      r = await fetch(path, { ...opts, headers, signal });
    } catch (e) {
      if (opts.signal?.aborted) throw new DOMException("Aborted", "AbortError");
      if (i < tries - 1) { await sleep(1200 * (i + 1) ** 2, opts.signal); continue; }
      throw new Error(T("নেটওয়ার্কে সমস্যা — আবার চেষ্টা করুন", "Network problem — please try again"));
    }
    const body = await r.json().catch(() => ({}));
    if (r.ok) return body;
    if (body.error === "NO_KEY" || (r.status === 401 && body.error !== "BAD_KEY")) {
      const hasExt = typeof extVoiceList === "function" && extVoiceList().length;
      if (hasExt) toast(T("এই কাজটার জন্য Gemini key লাগবে (যেমন AI বিশ্লেষণ)। ভয়েস বানানো আপনার অন্য প্রোভাইডার দিয়েই চলবে।", "This feature needs a Gemini key. Voice generation works with your other provider."), 7000);
      else { toast(T("আগে আপনার ফ্রি Gemini key বসান", "Add your free Gemini key first")); if (window.openKeyDlg) window.openKeyDlg(); else showTab("settings"); }
      throw new Error("NO_KEY");
    }
    if (body.error === "BAD_KEY" || r.status === 401 || r.status === 403) {
      toast(T("Gemini key টা গ্রহণ করেনি — সেটিংসে key টা যাচাই করুন", "Gemini rejected this key — check it in Settings"), 6000); showTab("settings"); throw new Error("BAD_KEY");
    }
    if ((r.status === 429 || r.status === 504) && i < tries - 1) { await sleep(1500 * (i + 1) ** 2, opts.signal); continue; }
    if (r.status === 429) throw new Error(T("Google-এর সীমা শেষ (quota) — কিছুক্ষণ পরে আবার চেষ্টা করুন", "Google quota reached — wait a bit and try again") + (body.message ? " (" + body.message + ")" : ""));
    throw new Error(body.message || body.error || "HTTP " + r.status);
  }
}
const sleep = (ms, signal) => new Promise((res, rej) => { const t = setTimeout(res, ms); signal?.addEventListener("abort", () => { clearTimeout(t); rej(new DOMException("Aborted", "AbortError")); }); });
async function synth({ text, voice, style, model, signal }) {
  const r = await api("/api/tts", { method: "POST", body: JSON.stringify({ text, voice, style, model }), signal });
  return audioFromResponse(r);
}
// Gemini's exact audio shape is untested: accept raw PCM (l16) at the stated rate,
// or a wrapped WAV/MP3 which the browser decodes. Always return mono Float32 @ SR.
async function audioFromResponse(r) {
  const mime = String(r.mime || "");
  if (/wav|mpeg|mp3|ogg|webm/.test(mime)) {
    const bin = b64ToBytes(r.audio);
    const buf = await decodeFile(new Blob([bin], { type: mime.split(";")[0] }));
    return resampleMono(buf, SR);
  }
  const x = b64ToFloat(r.audio);
  const rate = Number(r.sampleRate) || SR;
  return rate === SR ? x : resampleLinear(x, rate, SR);
}
function resampleLinear(x, from, to) {
  if (!x.length || from === to) return x;
  const n = Math.max(1, Math.round((x.length * to) / from)), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = (i * from) / to, a = Math.floor(p), b = Math.min(x.length - 1, a + 1); out[i] = x[a] + (x[b] - x[a]) * (p - a); }
  return out;
}

/* ---------------- audio utils ---------------- */
function b64ToBytes(b64) {
  let s = String(b64 || "").replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "");
  while (s.length % 4) s += "=";
  const bin = atob(s); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64ToFloat(b64) {
  const bytes = b64ToBytes(b64); const n = bytes.length >> 1; const out = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = bytes[2 * i] | (bytes[2 * i + 1] << 8); if (s >= 32768) s -= 65536; out[i] = s / 32768; }
  return out;
}
function concat(parts) { const len = parts.reduce((n, p) => n + p.length, 0); const o = new Float32Array(len); let off = 0; for (const p of parts) { o.set(p, off); off += p.length; } return o; }
const silence = (ms, sr = SR) => new Float32Array(Math.round((ms / 1000) * sr));
function trimSilence(x, thr = 0.012, padMs = 80) {
  let a = 0, b = x.length - 1; while (a < b && Math.abs(x[a]) < thr) a++; while (b > a && Math.abs(x[b]) < thr) b--;
  const pad = Math.round((padMs / 1000) * SR); return x.slice(Math.max(0, a - pad), Math.min(x.length, b + pad));
}
function normalize(x, peak = 0.95) { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); if (m < 1e-4) return x; const g = peak / m; return x.map((v) => v * g); }
function gain(x, g) { if (g === 1) return x; return x.map((v) => Math.max(-1, Math.min(1, v * g))); }
// WSOLA time-stretch: changes speed without changing pitch.
function timeStretch(x, rate) {
  if (Math.abs(rate - 1) < 0.01 || !x.length) return x;
  const N = 1024, Hs = N / 2, Ha = Math.round(Hs * rate), tol = 256;
  // Very short clips: pad with silence so at least one full window runs (was: pure silence out).
  if (x.length < N + tol + Ha) { const p = new Float32Array(N + tol + Ha); p.set(x); x = p; }
  const win = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
  const outLen = Math.ceil(x.length / rate) + N; const y = new Float32Array(outLen); const w = new Float32Array(outLen);
  let prev = 0, outPos = 0;
  for (let inPos = 0; inPos + N + tol < x.length; inPos += Ha, outPos += Hs) {
    let best = 0;
    if (outPos > 0) {
      let bestC = -Infinity;
      for (let d = -tol; d <= tol; d += 4) {
        const s = inPos + d; if (s < 0) continue; let c = 0;
        for (let i = 0; i < Hs; i += 4) c += x[s + i] * x[prev + Hs + i];
        if (c > bestC) { bestC = c; best = d; }
      }
    }
    const s = Math.max(0, inPos + best);
    for (let i = 0; i < N; i++) { y[outPos + i] += x[s + i] * win[i]; w[outPos + i] += win[i]; }
    prev = s;
  }
  for (let i = 0; i < outLen; i++) if (w[i] > 1e-3) y[i] /= w[i];
  // Keep the final partial window instead of truncating the tail.
  let end = Math.min(outLen, Math.ceil(x.length / rate) + Hs);
  while (end > 0 && w[end - 1] <= 1e-3) end--;
  return y.slice(0, Math.max(1, end));
}
function encodeWAV(x, sr = SR, ch = 1, interleaved = null) {
  const data = interleaved || x; const buf = new ArrayBuffer(44 + data.length * 2); const v = new DataView(buf);
  const ws = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  ws(0, "RIFF"); v.setUint32(4, 36 + data.length * 2, true); ws(8, "WAVE"); ws(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, ch, true); v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); ws(36, "data"); v.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
  return new Blob([buf], { type: "audio/wav" });
}
const toI16 = (f) => { const o = new Int16Array(f.length); for (let i = 0; i < f.length; i++) o[i] = Math.max(-1, Math.min(1, f[i])) * 0x7fff; return o; };
async function encodeMP3(chans, sr = SR, kbps = 128, onProg) {
  if (!window.lamejs) throw new Error("MP3 encoder not loaded");
  const enc = new lamejs.Mp3Encoder(chans.length, sr, kbps); const L = toI16(chans[0]), R = chans[1] ? toI16(chans[1]) : null; const out = []; const step = 1152 * 50;
  for (let i = 0; i < L.length; i += 1152) {
    const b = R ? enc.encodeBuffer(L.subarray(i, i + 1152), R.subarray(i, i + 1152)) : enc.encodeBuffer(L.subarray(i, i + 1152));
    if (b.length) out.push(new Uint8Array(b));
    if (i % step === 0) { onProg?.(i / L.length); await new Promise((r) => setTimeout(r)); }
  }
  const e = enc.flush(); if (e.length) out.push(new Uint8Array(e));
  return new Blob(out, { type: "audio/mpeg" });
}
async function decodeFile(blobOrBuf) {
  const ab = blobOrBuf instanceof ArrayBuffer ? blobOrBuf : await blobOrBuf.arrayBuffer();
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  try { return await ctx.decodeAudioData(ab.slice(0)); } finally { ctx.close(); }
}
async function resampleMono(audioBuf, sr = SR) {
  const off = new OfflineAudioContext(1, Math.ceil(audioBuf.duration * sr), sr);
  const src = off.createBufferSource(); src.buffer = audioBuf; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0);
}
let bgCache = null;
const bgFileKey = (f) => f.name + "|" + f.size + "|" + f.lastModified;
async function mixBackground(x) {
  if (!$("#bgOn").checked) return { audio: x, lead: 0 };
  const f = $("#bgFile").files[0]; if (!f) return { audio: x, lead: 0 };
  if (!bgCache || bgCache.key !== bgFileKey(f)) bgCache = { key: bgFileKey(f), data: await resampleMono(await decodeFile(f)) };
  const bg = bgCache.data, vol = +$("#bgVol").value, lead = Math.round(0.8 * SR), tail = Math.round(1.5 * SR);
  const y = new Float32Array(x.length + lead + tail); y.set(x, lead);
  const fade = SR * 1.2;
  for (let i = 0; i < y.length; i++) {
    let g = vol; if (i < fade) g *= i / fade; if (i > y.length - fade) g *= (y.length - i) / fade;
    y[i] = Math.max(-1, Math.min(1, y[i] + bg[i % bg.length] * g));
  }
  return { audio: y, lead: lead / SR };
}
async function postProcess(x) {
  x = timeStretch(x, +$("#rate").value);
  if ($("#optNorm").checked) x = normalize(x);
  x = gain(x, +$("#vol").value);
  try { return await mixBackground(x); }
  catch { toast(T("ব্যাকগ্রাউন্ড মিউজিক যোগ করা গেল না — শুধু কণ্ঠই রাখা হলো", "Background music failed — kept the voice only"), 6000); return { audio: x, lead: 0 }; }
}
function drawWave(canvas, x, prog = 0) {
  const dpr = devicePixelRatio || 1, w = (canvas.width = Math.max(1, canvas.clientWidth * dpr)), h = (canvas.height = 48 * dpr), c = canvas.getContext("2d");
  const cs = getComputedStyle(document.documentElement); const bars = Math.floor(w / (4 * dpr)); const step = Math.max(1, Math.floor(x.length / bars));
  const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, cs.getPropertyValue("--a1").trim() || "#f7c15c"); g.addColorStop(1, cs.getPropertyValue("--a2").trim() || "#ff7a59");
  let peak = 0; for (let i = 0; i < x.length; i += 50) peak = Math.max(peak, Math.abs(x[i])); peak = peak || 1;
  for (let i = 0; i < bars; i++) { let m = 0; for (let j = 0; j < step; j += 8) m = Math.max(m, Math.abs(x[i * step + j] || 0)); const bh = Math.max(2 * dpr, (m / peak) * h * 0.95);
    c.fillStyle = i / bars <= prog ? g : (document.documentElement.classList.contains("light") ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.2)"); c.fillRect(i * 4 * dpr, (h - bh) / 2, 2.5 * dpr, bh); }
}

/* ---------------- subtitles ---------------- */
const fmtT = (s, sep) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}${sep}${String(r).padStart(3, "0")}`; };
const cleanSub = (t) => t.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
// Split each segment into ~subtitle-sized pieces with time spread by character count.
function subPieces(segs) {
  const out = [];
  for (const s of segs) {
    const words = cleanSub(s.text).split(" "); const pieces = []; let cur = "";
    for (const w of words) { if ((cur + " " + w).trim().length > 42 && cur) { pieces.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
    if (cur) pieces.push(cur);
    const total = pieces.reduce((n, p) => n + p.length, 0) || 1; let t = s.start;
    pieces.forEach((p, pi) => { const d = ((s.end - s.start) * p.length) / total; out.push({ start: t, end: t + d, text: (pi === 0 && s.speaker ? s.speaker + ": " : "") + p }); t += d; });
  }
  return out;
}
const toSRT = (segs) => subPieces(segs).map((s, i) => `${i + 1}\n${fmtT(s.start, ",")} --> ${fmtT(s.end, ",")}\n${s.text}\n`).join("\n");
const toVTT = (segs) => "WEBVTT\n\n" + subPieces(segs).map((s) => `${fmtT(s.start, ".")} --> ${fmtT(s.end, ".")}\n${s.text}\n`).join("\n");
// Segment times are measured on post-trim chunk audio, so the only transforms left are
// export-speed (divide by rate) and the background-music lead-in. No linear rescale.
function scaleSegs(segs, rate = 1, leadSec = 0) { return segs.map((s) => ({ ...s, start: s.start / rate + leadSec, end: s.end / rate + leadSec })); }

/* ---------------- text prep & chunking ---------------- */
function applyDict(t) {
  if (!$("#optDict")?.checked) return t;
  const d = LS.get("dict", []); if (!Array.isArray(d)) return t;
  for (const p of d) if (Array.isArray(p) && p[0]) t = t.split(String(p[0])).join(String(p[1] ?? ""));
  return t;
}
// Per-request character limit. Gemini TTS limits are untested, so stay conservative
// (~1000 chars ≈ 1 minute of speech); raise only after a real-key test proves it.
const CHUNK_LIMIT = 1000;
const chunkLimit = () => CHUNK_LIMIT;
// Split into <=lim chunks on sentence, then word boundaries. Never cuts a word,
// an inline <tag>, or (via word boundaries) a Bangla grapheme cluster.
function chunkText(t, lim = chunkLimit()) {
  const sents = String(t).replace(/\r/g, "").split(/(?<=[।!?…])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const pieces = [];
  for (const s of sents) {
    if (s.length <= lim) { pieces.push(s); continue; }
    // Long sentence: pack whole words (tags travel with their word).
    let cur = "";
    for (const w of s.split(/\s+/)) {
      if (w.length > lim) { // pathological single token: hard-split as a last resort
        if (cur) { pieces.push(cur); cur = ""; }
        for (let i = 0; i < w.length; i += lim) pieces.push(w.slice(i, i + lim));
        continue;
      }
      if (cur && (cur + " " + w).length > lim) { pieces.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
    }
    if (cur) pieces.push(cur);
  }
  const out = []; let cur = "";
  for (const p of pieces) {
    if (cur && (cur + " " + p).length > lim) { out.push(cur); cur = p; } else cur = cur ? cur + " " + p : p;
  }
  if (cur) out.push(cur);
  return out;
}
const sliderVals = () => [$("#pace")?.value, $("#pitch")?.value, $("#energy")?.value].join(",");
const dictHash = () => hashStr(JSON.stringify($("#optDict")?.checked ? LS.get("dict", []) : []));
function renderCounter() {
  const t = $("#txt")?.value || ""; if (!$("#counter")) return;
  const secs = Math.round(t.replace(/<[^>]+>/g, "").length / 14);
  $("#counter").textContent = `${bnNum(t.length.toLocaleString())} ${T("অক্ষর", "characters")} · ${T("প্রায়", "about")} ${fmtDur(secs)}`;
  const n = t.trim() ? chunkText(t).length : 0;
  $("#chunkInfo").textContent = n > 1 ? T(`${bnNum(n)} ভাগে বানানো হবে`, `Made in ${n} parts`) : "";
}
const fmtDur = (s) => (s < 60 ? bnNum(s) + T(" সেকেন্ড", "s") : bnNum(Math.floor(s / 60)) + T(" মিনিট ", "m ") + bnNum(s % 60) + T(" সেকেন্ড", "s"));
const saveDraft = () => LS.set("draft", $("#txt").value);

/* ---------------- progress ---------------- */
function prog(id, frac, label) {
  const p = $(id); p.classList.toggle("hide", frac == null); if (frac == null) return;
  $("div", p).style.width = Math.round(frac * 100) + "%"; $("span", p).textContent = label || Math.round(frac * 100) + "%";
}

/* ---------------- studio generate ---------------- */
let abortCtl = null, lastResult = null;
const studioCache = new Map(); // finished chunks survive a later chunk's failure / a retry
async function saveHistorySafe(res) {
  try { await saveHistory(res); return true; }
  catch { toast(T("ভয়েস তৈরি হয়েছে, কিন্তু ইতিহাসে সেভ করা গেল না (ব্রাউজারের জায়গা শেষ?) — এখনই ডাউনলোড করে নিন", "Voice is ready but could not be saved to history (browser storage full?) — download it now"), 8000); return false; }
}
async function generateStudio() {
  const raw = $("#txt").value.trim(); if (!raw) return toast(T("আগে কিছু লিখুন", "Type something first"));
  const text = applyDict(raw), style = buildStyle(selMood, $("#customStyle").value.trim()), model = $("#model").value, voice = selVoice;
  const chunks = chunkText(text); abortCtl = new AbortController();
  $("#genBtn").disabled = true; $("#stopBtn").classList.remove("hide");
  const parts = [], segs = []; let t = 0;
  try {
    for (let i = 0; i < chunks.length; i++) {
      prog("#progress", i / chunks.length, T(`ভাগ ${bnNum(i + 1)}/${bnNum(chunks.length)} বানানো হচ্ছে…`, `Making part ${i + 1}/${chunks.length}…`));
      const ck = hashStr([typeof effVoice === "function" ? effVoice(voice) : voice, style, model, sliderVals(), dictHash(), $("#optNums")?.checked ? 1 : 0, $("#optTrim").checked, chunks[i]].join("|"));
      let a = studioCache.get(ck);
      if (!a) {
        a = await synth({ text: chunks[i], voice, style, model, signal: abortCtl.signal });
        if ($("#optTrim").checked) a = trimSilence(a);
        cacheSet(studioCache, ck, a);
      }
      segs.push({ start: t, end: t + a.length / SR, text: chunks[i] }); parts.push(a, silence(250)); t += a.length / SR + 0.25;
    }
    prog("#progress", 1, T("ফিনিশিং…", "Finishing…"));
    const rawAudio = concat(parts); const { audio: fin, lead } = await postProcess(rawAudio);
    const finalSegs = scaleSegs(segs, +$("#rate").value, lead);
    lastResult = { audio: fin, segs: finalSegs, text: raw, voice, mood: selMood, model, title: raw.replace(/<[^>]+>/g, "").slice(0, 60) };
    showResult("#out", lastResult, generateStudio);
    if (await saveHistorySafe(lastResult)) $("#genHint").textContent = T("ইতিহাসে সেভ হয়েছে ✓", "Saved to history ✓");
  } catch (e) {
    if (e.name === "AbortError") toast(T("থামানো হয়েছে — তৈরি ভাগগুলো রাখা আছে, আবার চাপলে বাকিটা বানাবে", "Stopped — finished parts are kept; press again to make the rest"));
    else if (e.message !== "NO_KEY" && e.message !== "BAD_KEY") toast("⚠ " + e.message, 6000);
  } finally {
    prog("#progress", null); $("#genBtn").disabled = false; $("#stopBtn").classList.add("hide");
  }
}
function showResult(sel, res, regen) {
  const box = $(sel); box.classList.remove("hide");
  const wav = encodeWAV(res.audio); const url = URL.createObjectURL(wav);
  const v = voiceById(res.voice); const m = MOODS.find((x) => x[0] === res.mood);
  const total = res.audio.length / SR;
  box.innerHTML = `<div class="player"><button class="big"><svg><use href="#i-play"/></svg></button>
    <div class="meta"><b></b><small class="tm"></small></div><canvas></canvas><audio src="${url}"></audio></div>
    <div class="dl"><button data-f="mp3"><svg><use href="#i-down"/></svg>MP3</button><button data-f="wav"><svg><use href="#i-down"/></svg>WAV</button><button data-f="srt"><svg><use href="#i-sub"/></svg>SRT</button><button data-f="vtt">VTT</button><button data-f="txt">TXT</button>
    ${navigator.share ? `<button data-f="share"><svg><use href="#i-share"/></svg>${T("শেয়ার", "Share")}</button>` : ""}<button data-f="regen"><svg><use href="#i-regen"/></svg>${T("আবার বানান", "Regenerate")}</button></div>`;
  $(".meta b", box).textContent = res.kind === "script" ? "🎭 " + T("মাল্টি-চরিত্র দৃশ্য", "Multi-character scene") : vName(v) + (m ? " · " + (lang === "en" ? m[2] : m[1]) : "");
  const au = $("audio", box), cv = $("canvas", box), btn = $(".big", box), tm = $(".tm", box);
  const mmss = (t) => bnNum(Math.floor(t / 60)) + ":" + bnNum(String(Math.floor(t % 60)).padStart(2, "0"));
  const draw = () => { drawWave(cv, res.audio, au.currentTime / total); tm.textContent = `${mmss(au.currentTime)} / ${mmss(total)} · ${res.model.replace("gemini-", "")}`; };
  draw(); new ResizeObserver(draw).observe(cv);
  btn.onclick = () => (au.paused ? au.play() : au.pause());
  au.onplay = () => { $("use", btn).setAttribute("href", "#i-pause"); const f = () => { draw(); if (!au.paused) requestAnimationFrame(f); }; f(); };
  au.onpause = au.onended = () => { $("use", btn).setAttribute("href", "#i-play"); draw(); };
  cv.onclick = (e) => { const r = cv.getBoundingClientRect(); au.currentTime = ((e.clientX - r.left) / r.width) * total; draw(); };
  const name = "kontho-" + new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  $$(".dl button", box).forEach((b) => (b.onclick = async () => {
    const f = b.dataset.f;
    if (f === "regen") return regen();
    if (f === "wav") return download(wav, name + ".wav");
    if (f === "srt") return download(new Blob([toSRT(res.segs)], { type: "text/plain" }), name + ".srt");
    if (f === "vtt") return download(new Blob([toVTT(res.segs)], { type: "text/vtt" }), name + ".vtt");
    if (f === "txt") return download(new Blob([res.text], { type: "text/plain" }), name + ".txt");
    if (f === "mp3" || f === "share") {
      b.disabled = true;
      try {
        const mp3 = await encodeMP3([res.audio], SR, 128);
        if (f === "mp3") return download(mp3, name + ".mp3");
        const file = new File([mp3], name + ".mp3", { type: "audio/mpeg" });
        if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: "Kontho" }); return; } catch (e) { if (e.name === "AbortError") return; } }
        download(mp3, name + ".mp3"); // share unavailable / lost activation: download instead
      } catch (e) { toast("⚠ " + T("MP3 বানানো গেল না: ", "MP3 failed: ") + e.message, 6000); }
      finally { b.disabled = false; }
    }
  }));
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

/* ---------------- previews ---------------- */
let previewAudio = new Audio(), previewBtn = null;
const previewInFlight = new Map();
const PREVIEW_MODEL = "gemini-3.8-flash-lite-tts";
async function previewVoice(v, btn) {
  const setI = (b, i) => { if (b) b.innerHTML = i === "…" ? "…" : `<svg><use href="#i-${i}"/></svg>`; };
  if (!previewAudio.paused && previewAudio.dataset.v === v.id) { previewAudio.pause(); setI(btn, "play"); return; }
  if (previewBtn && previewBtn !== btn) setI(previewBtn, "play"); // reset the previous voice's button
  previewBtn = btn; setI(btn, "…");
  const cacheKey = v.id + "|" + PREVIEW_MODEL;
  try {
    if (!previewInFlight.has(cacheKey)) {
      previewInFlight.set(cacheKey, (async () => {
        let blob = await idbGet("previews", cacheKey).catch(() => null);
        if (!blob) blob = await idbGet("previews", v.id).catch(() => null); // designed-voice sample / old cache
        if (!blob) {
          const a = await synth({ text: `আসসালামু আলাইকুম, আমি ${vName(v)}। আপনার লেখা আমি যত্ন করে পড়ে শোনাব।`, voice: v.id, style: "natural and warm", model: PREVIEW_MODEL });
          blob = encodeWAV(trimSilence(a));
          await idbPut("previews", cacheKey, blob).catch(() => {});
        }
        return blob;
      })());
    }
    const blob = await previewInFlight.get(cacheKey);
    previewAudio.pause(); const oldUrl = previewAudio.src;
    previewAudio = new Audio(URL.createObjectURL(blob)); previewAudio.dataset.v = v.id;
    if (oldUrl?.startsWith("blob:")) URL.revokeObjectURL(oldUrl);
    previewAudio.onended = previewAudio.onpause = () => setI(btn, "play"); await previewAudio.play(); setI(btn, "pause");
  } catch (e) { setI(btn, "play"); if (e.message !== "NO_KEY" && e.message !== "BAD_KEY" && e.name !== "AbortError") toast("⚠ " + e.message); }
  finally { previewInFlight.delete(cacheKey); }
}

/* ---------------- IndexedDB ---------------- */
let dbP;
function db() {
  return (dbP ||= new Promise((res, rej) => {
    const r = indexedDB.open("kontho", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("history", { keyPath: "id" }); r.result.createObjectStore("previews"); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
}
const tx = async (store, mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(store, mode); const s = t.objectStore(store); const r = fn(s); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error); }); };
const idbGet = (store, key) => tx(store, "readonly", (s) => s.get(key));
const idbPut = (store, key, val) => tx(store, "readwrite", (s) => (key == null ? s.put(val) : s.put(val, key)));
const idbDel = (store, key) => tx(store, "readwrite", (s) => s.delete(key));
const idbAll = (store) => tx(store, "readonly", (s) => s.getAll());

/* ---------------- history ---------------- */
async function saveHistory(res) {
  const item = { id: Date.now() + "-" + Math.random().toString(36).slice(2, 7), title: res.title || "Untitled", text: res.text, voice: res.voice, mood: res.mood, model: res.model,
    date: Date.now(), dur: res.audio.length / SR, wav: encodeWAV(res.audio), srt: toSRT(res.segs), vtt: toVTT(res.segs), kind: res.kind || "single", script: res.script || null };
  await idbPut("history", null, item); renderHistory();
}
let historyUrls = [];
async function renderHistory() {
  const list = $("#hList"); if (!list) return;
  historyUrls.forEach((u) => URL.revokeObjectURL(u)); historyUrls = [];
  const q = ($("#hSearch").value || "").toLowerCase();
  const all = (await idbAll("history")).sort((a, b) => b.date - a.date);
  const clearBtn = $("#hClear"); if (clearBtn) clearBtn.disabled = !all.length;
  const items = all.filter((h) => !q || (h.title + " " + h.text).toLowerCase().includes(q));
  list.innerHTML = items.length ? "" : `<div class="empty">${T("এখনো কিছু নেই। স্টুডিওতে প্রথম ভয়েস বানান।", "Nothing yet. Make your first voice in Studio.")}</div>`;
  let total = 0;
  for (const h of items) {
    total += h.wav?.size || 0;
    const el = document.createElement("div"); el.className = "hi"; const hv = voiceById(h.voice);
    el.innerHTML = `${h.kind === "script" ? '<div class="av">🎭</div>' : `<img class="av" src="${avatarURL(hv.id, hv.g)}" alt="">`}<div style="min-width:0"><div class="t"><b></b></div><div class="m"><span class="who"></span> · ${fmtDur(Math.round(h.dur || 0))} · ${new Date(h.date).toLocaleString(lang === "en" ? "en-GB" : "bn-BD", { dateStyle: "medium", timeStyle: "short" })}</div>
      <audio controls preload="none"></audio></div>
      <div class="dl"><button data-a="mp3"><svg><use href="#i-down"/></svg>MP3</button><button data-a="wav">WAV</button><button data-a="srt">SRT</button><button data-a="vtt">VTT</button><button data-a="txt">TXT</button><button data-a="ren" title="rename">✎</button><button data-a="load" title="edit"><svg><use href="#i-regen"/></svg></button><button data-a="del" class="danger" title="delete">✕</button></div>`;
    $("b", el).textContent = h.title; $(".who", el).textContent = h.kind === "script" ? T("মাল্টি-চরিত্র", "Multi-character") : vName(hv);
    if (h.wav) { const u = URL.createObjectURL(h.wav); historyUrls.push(u); $("audio", el).src = u; }
    $$("button", el).forEach((b) => (b.onclick = async () => {
      const a = b.dataset.a, nm = "kontho-" + h.title.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 30);
      if (a === "wav" && h.wav) download(h.wav, nm + ".wav");
      if (a === "srt") download(new Blob([h.srt || ""], { type: "text/plain" }), nm + ".srt");
      if (a === "vtt") download(new Blob([h.vtt || ""], { type: "text/vtt" }), nm + ".vtt");
      if (a === "txt") download(new Blob([h.text || ""], { type: "text/plain" }), nm + ".txt");
      if (a === "mp3") { b.disabled = true; try { const buf = await decodeFile(h.wav); download(await encodeMP3([buf.getChannelData(0)], buf.sampleRate, 128), nm + ".mp3"); } catch (e) { toast("⚠ " + T("MP3 বানানো গেল না: ", "MP3 failed: ") + e.message, 6000); } finally { b.disabled = false; } }
      if (a === "ren") { const t = prompt(T("নতুন নাম", "New name"), h.title); if (t) { h.title = t; await idbPut("history", null, h); renderHistory(); } }
      if (a === "del") { await idbDel("history", h.id); renderHistory(); }
      if (a === "load") {
        const restored = h.kind === "script" && h.script ? normaliseScript(h.script) : null;
        if (restored) { script = restored; saveScript(); renderScript(); showTab("script"); }
        else {
          $("#txt").value = h.text || "";
          if (allVoices().some((v) => v.id === h.voice)) { selVoice = h.voice; LS.set("voice", selVoice); }
          if (h.mood && MOODS.some((m) => m[0] === h.mood)) { selMood = h.mood; LS.set("mood", selMood); }
          if (h.model && [...$("#model").options].some((o) => o.value === h.model)) { $("#model").value = h.model; LS.set("s:model", h.model); }
          renderMoods(); renderVoices(); renderInspector(); renderCounter(); saveDraft(); showTab("studio");
        }
      }
    }));
    list.appendChild(el);
  }
  const hc = $("#histCount"); if (hc && !q) hc.textContent = items.length ? bnNum(items.length) : "";
  $("#hUsage").textContent = items.length ? `${bnNum(items.length)} ${T("টি ক্লিপ", "clips")} · ${(total / 1048576).toFixed(1)} MB` : "";
}

/* ---------------- multi-character script ---------------- */
// Validate + normalise any script entering the app (import, AI output, history, saved state).
// Malformed data must never be persisted or rendered — it used to brick the app on every reload.
// Returns null when there is nothing usable.
function normaliseScript(s) {
  if (!s || typeof s !== "object" || !Array.isArray(s.chars) || !Array.isArray(s.lines)) return null;
  const nid = () => Math.random().toString(36).slice(2, 9);
  const validVoices = new Set(allVoices().map((v) => v.id));
  const idMap = new Map(); const chars = [];
  for (const c of s.chars.slice(0, 200)) {
    if (!c || typeof c !== "object") continue;
    const name = String(c.name ?? "").trim().slice(0, 60); if (!name) continue;
    const gender = normGender(c.gender);
    let voice = typeof c.voice === "string" && validVoices.has(c.voice) ? c.voice : null;
    if (!voice) voice = castVoices([{ name, gender, age: c.age, traits: Array.isArray(c.traits) ? c.traits : [] }])[0];
    const id = nid();
    if (c.id != null) idMap.set(String(c.id), id);
    chars.push({ id, name, voice,
      mood: MOODS.some((m) => m[0] === c.mood) ? c.mood : moodFor({ name, age: c.age }),
      note: String(c.note ?? c.style ?? "").slice(0, 200), role: String(c.role ?? "").slice(0, 60),
      age: ["child", "young", "adult", "old"].includes(c.age) ? c.age : "", gender });
  }
  if (!chars.length) return null;
  const lines = [];
  for (const l of s.lines.slice(0, 2000)) {
    if (!l || typeof l !== "object" || typeof l.text !== "string") continue;
    lines.push({ id: nid(), c: idMap.get(String(l.c)) || chars[0].id,
      text: l.text.slice(0, 20000), style: String(l.style ?? l.emotion ?? "").slice(0, 200) });
  }
  return { chars, lines };
}
let script = normaliseScript(LS.get("script", null)) || {
  chars: [{ id: "c1", name: "কথক", voice: "Charon", mood: "story" }, { id: "c2", name: "মিম", voice: "Leda", mood: "kids" }, { id: "c3", name: "দাদু", voice: "Algenib", mood: "natural" }],
  lines: [{ id: "l1", c: "c1", text: "আজ রাতে বাগানে জোনাকিরা জ্বলছে।", style: "" }, { id: "l2", c: "c2", text: "দাদু, জোনাকিরা কি কখনো ঘুমায়?", style: "curious" },
    { id: "l3", c: "c3", text: "ঘুমায় রে, <short pause> তবে আগে তারাদের বাড়ির পথ দেখিয়ে দেয়।", style: "" }, { id: "l4", c: "c2", text: "তাহলে আজ আমরাও জেগে থাকব! <laugh>", style: "excited" }],
};
const lineCache = new Map();
const uid = () => Math.random().toString(36).slice(2, 9);
const saveScript = () => LS.set("script", script);
const charById = (id) => script.chars.find((c) => c.id === id);
function renderScript() {
  const cl = $("#charList"); cl.innerHTML = "";
  script.chars.forEach((c) => {
    const el = document.createElement("div"); el.className = "ch";
    el.innerHTML = `<div class="hd"><img class="av" src="${avatarURL(c.voice, voiceById(c.voice).g)}" alt=""><input value=""><button class="danger" title="remove">✕</button></div>${c.role ? '<div class="role"></div>' : ""}
      <select class="cv"></select><select class="cm"></select>`;
    const inp = $("input", el); inp.value = c.name;
    inp.oninput = () => { c.name = inp.value.trim() || "?"; saveScript(); renderLines(); };
    $(".danger", el).onclick = () => { if (script.chars.length < 2) return; script.chars = script.chars.filter((x) => x !== c); script.lines = script.lines.filter((l) => l.c !== c.id); saveScript(); renderScript(); };
    const vs = $(".cv", el); allVoices().forEach((v) => vs.add(new Option(`${vName(v)} · ${vTrait(v)}`, v.id, false, v.id === c.voice)));
    vs.onchange = () => { c.voice = vs.value; saveScript(); $(".av", el).src = avatarURL(c.voice, voiceById(c.voice).g); };
    if (c.role) $(".role", el).textContent = c.role + (c.age ? " · " + ({ child: T("শিশু", "child"), young: T("তরুণ", "young"), adult: T("প্রাপ্তবয়স্ক", "adult"), old: T("বয়স্ক", "old") }[c.age] || "") : "");
    const ms = $(".cm", el); MOODS.forEach(([id, bn, en]) => ms.add(new Option(lang === "en" ? en : bn, id, false, id === c.mood)));
    ms.onchange = () => { c.mood = ms.value; saveScript(); };
    cl.appendChild(el);
  });
  renderLines();
}
function renderLines() {
  const ll = $("#lineList"); ll.innerHTML = "";
  script.lines.forEach((l, i) => {
    const el = document.createElement("div"); el.className = "line"; el.dataset.id = l.id;
    el.innerHTML = `<select class="lc"></select><textarea rows="2"></textarea><input class="ls" placeholder="${T("মেজাজ (ঐচ্ছিক)", "mood (optional)")}">
      <div class="acts"><button data-a="play" title="${T("শুনুন", "Play")}"><svg><use href="#i-play"/></svg></button><button data-a="regen" title="${T("এই লাইন আবার বানান", "Re-make this line")}"><svg><use href="#i-regen"/></svg></button><button data-a="up">↑</button><button data-a="down">↓</button><button data-a="dup">⊕</button><button data-a="del" class="danger">✕</button></div>`;
    const sel = $(".lc", el); script.chars.forEach((c) => sel.add(new Option(c.name, c.id, false, c.id === l.c)));
    sel.onchange = () => { l.c = sel.value; saveScript(); };
    const ta = $("textarea", el); ta.value = l.text; ta.oninput = () => { l.text = ta.value; saveScript(); stats(); };
    const st = $(".ls", el); st.value = l.style || ""; st.oninput = () => { l.style = st.value; saveScript(); };
    $$(".acts button", el).forEach((b) => (b.onclick = async () => {
      const a = b.dataset.a;
      if (a === "up" && i > 0) [script.lines[i - 1], script.lines[i]] = [script.lines[i], script.lines[i - 1]];
      if (a === "down" && i < script.lines.length - 1) [script.lines[i + 1], script.lines[i]] = [script.lines[i], script.lines[i + 1]];
      if (a === "dup") script.lines.splice(i + 1, 0, { ...l, id: uid() });
      if (a === "del") script.lines.splice(i, 1);
      if (a === "play" || a === "regen") {
        const icon = a === "play" ? "#i-play" : "#i-regen"; b.innerHTML = "…"; b.disabled = true;
        try { const x = await lineAudio(l, undefined, a === "regen"); const au = new Audio(URL.createObjectURL(encodeWAV(x))); au.onended = () => URL.revokeObjectURL(au.src); au.play(); if (a === "regen") toast(T("লাইনটা নতুন করে বানানো হয়েছে ✓", "Line re-made ✓")); }
        catch (e) { if (e.message !== "NO_KEY" && e.message !== "BAD_KEY") toast("⚠ " + e.message); }
        b.innerHTML = `<svg><use href="${icon}"/></svg>`; b.disabled = false; return;
      }
      saveScript(); renderLines();
    }));
    ll.appendChild(el);
  });
  const row = $("#addLineRow"); row.innerHTML = "";
  script.chars.forEach((c) => { const b = document.createElement("button"); b.textContent = "+ " + c.name; b.onclick = () => { script.lines.push({ id: uid(), c: c.id, text: "", style: "" }); saveScript(); renderLines(); $("#lineList .line:last-child textarea").focus(); }; row.appendChild(b); });
  stats();
}
function stats() {
  const chars = script.lines.reduce((n, l) => n + l.text.length, 0);
  $("#scriptStats").textContent = `${bnNum(script.chars.length)} ${T("চরিত্র", "characters")} · ${bnNum(script.lines.length)} ${T("লাইন", "lines")} · ${bnNum(chars)} ${T("অক্ষর", "chars")} · ${T("প্রায়", "about")} ${fmtDur(Math.round(chars / 14))}`;
}
function lineKey(l) { const c = charById(l.c); return hashStr([c.voice, c.mood, c.note, l.style, l.text, $("#model2").value, sliderVals(), dictHash(), $("#optNums")?.checked ? 1 : 0].join("|")); }
async function lineAudio(l, signal, force = false) {
  const key = lineKey(l); if (force) lineCache.delete(key); if (lineCache.has(key)) return lineCache.get(key);
  const c = charById(l.c); const style = buildStyle(c.mood, [c.note, l.style].filter(Boolean).join(", "));
  const chunks = chunkText(applyDict(l.text)); const parts = [];
  for (const ch of chunks) parts.push(trimSilence(await synth({ text: ch, voice: c.voice, style, model: $("#model2").value, signal }), 0.012, 40));
  const x = concat(parts); cacheSet(lineCache, key, x); return x;
}
async function generateScript() {
  const lines = script.lines.filter((l) => l.text.trim() && charById(l.c)); if (!lines.length) return toast(T("আগে সংলাপ লিখুন", "Write some lines first"));
  const btn = $("#genScript"); btn.disabled = true; $("#stopScript").classList.remove("hide");
  abortCtl = new AbortController();
  const par = +$("#parallel").value; let done = 0; const results = new Array(lines.length); let failed = 0, fatal = null;
  $$(".line").forEach((e) => e.classList.remove("err"));
  const worker = async (queue) => {
    while (queue.length && !fatal && !abortCtl.signal.aborted) {
      const i = queue.shift();
      try { results[i] = await lineAudio(lines[i], abortCtl.signal); }
      catch (e) {
        if (e.message === "NO_KEY" || e.message === "BAD_KEY") { fatal = e; abortCtl.abort(); break; }
        if (e.name === "AbortError" || abortCtl.signal.aborted) break;
        failed++; $(`.line[data-id="${lines[i].id}"]`)?.classList.add("err");
      }
      done++; prog("#progress2", done / lines.length, T(`লাইন ${bnNum(done)}/${bnNum(lines.length)}`, `Line ${done}/${lines.length}`));
    }
  };
  try {
    prog("#progress2", 0, T("শুরু হচ্ছে…", "Starting…"));
    const q = lines.map((_, i) => i); await Promise.all(Array.from({ length: par }, () => worker(q)));
    if (fatal) return; // api() already toasted + routed to Settings; siblings stopped spending
    if (abortCtl.signal.aborted) { toast(T("থামানো হয়েছে — তৈরি লাইনগুলো রাখা আছে, আবার চাপলে বাকিটা বানাবে", "Stopped — finished lines are kept; press again to make the rest")); return; }
    if (failed) { toast(T(`${bnNum(failed)}টি লাইন বানানো যায়নি (লাল দাগ)। আবার চাপলে শুধু সেগুলোই বানাবে।`, `${failed} lines failed (marked red). Press again to redo only those.`), 7000); return; }
    const gapMs = +$("#gap").value; const parts = []; const segs = []; let t = 0;
    lines.forEach((l, i) => { const a = results[i]; segs.push({ start: t, end: t + a.length / SR, text: l.text, speaker: charById(l.c).name }); parts.push(a, silence(gapMs)); t += a.length / SR + gapMs / 1000; });
    const rawAudio = concat(parts); const { audio: fin, lead } = await postProcess(rawAudio);
    const res = { audio: fin, segs: scaleSegs(segs, +$("#rate").value, lead), text: lines.map((l) => charById(l.c).name + ": " + l.text).join("\n"),
      voice: charById(lines[0].c).voice, mood: "", model: $("#model2").value, title: "🎭 " + lines[0].text.slice(0, 50), kind: "script", script: JSON.parse(JSON.stringify(script)) };
    showResult("#out2", res, generateScript); await saveHistorySafe(res);
  } catch (e) { if (e.name !== "AbortError" && e.message !== "NO_KEY" && e.message !== "BAD_KEY") toast("⚠ " + e.message, 6000); }
  finally { prog("#progress2", null); btn.disabled = false; $("#stopScript").classList.add("hide"); }
}
function parseScript(txt) {
  const cast = new Map();
  const sm = txt.match(/^\s*(?:স্ক্রিপ্ট|script)\s*[:：]\s*$/im);
  if (sm) {
    const head = txt.slice(0, sm.index); txt = txt.slice(sm.index + sm[0].length);
    for (const r of head.split(/\n+/)) { const m = r.match(/^\s*([^—–\-:：]{1,30})\s*[—–\-]\s*(.+)$/); if (m) cast.set(m[1].trim(), m[2].trim()); }
  }
  const rows = txt.split(/\n+/).map((r) => r.trim()).filter(Boolean); const chars = [], lines = [];
  const pool = [...VOICES];
  const narrator = () => {
    let c = chars.find((x) => x.name === "কথক");
    if (!c) { c = { id: uid(), name: "কথক", voice: castVoices([{ name: "কথক", gender: "male" }])[0], mood: "story", role: cast.get("কথক") || "", age: "" }; chars.unshift(c); }
    return c;
  };
  for (const r of rows) {
    const m = r.match(/^([^:：(]{1,30})(?:\(([^)]*)\))?\s*[:：]\s*(.+)$/);
    if (!m) { lines.push({ id: uid(), c: narrator().id, text: r, style: "" }); continue; }
    const name = m[1].trim(); let c = chars.find((x) => x.name === name);
    if (!c) {
      const known = pool.find((v) => v.bn === name || v.en.toLowerCase() === name.toLowerCase());
      const desc = cast.get(name) || "";
      const isF = /মেয়ে|নারী|মা\b|মা$|দাদি|নানি|বোন|খালা|ফুপু|মহিলা|স্ত্রী|girl|woman|female/i.test(desc + " " + name);
      const isM = /ছেলে|পুরুষ|বাবা|দাদু|নানা|ভাই|চাচা|মামা|লোক|স্বামী|boy|man|male|কথক/i.test(desc + " " + name);
      const yrs = ((desc.match(/([০-৯0-9]+)\s*বছর/) || [])[1] || "").replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
      const n = yrs ? +yrs : NaN;
      const age = n < 15 || (!n && /শিশু|ছোট্ট|child|kid/i.test(desc)) ? "child" : n >= 55 || (!n && /বুড়|বৃদ্ধ|দাদু|দাদি|নানা|নানি|old/i.test(desc + name)) ? "old" : n < 26 ? "young" : "adult";
      const gender = isF && !isM ? "female" : "male";
      const voice = known ? known.id
        : castVoices([...chars.map((x) => ({ name: x.name, gender: voiceById(x.voice).g, age: x.age })), { name, gender, age }]).pop();
      c = { id: uid(), name, voice, mood: /কথক/.test(name) ? "story" : age === "child" ? "kids" : "natural", role: desc.slice(0, 40), age, gender }; chars.push(c);
    }
    lines.push({ id: uid(), c: c.id, text: m[3].trim(), style: (m[2] || "").trim() });
  }
  return chars.length ? { chars, lines } : null;
}

/* ---------------- AI script analysis & casting ---------------- */
const NARRATOR_V = ["Charon", "Schedar", "Sulafat", "Iapetus", "Rasalgethi"];
const OLD_V = ["Gacrux", "Algenib", "Sadaltager", "Rasalgethi", "Schedar", "Vindemiatrix"];
const CHILD_V = ["Leda", "Laomedeia", "Autonoe", "Puck", "Fenrir", "Sadachbia"];
function castVoices(chars) {
  const used = new Set();
  return chars.map((c) => {
    const narrator = /কথক|narrator|বর্ণনা/i.test(c.name);
    const g = c.gender === "female" ? "female" : "male";
    let best = null, bestS = -1e9;
    for (const v of VOICES) {
      let sc = 0;
      if (v.g !== g) sc -= 100;
      if (used.has(v.id)) sc -= 40;
      for (const t of c.traits || []) if (v.te.toLowerCase() === String(t).toLowerCase()) sc += 6;
      if (narrator && NARRATOR_V.includes(v.id)) sc += 10 - NARRATOR_V.indexOf(v.id);
      if (c.age === "old" && OLD_V.includes(v.id)) sc += 8;
      if (c.age === "child" && CHILD_V.includes(v.id)) sc += 8;
      if (c.age === "young" && ["Leda", "Puck", "Laomedeia", "Sadachbia", "Zephyr", "Achird"].includes(v.id)) sc += 3;
      if (c.age !== "old" && OLD_V.includes(v.id)) sc -= 3;
      sc += (v.id.charCodeAt(1) % 3) * 0.1;
      if (sc > bestS) { bestS = sc; best = v; }
    }
    used.add(best.id);
    return best.id;
  });
}
function moodFor(c) {
  if (/কথক|narrator/i.test(c.name)) return "story";
  if (c.age === "child") return "kids";
  return "natural";
}
async function aiAnalyze(text) {
  if (!getKey()) { toast(T("AI বিশ্লেষণের জন্য আগে নিজের ফ্রি key বসান", "Add your free key first for AI analysis")); showTab("settings"); return; }
  prog("#progress2", 0.15, T("🤖 AI স্ক্রিপ্ট পড়ছে, চরিত্র খুঁজছে…", "🤖 AI is reading the script…"));
  let t = 0.15; const iv = setInterval(() => { t = Math.min(0.9, t + 0.04); prog("#progress2", t, T("🤖 AI স্ক্রিপ্ট পড়ছে, চরিত্র খুঁজছে…", "🤖 AI is reading the script…")); }, 600);
  try {
    const r = await api("/api/analyze", { method: "POST", body: JSON.stringify({ text }) }, 1);
    if (!Array.isArray(r.characters) || !Array.isArray(r.lines)) throw new Error(T("AI-এর উত্তর বোঝা গেল না", "AI returned an unreadable answer"));
    const voices = castVoices(r.characters.map((c) => ({ name: String(c?.name || ""), gender: normGender(c?.gender), age: c?.age, traits: Array.isArray(c?.traits) ? c.traits : [] })));
    const rawChars = r.characters.map((c, i) => ({ id: "ai" + i, name: c?.name, voice: voices[i], mood: moodFor(c || {}), note: c?.style || "", role: c?.role || "", age: c?.age || "", gender: normGender(c?.gender) }));
    const byName = new Map(rawChars.map((c) => [String(c.name || "").trim(), c]));
    const rawLines = [];
    for (const l of r.lines) {
      const speaker = String(l?.speaker || "").trim(); if (!speaker || !String(l?.text || "").trim()) continue;
      let c = byName.get(speaker);
      if (!c) { c = { id: "ai" + rawChars.length, name: speaker, voice: castVoices([{ name: speaker, gender: "male" }])[0], mood: "natural", note: "" }; rawChars.push(c); byName.set(speaker, c); }
      rawLines.push({ c: c.id, text: String(l.text).trim(), style: String(l.emotion || "") });
    }
    const normalised = normaliseScript({ chars: rawChars, lines: rawLines });
    if (!normalised || !normalised.lines.length) throw new Error(T("AI-এর উত্তর বোঝা গেল না", "AI returned an unreadable answer"));
    script = normalised; const chars = script.chars, lines = script.lines; saveScript(); renderScript();
    const out = $("#out2"); out.classList.remove("hide");
    out.innerHTML = `<b>✓ ${T(`${bnNum(chars.length)}টি চরিত্র, ${bnNum(lines.length)}টি লাইন পাওয়া গেছে — কণ্ঠ বসানো হয়েছে`, `${chars.length} characters, ${lines.length} lines found — voices cast`)}</b><div class="cast"></div><p class="muted small">${T("কোনো কণ্ঠ পছন্দ না হলে চরিত্রের কার্ড থেকে বদলে নিন, তারপর “পুরো দৃশ্য বানান” চাপুন।", "Change any voice from the character cards, then press “Make the whole scene”.")}</p>`;
    chars.forEach((c) => { const v = voiceById(c.voice); const sp = document.createElement("span"); sp.innerHTML = `<img src="${avatarURL(v.id, v.g)}" alt="">`; sp.append(`${c.name} → ${vName(v)}`); $(".cast", out).appendChild(sp); });
  } catch (e) {
    if (e.message !== "NO_KEY" && e.message !== "BAD_KEY") { toast("⚠ " + e.message + T(" — সাধারণ পার্স চেষ্টা করছি", " — trying simple parse"), 6000); const s = normaliseScript(parseScript(text)); if (s) { script = s; saveScript(); renderScript(); } }
  } finally { clearInterval(iv); prog("#progress2", null); }
}

const AI_PROMPT = `তুমি একজন অডিও নাটকের স্ক্রিপ্ট লেখক। নিচের বিষয়ে একটি বাংলা অডিও স্ক্রিপ্ট লেখো, ঠিক এই ফরম্যাটে (অন্য কোনো লেখা বা ব্যাখ্যা দিও না):

চরিত্র তালিকা:
কথক — (বর্ণনাকারীর ধরন)
<নাম> — <বয়স> বছরের <ছেলে/মেয়ে/পুরুষ/নারী>, <স্বভাব>
(প্রতিটি চরিত্রের জন্য এক লাইন)

স্ক্রিপ্ট:
কথক: <বর্ণনা>
<নাম> (<মেজাজ, যেমন: রেগে / হেসে / ফিসফিস করে>): <সংলাপ>

নিয়ম:
- প্রতিটি সংলাপ নতুন লাইনে, শুরুতে চরিত্রের নাম ও কোলন।
- মেজাজ লাগলে নামের পরে বন্ধনীতে লেখো; না লাগলে বন্ধনী দিও না।
- বর্ণনা শুধু "কথক" বলবে।
- হাসি, দীর্ঘশ্বাস, বিরতির জায়গায় <laugh>, <sigh>, <short pause> ব্যবহার করো।
- উদ্ধৃতি চিহ্ন (“ ”) দিও না।

বিষয়: [এখানে আপনার গল্পের বিষয় লিখুন]
দৈর্ঘ্য: প্রায় [২] মিনিট`;

/* ---------------- voice design ---------------- */
const IDEAS = [["👴 দাদু", "৭০ বছরের স্নেহময় গ্রামের দাদু, একটু ভাঙা ভারী কণ্ঠ, ধীরে ধীরে গল্প বলেন।"], ["📻 রেডিও জকি", "২৫ বছরের চটপটে তরুণী রেডিও জকি, হাসিখুশি, দ্রুত ও প্রাণবন্ত।"],
  ["🎙 ডকুমেন্টারি", "৪০ বছরের গভীর, গম্ভীর পুরুষ কণ্ঠ, শান্ত ও বিস্ময়ভরা ডকুমেন্টারি ধারাভাষ্যকার।"], ["🧒 শিশু", "৮ বছরের কৌতূহলী ছোট ছেলে, উঁচু কণ্ঠ, উত্তেজিত হয়ে প্রশ্ন করে।"], ["🕌 বক্তা", "৫০ বছরের শান্ত, নম্র ও আন্তরিক ইসলামিক বক্তা, স্পষ্ট উচ্চারণ।"]];
function renderDesign() {
  const box = $("#designIdeas"); box.innerHTML = "";
  IDEAS.forEach(([lbl, d]) => { const b = document.createElement("button"); b.textContent = lbl; b.onclick = () => { $("#dDesc").value = d; $("#dName").value ||= lbl.replace(/^\S+\s/, ""); }; box.appendChild(b); });
  const base = $("#dBase"); base.length = 1; allVoices().forEach((v) => base.add(new Option(`${vName(v)} · ${vTrait(v)}`, v.id)));
  const my = $("#myVoices"); my.innerHTML = ""; const cv = customVoices();
  if (!cv.length) my.innerHTML = `<p class="muted small">${T("এখনো কোনো কণ্ঠ নেই।", "No voices yet.")}</p>`;
  cv.forEach((v, i) => {
    const row = voiceRow(v, i, { noSelect: true, onPick: () => { selVoice = v.id; LS.set("voice", v.id); renderVoices(); showTab("studio"); } });
    const del = document.createElement("button"); del.textContent = "✕"; del.className = "x danger";
    del.onclick = async () => {
      if (!confirm(T("এই কণ্ঠ মুছবেন?", "Delete this voice?"))) return;
      if (v.id.startsWith("voice_")) { try { await api("/api/voices?id=" + encodeURIComponent(v.id), { method: "DELETE" }, 1); } catch {} }
      LS.set("customVoices", customVoices().filter((x) => x.id !== v.id));
      // Clear every dangling reference so generation never sends a deleted voice id.
      const fallback = VOICES[13].id;
      if (selVoice === v.id) { selVoice = fallback; LS.set("voice", selVoice); }
      favs.delete(v.id); LS.set("favs", [...favs]);
      LS.set("recent", LS.get("recent", []).filter((x) => x !== v.id));
      let touched = false;
      script.chars.forEach((c) => { if (c.voice === v.id) { c.voice = fallback; touched = true; } });
      if (touched) saveScript();
      await idbDel("previews", v.id).catch(() => {}); await idbDel("previews", v.id + "|" + PREVIEW_MODEL).catch(() => {});
      renderDesign(); renderVoices(); renderInspector(); renderScript();
    };
    row.appendChild(del); my.appendChild(row);
  });
}
async function createVoice() {
  if (!getKey()) { toast(T("ভয়েস ডিজাইনের জন্য নিজের key লাগবে", "Voice design needs your own key")); return showTab("settings"); }
  const btn = $("#designBtn"); btn.disabled = true; btn.textContent = T("তৈরি হচ্ছে…", "Creating…");
  try {
    const r = await api("/api/voices", { method: "POST", body: JSON.stringify({ name: $("#dName").value || "My voice", description: $("#dDesc").value, gender: $("#dGender").value, language_code: $("#dLang").value, base_voice: $("#dBase").value || undefined }) }, 1);
    if (!r.id) throw new Error(T("কণ্ঠ তৈরি হলো না — আবার চেষ্টা করুন", "Voice was not created — try again"));
    const v = { id: String(r.id), name: String(r.display_name || $("#dName").value || "My voice").slice(0, 80), g: normGender($("#dGender").value), desc: $("#dDesc").value.slice(0, 60) };
    // Sample goes to IndexedDB (previews), never base64 into localStorage.
    if (r.sample) { try { await idbPut("previews", v.id, encodeWAV(b64ToFloat(r.sample))); } catch {} }
    const cv = customVoices().filter((x) => x.id !== v.id); cv.unshift(v);
    if (!LS.set("customVoices", cv)) toast(T("কণ্ঠ তৈরি হয়েছে, কিন্তু ব্রাউজারে সেভ করা গেল না (জায়গা শেষ) — আবার তৈরি করবেন না, লাইব্রেরি থেকে যোগ করুন", "Voice created but could not be saved locally (storage full) — don't create it again; add it from the library"), 9000);
    const out = $("#designOut"); out.classList.remove("hide");
    out.innerHTML = `<b>✓ ${T("তৈরি হয়েছে", "Created")}: </b><span></span>${r.sample ? `<audio controls></audio>` : ""}`;
    $("span", out).textContent = v.name;
    if (r.sample) { const au = $("audio", out); au.src = URL.createObjectURL(encodeWAV(b64ToFloat(r.sample))); }
    renderDesign(); renderVoices(); renderScript();
  } catch (e) { if (e.message !== "NO_KEY" && e.message !== "BAD_KEY") toast("⚠ " + e.message, 7000); }
  finally { btn.disabled = false; btn.textContent = T("কণ্ঠ তৈরি করুন", "Create voice"); }
}

/* ---------------- library ---------------- */
let libToken = "";
async function searchLibrary(more = false) {
  if (!getKey()) { toast(T("লাইব্রেরির জন্য নিজের key লাগবে", "The library needs your own key")); return showTab("settings"); }
  if (!more) { libToken = ""; $("#libList").innerHTML = ""; }
  const q = new URLSearchParams(); if ($("#libSearch").value) q.set("search", $("#libSearch").value); if ($("#libLang").value) q.set("language_code", $("#libLang").value);
  if ($("#libGender").value) q.set("gender", $("#libGender").value); if (libToken) q.set("page_token", libToken);
  $("#libBtn").disabled = true;
  try {
    const r = await api("/api/voices?" + q, { method: "GET" }); libToken = r.next_page_token || r.nextPageToken || "";
    (r.voices || []).forEach((x, i) => {
      const v = { id: String(x.id || x.name || ""), name: String(x.display_name || x.displayName || x.id || x.name || ""), g: normGender(x.gender), desc: [x.language_code || x.languageCode, x.accent, x.persona, x.description].filter(Boolean).join(" · ").slice(0, 80) };
      if (!v.id) return;
      const addToMine = () => { const cv = customVoices(); if (!cv.find((c) => c.id === v.id)) { cv.push(v); LS.set("customVoices", cv); } renderVoices(); renderDesign(); renderScript(); };
      const row = voiceRow(v, i, { noSelect: true, onPick: () => { addToMine(); pickVoice(v.id); showTab("studio"); } });
      const add = document.createElement("button"); add.textContent = "+"; add.className = "x"; add.title = T("আমার কণ্ঠে যোগ", "Add to my voices");
      add.onclick = () => { addToMine(); toast(T("যোগ হয়েছে", "Added")); };
      row.appendChild(add); $("#libList").appendChild(row);
    });
    if (!(r.voices || []).length && !more) $("#libList").innerHTML = `<p class="muted">${T("কিছু পাওয়া যায়নি", "Nothing found")}</p>`;
    $("#libMore").classList.toggle("hide", !libToken);
  } catch (e) { if (e.message !== "NO_KEY" && e.message !== "BAD_KEY") toast("⚠ " + e.message); }
  finally { $("#libBtn").disabled = false; }
}

/* ---------------- converter ---------------- */
let cBuf = null;
async function loadConvFile(f) {
  if (!f) return;
  if (f.size > 150 * 1048576) toast(T("ফাইলটা অনেক বড় — ব্রাউজারে পড়তে গিয়ে আটকে যেতে পারে। ছোট ফাইল বা শুধু অডিও দিলে ভালো হয়।", "Very large file — the browser may run out of memory reading it. A smaller file or audio-only works better."), 8000);
  $("#cInfo").textContent = T("পড়া হচ্ছে…", "Reading…"); $("#cBtn").disabled = true;
  try {
    cBuf = await decodeFile(f); cBuf.fileName = f.name.replace(/\.[^.]+$/, "");
    $("#cInfo").textContent = `${f.name} · ${fmtDur(Math.round(cBuf.duration))} · ${cBuf.numberOfChannels}ch · ${cBuf.sampleRate} Hz`;
    $("#cEnd").value = cBuf.duration.toFixed(1); $("#cStart").value = 0;
    const p = $("#cPlayer"); if (p.src?.startsWith("blob:")) URL.revokeObjectURL(p.src); p.src = URL.createObjectURL(f); p.classList.remove("hide"); $("#cBtn").disabled = false;
  } catch { $("#cInfo").textContent = T("এই ফাইল থেকে অডিও পড়া গেল না। অন্য ফরম্যাট চেষ্টা করুন।", "Couldn't read audio from this file. Try another format."); }
}
async function convert() {
  if (!cBuf) return;
  const startS = parseFloat($("#cStart").value), endRaw = parseFloat($("#cEnd").value);
  const endS = Number.isFinite(endRaw) && endRaw > 0 ? endRaw : cBuf.duration;
  if (!Number.isFinite(startS) || startS < 0 || endS <= startS) return toast(T("শুরু ও শেষের সময় ঠিক করুন — শেষ, শুরুর চেয়ে বড় হতে হবে", "Fix the start/end times — end must be after start"), 6000);
  const btn = $("#cBtn"); btn.disabled = true;
  try {
    const sr = cBuf.sampleRate, a = Math.max(0, Math.floor(startS * sr)), b = Math.min(cBuf.length, Math.floor(endS * sr));
    if (b - a < 1) throw new Error(T("বাছাই করা অংশটা খালি", "The selected range is empty"));
    const stereo = $("#cCh").value === "2" && cBuf.numberOfChannels > 1;
    let L = cBuf.getChannelData(0).slice(a, b), R = cBuf.numberOfChannels > 1 ? cBuf.getChannelData(1).slice(a, b) : L;
    if (!stereo) { L = L.map((v, i) => (v + R[i]) / 2); R = null; }
    if ($("#cNorm").checked) { let m = 0; for (const v of L) m = Math.max(m, Math.abs(v)); if (R) for (const v of R) m = Math.max(m, Math.abs(v)); const g = 0.95 / (m || 1); L = L.map((v) => v * g); if (R) R = R.map((v) => v * g); }
    const fmt = $("#cFmt").value, nm = cBuf.fileName || "audio"; let blob;
    if (fmt === "mp3") blob = await encodeMP3(R ? [L, R] : [L], sr, +$("#cBr").value, (p) => prog("#progress3", p, Math.round(p * 100) + "%"));
    else if (fmt === "wav") { if (R) { const il = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { il[2 * i] = L[i]; il[2 * i + 1] = R[i]; } blob = encodeWAV(null, sr, 2, il); } else blob = encodeWAV(L, sr); }
    else blob = await recordWebm(R ? [L, R] : [L], sr, +$("#cBr").value);
    prog("#progress3", null);
    const out = $("#cOut"); out.classList.remove("hide");
    out.innerHTML = `<audio controls></audio><div class="dl"><button></button></div>`;
    const au = $("audio", out); if (au.dataset.url) URL.revokeObjectURL(au.dataset.url);
    au.src = au.dataset.url = URL.createObjectURL(blob);
    $("button", out).textContent = `⬇ ${nm}.${fmt} (${(blob.size / 1048576).toFixed(2)} MB)`;
    $("button", out).onclick = () => download(blob, `${nm}.${fmt}`);
  } catch (e) { toast("⚠ " + e.message); prog("#progress3", null); }
  finally { btn.disabled = false; }
}
async function recordWebm(chans, sr, kbps) {
  const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => window.MediaRecorder?.isTypeSupported?.(m));
  if (!mime) throw new Error(T("এই ব্রাউজারে WebM বানানো যায় না — MP3 বা WAV বেছে নিন", "This browser can't make WebM — choose MP3 or WAV"));
  const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: sr });
  try {
    await ctx.resume();
    const buf = ctx.createBuffer(chans.length, chans[0].length, sr); chans.forEach((c, i) => buf.copyToChannel(c, i));
    const src = ctx.createBufferSource(); src.buffer = buf; const dest = ctx.createMediaStreamDestination(); src.connect(dest);
    const rec = new MediaRecorder(dest.stream, { mimeType: mime, audioBitsPerSecond: kbps * 1000 }); const parts = [];
    rec.ondataavailable = (e) => parts.push(e.data);
    const done = new Promise((r) => (rec.onstop = r)); rec.start(); src.start();
    const t0 = performance.now(), iv = setInterval(() => prog("#progress3", Math.min(1, (performance.now() - t0) / 1000 / buf.duration), T("রেকর্ড হচ্ছে (রিয়েল-টাইম)…", "Recording (real-time)…")), 300);
    try {
      await Promise.race([new Promise((r) => (src.onended = r)),
        sleep((buf.duration + 5) * 1000).then(() => { throw new Error(T("রেকর্ড আটকে গেছে — MP3 বা WAV চেষ্টা করুন", "Recording stalled — try MP3 or WAV")); })]);
    } finally { clearInterval(iv); if (rec.state !== "inactive") rec.stop(); }
    await done;
    return new Blob(parts, { type: mime.split(";")[0] });
  } finally { ctx.close().catch(() => {}); }
}

/* ---------------- settings ---------------- */
async function refreshKeyBadge(test = false) {
  const b = $("#keyBadge"); const has = !!getKey();
  b.className = "badge" + (has ? " ok" : ""); b.textContent = has ? T("● key ✓", "● key ✓") : T("key যোগ করুন", "Add key");
  $("#planDot").className = "dot" + (has ? " ok" : ""); $("#planTxt").textContent = has ? T("নিজের key সংযুক্ত", "Own key connected") : T("key যোগ করা হয়নি", "No key yet");
  $("#planSub").textContent = has ? T("নিজের quota · সাইটের লাইন নেই", "Your own quota · no site queue") : T("ফ্রি key বসাতে চাপুন", "Tap to add a free key");
  if (!test) return;
  $("#keyStatus").textContent = T("পরীক্ষা হচ্ছে…", "Testing…");
  try { const r = await api("/api/status", { method: "GET" }, 1); $("#keyStatus").textContent = r.ok ? T("✓ Google key টা গ্রহণ করেছে (TTS quota আলাদা — ভয়েস বানালেই নিশ্চিত হবে)", "✓ Google accepted the key (TTS quota is separate — making a voice is the real test)") : "✗ " + (r.message || T("key কাজ করছে না", "Key not working")); $("#keyStatus").style.color = r.ok ? "var(--ok)" : "var(--bad)"; }
  catch (e) { $("#keyStatus").textContent = "✗ " + e.message; $("#keyStatus").style.color = "var(--bad)"; }
}
function renderDict() {
  const box = $("#dictList"); box.innerHTML = "";
  const rawD = LS.get("dict", [["AI", "এআই"], ["Dr.", "ডাক্তার"]]);
  const d = (Array.isArray(rawD) ? rawD : []).filter((p) => Array.isArray(p)).map((p) => [String(p[0] ?? ""), String(p[1] ?? "")]);
  d.forEach((pair, i) => {
    const r = document.createElement("div"); r.className = "dictrow";
    r.innerHTML = `<input placeholder="${T("শব্দ", "word")}"><input placeholder="${T("যেভাবে পড়বে", "read as")}"><button class="danger">✕</button>`;
    const [a, b] = $$("input", r); a.value = pair[0]; b.value = pair[1];
    a.oninput = b.oninput = () => { d[i] = [a.value, b.value]; LS.set("dict", d); };
    $("button", r).onclick = () => { d.splice(i, 1); LS.set("dict", d); renderDict(); };
    box.appendChild(r);
  });
  LS.set("dict", d);
}

/* ---------------- misc ui ---------------- */
function toast(msg, ms = 3500) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), ms); }
const TITLES = { studio: ["তৈরি করুন", "Create", "যা লিখবেন, তা-ই শোনাবে", "Type it. Hear it."], script: ["তৈরি করুন", "Create", "এক স্ক্রিপ্ট, অনেক চরিত্র", "One script, many characters"],
  voices: ["কণ্ঠ", "Voices", "আপনার মেজাজের কণ্ঠ খুঁজুন", "Find the voice for your mood"], design: ["কণ্ঠ", "Voices", "ভয়েস ডিজাইন", "Voice design"],
  convert: ["টুলস", "Tools", "ভিডিও থেকে অডিও, ফরম্যাট বদল, কাটা", "Video to audio, convert, trim"], dict: ["টুলস", "Tools", "উচ্চারণ অভিধান", "Pronunciation dictionary"],
  history: ["আমার", "Mine", "আপনার ভয়েস", "Your clips"], settings: ["আমার", "Mine", "সেটিংস", "Settings"] };
let curTab = "studio";
function showTab(name, push = false) {
  if (!document.getElementById("tab-" + name)) name = "studio";
  curTab = name;
  $$("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === name));
  // Bottom nav only has 4 tabs + "more": overflow screens highlight আরো, never স্টুডিও.
  const more = $("#moreBtn"); if (more) more.classList.toggle("on", !["studio", "script", "voices", "history"].includes(name));
  $$(".tab").forEach((s) => s.classList.toggle("on", s.id === "tab-" + name));
  const t = TITLES[name]; $("#crumb").textContent = lang === "en" ? t[1] : t[0]; $("#pageTitle").textContent = lang === "en" ? t[3] : t[2];
  document.title = (lang === "en" ? t[3] : t[2]) + " · " + T("কণ্ঠ স্টুডিও", "Kontho Studio");
  if (location.hash !== "#" + name) history[push ? "pushState" : "replaceState"](null, "", "#" + name);
  $("#side").classList.remove("open"); $("#scrim").classList.remove("show");
  if (name === "history") renderHistory(); if (name === "design") renderDesign(); if (name === "script") renderScript(); if (name === "voices") renderVoices();
  window.scrollTo({ top: 0 });
}

/* ---------------- init ---------------- */
function init() {
  if (!allVoices().some((v) => v.id === selVoice)) { selVoice = "Sulafat"; LS.set("voice", selVoice); }
  if (LS.get("theme", "dark") === "light") document.documentElement.classList.add("light");
  $$("[data-tab]").forEach((b) => (b.onclick = () => showTab(b.dataset.tab, true)));
  $$("[data-goto]").forEach((b) => (b.onclick = () => showTab(b.dataset.goto, true)));
  // Direct hash edits and back/forward must move the screen too.
  window.addEventListener("hashchange", () => {
    const name = (location.hash || "#studio").slice(1).replace(/[^a-z]/g, "") || "studio";
    if (name !== curTab) showTab(name);
  });
  const toggleLang = () => { lang = lang === "en" ? "bn" : "en"; LS.set("lang", lang); applyLang(); renderTagbar(); renderScript(); renderInspector(); renderSamples(); showTab(curTab); };
  const toggleTheme = () => { document.documentElement.classList.toggle("light"); LS.set("theme", document.documentElement.classList.contains("light") ? "light" : "dark"); };
  $("#langBtn").onclick = $("#langBtn2").onclick = toggleLang; $("#themeBtn").onclick = $("#themeBtn2").onclick = toggleTheme;
  const openSide = () => { $("#side").classList.add("open"); $("#scrim").classList.add("show"); };
  $("#menuBtn").onclick = $("#moreBtn").onclick = openSide; $("#scrim").onclick = () => { $("#side").classList.remove("open"); $("#scrim").classList.remove("show"); };
  $("#keyBadge").onclick = $("#planCard").onclick = () => showTab("settings");
  $("#voiceNowM").onclick = () => showTab("voices");
  $("#moreMoods").onclick = () => { moodsOpen = !moodsOpen; renderMoods(); };
  $("#styleToggle").onclick = () => { $("#customStyle").classList.toggle("hide"); $("#customStyle").focus(); };
  $("#customStyle").value = LS.get("customStyle", ""); if ($("#customStyle").value) $("#customStyle").classList.remove("hide");
  $("#customStyle").oninput = (e) => LS.set("customStyle", e.target.value);
  $("#resetTune").onclick = () => { ["pace", "pitch", "energy"].forEach((id) => { $("#" + id).value = 2; LS.set("s:" + id, 2); }); updateSliders(); };
  $$("#hubSeg button").forEach((b) => (b.onclick = () => { hubSeg = b.dataset.seg; $$("#hubSeg button").forEach((x) => x.classList.toggle("on", x === b)); $("#hubVoices").classList.toggle("hide", hubSeg === "library"); $("#hubLib").classList.toggle("hide", hubSeg !== "library"); renderVoices(); }));
  $("#txt").value = LS.get("draft", "");
  $("#txt").oninput = () => { renderCounter(); saveDraft(); };
  $("#txt").onkeydown = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") generateStudio(); };
  $("#clearTxt").onclick = () => { $("#txt").value = ""; renderCounter(); saveDraft(); };
  renderSamples();
  ["pace", "pitch", "energy", "rate", "vol", "gap", "bgVol"].forEach((id) => { const el = $("#" + id); el.value = LS.get("s:" + id, el.value); el.oninput = () => { LS.set("s:" + id, el.value); updateSliders(); }; });
  ["model", "model2"].forEach((id) => { $("#" + id).value = LS.get("s:" + id, $("#" + id).value); $("#" + id).onchange = (e) => LS.set("s:" + id, e.target.value); });
  $("#genBtn").onclick = generateStudio; $("#stopBtn").onclick = () => abortCtl?.abort();
  $("#vSearch").oninput = renderVoices;
  $$("#vFilter button").forEach((b) => (b.onclick = () => { vFilter = b.dataset.f; $$("#vFilter button").forEach((x) => x.classList.toggle("on", x === b)); renderVoices(); }));
  // script
  $("#addChar").onclick = () => { const used = new Set(script.chars.map((c) => c.voice)); const v = VOICES.find((x) => !used.has(x.id)) || VOICES[0]; script.chars.push({ id: uid(), name: T("চরিত্র ", "Character ") + (script.chars.length + 1), voice: v.id, mood: "natural" }); saveScript(); renderScript(); };
  $("#genScript").onclick = generateScript;
  $("#stopScript").onclick = () => abortCtl?.abort();
  $("#pasteScript").onclick = () => $("#pasteDlg").showModal();
  $("#useExample").onclick = () => { $("#pasteTxt").value = $("#bestFmt").textContent; };
  $("#copyPrompt").onclick = async () => { try { await navigator.clipboard.writeText(AI_PROMPT); toast(T("প্রম্পট কপি হয়েছে ✓ ChatGPT বা Gemini-তে পেস্ট করুন", "Prompt copied ✓ Paste it into ChatGPT or Gemini")); } catch { $("#pasteTxt").value = AI_PROMPT; toast(T("কপি করা গেল না — বক্সে বসিয়ে দিলাম, সেখান থেকে কপি করুন", "Couldn't copy — placed it in the box")); } };
  $("#pasteDlg").addEventListener("close", () => { const rv = $("#pasteDlg").returnValue; if (rv === "ai") { const t = $("#pasteTxt").value.trim(); if (t) aiAnalyze(t); return; } if (rv !== "ok") return; const s = normaliseScript(parseScript($("#pasteTxt").value)); if (!s) return toast(T("“নাম: সংলাপ” ফরম্যাটে লিখুন", "Use “Name: line” format")); script = s; saveScript(); renderScript(); toast(T(`${bnNum(s.chars.length)} চরিত্র, ${bnNum(s.lines.length)} লাইন পাওয়া গেছে`, `${s.chars.length} characters, ${s.lines.length} lines found`)); });
  $("#exportScript").onclick = () => download(new Blob([JSON.stringify(script, null, 2)], { type: "application/json" }), "kontho-script.json");
  $("#importScript").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const t = await f.text(); let s = null;
    try { s = normaliseScript(JSON.parse(t)); } catch { /* not JSON: try the text parser */ }
    if (!s) s = normaliseScript(parseScript(t));
    if (!s) return toast(T("✗ এই ফাইল থেকে স্ক্রিপ্ট পড়া গেল না — আগের স্ক্রিপ্টই আছে", "✗ Couldn't read a script from this file — your current script is unchanged"), 6000);
    script = s; saveScript(); renderScript();
    toast(T(`ইমপোর্ট হয়েছে: ${bnNum(s.chars.length)} চরিত্র, ${bnNum(s.lines.length)} লাইন`, `Imported: ${s.chars.length} characters, ${s.lines.length} lines`));
  };
  $("#clearScript").onclick = () => { if (!confirm(T("সব লাইন মুছবেন?", "Clear all lines?"))) return; script.lines = []; saveScript(); renderScript(); };
  // design, library, history
  $("#designBtn").onclick = createVoice; $("#libBtn").onclick = () => searchLibrary(false); $("#libMore").onclick = () => searchLibrary(true);
  $("#hSearch").oninput = renderHistory; $("#hClear").onclick = async () => { if (!confirm(T("সব ইতিহাস মুছবেন?", "Delete all history?"))) return; for (const h of await idbAll("history")) await idbDel("history", h.id); renderHistory(); };
  // converter
  const drop = $("#drop");
  $("#cFile").onchange = (e) => loadConvFile(e.target.files[0]);
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); }; drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); loadConvFile(e.dataTransfer.files[0]); };
  $("#cFmt").onchange = () => ($("#cBr").disabled = $("#cFmt").value === "wav");
  $("#cBtn").onclick = convert;
  // settings
  $("#keyInput").value = getKey();
  $("#keyShow").onclick = () => ($("#keyInput").type = $("#keyInput").type === "password" ? "text" : "password");
  $("#keySave").onclick = () => { LS.set("key", $("#keyInput").value.trim()); refreshKeyBadge(true); renderCounter(); };
  $("#keyDel").onclick = () => { LS.set("key", ""); $("#keyInput").value = ""; refreshKeyBadge(); $("#keyStatus").textContent = ""; };
  $("#dictAdd").onclick = () => { const d = LS.get("dict", []); d.push(["", ""]); LS.set("dict", d); renderDict(); };
  $("#bgOn").checked = LS.get("bgOn", false); $("#bgOn").onchange = (e) => { LS.set("bgOn", e.target.checked); updateBgHint(); };
  const updateBgHint = () => { const h = $("#bgHint"); if (!h) return; const f = $("#bgFile").files[0];
    const nm = $("#bgName"); if (nm) nm.textContent = f ? f.name : T("কোনো ফাইল বাছাই করা হয়নি", "No file chosen");
    h.textContent = f ? "" : ($("#bgOn").checked ? T("মিউজিক চালু আছে, কিন্তু ফাইল বাছাই করা নেই — পেজ reload হলে ফাইল আবার বাছতে হয়।", "Music is on but no file is selected — after a reload the file must be chosen again.") : ""); };
  $("#bgFile").onchange = updateBgHint; updateBgHint();
  renderTagbar(); renderDict(); applyLang(); refreshKeyBadge(); renderScript(); renderInspector(); renderHistory();
  showTab((location.hash || "#studio").slice(1).replace(/[^a-z]/g, "") || "studio");
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
}
document.addEventListener("DOMContentLoaded", init);
