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
    $$(".as-mode button", root).forEach((b) => (b.onclick = () => setMode(b.dataset.m)));
    $("#asSample").onclick = () => { const s = T("শীতের সকালে কুয়াশা ভেদ করে সূর্য উঠল। গ্রামের মেঠোপথে তখন খেজুর রসের হাঁড়ি নিয়ে ফিরছে গাছিরা। দাদি বললেন, এবার নাকি ১২৫ হাঁড়ি রস উঠেছে।", "The winter sun broke through the fog."); const t = $("#txt"); t.value = s; t.dispatchEvent(new Event("input")); t.focus(); };
    $$("#asPace button").forEach((b) => (b.onclick = () => { const p = $("#pace"); p.value = b.dataset.v; p.dispatchEvent(new Event("input")); sync(); }));
    $$("#asModel button").forEach((b) => (b.onclick = () => { const m = $("#model"); m.value = b.dataset.v; m.dispatchEvent(new Event("change")); sync(); }));
    $("#asEnergy").oninput = (e) => { const v = Math.round(+e.target.value / 25); const en = $("#energy"); en.value = v; en.dispatchEvent(new Event("input")); sync(); };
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
    const el = document.createElement("div"); el.className = "as-vt" + (v.id === selVoice ? " sel" : ""); el.tabIndex = 0;
    el.innerHTML = `<button class="star ${favs.has(v.id) ? "on" : ""}" title="${T("প্রিয়", "Favourite")}">${favs.has(v.id) ? "★" : "☆"}</button><div class="r"><span class="avw"><img src="${avatarURL(v.id, v.g)}" alt=""><button class="pl" title="${T("নমুনা শুনুন", "Preview")}"><svg><use href="#i-play"/></svg></button></span><div><b></b><small></small></div></div><div class="w">${waveSVG(i)}</div>`;
    $("b", el).textContent = vName(v); $("small", el).textContent = vTrait(v);
    el.onclick = (e) => { if (e.target.closest("button")) return; pickVoice(v.id); sync(); };
    el.onkeydown = (e) => { if (e.key === "Enter") { pickVoice(v.id); sync(); } };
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
    const e = +$("#energy").value * 25; $("#asEnergy").value = e; $("#asEnergyOut").textContent = bnNum(e) + "%"; $("#asEnergyOut").style.left = e + "%";
    $("#asEnergy").style.setProperty("--p", e + "%");
    const m = MOODS.find((x) => x[0] === selMood) || MOODS[0]; const v = voiceById(selVoice);
    $("#asGMeta").textContent = `${vName(v)} · ${lang === "en" ? m[2] : m[1]} · WAV/MP3/${T("ভিডিও", "video")}`;
    moodChips(); voices();
  }
  function setMode(m) {
    mode = m; LS.set("smode", m);
    $("#astudio").classList.toggle("hide", m !== "one"); $("#cstudio").classList.toggle("hide", m !== "multi");
    document.body.classList.toggle("cs-multi", m === "multi");
    if (m === "multi") { KS.render(); ensureBack(); } else sync();
  }
  function ensureBack() {
    const top = $("#cstudio .cs-top"); if (!top || $("#csBack")) return;
    const b = document.createElement("div"); b.className = "as-seg as-mode cs-modesw"; b.id = "csBack";
    b.innerHTML = `<button data-m="one">${T("একজন পড়বে", "One voice")}</button><button data-m="multi" class="on">${T("অনেক চরিত্র", "Many characters")}</button>`;
    $$("button", b).forEach((x) => (x.onclick = () => setMode(x.dataset.m)));
    top.insertBefore(b, top.querySelector(".cs-sp"));
  }
  window.KA = { show() { build(); setMode(mode); } };
})();
/* Theme A everywhere: dark frame + white cards. Forces the light palette inside cards. */
(function () {
  const h = document.documentElement; h.classList.add("light", "ta");
  document.addEventListener("DOMContentLoaded", () => { ["#themeBtn", "#themeBtn2"].forEach((s) => { const b = document.querySelector(s); if (b) { b.onclick = null; b.style.display = "none"; } }); h.classList.add("light", "ta"); });
})();
