/* home-extras.js — إضافات الصفحة الرئيسية: آية اليوم والتاريخ الهجري.
   (المنشورات تُعرض من news-feed.js)
   كلها اختيارية: لو فشل الاتصال يختفي القسم المعني ولا يتأثر باقي الموقع. */
(function () {
  function $(id) { return document.getElementById(id); }
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }

  /* ---------- التاريخ الهجري (من المتصفح بدون إنترنت) ---------- */
  function hijri() {
    var el = $("hijriDate");
    if (!el) return;
    try {
      var h = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
      el.textContent = h.replace(/\s*هـ?$/, "") + " هـ";
    } catch (e) { el.textContent = ""; }
  }

  /* ---------- آية اليوم (نص المصحف من واجهة alquran.cloud لضمان صحته) ---------- */
  function ayahOfDay() {
    var box = $("ayahDay"), txt = $("ayahText"), ref = $("ayahRef");
    if (!box || !txt || !ref) return;
    var day = Math.floor(Date.now() / 86400000);
    var key = "dar-ayah-" + day;
    try {
      var c = JSON.parse(localStorage.getItem(key) || "null");
      if (c && c.t) { txt.textContent = c.t; ref.textContent = c.r; box.classList.remove("loading", "hidden"); return; }
    } catch (e) {}
    var n = ((day * 37) % 6236) + 1, tries = 0;
    function giveUp() { box.classList.remove("loading"); box.classList.add("hidden"); }
    function next() {
      if (tries++ > 10) { giveUp(); return; }
      fetch("https://api.alquran.cloud/v1/ayah/" + n + "/quran-uthmani")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          var d = j && j.data;
          if (!d || !d.text) return;
          // نتجنب الآيات الطويلة، والآية الأولى من السور (النص قد يبدأ بالبسملة)
          if (d.text.length > 170 || (d.numberInSurah === 1 && d.surah.number !== 1)) { n = (n % 6236) + 1; return next(); }
          var t = "﴿" + d.text + "﴾";
          var r = "سورة " + String(d.surah.name || "").replace(/^سُورَةُ\s*|^سورة\s*/, "") + " · آية " + d.numberInSurah;
          txt.textContent = t; ref.textContent = r;
          box.classList.remove("loading", "hidden");
          try { localStorage.setItem(key, JSON.stringify({ t: t, r: r })); } catch (e) {}
        })
        .catch(giveUp);
    }
    next();
  }


  /* ---------- مشاركة آية اليوم كصورة 1080×1080 بهوية الدار ---------- */
  function octagram(x, cx, cy, r, fill) {
    for (var k = 0; k < 2; k++) {
      x.save(); x.translate(cx, cy); x.rotate(k * Math.PI / 4); x.beginPath();
      x.rect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44); x.fillStyle = fill; x.fill(); x.restore();
    }
  }
  function wrapLines(x, text, maxW) {
    var words = text.split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function loadImg(src) {
    return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; });
  }
  function shareAyah() {
    var btn = $("ayahShare"), text = ($("ayahText").textContent || "").trim(), ref = ($("ayahRef").textContent || "").trim();
    if (!text) return;
    var label = btn.innerHTML; btn.disabled = true; btn.textContent = "جاري تجهيز الصورة...";
    var fonts = document.fonts && document.fonts.load ? Promise.all([
      document.fonts.load('700 60px Amiri', text), document.fonts.load('400 40px Amiri', ref + "آية اليوم دار الفرقان")
    ]).catch(function () {}) : Promise.resolve();
    Promise.all([fonts, loadImg("icon-256.png")]).then(function (r) {
      var logo = r[1], W = 1080, H = 1080, c = document.createElement("canvas");
      c.width = W; c.height = H;
      var x = c.getContext("2d");
      x.direction = "rtl"; x.textAlign = "center"; x.textBaseline = "alphabetic";
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#4D2229"); g.addColorStop(1, "#231012");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      var rg = x.createRadialGradient(W / 2, 330, 20, W / 2, 330, 640);
      rg.addColorStop(0, "rgba(250,200,27,.22)"); rg.addColorStop(1, "rgba(250,200,27,0)");
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
      for (var gy = 0; gy < H + 120; gy += 120) for (var gx = 0; gx < W + 120; gx += 120) octagram(x, gx, gy, 22, "rgba(250,200,27,.045)");
      x.lineWidth = 8; x.strokeStyle = "#FAC81B"; x.strokeRect(34, 34, W - 68, H - 68);
      x.lineWidth = 2; x.strokeStyle = "#E4C060"; x.strokeRect(58, 58, W - 116, H - 116);
      [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]].forEach(function (p) { octagram(x, p[0], p[1], 30, "#E4C060"); });
      if (logo) {
        x.save(); x.beginPath(); x.arc(W / 2, 190, 88, 0, Math.PI * 2); x.closePath(); x.clip();
        x.drawImage(logo, W / 2 - 88, 102, 176, 176); x.restore();
        x.lineWidth = 5; x.strokeStyle = "#FAC81B"; x.beginPath(); x.arc(W / 2, 190, 90, 0, Math.PI * 2); x.stroke();
      }
      x.fillStyle = "#FAC81B"; x.font = "700 44px Amiri, Cairo, serif"; x.fillText("آية اليوم", W / 2, 345);
      var size = 74, lines;
      for (; size >= 38; size -= 4) {
        x.font = "700 " + size + 'px "Amiri Quran", Amiri, serif';
        lines = wrapLines(x, text, 820);
        if (lines.length * size * 1.95 <= 400) break;
      }
      var lh = size * 1.95, y = 440 + (400 - lines.length * lh) / 2 + size;
      x.fillStyle = "#F6E7DD"; x.shadowColor = "rgba(250,200,27,.45)"; x.shadowBlur = 18;
      lines.forEach(function (ln, i) { x.fillText(ln, W / 2, y + i * lh); });
      x.shadowBlur = 0;
      x.fillStyle = "#E4C060"; x.font = "400 38px Amiri, serif"; x.fillText(ref, W / 2, 880);
      octagram(x, W / 2, 925, 12, "#FAC81B");
      x.fillStyle = "#FAC81B"; x.font = "700 50px Amiri, serif"; x.fillText("دار الفرقان", W / 2, 1000);
      c.toBlob(function (blob) {
        btn.disabled = false; btn.innerHTML = label;
        if (!blob) return;
        var file = new File([blob], "ayah-of-the-day.png", { type: "image/png" });
        var data = { files: [file], title: "آية اليوم", text: text + " " + ref + "\nدار الفرقان" };
        if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          navigator.share(data).catch(function () {});
        } else {
          var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ayah-of-the-day.png";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        }
      }, "image/png");
    });
  }
  ready(function () { var b = $("ayahShare"); if (b) b.addEventListener("click", shareAyah); });

  ready(function () { hijri(); ayahOfDay(); });
})();
