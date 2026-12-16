/* reg-wizard.js — نموذج طلب الالتحاق على 3 خطوات بشريط تقدّم ذهبي: البيانات، البرنامج، المراجعة.
   لا يغيّر أي حقل أو منطق إرسال: يعيد ترتيب عناصر #regForm الموجودة فقط (نفس المعرّفات ونفس معالج الإرسال). */
(function () {
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function $(id) { return document.getElementById(id); }

  function init() {
    var form = $("regForm");
    if (!form || form.dataset.wz) return;
    var name = $("fullName"), phone = $("phone"), program = $("program"), notes = $("notes"), btn = $("regBtn"), msg = $("regMsg");
    if (!name || !phone || !program || !notes || !btn || !msg) return;
    form.dataset.wz = "1";

    var lab = function (id) { return form.querySelector('label[for="' + id + '"]'); };
    var help = form.querySelector(".phone-help");
    var LABELS = ["البيانات", "البرنامج", "المراجعة"];
    var step = 1;

    /* شريط التقدم */
    var bar = el("div", "wz-bar");
    bar.setAttribute("aria-hidden", "true");
    var fill = el("span", "wz-fill"); bar.append(fill);
    var dots = LABELS.map(function (t, i) {
      var d = el("div", "wz-dot"); d.append(el("b", "", String(i + 1)), el("span", "", t)); bar.append(d); return d;
    });
    var live = el("div", "sr-only wz-live");
    live.setAttribute("aria-live", "polite");

    /* الخطوات (ننقل العناصر الموجودة ولا ننسخها) */
    function mkStep(n, nodes) {
      var s = el("div", "wz-step"); s.dataset.step = String(n);
      nodes.filter(Boolean).forEach(function (x) { s.append(x); });
      return s;
    }
    var sum = el("div", "wz-sum");
    var s1 = mkStep(1, [lab("fullName"), name, lab("phone"), phone, help]);
    var s2 = mkStep(2, [lab("program"), program, lab("notes"), notes]);
    var s3 = mkStep(3, [sum, btn]);

    var prev = el("button", "link wz-prev", "السابق"); prev.type = "button";
    var next = el("button", "primary wz-next", "التالي"); next.type = "button";
    var nav = el("div", "wz-nav"); nav.append(next, prev);

    var frag = document.createDocumentFragment();
    frag.append(bar, live, s1, s2, s3, nav, msg);
    form.insertBefore(frag, form.firstChild);

    function showMsg(t) { msg.className = "msg err"; msg.textContent = t; }
    function clearMsg() { msg.className = "msg"; msg.textContent = ""; }

    function buildSummary() {
      sum.replaceChildren();
      var np = window.darNormalizePhone ? window.darNormalizePhone(phone.value) : "";
      [["الاسم", name.value.trim(), false], ["رقم الواتساب", np || phone.value.trim(), true],
       ["البرنامج", program.value, false], ["ملاحظات", notes.value.trim() || "—", false]].forEach(function (r) {
        var row = el("div"); var k = el("span", "", r[0]); var v = el("b", "", r[1]);
        if (r[2]) v.dir = "ltr";
        row.append(k, v); sum.append(row);
      });
    }

    function go(n) {
      step = n;
      [s1, s2, s3].forEach(function (s, i) { s.hidden = (i + 1) !== n; });
      dots.forEach(function (d, i) { d.classList.toggle("done", i + 1 < n); d.classList.toggle("on", i + 1 === n); });
      fill.style.width = "calc(" + (n - 1) + " * 34%)";
      prev.hidden = n === 1;
      next.hidden = n === 3;
      if (n === 3) buildSummary();
      live.textContent = "الخطوة " + n + " من 3: " + LABELS[n - 1];
      var first = [name, program, btn][n - 1];
      if (first && n !== 3) { try { first.focus({ preventScroll: true }); } catch (e) {} }
    }

    function validate(n) {
      if (n === 1) {
        if (name.value.trim().length < 2) { showMsg("اكتب الاسم الكامل."); name.focus(); return false; }
        var np = window.darNormalizePhone ? window.darNormalizePhone(phone.value) : (phone.value.trim().length >= 7 ? phone.value.trim() : "");
        if (!np) { showMsg(window.darPhoneHint || "اكتب رقم واتساب صحيحًا."); phone.focus(); return false; }
        phone.value = np;
      }
      return true;
    }

    next.onclick = function () { clearMsg(); if (validate(step)) go(step + 1); };
    prev.onclick = function () { clearMsg(); go(step - 1); };
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && step < 3) { e.preventDefault(); next.onclick(); }
    });
    form.addEventListener("reset", function () { setTimeout(function () { go(1); }, 0); });
    // بعد نجاح الإرسال (تظهر رسالة النجاح) نعود للخطوة الأولى مع إبقاء الرسالة ظاهرة
    new MutationObserver(function () {
      if (msg.classList.contains("ok") && step === 3) setTimeout(function () { go(1); }, 500);
    }).observe(msg, { attributes: true, attributeFilter: ["class"] });
    go(1);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
