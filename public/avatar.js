/* Kontho Studio — deterministic cartoon avatars for voice artists (pure SVG, no network). */
"use strict";
(function () {
  const SKIN = ["#f6d3b3", "#eec19c", "#e2ad84", "#d39a6e", "#c0855a", "#a86f47"];
  const HAIR = ["#1d1612", "#2b1d16", "#3a2719", "#4a3020", "#15110e", "#5b3a24"];
  const BG = [["#ffd89b", "#ff9a76"], ["#c3b8ff", "#8b7bff"], ["#a6e4ff", "#5aa9f7"], ["#b5f0d3", "#3ecf8e"], ["#ffc4dd", "#f687b3"], ["#ffe8a3", "#f7c15c"], ["#d7c8ff", "#f49ac1"], ["#c8f3ff", "#8b7bff"]];
  const SHIRT = ["#8b7bff", "#ff7a59", "#3ecf8e", "#f7c15c", "#5aa9f7", "#f687b3", "#2f3448", "#e0e3ea"];
  const HIJAB = ["#7a5cff", "#e8798f", "#3aa381", "#c98b3c", "#3d6fd6", "#9b6b9e"];
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // Per-voice traits so each artist has a stable, fitting look.
  const FIX = {
    Sulafat: { hijab: 1 }, Vindemiatrix: { hijab: 1 }, Gacrux: { hijab: 1, age: 1 }, Achernar: { long: 1 }, Leda: { pony: 1 }, Laomedeia: { bun: 1 },
    Sadaltager: { beard: 2, glasses: 1, cap: 1, age: 1 }, Rasalgethi: { beard: 1, glasses: 1 }, Algenib: { beard: 2, age: 1 }, Charon: { glasses: 1 }, Schedar: { beard: 1 },
    Puck: { curly: 1 }, Fenrir: { spiky: 1 }, Sadachbia: { spiky: 1 }, Zubenelgenubi: { cap2: 1 }, Enceladus: { curly: 1 }, Alnilam: { mustache: 1 }, Orus: { beard: 1 },
  };
  function face(id, gender) {
    const h = hash(id), r = (n, k = 0) => ((h >>> k) % n);
    const f = FIX[id] || {};
    const skin = SKIN[r(SKIN.length, 3)], hair = f.age ? "#8d8d93" : HAIR[r(HAIR.length, 7)], [b1, b2] = BG[r(BG.length, 11)], shirt = SHIRT[r(SHIRT.length, 5)];
    const gid = "g" + (h % 100000);
    const female = gender === "female";
    let back = "", front = "", extra = "";
    if (female) {
      if (f.hijab) {
        const c = HIJAB[r(HIJAB.length, 2)];
        back = `<path d="M22 58c0-22 13-38 28-38s28 16 28 38v22H22z" fill="${c}"/>`;
        front = `<path d="M30 44c3-13 11-20 20-20s17 7 20 20c-6-6-13-8-20-8s-14 2-20 8z" fill="${c}"/><path d="M28 60c2 14 11 22 22 22s20-8 22-22c3 10 2 22-4 28H32c-6-6-7-18-4-28z" fill="${c}"/>`;
      } else {
        const style = f.pony ? "pony" : f.bun ? "bun" : f.long ? "long" : ["long", "bob", "long", "pony", "bun"][r(5, 9)];
        back = style === "bob" ? `<path d="M26 50c0-17 11-28 24-28s24 11 24 28v18c0 4-3 6-6 6H32c-3 0-6-2-6-6z" fill="${hair}"/>`
          : style === "long" ? `<path d="M25 50c0-18 11-29 25-29s25 11 25 29v40H25z" fill="${hair}"/>`
          : style === "pony" ? `<path d="M68 40c10 4 12 20 6 34-2-10-6-18-10-22z" fill="${hair}"/>` : `<circle cx="50" cy="20" r="9" fill="${hair}"/>`;
        front = `<path d="M31 46c0-13 8-21 19-21s19 8 19 21c-5-7-10-10-14-10-2 4-9 7-24 10z" fill="${hair}"/>`;
        extra = `<circle cx="32.5" cy="58" r="1.6" fill="#f7c15c"/><circle cx="67.5" cy="58" r="1.6" fill="#f7c15c"/>`;
      }
    } else {
      const style = f.curly ? "curly" : f.spiky ? "spiky" : ["short", "side", "short", "curly"][r(4, 9)];
      front = style === "curly" ? `<g fill="${hair}"><circle cx="36" cy="38" r="7"/><circle cx="45" cy="33" r="8"/><circle cx="55" cy="33" r="8"/><circle cx="64" cy="38" r="7"/><circle cx="32" cy="45" r="5"/><circle cx="68" cy="45" r="5"/></g>`
        : style === "spiky" ? `<path d="M30 48l2-12 5 4 3-10 5 6 5-9 4 8 6-6 2 9 5-3 2 13c-6-5-13-7-20-7s-14 2-19 7z" fill="${hair}"/>`
        : style === "side" ? `<path d="M30 48c0-14 9-21 20-21s20 7 20 19c-10-1-19-5-24-11-3 6-9 10-16 13z" fill="${hair}"/>`
        : `<path d="M30 47c0-13 9-20 20-20s20 7 20 20c-4-4-11-6-20-6s-16 2-20 6z" fill="${hair}"/>`;
      if (f.cap) front = `<path d="M31 44c1-11 9-17 19-17s18 6 19 17c-6-3-12-4-19-4s-13 1-19 4z" fill="#f4f1ea"/><path d="M31 44c6-3 12-4 19-4s13 1 19 4" stroke="#d9d3c4" stroke-width="1.2" fill="none"/>`;
      if (f.cap2) front += `<path d="M29 42c2-11 10-16 21-16s19 5 21 16c-7-2-14-3-21-3s-14 1-21 3z" fill="#2f3448"/><path d="M50 39c10 0 20 1 27 4l-6 2c-6-2-13-3-21-3z" fill="#2f3448"/>`;
      if (f.beard) extra += `<path d="M34 60c1 ${f.beard > 1 ? 16 : 11} 8 ${f.beard > 1 ? 22 : 17} 16 ${f.beard > 1 ? 22 : 17}s15-${f.beard > 1 ? 6 : 6} 16-${f.beard > 1 ? 22 : 17}c-4 4-9 6-16 6s-12-2-16-6z" fill="${hair}" opacity=".92"/>`;
      if (f.mustache) extra += `<path d="M43 66c3-2 5-2 7 0 2-2 4-2 7 0-2 2-5 2-7 1-2 1-5 1-7-1z" fill="${hair}"/>`;
    }
    const eyes = `<g fill="#1d1612"><ellipse cx="43" cy="56" rx="2.3" ry="2.8"/><ellipse cx="57" cy="56" rx="2.3" ry="2.8"/></g><g fill="#fff"><circle cx="43.8" cy="55" r=".8"/><circle cx="57.8" cy="55" r=".8"/></g>`;
    const brows = `<g stroke="${f.age ? "#8d8d93" : hair}" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M39 50q4-2.5 8 0"/><path d="M53 50q4-2.5 8 0"/></g>`;
    const mouth = female ? `<path d="M45 66q5 4.5 10 0" stroke="#b5475a" stroke-width="2" stroke-linecap="round" fill="#e26d7f"/>` : `<path d="M45 66q5 4 10 0" stroke="#7a3b2e" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    const glasses = f.glasses ? `<g stroke="#2a2a33" stroke-width="1.6" fill="rgba(255,255,255,.18)"><circle cx="43" cy="56" r="5.5"/><circle cx="57" cy="56" r="5.5"/><path d="M48.5 56h3" fill="none"/></g>` : "";
    const blush = `<g fill="#ff8a8a" opacity=".28"><ellipse cx="37" cy="63" rx="3.5" ry="2"/><ellipse cx="63" cy="63" rx="3.5" ry="2"/></g>`;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs>
<rect width="100" height="100" fill="url(#${gid})"/>${back}
<path d="M20 100c2-14 14-22 30-22s28 8 30 22z" fill="${female && f.hijab ? HIJAB[r(HIJAB.length, 2)] : shirt}"/><path d="M44 78h12v6c-2 2-4 3-6 3s-4-1-6-3z" fill="${skin}"/>
${female && f.hijab ? "" : `<ellipse cx="29.5" cy="58" rx="3.5" ry="5" fill="${skin}"/><ellipse cx="70.5" cy="58" rx="3.5" ry="5" fill="${skin}"/>`}
<ellipse cx="50" cy="55" rx="20" ry="23" fill="${skin}"/>${blush}${brows}${eyes}${glasses}
<path d="M50 58q-1.5 4 0 5.5" stroke="rgba(0,0,0,.18)" stroke-width="1.5" fill="none" stroke-linecap="round"/>${mouth}${extra}${front}</svg>`;
  }
  const cache = new Map();
  window.avatarURL = function (id, gender) {
    id = String(id || "voice"); gender = gender === "female" || gender === "male" ? gender : "neutral";
    const k = id + "|" + gender; if (cache.has(k)) return cache.get(k);
    const u = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(face(id, gender || "neutral")); cache.set(k, u); return u;
  };
})();
