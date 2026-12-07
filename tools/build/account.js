/* ---------- tài khoản học viên (link riêng do CES cấp) + chuyển tiến độ sang máy khác ----------
   Phần đọc link "#tk=" nằm ngay sau chỗ nạp trạng thái trong page-template.html (applyAcctLink), để chạy trước lần vẽ đầu.
   Ở đây: báo khi mở link, xếp "Học tiếp" vào đúng lộ trình GV xếp, thẻ tài khoản trong phòng Tôi,
   và "#chuyen=<mã>.<mã kiểm>": mang cả tiến độ học sang máy khác (chưa có máy chủ nên tiến độ nằm trên từng máy). */
const acctTrack = L => { const id = S.acct && S.acct.tracks && S.acct.tracks[L]; return id ? trackOf(L, id) : null; };
const acctTrackName = L => { const t = acctTrack(L); return t ? `${L === "zh" ? "Tiếng Trung" : "Tiếng Anh"} · ${t.name} (${t.lv})` : ""; };

/* "Học tiếp" đi vào lộ trình GV xếp: lộ trình có tuần học thử riêng (demo) thì lấy bài từ các ngày của lộ trình đó, kể cả tuần 2 */
{
  const _nextUp = nextUp;
  nextUp = function () {
    const t = acctTrack(S.lang);
    if (t && t.demo) {
      for (const d of DEMO_DAYS.filter(x => x.demo === t.demo)) { const k = d.ex.findIndex(c => !S.done[exKey(d.id, c)]); if (k >= 0) return { d, k }; }
      return null;
    }
    return _nextUp();
  };
}

/* ---------- đóng gói, mở gói tiến độ ---------- */
const MOVE_SKIP = ["sentRows", "statusAt", "acctMsg", "acctNew"];
async function packState() {
  const o = {}; Object.keys(S).forEach(k => { if (!MOVE_SKIP.includes(k)) o[k] = S[k]; });
  let bytes = new TextEncoder().encode(JSON.stringify(o)), z = "j";
  if (window.CompressionStream) try { bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); z = "z"; } catch (e) {}
  const code = z + b64uEnc(bytes); return code + "." + acctSum(code);
}
async function unpackState(code, sum) {
  if (acctSum(code) !== sum) throw new Error("sum");
  let bytes = b64uDec(code.slice(1));
  if (code[0] === "z") bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  const o = JSON.parse(new TextDecoder().decode(bytes)); if (!o || typeof o !== "object" || !o.done) throw new Error("data"); return o;
}
const pageBase = () => location.href.split("#")[0];
async function importMove() {
  const m = location.hash.match(/^#chuyen=([jz][A-Za-z0-9_-]+)\.([a-z0-9]+)/); if (!m) return;
  try { history.replaceState(null, "", pageBase() + "#trang-chu"); } catch (e) {}
  let o = null; try { o = await unpackState(m[1], m[2]); } catch (e) { toast("Link chuyển tiến độ bị thiếu hoặc sai. Bạn tạo lại link ở máy cũ nhé."); render(); return; }
  const here = Object.keys(S.done || {}).length, there = Object.keys(o.done || {}).length;
  if (here && !confirm(`Thay tiến độ trên máy này (${here} bài) bằng tiến độ chuyển sang (${there} bài)?`)) { render(); return; }
  S = Object.assign(S_FRESH(), o); save();
  if (S.me && (S.me.name || S.me.contact)) try { localStorage.setItem("atc-me", JSON.stringify({ name: S.me.name || "", contact: S.me.contact || "" })); } catch (e) {}
  try { sessionStorage.setItem("attc-started", "1"); } catch (e) {}
  document.querySelectorAll(".gate").forEach(x => x.remove());
  track("day", { day: `Chuyển tiến độ sang máy mới (${there} bài)`, doneN: there });
  location.hash = "#trang-chu"; render(); toast(`Đã chuyển xong: ${there} bài, ${fmtPts(S.points)} điểm.`);
}
addEventListener("hashchange", () => {
  if (/^#tk=/.test(location.hash)) { if (applyAcctLink()) acctHello(); render(); }
  else if (/^#chuyen=/.test(location.hash)) importMove();
});
function acctHello() {
  if (S.acctMsg) { const msg = S.acctMsg; delete S.acctMsg; save(); setTimeout(() => toast(msg), 600); }
  if (S.acctNew) { delete S.acctNew; save(); track("day", { day: `Vào bằng tài khoản CES (${["zh", "en"].map(acctTrackName).filter(Boolean).join("; ")})`, doneN: Object.keys(S.done).length }); }
}
acctHello(); importMove();

/* ---------- trang Hôm nay và phòng Tôi ---------- */
(function () {
  const r0 = render;
  render = function () {
    r0();
    if (!S.acct) return;
    const r = parseRoute(), main = $("#main");
    if (r.v === "home") {
      const first = main && main.firstElementChild, t = acctTrack(S.lang), nu = nextUp();
      if (first && t) first.insertAdjacentHTML("afterend", `<section class="card2 pcta acctcta"><div><h2>Lộ trình giáo viên xếp cho bạn</h2><p>${esc(acctTrackName(S.lang))}${t.note ? ". " + esc(t.note) : ""}</p></div>${nu ? `<a class="btn primary" href="#${nu.d.id}-bai-${nu.k + 1}">${ICON.play} Học tiếp</a>` : `<a class="btn ghost" href="#lo-trinh">Xem lộ trình</a>`}</section>`);
    }
    if (r.v === "me") {
      const st = $(".dstats", main); if (!st) return;
      const A = S.acct, until = S.plan && S.plan.until >= ACCT_NEVER ? "không giới hạn thời gian" : S.plan ? "đến " + new Date(S.plan.until).toLocaleDateString("vi-VN") : "";
      st.insertAdjacentHTML("afterend", `<section class="card2 acctcard"><h2>Tài khoản học viên CES</h2>
        <ul class="facts"><li>Mã học viên: <b>${esc(A.id)}</b></li><li>Gói: <b>${esc(A.plan)}</b>${until ? " · " + until : ""}</li>${["zh", "en"].filter(acctTrack).map(L => `<li>Lộ trình GV xếp: <b>${esc(acctTrackName(L))}</b></li>`).join("")}</ul>
        <h3>Học trên máy khác</h3>
        <p class="small">Tiến độ học lưu trên máy này. Muốn học tiếp trên điện thoại hoặc máy tính khác: tạo link bên dưới, gửi sang máy kia (Zalo cho chính mình, email…), rồi mở link bằng <b>Chrome</b> hoặc <b>Safari</b> trên máy kia.</p>
        <div class="row"><button type="button" class="btn primary mvmake">Tạo link chuyển tiến độ</button></div>
        <div class="mvout" hidden><label class="fl">Link chuyển tiến độ<input class="inp mvlink" readonly></label><div class="row"><button type="button" class="btn primary mvcopy">Chép link</button></div>
        <p class="small muted">Link chứa toàn bộ tiến độ hiện tại, chỉ gửi cho chính bạn. Học thêm trên máy này thì tạo link mới.</p></div></section>`);
      const out = $(".mvout", main), inp = $(".mvlink", main);
      $(".mvmake", main).onclick = async () => { inp.value = pageBase() + "#chuyen=" + await packState(); out.hidden = false; inp.select(); };
      $(".mvcopy", main).onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(inp.value); ok = true; } catch (e) { inp.select(); try { ok = document.execCommand("copy"); } catch (e2) {} } toast(ok ? "Đã chép link. Dán vào Zalo hoặc email gửi cho chính bạn." : "Bạn chọn và chép link trong ô nhé."); };
    }
  };
})();
