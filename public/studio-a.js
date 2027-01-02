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
            <button class="am-key" type="button"><svg><use href="#i-key"/></svg>${T("ভয়েস বানাতে আগে API key বসান", "Add an API key to make voices")}<b>${T("বসান", "Add")} ›</b></button>
            <div class="as-lbl">${T("ফাইনাল স্পিড", "Final speed")}</div><div class="as-seg sm as-rate"><button data-v="0.85">${T("একটু ধীর", "Slower")}</button><button data-v="1">${T("স্বাভাবিক", "Normal")}</button><button data-v="1.1">${T("একটু দ্রুত", "Faster")}</button></div>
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
            <button class="am-key" type="button"><svg><use href="#i-key"/></svg>${T("ভয়েস বানাতে আগে API key বসান", "Add an API key to make voices")}<b>${T("বসান", "Add")} ›</b></button>
            <div class="as-lbl">${T("ফাইনাল স্পিড", "Final speed")}</div><div class="as-seg sm as-rate"><button data-v="0.85">${T("একটু ধীর", "Slower")}</button><button data-v="1">${T("স্বাভাবিক", "Normal")}</button><button data-v="1.1">${T("একটু দ্রুত", "Faster")}</button></div>
            <div class="as-gen"><button class="am-gen" id="amGen"><svg><use href="#i-play"/></svg><span></span></button><button class="am-stop hide" id="amStop">■ ${T("থামান", "Stop")}</button></div>
            <div class="am-prog hide" id="amProg"><i></i><span></span></div>
          </div>
          <div class="as-card am-out hide" id="amOut"></div>
          <div class="as-slot-out"></div>
          <button class="as-key" type="button"><span class="k"><svg><use href="#i-key"/></svg></span><span><b>${T("নিজের key — আনলিমিটেড", "Your own key — unlimited")}</b><small>${T("Gemini, Cartesia, ElevenLabs বা কাস্টম API", "Gemini, Cartesia, ElevenLabs or a custom API")}</small></span><span class="go">›</span></button>
        </div>
        <div class="as-right">
          <div class="as-mood"><b>${T("কেমন মেজাজ?", "What mood?")}</b><span>${T("শান্ত", "Calm")}</span><div class="as-trk"><input type="range" id="asEnergy" min="0" max="100" step="25"><em id="asEnergyOut"></em></div><span>${T("প্রাণবন্ত", "Lively")}</span></div>
          <div class="as-prov" id="asProv"></div>
          <div class="as-pnote hide" id="asProvNote"></div>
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
    $$(".as-rate button", root).forEach((b) => (b.onclick = () => { const r = $("#rate"); r.value = b.dataset.v; r.dispatchEvent(new Event("input")); mMix = null; sync(); }));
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
    $(".pl", el).dataset.pv = v.id; $(".pl", el).onclick = (e) => { e.stopPropagation(); previewVoice(v, e.currentTarget); };
    $(".star", el).onclick = (e) => { e.stopPropagation(); favs.has(v.id) ? favs.delete(v.id) : favs.add(v.id); LS.set("favs", [...favs]); voices(); };
    return el;
  }
  const PROVS = [["gemini", "Google Gemini"], ["cartesia", "Cartesia"], ["elevenlabs", "ElevenLabs"], ["custom", T("নিজের/কাস্টম", "Custom")]];
  let vprov = LS.get("vprov", "gemini");
  const provOf = (v) => (v.builtin ? "gemini" : /^ct:/.test(v.id) ? "cartesia" : /^el:/.test(v.id) ? "elevenlabs" : "custom");
  function voices() {
    const all = allVoices();
    const groups = {}; PROVS.forEach(([k]) => (groups[k] = all.filter((v) => provOf(v) === k)));
    const provTabs = PROVS.filter(([k]) => k === "gemini" || k === "cartesia" || k === "elevenlabs" || groups[k].length);
    if (!provTabs.some(([k]) => k === vprov)) vprov = "gemini";
    $("#asProv").innerHTML = provTabs.map(([k, l]) => `<button data-p="${k}" class="${k === vprov ? "on" : ""}"><span class="pv-dot ${k}"></span>${l}<b>${bnNum(groups[k].length)}</b></button>`).join("");
    $$("#asProv button").forEach((b) => (b.onclick = () => { vprov = b.dataset.p; LS.set("vprov", vprov); voices(); }));
    const list = groups[vprov] || [];
    const F = list.filter((v) => v.g === "female"), M = list.filter((v) => v.g === "male"), O = list.filter((v) => v.g !== "female" && v.g !== "male");
    const fill = (id, arr) => { const box = $(id); box.innerHTML = ""; arr.forEach((v, i) => box.appendChild(tile(v, i))); };
    fill("#asVF", F); fill("#asVM", M); fill("#asVO", O);
    $("#asFN").textContent = T(`${bnNum(F.length)}টি`, `${F.length}`); $("#asMN").textContent = T(`${bnNum(M.length)}টি`, `${M.length}`); $("#asON").textContent = T(`${bnNum(O.length)}টি`, `${O.length}`);
    $(".as-col.o").classList.toggle("hide", !O.length);
    $(".as-col.f").classList.toggle("hide", !F.length && !!list.length); $(".as-col.m").classList.toggle("hide", !M.length && !!list.length);
    const pk = LS.get("providers", {}); const needKey = vprov !== "gemini" && vprov !== "custom" && !pk[vprov]?.key;
    const note = $("#asProvNote"); note.classList.toggle("hide", !needKey && list.length > 0);
    note.innerHTML = !list.length ? T("এখানে এখনো কোনো কণ্ঠ নেই। সেটিংসে key দিলে আপনার অ্যাকাউন্টের কণ্ঠ আসবে।", "No voices yet. Add a key in Settings to load your account's voices.") + ` <button data-goto="settings">${T("key দিন", "Add key")} ›</button>`
      : T(`ডেমো শুনতে key লাগে না। এই কণ্ঠে বানাতে ${vprov === "cartesia" ? "Cartesia" : "ElevenLabs"} key দিন।`, `Demos play without a key. Add a ${vprov === "cartesia" ? "Cartesia" : "ElevenLabs"} key to generate with these voices.`) + ` <button data-goto="settings">${T("key দিন", "Add key")} ›</button>`;
    $$("#asProvNote [data-goto]").forEach((b) => (b.onclick = () => { showTab("settings"); setTimeout(() => document.getElementById("provCard")?.scrollIntoView({ behavior: "smooth" }), 150); }));
    const tabs = []; if (F.length) tabs.push(["female", T("নারী কণ্ঠ", "Female") + " " + bnNum(F.length)]); if (M.length) tabs.push(["male", T("পুরুষ কণ্ঠ", "Male") + " " + bnNum(M.length)]); if (O.length) tabs.push(["other", T("অন্যান্য", "Other") + " " + bnNum(O.length)]);
    if (!tabs.some((t) => t[0] === colTab)) colTab = tabs[0] ? tabs[0][0] : "female";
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
    $$(".as-rate button").forEach((b) => b.classList.toggle("on", Math.abs(+b.dataset.v - +$("#rate").value) < 0.02));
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
  const lmoodText = (w) => { const m = MOODS.find((x) => x[1] === w || x[0] === w); return m ? m[3] : (LMOOD[w] || w); };
  const mstyle = (c, l) => [l && l.mood ? lmoodText(l.mood) : (MOODS.find((m) => m[0] === c.mood) || MOODS[0])[3], PACE[md.pace]?.[2], ENERGY[c.energy ?? 2]?.[2]].filter(Boolean).join(", ");
  const mkey = (l) => { const c = mchar(l.c) || md.chars[0]; return hashStr([typeof effVoice === "function" ? effVoice(c.voice) : c.voice, mstyle(c, l), l.text, $("#model").value, dictHash(), $("#optNums")?.checked ? 1 : 0].join("|")); };
  const mready = (l) => mcache.get(mkey(l));
  const nextChar = () => { const last = md.lines[md.lines.length - 1]; if (!last) return md.chars[0]; const i = md.chars.findIndex((c) => c.id === last.c); return md.chars[(i + 1) % md.chars.length]; };

  function initMulti() {
    $("#amPaste").onclick = () => { ensurePasteDlg(); const d = $("#amPasteDlg"); d.dispatchEvent(new Event("kontho-open")); d.showModal(); };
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
  /* ---------- স্ক্রিপ্ট: AI prompt builder + smart paste ---------- */
  const TAGMAP = { "হাসি": "<laugh>", "হাসে": "<laugh>", "মুচকি": "<chuckle>", "মুচকি হাসি": "<chuckle>", "খিলখিল": "<giggle>", "দীর্ঘশ্বাস": "<sigh>", "কান্না": "<cry>", "কাঁদে": "<cry>", "হাঁপ": "<gasp>", "হাঁপায়": "<gasp>", "কাশি": "<cough>", "ফিসফিস": "<whispers>", "চিৎকার": "<shout>", "বিরতি": "<short pause>", "থেমে": "<short pause>", "লম্বা বিরতি": "<long pause>", "হাই": "<yawn>", "শ্বাস": "<breath>", "গলা খাঁকারি": "<throat-clearing>", laugh: "<laugh>", sigh: "<sigh>", pause: "<short pause>" };
  const LMOOD = { "স্বাভাবিক": "natural and conversational", "খুশি": "happy and cheerful, smiling", "আনন্দিত": "happy and cheerful, smiling", "উত্তেজিত": "excited and energetic", "দুঃখী": "sad and melancholic, subdued", "রাগী": "angry and intense, forceful", "রেগে": "angry and intense, forceful", "ভয়": "scared and trembling, nervous", "ভীত": "scared and trembling, nervous", "অবাক": "surprised, amazed", "ফিসফিস": "whispering softly", "আবেগী": "deeply emotional and heartfelt", "গল্প বলা": "storytelling, immersive with expressive pauses", "শিশুতোষ": "playful and animated, bright", "ভৌতিক": "eerie, low, tense suspense", "ব্যঙ্গ": "sarcastic, teasing", "লজ্জা": "shy and hesitant", "ক্লান্ত": "tired and weary", "চিন্তিত": "worried, thoughtful", "গম্ভীর": "serious and grave" };
  const PTYPES = [["drama", "অডিও নাটক"], ["story", "গল্প পাঠ (কথক বেশি)"], ["podcast", "পডকাস্ট/আলাপ"], ["ad", "বিজ্ঞাপন"], ["reel", "শর্ট রিল"]];
  const PCATS = [["family", "পারিবারিক", "family drama, relationships, sacrifice"], ["romance", "রোমান্টিক", "love story, longing, tender moments"], ["thriller", "থ্রিলার/রহস্য", "mystery, suspense, twists"], ["horror", "ভৌতিক", "horror, fear, eerie atmosphere"], ["comedy", "হাসির", "comedy, witty banter, funny situations"], ["social", "সামাজিক", "social issues, injustice, change"], ["islamic", "ইসলামিক/শিক্ষণীয়", "moral lesson, faith, kindness"], ["motivation", "অনুপ্রেরণা", "struggle to success, hope"], ["kids", "শিশুতোষ/রূপকথা", "fairy tale, animals, magic, simple words"], ["crime", "ক্রাইম/অ্যাকশন", "crime, police, chase, danger"], ["scifi", "সাই-ফাই/ফ্যান্টাসি", "future, technology, magic worlds"], ["history", "ঐতিহাসিক", "history, kings, freedom struggle"], ["village", "গ্রামীণ", "village life of Bangladesh, nature, simple people"], ["sad", "দুঃখের/ট্র্যাজেডি", "tragedy, loss, tears"]];
  const PEMO = [["auto", "গল্প অনুযায়ী"], ["tear", "কান্না-আবেগ"], ["thrill", "টানটান উত্তেজনা"], ["fear", "ভয়"], ["laugh", "হাসি-মজা"], ["warm", "মিষ্টি-উষ্ণ"], ["anger", "রাগ-প্রতিশোধ"]];
  const PLEN = [["short", "ছোট", 12, "প্রায় ১ মিনিট"], ["mid", "মাঝারি", 25, "২-৩ মিনিট"], ["long", "বড়", 50, "৫ মিনিট"]];
  let pst = Object.assign({ topic: "", type: "drama", cat: "family", emo: "auto", n: 3, len: "mid", narr: true, series: false, ep: 1, total: 5, prev: "" }, LS.get("promptOpts", {}));
  if (!PTYPES.some((t) => t[0] === pst.type)) pst.type = "drama";
  let pTab = "ai", pReplace = true;

  function buildPrompt() {
    const ty = (PTYPES.find((t) => t[0] === pst.type) || PTYPES[0])[1], cat = PCATS.find((c) => c[0] === pst.cat) || PCATS[0], ln = PLEN.find((l) => l[0] === pst.len) || PLEN[0], emo = PEMO.find((e) => e[0] === pst.emo) || PEMO[0];
    const ep = pst.series ? `\nপর্ব: এটি ${bnNum(pst.total)} পর্বের একটি সিরিজের ${bnNum(pst.ep)} নম্বর পর্ব।${pst.ep > 1 ? (pst.prev.trim() ? ` আগের পর্বের সারাংশ: ${pst.prev.trim()}` : " আগের পর্বের ঘটনা থেকে কাহিনি চালিয়ে যাও।") : " এটি প্রথম পর্ব — চরিত্র আর মূল রহস্য/সমস্যা পরিচয় করিয়ে দাও।"}` : "";
    const epRules = pst.series ? `
পর্বের নিয়ম:
• পর্বের শেষ লাইনে একটা জোরালো ক্লিফহ্যাঙ্গার রাখো — নতুন রহস্য, বিপদ বা চমক, যাতে শ্রোতা পরের পর্বের জন্য অপেক্ষা করে।${pst.ep >= pst.total ? " (এটি শেষ পর্ব — সব রহস্যের সমাধান করে আবেগঘন সমাপ্তি দাও, ক্লিফহ্যাঙ্গার নয়।)" : ""}
• ${pst.ep > 1 ? "শুরুতে কথক এক-দুই লাইনে আগের পর্বের কথা মনে করিয়ে দেবে, তারপর সরাসরি হুক।" : "চরিত্রগুলোর নাম আর স্বভাব পরের পর্বেও একই থাকবে।"}
• সংলাপের পরে আলাদা লাইনে লিখবে: "পরের পর্বের সারাংশ: ..." (এক-দুই বাক্যে এই পর্বে কী হলো) — এটি আমি পরের পর্বে ব্যবহার করব।` : "";
    return `তুমি একজন দক্ষ বাংলা অডিও-গল্পকার ও স্ক্রিপ্ট রাইটার, যার গল্প শুরু থেকে শেষ পর্যন্ত শ্রোতাকে ধরে রাখে। নিচের তথ্য দিয়ে একটি ${ty} লেখো।
ক্যাটাগরি: ${cat[1]} (${cat[2]})
বিষয়: ${pst.topic.trim() || "(এই ক্যাটাগরির একটি নতুন, অপ্রত্যাশিত গল্প তুমি বেছে নাও)"}
চরিত্র: ${bnNum(pst.n)} জন${pst.narr ? " এবং একজন কথক" : ""}
দৈর্ঘ্য: প্রায় ${bnNum(ln[2])}টি সংলাপ (${ln[3]})
মূল আবেগ: ${emo[0] === "auto" ? "গল্প ও ক্যাটাগরি অনুযায়ী তুমি ঠিক করো" : emo[1]}${ep}

গল্প বলার নিয়ম:
• হুক: প্রথম ১-২ লাইনেই একটা ধাক্কা দেওয়া হুক — চমকে দেওয়া ঘটনা, রহস্যময় প্রশ্ন, বিপদ বা অবিশ্বাস্য কথা — যাতে শ্রোতা না শুনে থামতে না পারে। ভূমিকা, শুভেচ্ছা বা ধীরে শুরু একদম নয়।
• প্রতি কয়েক লাইনে নতুন কৌতূহল, মোড় বা চমক রাখো; মাঝখানে গল্প যেন ঝুলে না যায়।
• আবেগ: গল্পের মুহূর্ত অনুযায়ী আবেগ ওঠানামা করবে — হাসি, ভয়, কান্না, রাগ, স্বস্তি। প্রতিটি সংলাপের মেজাজ সেই মুহূর্তের আবেগের সাথে মিলবে, আর দরকারি জায়গায় আবেগ-ট্যাগ দেবে।
• শেষটা মনে দাগ কাটার মতো — চমক, শিক্ষা বা আবেগঘন সমাপ্তি${pst.series && pst.ep < pst.total ? " (এখানে ক্লিফহ্যাঙ্গার)" : ""}।${epRules}

উত্তর ঠিক নিচের ফরম্যাটে দেবে, এর আগে-পরে কোনো কথা লিখবে না:

চরিত্র:
নাম — লিঙ্গ (নারী/পুরুষ), বয়স (শিশু/কিশোর/তরুণ/মধ্যবয়সী/বৃদ্ধ), ২-৩ শব্দে স্বভাব

সংলাপ:
নাম (মেজাজ): সংলাপ

ফরম্যাটের নিয়ম:
১. প্রতিটি সংলাপ নতুন লাইনে, শুরুতে চরিত্রের নাম — চরিত্র তালিকার নামের হুবহু একই বানানে।
২. মেজাজ শুধু এগুলোর একটি: স্বাভাবিক, খুশি, উত্তেজিত, অবাক, দুঃখী, রাগী, ভয়, চিন্তিত, ফিসফিস, আবেগী, গম্ভীর, গল্প বলা, ভৌতিক।
৩. আবেগের শব্দ সংলাপের ভেতরে তৃতীয় বন্ধনীতে, শুধু এগুলো: [হাসি] [মুচকি] [খিলখিল] [দীর্ঘশ্বাস] [কান্না] [হাঁপ] [কাশি] [চিৎকার] [বিরতি] [লম্বা বিরতি]। অন্য কোনো মঞ্চ-নির্দেশ লিখবে না।
৪. দৃশ্য বা পরিবেশের বর্ণনা শুধু "কথক" চরিত্রের সংলাপে।
৫. কোনো মার্কডাউন (**, #, -), লাইন নম্বর, ইমোজি, শিরোনাম বা ইংরেজি অনুবাদ দেবে না।
৬. সংখ্যা বাংলা অঙ্কে, ভাষা সহজ কথ্য বাংলা, প্রতিটি সংলাপ ১-৩ বাক্যের।
৭. মোট লেখা ২০,০০০ অক্ষরের মধ্যে রাখবে।`;
  }
  const SAMPLE_FMT = `চরিত্র:
আনিকা — নারী, তরুণ, উচ্ছল
রাফি — পুরুষ, শিশু, দুষ্টু
দাদু — পুরুষ, বৃদ্ধ, স্নেহময়

সংলাপ:
কথক (গল্প বলা): শীতের রাত। উঠোনে আগুন জ্বলছে, সবাই গোল হয়ে বসেছে।
রাফি (উত্তেজিত): দাদু, আজ ভূতের গল্প বলতেই হবে! [হাসি]
দাদু (গম্ভীর): [দীর্ঘশ্বাস] ঠিক আছে, তবে ভয় পেলে চলবে না।
আনিকা (ফিসফিস): রাফি, তুই কিন্তু রাতে একা বাথরুমে যাবি না!`;

  const HEADWORDS = /^(চরিত্র\S*|সংলাপ|স্ক্রিপ্ট|শিরোনাম|দৃশ্য\s*\S*|নিয়ম|নোট|টীকা|title|scene|characters?|cast|script|dialogues?|note)$/i;
  function cleanName(s) { return s.replace(/[*_#>`~"“”]/g, "").replace(/^[\s\-–—•·\d০-৯.)]+/, "").trim(); }
  function conv(text) {
    return text.replace(/\*\*|__|`/g, "")
      .replace(/[\[(（*]\s*([^\]\)）*]{1,20}?)\s*[\])）*]/g, (m, w) => { const k = w.trim(); return TAGMAP[k] ? " " + TAGMAP[k] + " " : /^[a-z\- ]+$/i.test(k) && TAGMAP[k.toLowerCase()] ? " " + TAGMAP[k.toLowerCase()] + " " : (m[0] === "(" && k.length > 14 ? m : ""); })
      .replace(/\s{2,}/g, " ").trim();
  }
  function parseInfo(desc) {
    const d = desc.toLowerCase();
    const gender = /নারী|মহিলা|মেয়ে|female|woman|girl/.test(d) ? "female" : /পুরুষ|ছেলে|male|man|boy/.test(d) ? "male" : "";
    const age = /শিশু|বাচ্চা|child|kid|কিশোর|teen/.test(d) ? "child" : /বৃদ্ধ|বুড়ো|বৃদ্ধা|old|elder/.test(d) ? "old" : /তরুণ|young|যুবক|যুবতী/.test(d) ? "young" : "";
    return { gender, age };
  }
  function guessGender(name) { return /আপু|মা$|^মা\b|দাদি|নানি|খালা|ফুফু|চাচি|আন্টি|বোন|মেয়ে|রানি|বেগম|[াী]কা$|^(আনিকা|মিম|রিমা|সুমি|নীলা|তানিয়া|লিমা|রুমা|সাদিয়া|নুসরাত|ফাতেমা|আয়েশা|মরিয়ম|জান্নাত|মিতু|তিথি|প্রিয়া|দিয়া|নদী|তারা)/.test(name) ? "female" : "male"; }
  function guessAge(name) { return /দাদু|দাদি|নানা|নানি|বুড়ো|বৃদ্ধ/.test(name) ? "old" : /খোকা|খুকি|বাবু|ছোট্ট/.test(name) ? "child" : ""; }

  function parseScript2(raw) {
    const rows = raw.replace(/\r/g, "").split("\n");
    const cast = new Map(), lines = [], warns = []; let sec = "", last = null, summary = "";
    rows.forEach((row0, i) => {
      let row = row0.replace(/[\u200b-\u200d\ufeff]/g, "").replace(/\u00a0/g, " ").replace(/\*\*|__/g, "").replace(/^\s*#+\s*/, "").trim(); if (!row) return;
      const sm = row.match(/^(পরের পর্বের সারাংশ|এই পর্বের সারাংশ|পর্বের সারাংশ|সারাংশ|summary)\s*[:：]\s*(.+)$/i); if (sm) { summary = sm[2].trim(); return; }
      const addCast = (nm, desc) => { const name = cleanName(nm); if (name && !HEADWORDS.test(name)) cast.set(name, { name, ...parseInfo(desc), desc: desc.trim() }); };
      const hc = row.match(/^(চরিত্র(?:সমূহ|গুলো|গুলি)?(?:\s*তালিকা)?|characters?|cast)\s*(?:[(（][^)）]*[)）])?\s*[:：]?\s*(.*)$/i);
      if (hc) { sec = "cast"; const rest = hc[2].trim(); if (rest) { const m = rest.match(/^(.{1,30}?)\s*[—–-]\s*(.+)$/); if (m) addCast(m[1], m[2]); } return; }
      const hd = row.match(/^(সংলাপ|স্ক্রিপ্ট|script|dialogues?)\s*(?:[(（][^)）]*[)）])?\s*[:：]?\s*(.*)$/i);
      if (hd) { sec = "dlg"; if (!hd[2].trim()) return; row = hd[2].trim(); }
      if (/^(শিরোনাম|নাম|title|দৃশ্য|scene|অঙ্ক|পর্ব)\s*[\d০-৯]*\s*[:：\-—–]?/i.test(row) && !/^নাম\s/.test(row) && row.length < 60 && !/[।!?]$/.test(row)) return;
      const cl = row.match(/^(.{1,30}?)\s*[—–-]\s*((?:নারী|পুরুষ|মহিলা|ছেলে|মেয়ে|female|male)\b.*)$/i) || (sec === "cast" && row.match(/^([^:：]{1,30}?)\s*[—–\-:：]\s*(.+)$/));
      if (cl) { addCast(cl[1], cl[2]); return; }
      const m = row.match(/^([^:：\n]{1,30}?)\s*(?:[(（]([^)）]{1,20})[)）])?\s*[:：]\s*(.+)$/);
      if (m && cleanName(m[1]) && !/\s{2,}/.test(m[1]) && cleanName(m[1]).split(/\s+/).length <= 3) {
        const name = cleanName(m[1]); const text = conv(m[3]); if (!text || HEADWORDS.test(name)) return;
        lines.push({ name, mood: (m[2] || "").trim(), text }); last = lines[lines.length - 1];
      } else if (last) { last.text += " " + conv(row); warns.push(i + 1); }
      else if (row.length > 2 && !/[:：]\s*$/.test(row)) { lines.push({ name: T("কথক", "Narrator"), mood: "গল্প বলা", text: conv(row), pre: true }); last = lines[lines.length - 1]; }
    });
    if (lines.some((l) => !l.pre)) { for (let k = lines.length - 1; k >= 0; k--) if (lines[k].pre) lines.splice(k, 1); }
    const names = [...new Set([...[...cast.keys()].filter((n) => lines.some((l) => l.name === n)), ...lines.map((l) => l.name)])];
    const chars = names.map((n) => { const c = cast.get(n) || { name: n }; const narr = /কথক|narrator|বর্ণনা/i.test(n); return { name: n, gender: c.gender || (narr ? "male" : guessGender(n)), age: c.age || guessAge(n), traits: [] }; });
    const voicesIds = chars.length ? castVoices(chars) : [];
    chars.forEach((c, i) => (c.voice = voicesIds[i]));
    return { chars, lines, warns, summary };
  }

  function ensurePasteDlg() {
    if ($("#amPasteDlg")) return;
    const d = document.createElement("dialog"); d.id = "amPasteDlg"; d.className = "sp-dlg";
    d.innerHTML = `<div class="sp">
      <div class="sp-h"><div><b>${T("স্ক্রিপ্ট আনুন", "Bring a script")}</b><small>${T("যেকোনো AI দিয়ে লিখিয়ে এখানে পেস্ট করুন — চরিত্র, কণ্ঠ আর মেজাজ নিজে থেকেই বসে যাবে", "Have any AI write it, paste here — characters, voices and moods are detected")}</small></div><button class="sp-x" id="spClose">✕</button></div>
      <div class="as-seg sp-tabs"><button data-t="ai">১. ${T("AI দিয়ে লেখান", "Write with AI")}</button><button data-t="paste">২. ${T("পেস্ট করুন", "Paste")}</button></div>
      <div class="sp-body" id="spAI">
        <label class="sp-l">${T("কী নিয়ে স্ক্রিপ্ট?", "What is it about?")}</label>
        <input id="spTopic" placeholder="${T("যেমন: দুই ভাইবোনের ঈদের কেনাকাটা নিয়ে মজার ঝগড়া", "e.g. two siblings arguing while Eid shopping")}">
        <label class="sp-l">${T("গল্পের ক্যাটাগরি", "Story category")}</label><div class="as-chips" id="spCat"></div>
        <label class="sp-l">${T("ফরম্যাট", "Format")}</label><div class="as-chips" id="spType"></div>
        <label class="sp-l">${T("মূল আবেগ", "Main emotion")}</label><div class="as-chips" id="spEmo"></div>
        <div class="sp-two"><div><label class="sp-l">${T("চরিত্র", "Characters")}</label><div class="as-seg sm" id="spN"></div></div>
          <div><label class="sp-l">${T("দৈর্ঘ্য", "Length")}</label><div class="as-seg sm" id="spLen"></div></div></div>
        <label class="sp-tg"><input type="checkbox" id="spNarr"> ${T("কথক (বর্ণনাকারী) রাখুন", "Include a narrator")}</label>
        <div class="sp-ep"><label class="sp-tg"><input type="checkbox" id="spSeries"> ${T("পর্ব আকারে (সিরিজ)", "As a series (episodes)")}</label>
          <div class="sp-epb" id="spEpBox"><div class="sp-two"><div><label class="sp-l">${T("মোট পর্ব", "Total episodes")}</label><div class="sp-num"><button data-d="total" data-s="-1">−</button><b id="spTotal"></b><button data-d="total" data-s="1">+</button></div></div>
            <div><label class="sp-l">${T("এটা কত নম্বর পর্ব", "This episode")}</label><div class="sp-num"><button data-d="ep" data-s="-1">−</button><b id="spEp"></b><button data-d="ep" data-s="1">+</button></div></div></div>
            <label class="sp-l" id="spPrevL">${T("আগের পর্বের সারাংশ (AI-এর উত্তরের শেষে থাকে)", "Previous episode summary (at the end of the AI's answer)")}</label><textarea id="spPrev" rows="3" placeholder="${T("যেমন: রাফি পুরোনো বাড়িতে একটা রহস্যময় চিঠি পেল…", "e.g. Rafi found a mysterious letter…")}"></textarea>
            <p class="sp-hint">${T("প্রতিটি পর্বের শেষে ক্লিফহ্যাঙ্গার থাকবে, শেষ পর্বে সমাপ্তি। পেস্ট করলে পরের পর্বের সারাংশ নিজে থেকেই এখানে বসে যাবে।", "Each episode ends on a cliffhanger, the last one resolves. The summary for the next episode fills in automatically when you paste.")}</p></div></div>
        <details class="sp-prompt"><summary>${T("AI-কে যে নির্দেশনা দেওয়া হবে (দেখুন)", "The instructions for the AI (view)")}</summary><pre id="spPrompt"></pre></details>
        <button class="sp-copy" id="spCopy"><svg><use href="#i-clip"/></svg>${T("নির্দেশনা কপি করুন", "Copy instructions")}</button>
        <div class="sp-open"><span>${T("কপি করে খুলুন:", "Copy & open:")}</span><a id="spGPT" target="_blank" rel="noopener">ChatGPT</a><a id="spGem" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a><a id="spCl" target="_blank" rel="noopener">Claude</a></div>
        <div class="sp-step"><b>${T("এরপর", "Then")}</b> ${T("AI যে উত্তর দেবে পুরোটা কপি করে ২ নম্বর ধাপে পেস্ট করুন।", "copy the AI's whole answer and paste it in step 2.")} <button id="spGo">${T("২. পেস্ট করুন →", "2. Paste →")}</button></div>
      </div>
      <div class="sp-body hide" id="spPaste">
        <textarea id="amPasteTxt" rows="9" placeholder="${T("AI-এর উত্তর বা নিজের লেখা স্ক্রিপ্ট এখানে পেস্ট করুন…", "Paste the AI's answer or your own script…")}"></textarea>
        <div class="sp-tools"><button id="spPasteClip">${T("ক্লিপবোর্ড থেকে পেস্ট", "Paste from clipboard")}</button><button id="spFmt">${T("নমুনা ফরম্যাট বসান", "Insert format example")}</button></div>
        <div class="sp-det" id="spDet"></div>
        <details class="sp-rules"><summary>${T("নিজে লিখলে নিয়ম", "Rules if writing yourself")}</summary>
          <ol><li>${T("প্রতি লাইনে", "Each line:")} <code>নাম (মেজাজ): সংলাপ</code></li><li>${T("শুরুতে চাইলে চরিত্র তালিকা:", "Optional cast list first:")} <code>চরিত্র:</code> ${T("তারপর", "then")} <code>নাম — নারী, তরুণ, উচ্ছল</code> ${T("আর শেষে", "then")} <code>সংলাপ:</code></li><li>${T("আবেগ:", "Emotions:")} <code>[হাসি] [দীর্ঘশ্বাস] [কান্না] [বিরতি]</code> …</li><li>${T("বর্ণনা লিখতে চরিত্রের নাম দিন “কথক”", "Use “কথক” for narration")}</li></ol></details>
        <div class="sp-foot"><div class="as-seg sm sp-mode"><button data-r="1">${T("নতুন করে বসান", "Replace")}</button><button data-r="0">${T("শেষে যোগ করুন", "Append")}</button></div><button class="sp-ok" id="amPasteOk" disabled></button></div>
      </div></div>`;
    document.body.appendChild(d);
    const showT = (t) => { pTab = t; $$(".sp-tabs button", d).forEach((b) => b.classList.toggle("on", b.dataset.t === t)); $("#spAI").classList.toggle("hide", t !== "ai"); $("#spPaste").classList.toggle("hide", t !== "paste"); if (t === "paste") setTimeout(() => $("#amPasteTxt").focus(), 50); };
    $$(".sp-tabs button", d).forEach((b) => (b.onclick = () => showT(b.dataset.t)));
    $("#spClose").onclick = () => d.close(); d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    const refresh = () => {
      LS.set("promptOpts", pst);
      $("#spCat").innerHTML = PCATS.map(([k, l]) => `<button type="button" data-k="${k}" class="${k === pst.cat ? "on" : ""}">${l}</button>`).join("");
      $$("#spCat button").forEach((b) => (b.onclick = () => { pst.cat = b.dataset.k; refresh(); }));
      $("#spEmo").innerHTML = PEMO.map(([k, l]) => `<button type="button" data-k="${k}" class="${k === pst.emo ? "on" : ""}">${l}</button>`).join("");
      $$("#spEmo button").forEach((b) => (b.onclick = () => { pst.emo = b.dataset.k; refresh(); }));
      $("#spSeries").checked = !!pst.series; $("#spEpBox").classList.toggle("hide", !pst.series);
      $("#spTotal").textContent = bnNum(pst.total); $("#spEp").textContent = bnNum(pst.ep);
      $("#spPrev").classList.toggle("hide", pst.ep <= 1); $("#spPrevL").classList.toggle("hide", pst.ep <= 1); if ($("#spPrev").value !== pst.prev) $("#spPrev").value = pst.prev;
      $("#spType").innerHTML = PTYPES.map(([k, l]) => `<button type="button" data-k="${k}" class="${k === pst.type ? "on" : ""}">${l}</button>`).join("");
      $$("#spType button").forEach((b) => (b.onclick = () => { pst.type = b.dataset.k; refresh(); }));
      $("#spN").innerHTML = [2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}" class="${n === pst.n ? "on" : ""}">${bnNum(n)}</button>`).join("");
      $$("#spN button").forEach((b) => (b.onclick = () => { pst.n = +b.dataset.n; refresh(); }));
      $("#spLen").innerHTML = PLEN.map(([k, l]) => `<button type="button" data-k="${k}" class="${k === pst.len ? "on" : ""}">${l}</button>`).join("");
      $$("#spLen button").forEach((b) => (b.onclick = () => { pst.len = b.dataset.k; refresh(); }));
      $("#spNarr").checked = !!pst.narr;
      const p = buildPrompt(); $("#spPrompt").textContent = p;
      $("#spGPT").href = "https://chatgpt.com/?q=" + encodeURIComponent(p); $("#spCl").href = "https://claude.ai/new?q=" + encodeURIComponent(p);
    };
    $("#spTopic").value = pst.topic; $("#spTopic").oninput = (e) => { pst.topic = e.target.value; refresh(); };
    $("#spNarr").onchange = (e) => { pst.narr = e.target.checked; refresh(); };
    $("#spSeries").onchange = (e) => { pst.series = e.target.checked; refresh(); };
    $$(".sp-num button", d).forEach((b) => (b.onclick = () => { const k = b.dataset.d; pst[k] = Math.max(1, Math.min(k === "total" ? 30 : pst.total, pst[k] + +b.dataset.s)); if (pst.ep > pst.total) pst.ep = pst.total; refresh(); }));
    $("#spPrev").oninput = (e) => { pst.prev = e.target.value; LS.set("promptOpts", pst); $("#spPrompt").textContent = buildPrompt(); };
    const copyP = async () => { try { await navigator.clipboard.writeText(buildPrompt()); toast(T("কপি হয়েছে ✓ — এখন AI-তে পেস্ট করুন", "Copied ✓ — paste it into the AI")); } catch { toast(T("কপি হলো না — নির্দেশনা খুলে হাতে কপি করুন", "Copy failed — open the instructions and copy by hand")); $(".sp-prompt", d).open = true; } };
    $("#spCopy").onclick = copyP; ["#spGPT", "#spGem", "#spCl"].forEach((s) => ($(s).onclick = () => { copyP(); setTimeout(() => showT("paste"), 400); }));
    $("#spGo").onclick = () => showT("paste");
    $("#spFmt").onclick = () => { $("#amPasteTxt").value = SAMPLE_FMT; detect(); };
    $("#spPasteClip").onclick = async () => { try { $("#amPasteTxt").value = await navigator.clipboard.readText(); detect(); } catch { toast(T("ক্লিপবোর্ড পড়া গেল না — লম্বা চেপে পেস্ট করুন", "Could not read clipboard — long-press to paste")); } };
    $$(".sp-mode button", d).forEach((b) => (b.onclick = () => { pReplace = b.dataset.r === "1"; $$(".sp-mode button", d).forEach((x) => x.classList.toggle("on", x === b)); }));
    let parsed = null;
    const detect = () => {
      const raw = $("#amPasteTxt").value; parsed = raw.trim() ? parseScript2(raw) : null;
      const box = $("#spDet"), ok = $("#amPasteOk");
      if (!parsed || !parsed.lines.length) { box.innerHTML = raw.trim() ? `<p class="sp-warn">${T("কোনো সংলাপ চেনা যায়নি। প্রতি লাইন “নাম: সংলাপ” ফরম্যাটে আছে কিনা দেখুন।", "No lines recognised. Check the “Name: line” format.")}</p>` : ""; ok.disabled = true; ok.textContent = T("বসান", "Insert"); return; }
      const chips = parsed.chars.map((c) => { const v = voiceById(c.voice); const n = parsed.lines.filter((l) => l.name === c.name).length; return `<span class="sp-c"><img src="${avatarURL(v.id, v.g)}" alt=""><span><b>${esc(c.name)}</b><small>${c.gender === "female" ? T("নারী", "F") : T("পুরুষ", "M")}${c.age ? " · " + ({ child: T("শিশু", "child"), old: T("বৃদ্ধ", "old"), young: T("তরুণ", "young") }[c.age]) : ""} · ${esc(vName(v))} · ${bnNum(n)}</small></span></span>`; }).join("");
      const moods = new Set(parsed.lines.map((l) => l.mood).filter(Boolean)).size, tags = parsed.lines.reduce((s, l) => s + (l.text.match(/<[^>]+>/g) || []).length, 0);
      box.innerHTML = `<div class="sp-dh">${T(`✓ ${bnNum(parsed.chars.length)}টি চরিত্র · ${bnNum(parsed.lines.length)}টি সংলাপ${moods ? ` · ${bnNum(moods)} রকম মেজাজ` : ""}${tags ? ` · ${bnNum(tags)}টি আবেগ-ট্যাগ` : ""}`, `✓ ${parsed.chars.length} characters · ${parsed.lines.length} lines${moods ? ` · ${moods} moods` : ""}${tags ? ` · ${tags} tags` : ""}`)}</div><div class="sp-cs">${chips}</div>${parsed.warns.length ? `<p class="sp-warn">${T(`${bnNum(parsed.warns.length)}টি লাইনে নাম পাওয়া যায়নি — আগের সংলাপের সাথে জুড়ে দেওয়া হয়েছে (লাইন ${parsed.warns.slice(0, 5).map(bnNum).join(", ")})`, `${parsed.warns.length} lines had no name and were joined to the previous line`)}</p>` : ""}`;
      ok.disabled = false; ok.textContent = T(`${bnNum(parsed.lines.length)}টি সংলাপ বসান`, `Insert ${parsed.lines.length} lines`);
    };
    $("#amPasteTxt").oninput = detect;
    $("#amPasteOk").onclick = () => {
      if (!parsed) return;
      const keepChars = pReplace ? [] : md.chars.slice();
      const map = {}; parsed.chars.forEach((c) => { let x = keepChars.find((k) => k.name === c.name); if (!x) { x = { id: muid(), name: c.name, voice: c.voice, mood: /কথক|narrator/i.test(c.name) ? "story" : "natural", energy: 2 }; keepChars.push(x); } map[c.name] = x.id; });
      const nl = parsed.lines.map((l) => ({ id: muid(), c: map[l.name], text: l.text, mood: l.mood || "" }));
      md.chars = keepChars; md.lines = pReplace ? nl : md.lines.filter((l) => l.text.trim()).concat(nl); mSel = md.chars[0].id;
      if (parsed.summary && pst.series) { pst.prev = parsed.summary; if (pst.ep < pst.total) pst.ep++; LS.set("promptOpts", pst); }
      msave(); renderMulti(); voices(); d.close(); toast(T(`✓ ${bnNum(nl.length)}টি সংলাপ বসানো হলো`, `✓ ${nl.length} lines inserted`));
    };
    d.addEventListener("kontho-open", () => { refresh(); showT(md.lines.some((l) => l.text.trim()) ? "paste" : pTab); $$(".sp-mode button", d).forEach((x) => x.classList.toggle("on", (x.dataset.r === "1") === pReplace)); detect(); });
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
      $("b", el).textContent = c.name + (l.mood ? " · " + l.mood : ""); const ta = $("textarea", el); ta.value = l.text; ta.placeholder = T(`${c.name} কী বলবে?`, `What does ${c.name} say?`);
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
          try { const parts = []; for (const ch of chunkText(applyDict(l.text))) { parts.push(trimSilence(await synth({ text: ch, voice: c.voice, style: mstyle(c, l), model: $("#model").value, signal: mAbort.signal }), 0.012, 60)); parts.push(silence(220)); } mcache.set(k, concat(parts)); delete mstate[l.id]; }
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
    for (const l of md.lines) { const a = mready(l); if (!a) continue; const c = mchar(l.c) || md.chars[0]; segs.push({ start: t, end: t + a.length / SR, text: `${c.name}: ${l.text.replace(/<[^>]+>/g, "").trim()}` }); parts.push(a, silence(450)); t += a.length / SR + 0.45; }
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
  PACE[1][2] = "speaking slowly and calmly, with clear pauses between sentences";
  PACE[2][2] = "at a natural, relaxed, unhurried pace like a real person talking, never rushed, with short natural pauses between sentences";
  PACE[3][2] = "a little faster than normal but still clear and natural";
  document.addEventListener("DOMContentLoaded", () => { if (!LS.get("rateFix1", false)) { LS.set("rateFix1", true); LS.set("s:rate", "1"); const r = $("#rate"); if (r) { r.value = 1; r.dispatchEvent(new Event("input")); } } });
  window.KA = { show() { build(); setMode(mode); }, refresh() { try { if (document.getElementById("astudio")) { voices(); sync(); } } catch (e) {} } };
  const _showTab = showTab;
  showTab = function (name, push) { _showTab(name, push); if (curTab === "studio") KA.show(); };
  document.addEventListener("DOMContentLoaded", () => { if (curTab === "studio") KA.show(); });
})();
/* Theme A everywhere: dark frame + white cards. Forces the light palette inside cards. */
(function () {
  const h = document.documentElement; h.classList.add("light", "ta");
  document.addEventListener("DOMContentLoaded", () => { ["#themeBtn", "#themeBtn2"].forEach((s) => { const b = document.querySelector(s); if (b) { b.onclick = null; b.style.display = "none"; } }); h.classList.add("light", "ta"); });
})();
/* Quick "API key" button + dialog (top bar, studio, sidebar plan card). */
(function () {
  function keyDlg() {
    let d = document.getElementById("keyDlg");
    if (!d) {
      d = document.createElement("dialog"); d.id = "keyDlg"; d.className = "sp-dlg";
      d.innerHTML = `<div class="sp">
        <div class="sp-h"><div><b>${T("API key বসান", "Add API key")}</b><small>${T("key শুধু আপনার ব্রাউজারে থাকে — আমাদের সার্ভারে সেভ হয় না", "The key stays in your browser — never stored on our server")}</small></div><button class="sp-x" data-x>✕</button></div>
        <div class="kd-card"><div class="kd-t"><span class="kd-ic g">G</span><div><b>Google Gemini</b><small>${T("ফ্রি · সব বাংলা কণ্ঠ এটা দিয়েই চলে", "Free · powers all the Bangla voices")}</small></div><span class="kd-st" id="kdSt"></span></div>
          <ol class="kd-steps"><li>${T("নিচের লিংকে গিয়ে Google দিয়ে লগইন করুন", "Open the link below and sign in with Google")}</li><li>${T("“Create API key” চাপুন, key কপি করুন", "Press “Create API key” and copy it")}</li><li>${T("এখানে পেস্ট করে “সেভ ও পরীক্ষা” চাপুন", "Paste here and press “Save & test”")}</li></ol>
          <a class="kd-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey ↗</a>
          <div class="kd-row"><input id="kdIn" type="password" placeholder="AIza…" autocomplete="off" spellcheck="false"><button class="kd-eye" id="kdEye" type="button">👁</button></div>
          <div class="kd-row"><button class="sp-ok" id="kdSave">${T("সেভ ও পরীক্ষা", "Save & test")}</button><button class="kd-paste" id="kdPaste" type="button">${T("পেস্ট", "Paste")}</button><button class="kd-del" id="kdDel" type="button">${T("মুছুন", "Remove")}</button></div>
          <p class="kd-msg" id="kdMsg"></p></div>
        <button class="kd-more" id="kdMore"><span class="kd-ic o">+</span><span><b>${T("অন্য প্রোভাইডার", "Other providers")}</b><small>Cartesia · ElevenLabs · ${T("কাস্টম API", "custom API")}</small></span><i>›</i></button>
      </div>`;
      document.body.appendChild(d);
      d.querySelector("[data-x]").onclick = () => d.close(); d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
      const inp = d.querySelector("#kdIn"), msg = d.querySelector("#kdMsg");
      d.querySelector("#kdEye").onclick = () => (inp.type = inp.type === "password" ? "text" : "password");
      d.querySelector("#kdPaste").onclick = async () => { try { inp.value = (await navigator.clipboard.readText()).trim(); } catch { toast(T("লম্বা চেপে পেস্ট করুন", "Long-press to paste")); } };
      d.querySelector("#kdDel").onclick = () => { LS.set("key", ""); inp.value = ""; if ($("#keyInput")) $("#keyInput").value = ""; refreshKeyBadge(); paint(); msg.textContent = T("key মুছে ফেলা হয়েছে", "Key removed"); msg.className = "kd-msg"; };
      d.querySelector("#kdSave").onclick = async () => {
        const k = inp.value.trim(); if (!k) { msg.textContent = T("আগে key পেস্ট করুন", "Paste a key first"); msg.className = "kd-msg bad"; return; }
        if (!/^AIza[\w-]{20,}$/.test(k)) { msg.textContent = T("এটা Gemini key মনে হচ্ছে না — সাধারণত AIza দিয়ে শুরু হয়", "That doesn't look like a Gemini key — they start with AIza"); msg.className = "kd-msg bad"; }
        LS.set("key", k); if ($("#keyInput")) $("#keyInput").value = k; refreshKeyBadge(); paint();
        msg.textContent = T("পরীক্ষা হচ্ছে…", "Testing…"); msg.className = "kd-msg";
        try { const r = await api("/api/status", { method: "GET" }, 1); if (r.ok) { msg.textContent = T("✓ key কাজ করছে! এখন ভয়েস বানাতে পারবেন।", "✓ Key works! You can make voices now."); msg.className = "kd-msg ok"; setTimeout(() => d.open && d.close(), 1400); } else throw new Error(r.error || "error"); }
        catch (e) { msg.textContent = "✗ " + e.message; msg.className = "kd-msg bad"; }
      };
      d.querySelector("#kdMore").onclick = () => { d.close(); showTab("settings"); setTimeout(() => document.getElementById("provCard")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120); };
    }
    d.querySelector("#kdIn").value = getKey() || ""; d.querySelector("#kdMsg").textContent = ""; paint(); d.showModal();
  }
  function paint() {
    const gem = !!getKey(); const has = gem || (typeof extVoiceList === "function" && extVoiceList().length > 0); const b = document.getElementById("apiKeyBtn");
    if (b) { b.classList.toggle("ok", has); b.querySelector("span").textContent = has ? "API key ✓" : T("API key বসান", "Add API key"); }
    const st = document.getElementById("kdSt"); if (st) { st.textContent = gem ? T("যুক্ত", "Connected") : T("নেই", "Missing"); st.className = "kd-st" + (gem ? " ok" : ""); }
    document.body.classList.toggle("no-key", !has);
  }
  window.openKeyDlg = keyDlg;
  document.addEventListener("DOMContentLoaded", () => {
    const top = document.querySelector(".top-r");
    if (top && !document.getElementById("apiKeyBtn")) { const b = document.createElement("button"); b.id = "apiKeyBtn"; b.className = "apikey-btn"; b.innerHTML = `<svg><use href="#i-key"/></svg><span></span>`; b.onclick = keyDlg; top.insertBefore(b, top.firstChild); }
    const kb = document.getElementById("keyBadge"); if (kb) kb.style.display = "none";
    const pc = document.getElementById("planCard"); if (pc) pc.onclick = keyDlg;
    const _r = refreshKeyBadge; refreshKeyBadge = async function (t) { const r = await _r(t); paint(); return r; };
    paint();
    document.addEventListener("click", (e) => { const k = e.target.closest(".as-key,.am-key"); if (k) { e.preventDefault(); e.stopImmediatePropagation(); keyDlg(); } }, true);
  });
})();
/* Pre-made voice demos (public/demos/*.mp3, list in demos/index.json): anyone can listen without a key. */
(function () {
  let DEMOS = new Set(); const ready = fetch("/demos/index.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : [])).then((a) => (DEMOS = new Set(a))).catch(() => {});
  let aud = null, curBtn = null, playing = "";
  const setI = (b, i) => { if (b) b.innerHTML = `<svg><use href="#i-${i}"/></svg>`; };
  const paintAll = () => document.querySelectorAll("[data-pv]").forEach((b) => { const on = b.dataset.pv === playing; if (on !== (b.dataset.on === "1")) { b.dataset.on = on ? "1" : ""; setI(b, on ? "pause" : "play"); } });
  new MutationObserver(() => { if (playing) paintAll(); }).observe(document.documentElement, { childList: true, subtree: true });
  function playFile(name, btn, onProg) {
    if (aud && aud.dataset.n === name && !aud.paused) { aud.pause(); return true; }
    if (aud) aud.pause(); if (curBtn && curBtn !== btn) setI(curBtn, "play");
    try { window.previewAudio?.pause?.(); } catch {}
    aud = new Audio(`/demos/${name}.mp3?v=2`); aud.dataset.n = name; curBtn = btn;
    aud.onplay = () => { playing = name.replace(/^(ct|el)-/, "$1:"); paintAll(); setI(btn, "pause"); if (onProg) { const f = () => { onProg(aud.currentTime / (aud.duration || 1)); if (!aud.paused) requestAnimationFrame(f); }; f(); } };
    aud.onpause = aud.onended = () => { if (playing === name.replace(/^(ct|el)-/, "$1:")) playing = ""; paintAll(); setI(btn, "play"); };
    aud.play().catch(() => setI(btn, "play")); return true;
  }
  const _pv = previewVoice;
  const demoName = (id) => String(id).replace(/^(ct|el):/, "$1-");
  previewVoice = async function (v, btn) { await ready; if (v && DEMOS.has(demoName(v.id))) return playFile(demoName(v.id), btn); if (v && /^(ct|el):/.test(v.id) && !((LS.get("providers", {})[v.id.startsWith("ct") ? "cartesia" : "elevenlabs"] || {}).key)) { toast(T("এই কণ্ঠের ডেমো নেই — শুনতে key দিন", "No demo for this voice — add a key")); return; } return _pv(v, btn); };
  document.addEventListener("DOMContentLoaded", () => {
    const hb = document.getElementById("hDemoPlay"), hb2 = document.getElementById("hDemoBtn"), ta = document.getElementById("hDemoTxt");
    if (!hb || !ta) return; const DEF = ta.value.trim();
    const handler = async (e) => {
      await ready; const mood = (document.querySelector("#hDemoMoods button.on") || {}).dataset?.m || "story";
      const canStatic = DEMOS.has("hero-" + mood) && ta.value.trim() === DEF && (selVoice === "Sulafat" || !getKey());
      if (!canStatic) { if (!getKey()) { toast(T("নিজের লেখা বা অন্য কণ্ঠে শুনতে API key বসান", "Add an API key to hear your own text")); window.openKeyDlg?.(); e.stopImmediatePropagation(); } return; }
      e.stopImmediatePropagation(); e.preventDefault();
      if (selVoice !== "Sulafat") { pickVoice("Sulafat"); try { renderHome(); } catch {} }
      const bars = document.querySelectorAll("#hDemoWave i");
      playFile("hero-" + mood, hb, (p) => bars.forEach((b, i) => b.classList.toggle("p", i / bars.length <= p)));
    };
    hb.addEventListener("click", handler, true); hb2 && hb2.addEventListener("click", handler, true);
  });
})();
