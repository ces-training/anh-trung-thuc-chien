/* Trang giới thiệu: ba nhân vật 2.5D đứng ở chân ảnh đầu trang. Dùng chung mã với trang học (actors.js),
   chỉ thêm các hàm nhỏ mà actors.js cần. build2 chèn actors.js vào chỗ đánh dấu bên dưới. */
(function () {
  var AC_ = { ink: "#0E1730", wh: "#FFFFFF", sun: "#FFD43B", zh: "#D3271E", cheek: "#F59E8B" };
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r * f); g = Math.round(g * f); b = Math.round(b * f); return "#" + ((1 << 24) + (Math.min(255, r) << 16) + (Math.min(255, g) << 8) + Math.min(255, b)).toString(16).slice(1); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var CHARS = {
    An: { skin: "#F1C7A0", hair: "#1B1B24", style: "bob", top: "#1F44D6", wear: "blouse", lanyard: true },
    Tom: { skin: "#F7D6BC", hair: "#C8642B", style: "short", top: "#15803D", wear: "tee" },
    "王丽": { skin: "#F3CFAE", hair: "#1B1B24", style: "pony", top: "#D3271E", wear: "tee" },
    "Bạn": { skin: "#F1C7A0", hair: "#1B1B24", style: "short", top: "#1F44D6", wear: "tee" }
  };
  function charKey(n) { return CHARS[n] ? n : "Bạn"; }
  var BGS = {};
  /*@ACTORS@*/
  var host = document.getElementById("hero-trio");
  if (host) {
    host.innerHTML = A25.actor("An", { w: 92, state: "wave" }) + A25.actor("王丽", { w: 100 }) + A25.actor("Tom", { w: 92 });
    setTimeout(function () { A25.talkWho("王丽", 60000); }, 1200);
  }
})();
