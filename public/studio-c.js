/* Kontho Studio — Studio C: block editor + inspector + timeline. Loaded after app.js and v3.js. */
"use strict";
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mmss = (t) => bnNum(Math.floor(t / 60)) + ":" + bnNum(String(Math.floor(t % 60)).padStart(2, "0"));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const CLR = [["#8B5CF6", "#6366F1"], ["#F26B3A", "#F5A54A"], ["#EC4899", "#DB2777"], ["#10B981", "#059669"], ["#3B82F6", "#0EA5E9"], ["#F59E0B", "#EAB308"], ["#14B8A6", "#06B6D4"], ["#EF4444", "#F97316"]];
  const clrFor = (v) => { let h = 0; for (const ch of String(v)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return CLR[h % CLR.length]; };
  const DEF = () => ({
    title: T("শীতের সকাল — পর্ব ১", "Winter morning — part 1"), model: "gemini-3.8-flash-tts",
    blocks: [
      { id: uid(), label: T("কথক", "Narrator"), voice: "Charon", mood: "story", pace: 2, pitch: 2, energy: 2, text: "শীতের সকালে কুয়াশা ভেদ করে সূর্য উঠল। গ্রামের মেঠোপথে তখন খেজুর রসের হাঁড়ি নিয়ে ফিরছে গাছিরা।" },
      { id: uid(), label: T("রাফি", "Rafi"), voice: "Fenrir", mood: "kids", pace: 3, pitch: 3, energy: 4, text: "দাদু, আজ কিন্তু ভূতের গল্প বলতেই হবে! <laugh> না হলে আমি ঘুমাবই না।" },
      { id: uid(), label: T("দাদু", "Grandpa"), voice: "Rasalgethi", mood: "emotional", pace: 1, pitch: 1, energy: 1, text: "<sigh> আচ্ছা আচ্ছা, তবে ভয় পেলে কিন্তু মায়ের কাছে দৌড়াবে না।" },
      { id: uid(), label: T("মা", "Mother"), voice: "Sulafat", mood: "natural", pace: 2, pitch: 2, energy: 3, text: "আর গল্প নয়, আগে পিঠা খাও — ঠান্ডা হয়ে যাচ্ছে।" },
    ],
  });
  let doc = LS.get("cdoc", null);
  if (!doc || !Array.isArray(doc.blocks) || !doc.blocks.length) doc = DEF();
  doc.blocks = doc.blocks.filter((b) => b && typeof b.text === "string").map((b) => ({ id: b.id || uid(), label: String(b.label || ""), voice: String(b.voice || "Sulafat"), mood: b.mood || "natural", pace: +b.pace || 2, pitch: +b.pitch || 2, energy: +b.energy || 2, text: b.text }));
  let selId = doc.blocks[0]?.id;
  const save = () => { if (!LS.set("cdoc", doc)) toast(T("ব্রাউজারে সেভ করা গেল না", "Could not save in browser")); const s = $("#csSaved"); if (s) s.textContent = T("অটো-সেভ ✓", "Auto-saved ✓"); };
  let saveT = 0; const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(save, 400); };

  const cache = new Map(); // key -> Float32Array
  const state = {}; // blockId -> "run" | "err" | undefined
  let abort = null, busy = false;
  const blk = (id) => doc.blocks.find((b) => b.id === id);
  const moodOf = (id) => MOODS.find((m) => m[0] === id) || MOODS[0];
  const styleOf = (b) => [moodOf(b.mood)[3], PACE[b.pace]?.[2], PITCH[b.pitch]?.[2], ENERGY[b.energy]?.[2]].filter(Boolean).join(", ");
  const keyOf = (b) => hashStr([b.voice, styleOf(b), b.text, doc.model, dictHash(), $("#optNums")?.checked ? 1 : 0].join("|"));
  const ready = (b) => cache.get(keyOf(b));
  const estSec = (b) => Math.max(1, b.text.replace(/<[^>]+>/g, "").length / 14);

  async function genBlock(b, signal) {
    const k = keyOf(b); if (cache.has(k)) return cache.get(k);
    const chunks = chunkText(applyDict(b.text)); const parts = [];
    for (const c of chunks) { parts.push(trimSilence(await synth({ text: c, voice: b.voice, style: styleOf(b), model: doc.model, signal }), 0.012, 60)); parts.push(silence(160)); }
    const a = concat(parts); cache.set(k, a); return a;
  }
  async function runBlocks(list) {
    if (busy) return; busy = true; abort = new AbortController(); stopPlay(); render();
    let ok = 0;
    try {
      for (const b of list) {
        if (!b.text.trim() || ready(b)) continue;
        state[b.id] = "run"; renderBlocks(); renderTimeline();
        try { await genBlock(b, abort.signal); delete state[b.id]; ok++; }
        catch (e) { if (e.name === "AbortError" || e.message === "NO_KEY" || e.message === "BAD_KEY") { delete state[b.id]; throw e; } state[b.id] = "err"; toast("⚠ " + (b.label || vName(voiceById(b.voice))) + ": " + e.message, 6000); }
        renderBlocks(); renderTimeline();
      }
      if (ok) toast(T("তৈরি ✓ — ▶ চেপে শুনুন", "Done ✓ — press ▶ to listen"));
    } catch (e) { if (e.name === "AbortError") toast(T("থামানো হয়েছে", "Stopped")); }
    finally { busy = false; abort = null; render(); }
  }

  /* ---------- playback ---------- */
  let player = null, playRaf = 0, mixKey = "";
  const GAP = 350;
  function buildMix() {
    const parts = [], segs = []; let t = 0;
    for (const b of doc.blocks) {
      const a = ready(b); if (!a) continue;
      segs.push({ start: t, end: t + a.length / SR, text: (b.label ? b.label + ": " : "") + b.text.replace(/<[^>]+>/g, "").trim(), id: b.id });
      parts.push(a, silence(GAP)); t += a.length / SR + GAP / 1000;
    }
    return { audio: concat(parts), segs };
  }
  function stopPlay() { if (player) { player.pause(); URL.revokeObjectURL(player.src); player = null; } cancelAnimationFrame(playRaf); setPlayIcon(false); }
  function setPlayIcon(on) { const b = $("#csPlay"); if (b) b.innerHTML = `<svg><use href="#i-${on ? "pause" : "play"}"/></svg>`; }
  function togglePlay(seekFrac) {
    const mix = buildMix(); if (!mix.audio.length) return toast(T("আগে “সব অংশ বানান” চাপুন", "Press “Make all parts” first"));
    const k = mix.segs.map((s) => s.id + s.end).join();
    if (player && mixKey === k) { if (seekFrac != null) { player.currentTime = seekFrac * player.duration; return; } if (player.paused) player.play(); else player.pause(); return; }
    stopPlay(); mixKey = k;
    player = new Audio(URL.createObjectURL(encodeWAV(mix.audio)));
    player.onplay = () => { setPlayIcon(true); tick(); }; player.onpause = player.onended = () => { setPlayIcon(false); cancelAnimationFrame(playRaf); };
    player.onloadedmetadata = () => { if (seekFrac != null) player.currentTime = seekFrac * player.duration; };
    player.play();
    function tick() {
      if (!player) return; const d = player.duration || 1, t = player.currentTime;
      const h = $("#csHead"); if (h) h.style.left = (t / d) * 100 + "%";
      const tm = $("#csTime"); if (tm) tm.textContent = mmss(t);
      const cur = mix.segs.find((s) => t >= s.start && t < s.end); $$(".cs-blk").forEach((el) => el.classList.toggle("playing", !!cur && el.dataset.id === cur.id));
      if (!player.paused) playRaf = requestAnimationFrame(tick);
    }
  }
  async function exportMix(fmt) {
    const missing = doc.blocks.filter((b) => b.text.trim() && !ready(b));
    if (missing.length) { await runBlocks(missing); if (doc.blocks.some((b) => b.text.trim() && !ready(b))) return; }
    const mix = buildMix(); if (!mix.audio.length) return;
    const name = (doc.title || "kontho").replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 60) || "kontho";
    if (fmt === "srt") return download(new Blob([toSRT(mix.segs)], { type: "text/plain" }), name + ".srt");
    if (fmt === "txt") return download(new Blob([mix.segs.map((s) => s.text).join("\n")], { type: "text/plain" }), name + ".txt");
    toast(T("তৈরি হচ্ছে…", "Preparing…"));
    const pp = await postProcess(mix.audio); const audio = pp.audio || pp;
    const res = { audio, segs: mix.segs.map((s) => ({ ...s, start: s.start + (pp.lead || 0), end: s.end + (pp.lead || 0) })), text: mix.segs.map((s) => s.text).join("\n"), voice: doc.blocks[0]?.voice, mood: doc.blocks[0]?.mood, model: doc.model, title: doc.title, kind: "script" };
    saveHistorySafe(res);
    if (fmt === "video") return openReel(res);
    if (fmt === "wav") return download(encodeWAV(audio), name + ".wav");
    download(await encodeMP3([audio], SR, 128), name + ".mp3");
  }

  /* ---------- render ---------- */
  function shell() {
    const root = $("#cstudio"); if (!root || root.dataset.built) return; root.dataset.built = 1;
    root.innerHTML = `
    <div class="cs-top">
      <div class="cs-crumb"><span>${T("প্রজেক্ট", "Project")} /</span><input id="csTitle" maxlength="80"></div>
      <span class="cs-chip" id="csSaved">${T("অটো-সেভ ✓", "Auto-saved ✓")}</span>
      <div class="cs-sp"></div>
      <select id="csModel" class="cs-chip"><option value="gemini-3.8-flash-tts">Gemini 3.8 Flash</option><option value="gemini-3.8-flash-lite-tts">Gemini 3.8 Flash-Lite</option></select>
      <div class="cs-exp"><button class="cs-expb" id="csExpBtn"><svg><use href="#i-down"/></svg>${T("এক্সপোর্ট", "Export")}</button>
        <div class="cs-menu hide" id="csExpMenu"><button data-f="mp3">MP3</button><button data-f="wav">WAV</button><button data-f="video">${T("রিল ভিডিও", "Reel video")}</button><button data-f="srt">SRT ${T("সাবটাইটেল", "subtitles")}</button><button data-f="txt">TXT</button></div></div>
    </div>
    <div class="cs-body">
      <div class="cs-doc"><div class="cs-page">
        <div class="cs-h"><h2 id="csH"></h2><div class="cs-sub" id="csSub"></div></div>
        <div id="csBlocks"></div>
        <div class="cs-add"><button id="csAdd">+ ${T("নতুন অংশ", "New part")}</button><span>·</span><button id="csPaste">✦ ${T("পুরো লেখা বসিয়ে ভাগ করুন", "Paste a whole text & split")}</button><span>·</span><button id="csAI" data-goto="script">${T("AI দিয়ে চরিত্র সাজান", "Cast with AI")}</button></div>
      </div></div>
      <aside class="cs-insp" id="csInsp"></aside>
    </div>
    <div class="cs-tl" id="csTl"></div>
    <dialog id="csPick" class="cs-pick"><form method="dialog" class="card">
      <div class="cs-pickh"><b>${T("কণ্ঠ বাছুন", "Pick a voice")}</b><input id="csPickQ" placeholder="${T("খুঁজুন…", "Search…")}"><button value="x" class="btn-ghost sm">${T("বন্ধ", "Close")}</button></div>
      <div class="cs-pickt" id="csPickT"></div><div class="cs-pickg" id="csPickG"></div></form></dialog>
    <dialog id="csPasteDlg" class="cs-pick"><form method="dialog" class="card">
      <div class="cs-pickh"><b>${T("পুরো লেখা বসান", "Paste whole text")}</b></div>
      <p class="muted small">${T("প্রতিটি অনুচ্ছেদ (ফাঁকা লাইন দিয়ে আলাদা) একটি অংশ হবে। “নাম: সংলাপ” লিখলে সেই নামে অংশ হবে।", "Each paragraph becomes a part. “Name: line” sets the speaker.")}</p>
      <textarea id="csPasteTxt" rows="9"></textarea>
      <div class="row"><button value="ok" class="btn-primary sm" id="csPasteOk">${T("বসান", "Insert")}</button><button value="x" class="btn-ghost">${T("বাতিল", "Cancel")}</button></div></form></dialog>`;
    $("#csTitle").value = doc.title; $("#csTitle").oninput = () => { doc.title = $("#csTitle").value; $("#csH").textContent = doc.title || T("শিরোনামহীন", "Untitled"); saveSoon(); };
    $("#csModel").value = doc.model; $("#csModel").onchange = () => { doc.model = $("#csModel").value; save(); renderBlocks(); renderTimeline(); };
    $("#csExpBtn").onclick = (e) => { e.stopPropagation(); $("#csExpMenu").classList.toggle("hide"); };
    document.addEventListener("click", () => $("#csExpMenu")?.classList.add("hide"));
    $$("#csExpMenu button").forEach((b) => (b.onclick = () => exportMix(b.dataset.f).catch((e) => toast("⚠ " + e.message))));
    $("#csAdd").onclick = () => { const last = doc.blocks[doc.blocks.length - 1] || {}; const nb = { id: uid(), label: last.label || "", voice: last.voice || selVoice, mood: last.mood || "natural", pace: last.pace ?? 2, pitch: last.pitch ?? 2, energy: last.energy ?? 2, text: "" }; doc.blocks.push(nb); selId = nb.id; save(); render(); setTimeout(() => $(`.cs-blk[data-id="${nb.id}"] textarea`)?.focus(), 30); };
    $("#csPaste").onclick = () => { $("#csPasteTxt").value = ""; $("#csPasteDlg").showModal(); };
    $("#csPasteOk").onclick = () => {
      const raw = $("#csPasteTxt").value.replace(/\r/g, "").trim(); if (!raw) return;
      const paras = raw.split(/\n\s*\n|\n(?=[^\n:]{1,24}:\s)/).map((x) => x.trim()).filter(Boolean);
      const voices = {}; const base = blk(selId) || doc.blocks[0] || {};
      const pool = ["Charon", "Sulafat", "Fenrir", "Zephyr", "Rasalgethi", "Achernar", "Puck", "Gacrux"];
      const nb = paras.map((p) => { const m = p.match(/^([^\n:]{1,24}):\s*([\s\S]+)$/); const label = m ? m[1].trim() : (base.label || T("কথক", "Narrator")); if (!voices[label]) voices[label] = m ? pool[Object.keys(voices).length % pool.length] : (base.voice || selVoice); return { id: uid(), label, voice: voices[label], mood: base.mood || "story", pace: 2, pitch: 2, energy: 2, text: m ? m[2].trim() : p }; });
      const onlyEmpty = doc.blocks.every((b) => !b.text.trim());
      doc.blocks = onlyEmpty ? nb : doc.blocks.concat(nb); selId = nb[0]?.id; save(); render();
    };
    $("#csPickQ").oninput = renderPicker;
  }

  function render() { shell(); renderHead(); renderBlocks(); renderInsp(); renderTimeline(); }
  function renderHead() {
    $("#csH").textContent = doc.title || T("শিরোনামহীন", "Untitled");
    const speakers = new Set(doc.blocks.map((b) => b.voice)).size; const sec = doc.blocks.reduce((n, b) => n + (ready(b) ? ready(b).length / SR : estSec(b)), 0);
    $("#csSub").textContent = T(`${bnNum(doc.blocks.length)}টি অংশ · ${bnNum(speakers)} জন কণ্ঠশিল্পী · প্রায় ${fmtDur(Math.round(sec))}`, `${doc.blocks.length} parts · ${speakers} voices · about ${Math.round(sec)}s`);
  }
  function autosize(ta) { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; }
  function renderBlocks() {
    const box = $("#csBlocks"); if (!box) return; box.innerHTML = "";
    doc.blocks.forEach((b, i) => {
      const v = voiceById(b.voice); const m = moodOf(b.mood); const st = state[b.id] || (ready(b) ? "ok" : "");
      const el = document.createElement("div"); el.className = "cs-blk" + (b.id === selId ? " on" : ""); el.dataset.id = b.id;
      el.innerHTML = `<div class="cs-who"><button class="cs-av" title="${T("কণ্ঠ বদলান", "Change voice")}"><img src="${avatarURL(v.id, v.g)}" alt=""></button><div><input class="cs-lbl" maxlength="24" placeholder="${T("নাম", "Name")}"><small></small></div></div>
        <div class="cs-txt"><textarea rows="1" placeholder="${T("এখানে লিখুন…", "Write here…")}"></textarea><div class="cs-meta"><span class="cs-mood"></span><span class="cs-n"></span></div></div>
        <div class="cs-act"><button class="cs-st ${st}" title="${T("বানান / শুনুন", "Make / listen")}">${st === "run" ? '<i class="spin"></i>' : st === "ok" ? '<svg><use href="#i-play"/></svg>' : st === "err" ? "!" : bnNum(i + 1)}</button>
          <div class="cs-more"><button class="cs-mb" title="${T("আরো", "More")}">⋯</button><div class="cs-menu hide"><button data-a="regen">↻ ${T("আবার বানান", "Remake")}</button><button data-a="dup">⧉ ${T("কপি", "Duplicate")}</button><button data-a="up">↑ ${T("উপরে", "Move up")}</button><button data-a="down">↓ ${T("নিচে", "Move down")}</button><button data-a="del" class="danger">✕ ${T("মুছুন", "Delete")}</button></div></div></div>`;
      $(".cs-lbl", el).value = b.label; $("small", el).textContent = vName(v) + (v.ext ? " · " + (v.desc || "").split(" · ")[0] : "");
      $(".cs-mood", el).textContent = lang === "en" ? m[2] : m[1];
      const ta = $("textarea", el); ta.value = b.text; $(".cs-n", el).textContent = bnNum(b.text.length) + T(" অক্ষর", " chars");
      requestAnimationFrame(() => autosize(ta));
      ta.oninput = () => { b.text = ta.value; autosize(ta); $(".cs-n", el).textContent = bnNum(b.text.length) + T(" অক্ষর", " chars"); const s = $(".cs-st", el); if (!state[b.id]) { s.className = "cs-st" + (ready(b) ? " ok" : ""); s.innerHTML = ready(b) ? '<svg><use href="#i-play"/></svg>' : bnNum(i + 1); } saveSoon(); renderHead(); };
      ta.onkeydown = (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runBlocks([b]); } };
      $(".cs-lbl", el).oninput = (e) => { b.label = e.target.value; saveSoon(); renderInsp(); };
      el.addEventListener("focusin", () => select(b.id)); el.addEventListener("click", (e) => { if (!e.target.closest("button,textarea,input")) select(b.id); });
      $(".cs-av", el).onclick = () => { select(b.id); if (matchMedia("(max-width:860px)").matches) document.body.classList.add("cs-sheet"); else openPicker(); };
      $(".cs-st", el).onclick = async (e) => { const a = ready(b); if (a) { playOne(a, e.currentTarget); } else if (!busy) { await runBlocks([b]); const x = ready(b); if (x) playOne(x); } };
      $(".cs-mb", el).onclick = (e) => { e.stopPropagation(); $$(".cs-blk .cs-menu").forEach((mm) => mm !== $(".cs-menu", el) && mm.classList.add("hide")); $(".cs-menu", el).classList.toggle("hide"); };
      $$(".cs-menu button", el).forEach((mb) => (mb.onclick = () => {
        const a = mb.dataset.a, idx = doc.blocks.indexOf(b);
        if (a === "regen") { cache.delete(keyOf(b)); runBlocks([b]); }
        if (a === "dup") doc.blocks.splice(idx + 1, 0, { ...b, id: uid() });
        if (a === "up" && idx > 0) [doc.blocks[idx - 1], doc.blocks[idx]] = [doc.blocks[idx], doc.blocks[idx - 1]];
        if (a === "down" && idx < doc.blocks.length - 1) [doc.blocks[idx + 1], doc.blocks[idx]] = [doc.blocks[idx], doc.blocks[idx + 1]];
        if (a === "del") { if (doc.blocks.length === 1) { b.text = ""; } else { doc.blocks.splice(idx, 1); if (selId === b.id) selId = doc.blocks[Math.min(idx, doc.blocks.length - 1)].id; } }
        save(); render();
      }));
      box.appendChild(el);
    });
    renderHead();
  }
  let oneAudio = null;
  function playOne(a, btn) { stopPlay(); if (oneAudio) { oneAudio.pause(); URL.revokeObjectURL(oneAudio.src); } oneAudio = new Audio(URL.createObjectURL(encodeWAV(a))); oneAudio.play(); }
  function select(id) { if (selId === id) return; selId = id; $$(".cs-blk").forEach((el) => el.classList.toggle("on", el.dataset.id === id)); renderInsp(); }

  function knob(key, arr, label) {
    const b = blk(selId); const val = b[key]; const pct = (val / 4) * 100;
    return `<label class="cs-knob"><span class="d" style="--v:${pct}%"><em>${bnNum(val - 2 > 0 ? "+" + (val - 2) : val - 2)}</em></span><b>${label}</b><small>${esc(lang === "en" ? arr[val][1] : arr[val][0])}</small><input type="range" min="0" max="4" step="1" value="${val}" data-k="${key}"></label>`;
  }
  let moodsAll = false;
  function renderInsp() {
    const box = $("#csInsp"); if (!box) return; const b = blk(selId); if (!b) { box.innerHTML = ""; return; }
    const v = voiceById(b.voice); const [c1, c2] = clrFor(b.voice);
    const recent = [...new Set([b.voice, ...doc.blocks.map((x) => x.voice), ...LS.get("recent", []), ...favs, "Sulafat", "Charon", "Zephyr", "Puck"])].filter((id) => allVoices().some((x) => x.id === id)).slice(0, 6);
    const moods = moodsAll ? MOODS : MOODS.slice(0, 8); if (!moods.some((m) => m[0] === b.mood)) moods.push(moodOf(b.mood));
    box.innerHTML = `<button class="cs-close only-m" aria-label="close">✕</button>
      <div class="cs-hero" style="--c1:${c1};--c2:${c2}"><img src="${avatarURL(v.id, v.g)}" alt=""><b></b><small></small><button class="cs-pb" title="${T("নমুনা শুনুন", "Preview")}"><svg><use href="#i-play"/></svg></button></div>
      <div><div class="cs-lblh">${T("কণ্ঠ বদলান", "Change voice")}</div><div class="cs-vrow">${recent.map((id) => { const x = voiceById(id); return `<button data-v="${esc(id)}" class="${id === b.voice ? "on" : ""}" title="${esc(vName(x))}"><img src="${avatarURL(x.id, x.g)}" alt=""></button>`; }).join("")}<button class="cs-vmore" title="${T("সব কণ্ঠ", "All voices")}">+</button></div></div>
      <div><div class="cs-lblh">${T("টোন", "Tone")}</div><div class="cs-knobs">${knob("pace", PACE, T("গতি", "Pace"))}${knob("pitch", PITCH, T("পিচ", "Pitch"))}${knob("energy", ENERGY, T("এনার্জি", "Energy"))}</div></div>
      <div><div class="cs-lblh">${T("মেজাজ", "Mood")}</div><div class="cs-chips">${moods.map((m) => `<button data-m="${m[0]}" class="${m[0] === b.mood ? "on" : ""}">${esc(lang === "en" ? m[2] : m[1])}</button>`).join("")}<button class="cs-mm">${moodsAll ? T("কম", "Less") : T(`+${bnNum(MOODS.length - 8)}`, `+${MOODS.length - 8}`)}</button></div></div>
      <button class="cs-apply">${T("এই কণ্ঠ-সেটিং একই নামের সব অংশে দিন", "Apply to all parts with this name")}</button>
      <div class="cs-gen"><button class="cs-genb" id="csGenAll"><svg><use href="#i-spark"/></svg><span></span></button><button class="cs-stop hide" id="csStop">■ ${T("থামান", "Stop")}</button></div>`;
    $(".cs-hero b", box).textContent = vName(v); $(".cs-hero small", box).textContent = (b.label ? b.label + T("-এর কণ্ঠ · ", "'s voice · ") : "") + vTrait(v);
    $(".cs-pb", box).onclick = (e) => previewVoice(v, e.currentTarget);
    $$(".cs-vrow [data-v]", box).forEach((x) => (x.onclick = () => setVoice(x.dataset.v)));
    $(".cs-vmore", box).onclick = openPicker;
    $$(".cs-knob input", box).forEach((inp) => (inp.oninput = () => { b[inp.dataset.k] = +inp.value; saveSoon(); renderInsp(); renderBlocks(); renderTimeline(); }));
    $$(".cs-chips [data-m]", box).forEach((x) => (x.onclick = () => { b.mood = x.dataset.m; save(); renderInsp(); renderBlocks(); renderTimeline(); }));
    $(".cs-mm", box).onclick = () => { moodsAll = !moodsAll; renderInsp(); };
    $(".cs-apply", box).onclick = () => { let n = 0; doc.blocks.forEach((x) => { if (x !== b && x.label && x.label === b.label) { Object.assign(x, { voice: b.voice, mood: b.mood, pace: b.pace, pitch: b.pitch, energy: b.energy }); n++; } }); save(); render(); toast(T(`${bnNum(n)}টি অংশে দেওয়া হলো`, `Applied to ${n} parts`)); };
    $(".cs-close", box).onclick = () => document.body.classList.remove("cs-sheet");
    const missing = doc.blocks.filter((x) => x.text.trim() && !ready(x)).length;
    $("#csGenAll span").textContent = busy ? T("বানানো হচ্ছে…", "Making…") : missing ? T(`সব অংশ বানান (${bnNum(missing)})`, `Make all parts (${missing})`) : T("সব তৈরি ✓ — শুনুন", "All ready ✓ — listen");
    $("#csGenAll").disabled = busy;
    $("#csGenAll").onclick = () => { if (!missing) return togglePlay(); runBlocks(doc.blocks.slice()); };
    $("#csStop").classList.toggle("hide", !busy); $("#csStop").onclick = () => abort?.abort();
  }
  function setVoice(id) {
    const b = blk(selId); if (!b) return; b.voice = id; if (!b.label) b.label = vName(voiceById(id));
    const r = LS.get("recent", []).filter((x) => x !== id); r.unshift(id); LS.set("recent", r.slice(0, 6));
    save(); renderInsp(); renderBlocks(); renderTimeline();
  }
  let pickTab = "female";
  function openPicker() { $("#csPickQ").value = ""; renderPicker(); $("#csPick").showModal(); }
  function renderPicker() {
    const tabs = [["female", T("নারী", "Female")], ["male", T("পুরুষ", "Male")], ["mine", T("আমার/অন্যান্য", "Mine/other")], ["fav", "★ " + T("প্রিয়", "Favourites")]];
    $("#csPickT").innerHTML = tabs.map(([k, l]) => `<button data-t="${k}" class="${k === pickTab ? "on" : ""}">${l}</button>`).join("");
    $$("#csPickT button").forEach((x) => (x.onclick = (e) => { e.preventDefault(); pickTab = x.dataset.t; renderPicker(); }));
    const q = ($("#csPickQ").value || "").trim().toLowerCase(); const cur = blk(selId)?.voice;
    const list = allVoices().filter((v) => (q ? (vName(v) + " " + vTrait(v) + " " + v.id).toLowerCase().includes(q) : pickTab === "fav" ? favs.has(v.id) : pickTab === "mine" ? !v.builtin : v.builtin && v.g === pickTab));
    const g = $("#csPickG"); g.innerHTML = list.length ? "" : `<div class="muted small">${T("কিছু নেই", "Nothing here")}</div>`;
    list.forEach((v) => {
      const el = document.createElement("button"); el.type = "button"; el.className = "cs-pv" + (v.id === cur ? " on" : "");
      el.innerHTML = `<img src="${avatarURL(v.id, v.g)}" alt=""><b></b><small></small><span class="pb"><svg><use href="#i-play"/></svg></span>`;
      $("b", el).textContent = vName(v); $("small", el).textContent = vTrait(v);
      $(".pb", el).onclick = (e) => { e.stopPropagation(); previewVoice(v, e.currentTarget); };
      el.onclick = () => { setVoice(v.id); $("#csPick").close(); };
      g.appendChild(el);
    });
  }
  function renderTimeline() {
    const box = $("#csTl"); if (!box) return;
    const items = doc.blocks.map((b) => ({ b, a: ready(b), d: ready(b) ? ready(b).length / SR : estSec(b) }));
    const total = items.reduce((n, x) => n + x.d + GAP / 1000, 0) || 1;
    const readyTotal = items.filter((x) => x.a).reduce((n, x) => n + x.d + GAP / 1000, 0);
    const bgFile = $("#bgFile")?.files?.[0]; const hasBg = !!bgFile && $("#bgOn")?.checked;
    let left = 0; const clips = items.map((x) => { const w = (x.d / total) * 100; const [c1, c2] = clrFor(x.b.voice); const s = `<div class="cs-clip ${x.a ? "" : "ghost"} ${state[x.b.id] === "run" ? "run" : ""}" data-id="${x.b.id}" style="left:${left}%;width:${Math.max(0.6, w - 0.4)}%;--c1:${c1};--c2:${c2}" title="${esc(x.b.label || "")}">${x.a ? waveHTML(x.a) : ""}</div>`; left += ((x.d + GAP / 1000) / total) * 100; return s; }).join("");
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => `<span>${mmss(total * f)}</span>`).join("");
    box.innerHTML = `<div class="cs-tlh"><button class="cs-play" id="csPlay"><svg><use href="#i-play"/></svg></button><b id="csTime">০:০০</b><span>/ ${mmss(readyTotal)}</span>
      <button class="cs-mgen only-m" id="csMGen"></button><span class="cs-tlr">${bgFile ? `<button class="cs-bg ${hasBg ? "on" : ""}" id="csBg">♪ ${esc(bgFile.name.slice(0, 28))} · ${hasBg ? T("চালু", "on") : T("বন্ধ", "off")}</button>` : `<a href="#settings" data-goto="settings">+ ${T("ব্যাকগ্রাউন্ড মিউজিক", "Background music")}</a>`}</span></div>
      <div class="cs-ruler">${ticks}</div>
      <div class="cs-track"><div class="cs-nm">${T("কণ্ঠ", "Voices")}</div><div class="cs-lane" id="csLane">${clips}<div class="cs-head" id="csHead"></div></div></div>`;
    $("#csPlay").onclick = () => togglePlay();
    const mg = $("#csMGen"); if (mg) { const miss = doc.blocks.filter((x) => x.text.trim() && !ready(x)).length; mg.textContent = busy ? T("বানানো হচ্ছে…", "Making…") : miss ? T(`✦ সব বানান (${bnNum(miss)})`, `✦ Make all (${miss})`) : T("✓ তৈরি", "✓ Ready"); mg.disabled = busy || !miss; mg.onclick = () => runBlocks(doc.blocks.slice()); }
    const bgb = $("#csBg"); if (bgb) bgb.onclick = () => { const c = $("#bgOn"); c.checked = !c.checked; c.dispatchEvent(new Event("change")); renderTimeline(); }; setPlayIcon(!!player && !player.paused);
    $("#csLane").onclick = (e) => { const c = e.target.closest(".cs-clip"); if (c && !readyTotal) return select(c.dataset.id); const r = e.currentTarget.getBoundingClientRect(); const f = (e.clientX - r.left) / r.width; if (readyTotal) togglePlay(Math.min(0.999, f * (total / readyTotal) > 1 ? 0.999 : f * (total / readyTotal))); if (c) select(c.dataset.id); };
    $$("#csTl [data-goto]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); showTab("settings"); }));
  }
  function waveHTML(a) { const n = 28, step = Math.floor(a.length / n) || 1; let peak = 0.0001; const v = []; for (let i = 0; i < n; i++) { let m = 0; for (let j = 0; j < step; j += 40) m = Math.max(m, Math.abs(a[i * step + j] || 0)); v.push(m); peak = Math.max(peak, m); } return v.map((m) => `<i style="height:${12 + (m / peak) * 80}%"></i>`).join(""); }

  /* ---------- theme: studio is always dark ---------- */
  const _showTab = showTab;
  showTab = function (name, push) {
    _showTab(name, push);
    const on = curTab === "studio";
    document.body.classList.toggle("cs-on", on);
    if (on) { document.documentElement.classList.remove("light"); render(); }
    else { document.body.classList.remove("cs-sheet"); if (LS.get("theme", "light") === "light") document.documentElement.classList.add("light"); }
  };
  const _pickVoice = pickVoice;
  pickVoice = function (id) { _pickVoice(id); };
  document.addEventListener("DOMContentLoaded", () => {
    shell();
    if (curTab === "studio") { document.body.classList.add("cs-on"); document.documentElement.classList.remove("light"); render(); }
    document.addEventListener("keydown", (e) => { if (curTab === "studio" && e.code === "Space" && !e.target.closest("textarea,input,select,button")) { e.preventDefault(); togglePlay(); } });
  });
})();
