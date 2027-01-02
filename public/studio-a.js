/* Kontho Studio — Studio A (single voice, "যা লিখবেন, তা-ই শোনাবে") + mode switch to Studio C (multi part). */
"use strict";
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let mode = LS.get("smode", "one"); // one | multi
  let colTab = "female", moodsOpen = false, built = false;
  const waveSVG = (seed) => { let w = ""; for (let j = 0; j < 22; j++) w += `<i style="height:${25 + Math.abs(Math.sin(seed * 3 + j * 0.8)) * 75}%"></i>`; return w; };
  const WAVY = (c) => `<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7 Q10 1 20 7 T40 7 T60 7 T80 7 T100 7 T120 7 T140 7 T160 7 T180 7 T200 7" stroke="${c}" stroke-width="1.6" fill="none"/></svg>`;

  function build() {
    if (built) return; built = true;
    const root = $("#astudio");
    root.innerHTML = `
      <h1 class="as-h1">${T("যা লিখবেন, <em>তা-ই শোনাবে</em>", "Whatever you write, <em>you'll hear</em>")}</h1>
      <div class="as-grid">
        <div class="as-left">
          <div class="as-card" id="asCard">
            <div class="as-seg as-mode"><button data-m="one">${T("একজন পড়বে", "One voice")}</button><button data-m="multi">${T("অনেক চরিত্র", "Many characters")}</button></div>
            <div class="as-slot-tags"></div>
            <div class="as-slot-txt"></div>
            <div class="as-meta"><button class="as-sample" id="asSample">${T("নমুনা লেখা বসান", "Insert sample text")}</button><span class="as-slot-count"></span></div>
            <div class="as-lbl">${T("পড়ার ধরন", "Reading style")}</div>
            <div class="as-chips" id="asMoods"></div>
            <div class="as-two">
              <div><div class="as-lbl">${T("গতি", "Pace")}</div><div class="as-seg sm" id="asPace"><button data-v="1">${T("ধীর", "Slow")}</button><button data-v="2">${T("স্বাভাবিক", "Normal")}</button><button data-v="3">${T("দ্রুত", "Fast")}</button></div></div>
              <div><div class="as-lbl">${T("মডেল", "Model")}</div><div class="as-seg sm" id="asModel"><button data-v="gemini-3.8-flash-tts">3.8 Flash</button><button data-v="gemini-3.8-flash-lite-tts">Lite</button></div></div>
            </div>
            <div class="as-gen"><div class="as-slot-gen"></div><div class="as-gmeta"><small id="asGMeta"></small><div class="as-slot-prog"></div></div></div>
          </div>
          <div class="as-card hide" id="asCardM">
            <div class="as-seg as-mode"><button data-m="one">${T("একজন পড়বে", "One voice")}</button><button data-m="multi">${T("অনেক চরিত্র", "Many characters")}</button></div>
            <div class="am-top"><button class="am-paste" id="amPaste"><svg><use href="#i-clip"/></svg>${T("স্ক্রিপ্ট পেস্ট করুন", "Paste script")}</button><button class="am-sample" id="amSample">☆ ${T("নমুনা দেখুন", "See sample")}</button></div>
            <div class="am-lbl" id="amCharLbl"></div>
            <div class="am-chars" id="amChars"></div>
            <div class="am-lines" id="amLines"></div>
            <button class="am-next" id="amNext"></button>
            <div class="am-count"><span id="amN"></span><span id="amC"></span></div>
            <div class="as-two">
              <div><div class="as-lbl">${T("গতি", "Pace")}</div><div class="as-seg sm" id="amPace"><button data-v="1">${T("ধীর", "Slow")}</button><button data-v="2">${T("স্বাভাবিক", "Normal")}</button><button data-v="3">${T("দ্রুত", "Fast")}</button></div></div>
              <div><div class="as-lbl">${T("মডেল", "Model")}</div><div class="as-seg sm" id="amModel"><button data-v="gemini-3.8-flash-tts">3.8 Flash</button><button data-v="gemini-3.8-flash-lite-tts">Lite</button></div></div>
            </div>
            <div class="as-gen"><button class="am-gen" id="amGen"><svg><use href="#i-play"/></svg><span></span></button><button class="am-stop hide" id="amStop">■ ${T("থামান", "Stop")}</button></div>
            <div class="am-prog hide" id="amProg"><i></i><span></span></div>
          </div>
          <div class="as-card am-out hide" id="amOut"></div>
          <div class="as-slot-out"></div>
          <button class="as-key" data-goto="settings"><span class="k"><svg><use href="#i-key"/></svg></span><span><b>${T("নিজের key — আনলিমিটেড", "Your own key — unlimited")}</b><small>${T("Gemini, Cartesia, ElevenLabs বা কাস্টম API", "Gemini, Cartesia, ElevenLabs or a custom API")}</small></span><span class="go">›</span></button>
        </div>
        <div class="as-right">
          <div class="as-mood"><b>${T("কেমন মেজাজ?", "What mood?")}</b><span>${T("শান্ত", "Calm")}</span><div class="as-trk"><input type="range" id="asEnergy" min="0" max="100" step="25"><em id="asEnergyOut"></em></div><span>${T("প্রাণবন্ত", "Lively")}</span></div>
          <div class="as-mtabs" id="asMTabs"></div>
          <div class="as-cols">
            <div class="as-col f" data-g="female"><div class="as-ch"><b>${T("নারী কণ্ঠ", "Female voices")}</b><small id="asFN"></small>${WAVY("#ffb3d0")}</div><div class="as-vg" id="asVF"></div><div class="as-tone">${T("গভীর", "Deep")}<i></i>${T("তীক্ষ্ণ", "Bright")}</div></div>
            <div class="as-col m" data-g="male"><div class="as-ch"><b>${T("পুরুষ কণ্ঠ", "Male voices")}</b><small id="asMN"></small>${WAVY("#b8c6ff")}</div><div class="as-vg" id="asVM"></div><div class="as-tone">${T("গভীর", "Deep")}<i></i>${T("তীক্ষ্ণ", "Bright")}</div></div>
            <div class="as-col o" data-g="other"><div class="as-ch"><b>${T("অন্যান্য কণ্ঠ", "Other voices")}</b><small id="asON"></small>${WAVY("#c9f2df")}</div><div class="as-vg" id="asVO"></div></div>
          </div>
          <div class="as-ext"><div><b>${T("অন্য প্রোভাইডারের কণ্ঠ", "Voices from other providers")}</b><small>${T("Cartesia, ElevenLabs ও কাস্টম API-র কণ্ঠও এখানেই", "Cartesia, ElevenLabs and custom API voices live here too")}</small></div><div class="as-lg" id="asExt"></div></div>
        </div>
      </div>`;
    // move the working legacy controls into the new layout (their listeners stay attached)
    const mv = (sel, slot) => { const el = $(sel); if (el) $(slot, root).appendChild(el); };
    mv("#tagbar", ".as-slot-tags"); mv("#txt", ".as-slot-txt"); mv("#counter", ".as-slot-count");
    mv("#genBtn", ".as-slot-gen"); mv("#stopBtn", ".as-slot-gen"); mv("#progress", ".as-slot-prog");
    mv("#numHint", ".as-slot-out"); mv("#out", ".as-slot-out");
    initMulti();
    $$(".as-mode button", root).forEach((b) => (b.onclick = () => setMode(b.dataset.m)));
    $("#asSample").onclick = () => { const s = T("শীতের সকালে কুয়াশা ভেদ করে সূর্য উঠল। গ্রামের মেঠোপথে তখন খেজুর রসের হাঁড়ি নিয়ে ফিরছে গাছিরা। দাদি বললেন, এবার নাকি ১২৫ হাঁড়ি রস উঠেছে।", "The winter sun broke through the fog."); const t = $("#txt"); t.value = s; t.dispatchEvent(new Event("input")); t.focus(); };
    $$("#asPace button").forEach((b) => (b.onclick = () => { const p = $("#pace"); p.value = b.dataset.v; p.dispatchEvent(new Event("input")); sync(); }));
    $$("#asModel button").forEach((b) => (b.onclick = () => { const m = $("#model"); m.value = b.dataset.v; m.dispatchEvent(new Event("change")); sync(); }));
    $("#asEnergy").oninput = (e) => { const v = Math.round(+e.target.value / 25); if (mode === "multi") { const c = mchar(mSel); if (c) { c.energy = v; msave(); } $("#asEnergyOut").textContent = bnNum(v * 25) + "%"; $("#asEnergyOut").style.left = v * 25 + "%"; e.target.style.setProperty("--p", v * 25 + "%"); return; } const en = $("#energy"); en.value = v; en.dispatchEvent(new Event("input")); sync(); };
    $$("[data-goto]", root).forEach((b) => (b.onclick = () => showTab(b.dataset.goto)));
  }

  function moodChips() {
    const box = $("#asMoods"); const list = moodsOpen ? MOODS : MOODS.slice(0, 7);
    const shown = list.some((m) => m[0] === selMood) ? list : list.concat(MOODS.filter((m) => m[0] === selMood));
    box.innerHTML = shown.map((m) => `<button data-m="${m[0]}" class="${m[0] === selMood ? "on" : ""}">${esc(lang === "en" ? m[2] : m[1])}</button>`).join("") + `<button class="more">${moodsOpen ? T("কম", "Less") : "+" + bnNum(MOODS.length - 7)}</button>`;
    $$("[data-m]", box).forEach((b) => (b.onclick = () => { selMood = b.dataset.m; LS.set("mood", selMood); if (typeof renderMoods === "function") renderMoods(); sync(); }));
    $(".more", box).onclick = () => { moodsOpen = !moodsOpen; moodChips(); };
  }
  function tile(v, i) {
    const cur = mode === "multi" ? mchar(mSel)?.voice : selVoice; const el = document.createElement("div"); el.className = "as-vt" + (v.id === cur ? " sel" : ""); el.tabIndex = 0;
    el.innerHTML = `<button class="star ${favs.has(v.id) ? "on" : ""}" title="${T("প্রিয়", "Favourite")}">${favs.has(v.id) ? "★" : "☆"}</button><div class="r"><span class="avw"><img src="${avatarURL(v.id, v.g)}" alt=""><button class="pl" title="${T("নমুনা শুনুন", "Preview")}"><svg><use href="#i-play"/></svg></button></span><div><b></b><small></small></div></div><div class="w">${waveSVG(i)}</div>`;
    $("b", el).textContent = vName(v); $("small", el).textContent = vTrait(v);
    const choose = () => { if (mode === "multi") { const c = mchar(mSel); if (c) { c.voice = v.id; msave(); renderMulti(); voices(); } } else { pickVoice(v.id); sync(); } };
    el.onclick = (e) => { if (e.target.closest("button")) return; choose(); };
    el.onkeydown = (e) => { if (e.key === "Enter") choose(); };
    $(".pl", el).onclick = (e) => { e.stopPropagation(); previewVoice(v, e.currentTarget); };
    $(".star", el).onclick = (e) => { e.stopPropagation(); favs.has(v.id) ? favs.delete(v.id) : favs.add(v.id); LS.set("favs", [...favs]); voices(); };
    return el;
  }
  function voices() {
    const all = allVoices();
    const F = all.filter((v) => v.builtin && v.g === "female"), M = all.filter((v) => v.builtin && v.g === "male"), O = all.filter((v) => !v.builtin);
    const fill = (id, arr) => { const box = $(id); box.innerHTML = ""; arr.forEach((v, i) => box.appendChild(tile(v, i))); };
    fill("#asVF", F); fill("#asVM", M); fill("#asVO", O);
    $("#asFN").textContent = T(`${bnNum(F.length)}টি`, `${F.length}`); $("#asMN").textContent = T(`${bnNum(M.length)}টি`, `${M.length}`); $("#asON").textContent = T(`${bnNum(O.length)}টি`, `${O.length}`);
    $(".as-col.o").classList.toggle("hide", !O.length);
    const tabs = [["female", T("নারী কণ্ঠ", "Female") + " " + bnNum(F.length)], ["male", T("পুরুষ কণ্ঠ", "Male") + " " + bnNum(M.length)]]; if (O.length) tabs.push(["other", T("অন্যান্য", "Other") + " " + bnNum(O.length)]);
    if (!tabs.some((t) => t[0] === colTab)) colTab = "female";
    $("#asMTabs").innerHTML = tabs.map(([k, l]) => `<button data-t="${k}" class="${k === colTab ? "on " + k : ""}">${l}</button>`).join("");
    $$("#asMTabs button").forEach((b) => (b.onclick = () => { colTab = b.dataset.t; voices(); }));
    $$(".as-col").forEach((c) => c.classList.toggle("mshow", c.dataset.g === colTab));
    const p = LS.get("providers", {}); const ext = [];
    if (p.cartesia?.key) ext.push(`Cartesia ${bnNum((p.cartesia.voices || []).length)}`);
    if (p.elevenlabs?.key) ext.push(`ElevenLabs ${bnNum((p.elevenlabs.voices || []).length)}`);
    (p.custom || []).forEach((c) => ext.push(esc(c.name || "API")));
    $("#asExt").innerHTML = ext.map((x) => `<span>${x}</span>`).join("") + `<button data-goto="settings">+ ${T("যোগ করুন", "Add")}</button>`;
    $$("#asExt [data-goto]").forEach((b) => (b.onclick = () => showTab("settings")));
  }
  function sync() {
    if (!built) return;
    $$(".as-mode button").forEach((b) => b.classList.toggle("on", b.dataset.m === mode));
    $$("#asPace button").forEach((b) => b.classList.toggle("on", b.dataset.v === String(Math.min(3, Math.max(1, +$("#pace").value)))));
    $$("#asModel button").forEach((b) => b.classList.toggle("on", b.dataset.v === $("#model").value));
    const e = (mode === "multi" ? (mchar(mSel)?.energy ?? 2) : +$("#energy").value) * 25; $("#asEnergy").value = e; $("#asEnergyOut").textContent = bnNum(e) + "%"; $("#asEnergyOut").style.left = e + "%";
    $("#asEnergy").style.setProperty("--p", e + "%");
    const m = MOODS.find((x) => x[0] === selMood) || MOODS[0]; const v = voiceById(selVoice);
    $("#asGMeta").textContent = `${vName(v)} · ${lang === "en" ? m[2] : m[1]} · WAV/MP3/${T("ভিডিও", "video")}`;
    moodChips(); voices();
  }
  function setMode(m) {
    mode = m; LS.set("smode", m); build();
    $("#asCard").classList.toggle("hide", m !== "one"); $("#asCardM").classList.toggle("hide", m !== "multi");
    $(".as-slot-out").classList.toggle("hide", m !== "one"); $("#amOut").classList.toggle("hide", m !== "multi" || !mMix);
    document.body.classList.toggle("as-multi", m === "multi");
    if (m === "multi") renderMulti(); sync();
  }
  /* ---------- অনেক চরিত্র (chat-style multi voice) ---------- */
  const PAL = [["#ECE9FF", "#8B7BFF"], ["#FDE7F0", "#EC4899"], ["#E3F6EE", "#10B981"], ["#FFEBDD", "#F26B3A"], ["#E3F0FF", "#3B82F6"], ["#FFF6D6", "#EAB308"]];
  const FPOOL = ["Leda", "Sulafat", "Zephyr", "Achernar", "Gacrux", "Despina"], MPOOL = ["Fenrir", "Charon", "Puck", "Algenib", "Sadaltager", "Achird"];
  const muid = () => Math.random().toString(36).slice(2, 9);
  const MDEF = () => { const a = { id: muid(), name: T("আনিকা", "Anika"), voice: "Leda", mood: "natural", energy: 2 }, r = { id: muid(), name: T("রাফি", "Rafi"), voice: "Fenrir", mood: "natural", energy: 2 }; return { chars: [a, r], lines: [{ id: muid(), c: a.id, text: "" }, { id: muid(), c: r.id, text: "" }, { id: muid(), c: a.id, text: "" }], pace: 2 }; };
  let md = LS.get("mdoc", null); if (!md || !Array.isArray(md.chars) || !md.chars.length || !Array.isArray(md.lines)) md = MDEF();
  let mSel = md.chars[0].id, mBusy = false, mAbort = null, mMix = null, mPlayer = null;
  const mcache = new Map(), mstate = {};
  const msave = () => LS.set("mdoc", md);
  const mchar = (id) => md.chars.find((c) => c.id === id);
  const mpal = (c) => PAL[Math.max(0, md.chars.indexOf(c)) % PAL.length];
  const mstyle = (c) => [(MOODS.find((m) => m[0] === c.mood) || MOODS[0])[3], PACE[md.pace]?.[2], ENERGY[c.energy ?? 2]?.[2]].filter(Boolean).join(", ");
  const mkey = (l) => { const c = mchar(l.c) || md.chars[0]; return hashStr([c.voice, mstyle(c), l.text, $("#model").value, dictHash(), $("#optNums")?.checked ? 1 : 0].join("|")); };
  const mready = (l) => mcache.get(mkey(l));
  const nextChar = () => { const last = md.lines[md.lines.length - 1]; if (!last) return md.chars[0]; const i = md.chars.findIndex((c) => c.id === last.c); return md.chars[(i + 1) % md.chars.length]; };

  function initMulti() {
    $("#amPaste").onclick = () => { ensurePasteDlg(); $("#amPasteTxt").value = ""; $("#amPasteDlg").showModal(); };
    $("#amSample").onclick = () => {
      if (md.lines.some((l) => l.text.trim()) && !confirm(T("এখনকার সংলাপ মুছে নমুনা বসাবে?", "Replace current lines with the sample?"))) return;
      const a = { id: muid(), name: T("আনিকা", "Anika"), voice: "Leda", mood: "natural", energy: 3 }, r = { id: muid(), name: T("রাফি", "Rafi"), voice: "Fenrir", mood: "kids", energy: 4 }, d = { id: muid(), name: T("দাদু", "Grandpa"), voice: "Algenib", mood: "story", energy: 1 };
      md.chars = [a, r, d]; mSel = a.id;
      md.lines = [[a, "রাফি, জানালা দিয়ে দেখ! আকাশে কত তারা।"], [r, "আপু, ওই উজ্জ্বল তারাটার নাম কী? <laugh>"], [d, "<sigh> ওটা শুকতারা, দাদুভাই। ভোরবেলা সবার আগে ওঠে।"], [r, "তাহলে আমিও কাল শুকতারার সাথে উঠব!"]].map(([c, t]) => ({ id: muid(), c: c.id, text: t }));
      msave(); renderMulti(); voices();
    };
    $("#amNext").onclick = () => { const c = nextChar(); const l = { id: muid(), c: c.id, text: "" }; md.lines.push(l); msave(); renderMulti(); setTimeout(() => $(`.am-line[data-id="${l.id}"] textarea`)?.focus(), 30); };
    $$("#amPace button").forEach((b) => (b.onclick = () => { md.pace = +b.dataset.v; msave(); renderMulti(); }));
    $$("#amModel button").forEach((b) => (b.onclick = () => { const m = $("#model"); m.value = b.dataset.v; m.dispatchEvent(new Event("change")); renderMulti(); }));
    $("#amGen").onclick = () => { if (mBusy) return; const miss = md.lines.filter((l) => l.text.trim() && !mready(l)); if (!miss.length && mMix) return mToggle(); genAll(); };
    $("#amStop").onclick = () => mAbort?.abort();
  }
  function ensurePasteDlg() {
    if ($("#amPasteDlg")) return;
    const d = document.createElement("dialog"); d.id = "amPasteDlg"; d.className = "am-dlg";
    d.innerHTML = `<form method="dialog" class="card pad"><h3>${T("স্ক্রিপ্ট পেস্ট করুন", "Paste script")}</h3><p class="muted small">${T("প্রতি লাইনে “নাম: সংলাপ” লিখুন। মেজাজ দিতে চাইলে “নাম (খুশি): সংলাপ”। নতুন নাম নিজে থেকেই চরিত্র হয়ে যাবে।", "One “Name: line” per row. Add a mood like “Name (happy): line”. New names become characters.")}</p>
      <textarea id="amPasteTxt" rows="10" placeholder="আনিকা: আজ কী রান্না হয়েছে?\nরাফি (খুশি): খিচুড়ি আর ইলিশ ভাজা!"></textarea>
      <div class="row"><button value="ok" class="btn-primary" id="amPasteOk">${T("বসান", "Insert")}</button><button value="x" class="btn-ghost">${T("বাতিল", "Cancel")}</button><button value="x" class="btn-ghost" data-goto="script">${T("AI দিয়ে সাজান", "Arrange with AI")}</button></div></form>`;
    document.body.appendChild(d);
    $("[data-goto]", d).onclick = () => { d.close(); showTab("script"); };
    $("#amPasteOk").onclick = () => {
      const rows = $("#amPasteTxt").value.replace(/\r/g, "").split("\n").map((x) => x.trim()).filter(Boolean); if (!rows.length) return;
      const lines = []; let lastC = null;
      for (const row of rows) {
        const m = row.match(/^([^:：()\n]{1,24})\s*(?:\(([^)]{1,20})\))?\s*[:：]\s*(.+)$/);
        if (m) {
          const name = m[1].trim(); let c = md.chars.find((x) => x.name === name);
          if (!c) { const fem = /আপু|মা\b|দাদি|নানি|আন্টি|বোন|মেয়ে|নারী|[াি]কা$|তি$|^(আনিকা|মিম|রিমা|সুমি|নীলা|তানিয়া|লিমা|রুমা)/.test(name); const used = md.chars.map((x) => x.voice); const pool = (fem ? FPOOL : MPOOL).filter((v) => !used.includes(v)); c = { id: muid(), name, voice: pool[0] || (fem ? FPOOL : MPOOL)[0], mood: "natural", energy: 2 }; md.chars.push(c); }
          if (m[2]) { const mm = MOODS.find((x) => x[1] === m[2].trim() || x[2].toLowerCase() === m[2].trim().toLowerCase()); if (mm) c.mood = mm[0]; }
          lines.push({ id: muid(), c: c.id, text: m[3].trim() }); lastC = c;
        } else if (lastC) lines.push({ id: muid(), c: lastC.id, text: row });
        else lines.push({ id: muid(), c: md.chars[0].id, text: row });
      }
      const keep = md.lines.filter((l) => l.text.trim()); md.lines = keep.concat(lines);
      const usedIds = new Set(md.lines.map((l) => l.c)); md.chars = md.chars.filter((c) => usedIds.has(c.id) || md.chars.length <= 2);
      if (!mchar(mSel)) mSel = md.chars[0].id; msave(); renderMulti(); voices();
    };
  }
  function charDialog(c) {
    let d = $("#amCharDlg"); if (!d) { d = document.createElement("dialog"); d.id = "amCharDlg"; d.className = "am-dlg"; document.body.appendChild(d); }
    d.innerHTML = `<form method="dialog" class="card pad"><h3>${T("চরিত্র", "Character")}</h3>
      <label class="as-lbl">${T("নাম", "Name")}</label><input id="amCName" maxlength="24">
      <label class="as-lbl">${T("মেজাজ", "Mood")}</label><div class="as-chips" id="amCMood"></div>
      <p class="muted small" style="margin-top:12px">${T("কণ্ঠ বদলাতে পাশের (মোবাইলে নিচের) কণ্ঠের তালিকা থেকে একটি চাপুন।", "To change the voice, tap one in the voice list.")}</p>
      <div class="row"><button value="ok" class="btn-primary" id="amCOk">${T("ঠিক আছে", "Done")}</button><button value="x" class="btn-ghost danger" id="amCDel">${T("চরিত্র মুছুন", "Delete character")}</button></div></form>`;
    $("#amCName", d).value = c.name; let mood = c.mood;
    const chips = () => { $("#amCMood", d).innerHTML = MOODS.map((m) => `<button type="button" data-m="${m[0]}" class="${m[0] === mood ? "on" : ""}">${esc(lang === "en" ? m[2] : m[1])}</button>`).join(""); $$("#amCMood button", d).forEach((b) => (b.onclick = () => { mood = b.dataset.m; chips(); })); }; chips();
    $("#amCOk", d).onclick = () => { c.name = $("#amCName", d).value.trim() || c.name; c.mood = mood; msave(); renderMulti(); };
    $("#amCDel", d).onclick = () => { if (md.chars.length <= 1) return toast(T("অন্তত একটি চরিত্র লাগবে", "Keep at least one character")); md.chars = md.chars.filter((x) => x !== c); md.lines.forEach((l) => { if (l.c === c.id) l.c = md.chars[0].id; }); mSel = md.chars[0].id; msave(); renderMulti(); voices(); };
    d.showModal();
  }
  function renderMulti() {
    if (!$("#amChars")) return;
    $("#amCharLbl").textContent = T(`চরিত্র (${bnNum(md.chars.length)} জন)। কণ্ঠ বা নাম বদলাতে চাপুন`, `Characters (${md.chars.length}). Tap to change voice or name`);
    const cb = $("#amChars"); cb.innerHTML = "";
    md.chars.forEach((c) => {
      const v = voiceById(c.voice), [bg, ring] = mpal(c), m = MOODS.find((x) => x[0] === c.mood) || MOODS[0];
      const el = document.createElement("button"); el.className = "am-char" + (c.id === mSel ? " on" : ""); el.style.cssText = `--bg:${bg};--ring:${ring}`;
      el.innerHTML = `<img src="${avatarURL(v.id, v.g)}" alt=""><span><b></b><small></small></span><i class="ed">✎</i>`;
      $("b", el).textContent = c.name; $("small", el).textContent = `${lang === "en" ? m[2] : m[1]} · ${vName(v)}`;
      el.onclick = () => { if (mSel === c.id) return charDialog(c); mSel = c.id; renderMulti(); voices(); sync(); };
      cb.appendChild(el);
    });
    const add = document.createElement("button"); add.className = "am-addc"; add.innerHTML = `<span>+</span> ${T("নতুন চরিত্র", "New character")}`;
    add.onclick = () => { const used = md.chars.map((x) => x.voice); const pool = [...FPOOL, ...MPOOL].filter((v) => !used.includes(v)); const c = { id: muid(), name: T(`চরিত্র ${bnNum(md.chars.length + 1)}`, `Character ${md.chars.length + 1}`), voice: pool[0] || "Puck", mood: "natural", energy: 2 }; md.chars.push(c); mSel = c.id; msave(); renderMulti(); voices(); charDialog(c); };
    cb.appendChild(add);
    const lb = $("#amLines"); lb.innerHTML = "";
    md.lines.forEach((l) => {
      const c = mchar(l.c) || md.chars[0]; const v = voiceById(c.voice); const [bg, ring] = mpal(c); const st = mstate[l.id] || (mready(l) ? "ok" : "");
      const el = document.createElement("div"); el.className = "am-line"; el.dataset.id = l.id; el.style.cssText = `--bg:${bg};--ring:${ring}`;
      el.innerHTML = `<button class="am-av" title="${T("চরিত্র বদলান", "Switch character")}"><img src="${avatarURL(v.id, v.g)}" alt=""><i>⇅</i></button>
        <div class="am-bub"><b></b><textarea rows="1"></textarea>${st ? `<button class="am-st ${st}">${st === "run" ? '<i class="spin"></i>' : st === "ok" ? '<svg><use href="#i-play"/></svg>' : "!"}</button>` : ""}</div>
        <button class="am-x" title="${T("মুছুন", "Delete")}">✕</button>`;
      $("b", el).textContent = c.name; const ta = $("textarea", el); ta.value = l.text; ta.placeholder = T(`${c.name} কী বলবে?`, `What does ${c.name} say?`);
      const fit = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; }; requestAnimationFrame(fit);
      ta.oninput = () => { l.text = ta.value; fit(); msave(); counts(); };
      $(".am-av", el).onclick = () => { const i = md.chars.indexOf(c); l.c = md.chars[(i + 1) % md.chars.length].id; msave(); renderMulti(); };
      $(".am-x", el).onclick = () => { md.lines = md.lines.filter((x) => x !== l); msave(); renderMulti(); };
      const sb = $(".am-st", el); if (sb) sb.onclick = async () => { const a = mready(l); if (a) { const au = new Audio(URL.createObjectURL(encodeWAV(a))); au.play(); } };
      lb.appendChild(el);
    });
    const nc = nextChar(), nv = voiceById(nc.voice);
    $("#amNext").innerHTML = `<img src="${avatarURL(nv.id, nv.g)}" alt=""><span>${T(`এরপর ${esc(nc.name)} বলবে`, `Next: ${esc(nc.name)}`)}</span><b>+</b>`;
    $$("#amPace button").forEach((b) => b.classList.toggle("on", +b.dataset.v === md.pace));
    $$("#amModel button").forEach((b) => b.classList.toggle("on", b.dataset.v === $("#model").value));
    counts();
  }
  function counts() {
    const n = md.lines.filter((l) => l.text.trim()).length, chars = md.lines.reduce((s, l) => s + l.text.length, 0);
    $("#amN").textContent = T(`${bnNum(n)}টি সংলাপ`, `${n} lines`); $("#amC").textContent = T(`${bnNum(chars)} / ২০,০০০ অক্ষর`, `${chars} / 20,000 chars`);
    const miss = md.lines.filter((l) => l.text.trim() && !mready(l)).length;
    $("#amGen span").textContent = mBusy ? T("বানানো হচ্ছে…", "Making…") : miss ? T("সব সংলাপ বানান", "Make all lines") : mMix ? T("শুনুন", "Listen") : T("সব সংলাপ বানান", "Make all lines");
    $("#amGen").disabled = mBusy; $("#amStop").classList.toggle("hide", !mBusy);
  }
  async function genAll() {
    const todo = md.lines.filter((l) => l.text.trim()); if (!todo.length) return toast(T("আগে সংলাপ লিখুন", "Write some lines first"));
    if (md.lines.reduce((s, l) => s + l.text.length, 0) > 20000) return toast(T("২০,০০০ অক্ষরের বেশি — ভাগ করে বানান", "Over 20,000 characters — split it up"));
    mBusy = true; mAbort = new AbortController(); counts(); const pg = $("#amProg"); pg.classList.remove("hide");
    let done = 0;
    try {
      for (const l of todo) {
        const k = mkey(l); pg.querySelector("i").style.width = (done / todo.length) * 100 + "%"; pg.querySelector("span").textContent = T(`${bnNum(done + 1)}/${bnNum(todo.length)} সংলাপ তৈরি হচ্ছে…`, `Making ${done + 1}/${todo.length}…`);
        if (!mcache.has(k)) {
          const c = mchar(l.c) || md.chars[0]; mstate[l.id] = "run"; renderMulti();
          try { const parts = []; for (const ch of chunkText(applyDict(l.text))) { parts.push(trimSilence(await synth({ text: ch, voice: c.voice, style: mstyle(c), model: $("#model").value, signal: mAbort.signal }), 0.012, 60)); parts.push(silence(140)); } mcache.set(k, concat(parts)); delete mstate[l.id]; }
          catch (e) { delete mstate[l.id]; if (e.name === "AbortError" || e.message === "NO_KEY" || e.message === "BAD_KEY") throw e; mstate[l.id] = "err"; toast("⚠ " + c.name + ": " + e.message, 6000); }
        }
        done++;
      }
      await buildOut();
    } catch (e) { if (e.name === "AbortError") toast(T("থামানো হয়েছে", "Stopped")); }
    finally { mBusy = false; mAbort = null; pg.classList.add("hide"); renderMulti(); }
  }
  async function buildOut() {
    const parts = [], segs = []; let t = 0;
    for (const l of md.lines) { const a = mready(l); if (!a) continue; const c = mchar(l.c) || md.chars[0]; segs.push({ start: t, end: t + a.length / SR, text: `${c.name}: ${l.text.replace(/<[^>]+>/g, "").trim()}` }); parts.push(a, silence(320)); t += a.length / SR + 0.32; }
    if (!parts.length) return;
    const pp = await postProcess(concat(parts)); const audio = pp.audio || pp, lead = pp.lead ? pp.lead / SR : 0;
    mMix = { audio, segs: segs.map((s) => ({ ...s, start: s.start + lead, end: s.end + lead })), text: segs.map((s) => s.text).join("\n"), voice: md.chars[0].voice, mood: md.chars[0].mood, model: $("#model").value, title: T("মাল্টি-চরিত্র", "Multi-character") + " · " + md.chars.map((c) => c.name).join(", "), kind: "script" };
    saveHistorySafe(mMix);
    const o = $("#amOut"); o.classList.remove("hide");
    o.innerHTML = `<div class="am-oh"><button class="am-pl" id="amPl"><svg><use href="#i-play"/></svg></button><canvas id="amWave"></canvas><span id="amT">০:০০</span></div>
      <div class="am-dl"><button data-f="mp3">MP3</button><button data-f="wav">WAV</button><button data-f="video">${T("রিল ভিডিও", "Reel video")}</button><button data-f="srt">SRT</button></div>`;
    requestAnimationFrame(() => drawWave($("#amWave"), audio, 0));
    if (mPlayer) { mPlayer.pause(); URL.revokeObjectURL(mPlayer.src); }
    mPlayer = new Audio(URL.createObjectURL(encodeWAV(audio)));
    const tick = () => { if (!mPlayer) return; const p = mPlayer.currentTime / (mPlayer.duration || 1); drawWave($("#amWave"), audio, p); $("#amT").textContent = bnNum(Math.floor(mPlayer.currentTime / 60)) + ":" + bnNum(String(Math.floor(mPlayer.currentTime % 60)).padStart(2, "0")); if (!mPlayer.paused) requestAnimationFrame(tick); };
    mPlayer.onplay = () => { $("#amPl").innerHTML = '<svg><use href="#i-pause"/></svg>'; tick(); }; mPlayer.onpause = mPlayer.onended = () => { $("#amPl").innerHTML = '<svg><use href="#i-play"/></svg>'; };
    $("#amPl").onclick = mToggle;
    $("#amWave").onclick = (e) => { const r = e.currentTarget.getBoundingClientRect(); mPlayer.currentTime = ((e.clientX - r.left) / r.width) * (mPlayer.duration || 0); if (mPlayer.paused) mPlayer.play(); else tick(); };
    const name = "kontho-multi";
    $$(".am-dl button", o).forEach((b) => (b.onclick = async () => { const f = b.dataset.f; if (f === "mp3") download(await encodeMP3([audio], SR, 128), name + ".mp3"); if (f === "wav") download(encodeWAV(audio), name + ".wav"); if (f === "srt") download(new Blob([toSRT(mMix.segs)], { type: "text/plain" }), name + ".srt"); if (f === "video") openReel(mMix); }));
    mPlayer.play().catch(() => {});
    o.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function mToggle() { if (!mPlayer) return; mPlayer.paused ? mPlayer.play() : mPlayer.pause(); }
  window.KA = { show() { build(); setMode(mode); } };
  const _showTab = showTab;
  showTab = function (name, push) { _showTab(name, push); if (curTab === "studio") KA.show(); };
  document.addEventListener("DOMContentLoaded", () => { if (curTab === "studio") KA.show(); });
})();
/* Theme A everywhere: dark frame + white cards. Forces the light palette inside cards. */
(function () {
  const h = document.documentElement; h.classList.add("light", "ta");
  document.addEventListener("DOMContentLoaded", () => { ["#themeBtn", "#themeBtn2"].forEach((s) => { const b = document.querySelector(s); if (b) { b.onclick = null; b.style.display = "none"; } }); h.classList.add("light", "ta"); });
})();
