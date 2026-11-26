/* ============ NHÂN VẬT 2.5D (tools/build/actors.js, build2 chèn vào khuôn trang) ============
   Nhân vật vẽ bằng SVG, tách 3 lớp có chiều sâu thật (tóc sau, thân, đầu) trong không gian CSS 3D:
   nghiêng nhẹ theo chuột / cảm biến máy, nên các lớp lệch nhau (parallax).
   Cử chỉ: nói (miệng mấp máy theo giọng đọc), nháy mắt, thở, gật đầu, vẫy tay, chỉ tay, vui, an ủi.
   Mọi chuyển động chỉ dùng transform và opacity; tắt hết khi máy bật "giảm chuyển động". */
const A25 = (() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let uid = 0, talkT = {};

  /* hai người đồng hành của web (trùng tên trong COACHES) */
  const EXTRA = {
    Khang: { skin: "#EDBE95", hair: "#1B1B24", style: "short", top: "#0E7C86", wear: "shirt" },
    Vy: { skin: "#F3CFAE", hair: "#2B1F1A", style: "long", top: "#F59E0B", wear: "blouse" }
  };
  Object.keys(EXTRA).forEach(k => { if (!CHARS[k]) CHARS[k] = EXTRA[k]; });

  const norm = n => {
    if (n == null || n === "" || n === "\u0000") return null;
    const k = charKey(n); if (k !== "Bạn" || String(n).trim() === "Bạn") return k;
    const s = String(n).trim(), hit = Object.keys(CHARS).sort((x, y) => y.length - x.length).find(x => x !== "Bạn" && s.startsWith(x));
    return hit || k;
  };

  function hairBack(c, g) {
    const f = `fill="url(#${g})"`;
    if (c.style === "long") return `<path d="M33 58C29 33 45 26 60 26s31 7 27 32l5 62c-9 6-20 4-25-2H54c-5 6-16 8-25 2z" ${f}/>`;
    if (c.style === "bob") return `<path d="M33 60C30 34 45 27 60 27s30 7 27 33l3 40c-7 5-15 5-21 1H52c-6 4-14 4-21-1z" ${f}/>`;
    if (c.style === "pony") return `<g class="a-pony"><circle cx="88" cy="46" r="11" ${f}/><path d="M90 52c8 10 6 24-2 30" stroke="url(#${g})" stroke-width="9" stroke-linecap="round" fill="none"/></g>`;
    return "";
  }
  function hairFront(c, g) {
    const f = `fill="url(#${g})"`;
    if (c.style === "short") return `<path d="M35 60C33 38 46 29 60 29c15 0 28 9 25 31-4-9-12-15-25-15-12 0-21 6-25 15z" ${f}/>`;
    if (c.style === "pony") return `<path d="M36 58C35 38 47 30 60 30c14 0 26 8 25 28-10-1-20-6-25-13-5 7-14 12-24 13z" ${f}/>`;
    return `<path d="M36 58C35 39 47 31 60 31c14 0 26 8 25 27-9-2-18-8-23-16-5 9-15 15-26 16z" ${f}/>`;
  }

  /* một nhân vật: <div class="aw"><div class="actor">3 lớp SVG</div></div> */
  function actor(name, o) {
    o = o || {};
    const ck = norm(name) || "Bạn", c = CHARS[ck] || CHARS["Bạn"], id = "a" + (++uid);
    const { skin, hair, top, wear } = c, ink = AC_.ink, sk2 = shade(skin, 0.9), fem = c.style !== "short";
    const sx = fem ? 31 : 27, sy = 114;
    const hd = (g) => `<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(hair, 1.9)}"/><stop offset=".45" stop-color="${hair}"/><stop offset="1" stop-color="${shade(hair, .72)}"/></linearGradient>`;
    let cloth = fem ? `<path d="M16 170C16 130 30 100 60 98c30 2 44 32 44 72z" fill="url(#${id}c)"/>` : `<path d="M8 170C8 128 24 98 60 96c36 2 52 32 52 74z" fill="url(#${id}c)"/>`;
    const dark = shade(top, .75);
    if (wear === "blouse") cloth += `<path d="M50 97l10 12 10-12" fill="none" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/>`;
    if (wear === "tee") cloth += `<path d="M48 98q12 9 24 0" fill="none" stroke="${dark}" stroke-width="3"/>`;
    if (wear === "shirt") cloth += `<path d="M48 97l12 14 12-14" fill="${AC_.wh}"/><path d="M60 111v59" stroke="${shade(top, .7)}" stroke-width="2"/>`;
    if (wear === "blazer" || wear === "suit") cloth += `<path d="M47 97l13 20 13-20z" fill="${AC_.wh}"/><path d="M47 97l13 30-10 43H34zM73 97l-13 30 10 43h16z" fill="${shade(top, 1.25)}"/>` + (wear === "suit" ? `<path d="M57 104h6l2 6-5 22-5-22z" fill="${AC_.zh}"/>` : "");
    if (c.lanyard) cloth += `<path d="M48 98l8 28M72 98l-8 28" stroke="${AC_.sun}" stroke-width="2.5"/><rect x="53" y="124" width="14" height="14" rx="2" fill="${AC_.wh}" stroke="${ink}" stroke-width="1.5"/>`;
    const sleeve = shade(top, .86), arm = (side, x1, x2) =>
      `<g class="a-arm ${side}" style="transform-origin:${x1}px ${sy}px"><line x1="${x1}" y1="${sy}" x2="${x2}" y2="158" stroke="${sleeve}" stroke-width="14" stroke-linecap="round"/><circle cx="${x2}" cy="160" r="6.6" fill="${skin}"/></g>`;
    const glasses = c.glasses ? `<g fill="none" stroke="${ink}" stroke-width="2"><rect x="43" y="57" width="15" height="11" rx="4"/><rect x="62" y="57" width="15" height="11" rx="4"/><path d="M58 62h4"/></g>` : "";
    const mouthC = "#7A2E2E";
    const backSvg = `<svg class="al back" viewBox="0 0 120 170" aria-hidden="true" focusable="false"><defs>${hd(id + "hb")}</defs>${hairBack(c, id + "hb")}</svg>`;
    const bodySvg = `<svg class="al body" viewBox="0 0 120 170" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(top, 1.25)}"/><stop offset="1" stop-color="${shade(top, .76)}"/></linearGradient></defs>
      <g class="a-breath">${cloth}<rect x="52" y="80" width="16" height="24" rx="6" fill="${sk2}"/><ellipse cx="60" cy="95" rx="13" ry="5" fill="#000" opacity=".12"/></g>${arm("l", sx, sx - 8)}${arm("r", 120 - sx, 128 - sx)}</svg>`;
    const headSvg = `<svg class="al head" viewBox="0 0 120 170" aria-hidden="true" focusable="false"><defs>${hd(id + "hf")}<radialGradient id="${id}f" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="${shade(skin, 1.07)}"/><stop offset=".7" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, .84)}"/></radialGradient></defs>
      <g class="a-head" style="transform-origin:60px 92px">
        <circle cx="36" cy="63" r="5" fill="${sk2}"/><circle cx="84" cy="63" r="5" fill="${sk2}"/>
        <ellipse cx="60" cy="61" rx="24" ry="27" fill="url(#${id}f)"/>
        ${hairFront(c, id + "hf")}<path d="M45 37q10-6 22-3" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none" stroke-linecap="round"/>
        <g class="a-brows" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"><path class="bl" d="M46 55q5-3 9 0"/><path class="br" d="M65 55q5-3 9 0"/></g>
        <g class="a-eyes"><circle cx="51" cy="63" r="2.9" fill="${ink}"/><circle cx="69" cy="63" r="2.9" fill="${ink}"/><circle cx="52" cy="62" r=".95" fill="#fff"/><circle cx="70" cy="62" r=".95" fill="#fff"/></g>
        <g class="a-eyes-h" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"><path d="M47.5 64q3.5-5 7 0M65.5 64q3.5-5 7 0"/></g>
        <circle cx="45" cy="71" r="4" fill="${AC_.cheek}" opacity=".38"/><circle cx="75" cy="71" r="4" fill="${AC_.cheek}" opacity=".38"/>
        <path d="M60 65q-2.2 5 .8 6.2" stroke="${shade(skin, .74)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <g class="a-mouth" style="--mt:${(0.5 + (id.length * 7 % 30) / 100).toFixed(2)}s">
          <path class="m0" d="M53 75q7 6 14 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse class="m1" cx="60" cy="77" rx="4.4" ry="2.8" fill="${mouthC}"/>
          <path class="m2" d="M52 74q8-1.4 16 0q-1 9.5-8 9.5t-8-9.5z" fill="${mouthC}"/><path class="m2" d="M56 80.5q4-2 8 0q-2 3.2-4 3.2t-4-3.2z" fill="#E4747C"/>
          <path class="m3" d="M51 73q9 2.4 18 0q-1 11.5-9 11.5t-9-11.5z" fill="${mouthC}"/><path class="m3" d="M52 74.6q8 1.8 16 0v2.6q-8 1.6-16 0z" fill="#fff"/>
          <path class="m4" d="M53 75q7 4.5 14 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
        ${glasses}
      </g></svg>`;
    const st = o.state ? " is-" + o.state.split(" ").join(" is-") : "";
    return `<div class="aw${o.flip ? " flip" : ""}${o.cls ? " " + o.cls : ""}" ${o.w ? ` style="--aw:${o.w}px"` : ""}><div class="a25${st}" data-who="${esc(ck)}" role="img" aria-label="${esc(o.label || (typeof name === "string" ? name : ""))}">${backSvg}${bodySvg}${headSvg}</div></div>`;
  }

  /* trạng thái cử chỉ: bật lớp, tự tắt sau ms (không truyền ms: giữ đến khi gọi lại) */
  function set(root, states, ms) {
    if (!root) return;
    const a = root.classList && root.classList.contains("a25") ? root : root.querySelector && root.querySelector(".a25");
    if (!a) return;
    String(states || "").split(" ").filter(Boolean).forEach(s => { a.classList.remove("is-" + s); void a.offsetWidth; a.classList.add("is-" + s); });
    if (ms) { clearTimeout(a._st); a._st = setTimeout(() => String(states).split(" ").forEach(s => a.classList.remove("is-" + s)), ms); }
  }
  const all = who => { const k = norm(who); return [...document.querySelectorAll(".a25")].filter(a => k ? a.dataset.who === k : a.closest(".aw.partner,.aw.main")); };

  /* miệng mấp máy khi một nhân vật đang nói. on=true: nói đến khi gọi on=false; on là số: nói trong chừng đó ms */
  function talkWho(who, on) {
    const k = norm(who) || "_p";
    all(who).forEach(a => {
      clearTimeout(a._tt);
      a.classList.toggle("talk", !!on);
      const st = a.closest(".stage25"); if (st) st.querySelectorAll(".a25").forEach(x => x.classList.toggle("speaking", !!on && x === a));
      if (on) a._tt = setTimeout(() => { a.classList.remove("talk"); a.classList.remove("speaking"); }, typeof on === "number" ? on : 14000);
    });
    return k;
  }
  function stopTalk() { document.querySelectorAll(".a25.talk,.a25.speaking").forEach(a => { clearTimeout(a._tt); a.classList.remove("talk", "speaking"); }); }

  /* phông nền vector không có người (để nhân vật 2.5D đứng trước) */
  function backdropKey(bg) {
    let k = (typeof SCENE_BG !== "undefined" && SCENE_BG[bg]) || bg || "";
    if (BGS[k]) return k;
    k = String(k).toLowerCase();
    const pick = [[/home|nha|room|rent|apart|sim/, "home"], [/kitchen|bep|food|eat|cafe|coffee/, "kitchen"], [/bed|hotel|sleep/, "bedroom"], [/class|school|study|teacher/, "classroom"], [/meet|conference|present|report/, "meeting"], [/fair|market|expo|stall/, "fair"], [/network|party|event|welcome/, "networking"]];
    for (const [re, v] of pick) if (re.test(k)) return v;
    return "office";
  }
  const PLANT = `<g><path d="M40 240c-6-34-4-62 12-92-18 14-30 44-26 92z" fill="#15803D"/><path d="M52 240c2-30 14-56 38-76-26 6-44 34-48 76z" fill="#22A055"/><path d="M30 240c-10-24-26-40-46-44 22 4 36 20 40 44z" fill="#0F6B31"/></g>`;

  /* sân khấu 2.5D: nền xa, sàn, người đứng giữa, mép bàn và cây ở gần (mỗi lớp lệch một mức) */
  function stage(o) {
    const a = o.a, b = o.b, k = backdropKey(o.bg), far = `<svg viewBox="0 0 640 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${BGS[k]()}</svg>`;
    return `<div class="stage25${o.mini ? " mini" : ""}" data-bg="${esc(k)}" role="group" aria-label="${esc((a || "") + (b ? " và " + b : ""))}">
      <div class="sg far">${far}</div><div class="sg floor"></div>
      <div class="sg act">${a ? actor(a, { cls: "pa partner" }) : ""}${b ? actor(b, { flip: true, cls: "pb" }) : ""}</div>
      <div class="sg near"><svg class="pl l" viewBox="0 0 120 240" aria-hidden="true">${PLANT}</svg><svg class="pl r" viewBox="0 0 120 240" aria-hidden="true"><g transform="translate(120 0) scale(-1 1)">${PLANT}</g></svg><i class="desk"></i></div></div>`;
  }

  /* người đồng hành của web: Khang hoặc Vy */
  const coachName = () => { try { return coach().name; } catch (e) { return "Khang"; } };
  const LINES = { good: ["Đúng rồi!", "Chuẩn luôn!", "Giỏi lắm!", "Tuyệt!"], bad: ["Không sao, mình ôn lại sau!", "Gần được rồi!", "Cứ từ từ nhé!"], win: ["Xong rồi, giỏi quá!"] };
  let coachEl = null, coachT = 0, lastKind = "", n = 0;
  function react(kind) {
    if (reduce.matches) return;
    if (kind !== "good" && kind !== "bad") return;   /* "win": nhân vật ở màn Xong bài đã ăn mừng */
    const host = document.querySelector(".player.running"); if (!host) return;
    if (!coachEl || !coachEl.isConnected) {
      coachEl = document.createElement("div"); coachEl.className = "coach25"; coachEl.setAttribute("aria-hidden", "true");
      coachEl.innerHTML = `<div class="cbub"></div>${actor(coachName(), { w: 84 })}`; document.body.appendChild(coachEl);
    }
    const lines = LINES[kind], text = lines[n++ % lines.length], a = coachEl.querySelector(".a25");
    coachEl.querySelector(".cbub").textContent = text;
    a.classList.remove("is-happy", "is-sorry", "is-cheer");
    void a.offsetWidth; a.classList.add(kind === "bad" ? "is-sorry" : kind === "win" ? "is-cheer" : "is-happy");
    coachEl.classList.remove("show"); void coachEl.offsetWidth; coachEl.classList.add("show"); lastKind = kind;
    clearTimeout(coachT); coachT = setTimeout(() => { if (coachEl) coachEl.classList.remove("show"); }, kind === "bad" ? 2100 : 1500);
  }

  /* chuyển động theo con trỏ hoặc nghiêng máy: chỉ đặt hai biến --px --py trên <html> */
  let raf = 0;
  const setP = (x, y) => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const s = document.documentElement.style; s.setProperty("--px", x.toFixed(3)); s.setProperty("--py", y.toFixed(3)); }); };
  addEventListener("pointermove", e => { if (reduce.matches || e.pointerType === "touch") return; setP((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); }, { passive: true });
  addEventListener("deviceorientation", e => { if (reduce.matches || e.gamma == null) return; setP(Math.max(-1, Math.min(1, e.gamma / 25)), Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 25))); }, { passive: true });

  /* đọc thành tiếng thì miệng mấp máy; dừng tiếng thì miệng dừng (chỉ ở trang học, nơi có sayThen) */
  if (typeof sayThen === "function") {
    const _say = sayThen;
    sayThen = function (text, lang, pitch, cb, who) {
      if (who === "\u0000") return _say(text, lang, pitch, cb, who);   /* lần gọi lùi sang giọng trình duyệt: giữ nguyên */
      const ms = 900 + String(text).length * (lang === "zh" ? 260 : 75) * (S.slow ? 1.35 : 1) + 800;
      let ended = false;
      const r = _say(text, lang, pitch, () => { ended = true; talkWho(who, false); cb && cb(); }, who);
      if (!ended) talkWho(who, ms);   /* đặt sau khi phát, vì bước phát có thể gọi stopAudio */
      return r;
    };
  }
  if (typeof stopAudio === "function") {
    const _stop = stopAudio;
    stopAudio = function () { stopTalk(); return _stop.apply(this, arguments); };
  }

  return { actor, stage, set, talkWho, stopTalk, react, coachName, backdropKey };
})();
