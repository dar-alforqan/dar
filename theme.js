/* theme.js — الوضع النهاري/الليلي لكل صفحات دار الفرقان
   - الافتراضي: تلقائي حسب نظام الجهاز، ويتغيّر فورًا لو النظام اتغيّر.
   - زر "ليلي/نهاري" يثبّت اختيارًا يدويًا يتشاركه كل الصفحات.
   - لو اخترت نفس وضع النظام، يرجع للوضع التلقائي.
   لازم يتحمّل أول سطر داخل <body> عشان مايحصلش وميض. */
(function () {
  var KEY = "dar-theme-override";
  var mq = window.matchMedia("(prefers-color-scheme: dark)");

  try { localStorage.removeItem("theme"); } catch (e) {} // قيمة قديمة كانت بتثبّت الوضع للأبد

  function saved() {
    try { var v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : null; }
    catch (e) { return null; }
  }
  function system() { return mq.matches ? "dark" : "light"; }
  function current() { return saved() || system(); }

  function label() {
    var btn = document.getElementById("themeToggle");
    if (!btn) return;
    var MOON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7z"/></svg>';
    var SUN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M5.4 18.6l1.7-1.7M16.9 7.1l1.7-1.7" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
    btn.innerHTML = current() === "dark" ? SUN + "<span>نهاري</span>" : MOON + "<span>ليلي</span>";
  }
  function apply() {
    var t = current();
    if (document.body) document.body.classList.toggle("dark-mode", t === "dark");
    document.documentElement.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "dark" ? "#160709" : "#3A181E");
    label();
  }

  apply();
  document.addEventListener("DOMContentLoaded", apply);
  window.addEventListener("pageshow", apply);          // الرجوع من الكاش
  window.addEventListener("storage", function (e) {    // تبويب تاني غيّر الوضع
    if (e.key === KEY) apply();
  });
  var onSys = function () { if (!saved()) apply(); };  // النظام اتغيّر
  if (mq.addEventListener) mq.addEventListener("change", onSys);
  else if (mq.addListener) mq.addListener(onSys);

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("#themeToggle");
    if (!btn) return;
    var next = current() === "dark" ? "light" : "dark";
    try {
      if (next === system()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch (err) {}
    apply();
  });

  /* ===== حجم الخط لكل الصفحات ===== */
  var FKEY = "dar-font-scale", LEVELS = [85, 100, 115, 130, 150];
  function fIdx() {
    try { var v = parseInt(localStorage.getItem(FKEY), 10); var i = LEVELS.indexOf(v); return i < 0 ? 1 : i; }
    catch (e) { return 1; }
  }
  function fApply() {
    var i = fIdx();
    document.documentElement.style.fontSize = LEVELS[i] + "%";
    var d = document.getElementById("fontDec"), n = document.getElementById("fontInc");
    if (d) d.disabled = i === 0;
    if (n) n.disabled = i === LEVELS.length - 1;
  }
  function fSet(i) {
    i = Math.max(0, Math.min(LEVELS.length - 1, i));
    try { if (i === 1) localStorage.removeItem(FKEY); else localStorage.setItem(FKEY, String(LEVELS[i])); } catch (e) {}
    fApply();
  }
  function fBuild() {
    var tg = document.getElementById("themeToggle");
    if (!tg || document.getElementById("fontDec")) return fApply();
    // الوضع + الخط + الأرقام في كبسولة واحدة متناسقة
    var grp = document.createElement("div");
    grp.className = "ctl-group";
    grp.setAttribute("role", "group");
    grp.setAttribute("aria-label", "خيارات العرض");
    tg.parentNode.insertBefore(grp, tg);
    tg.classList.add("ctl-btn");
    grp.appendChild(tg);
    var wrap = document.createElement("span");
    wrap.className = "font-ctl";
    grp.appendChild(wrap);
    function mk(id, html, label) {
      var b = document.createElement("button");
      b.id = id; b.type = "button"; b.className = "ctl-btn";
      b.setAttribute("aria-label", label); b.innerHTML = html;
      return b;
    }
    wrap.appendChild(mk("fontDec", '<span class="fa-g s">أ</span>', "تصغير الخط"));
    wrap.appendChild(mk("fontInc", '<span class="fa-g l">أ</span>', "تكبير الخط"));
    if (window.darDigits) {
      var db = mk("digitsBtn", "", "تبديل شكل الأرقام بين ١٢٣ و 123");
      wrap.appendChild(db);
      db.addEventListener("click", function () { window.darDigits.toggle(); });
      window.darDigits.label();
    }
    document.getElementById("fontDec").addEventListener("click", function () { fSet(fIdx() - 1); });
    document.getElementById("fontInc").addEventListener("click", function () { fSet(fIdx() + 1); });
    fApply();
  }
  fApply();
  document.addEventListener("DOMContentLoaded", fBuild);
  window.addEventListener("pageshow", fApply);
  window.addEventListener("storage", function (e) { if (e.key === FKEY) fApply(); });

  /* ===== إصلاح مدة التسجيلات الصوتية ===== */
  // تسجيلات المتصفح (webm) تُعرض أحيانًا بمدة غير محدودة ولا يمكن التقديم فيها؛ هذا يحسب المدة الحقيقية.
  document.addEventListener("loadedmetadata", function (e) {
    var a = e.target;
    if (!a || a.tagName !== "AUDIO" || a.duration !== Infinity) return;
    var onTime = function () {
      a.removeEventListener("timeupdate", onTime);
      a.currentTime = 0;
    };
    a.addEventListener("timeupdate", onTime);
    a.currentTime = 1e101;
  }, true);

  /* ===== شريط التنقل السفلي (يظهر على الموبايل فقط عبر CSS) ===== */
  document.addEventListener("DOMContentLoaded", function () {
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (page === "admin.html" || document.querySelector(".bnav")) return;
    // أيقونات مرسومة بأسلوب تطبيقات الآيفون: مفرّغة عادةً وممتلئة للصفحة الحالية
    var ICONS = {
      home: ['<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>'],
      book: ['<path d="M12 6.5C10 5 7 4.6 3.5 5v13.500c3.5-.4 6.5 0 8.5 1.500 2-1.500 5-1.900 8.500-1.500V5C17 4.600 14 5 12 6.500z"/>', '<path d="M12 6.500V20"/>'],
      photo: ['<rect x="3.500" y="4.500" width="17" height="15" rx="3.500"/>', '<path d="m6 17 4.500-5 3.500 3.500 2-2 3 3.500"/>'],
      user: ['<circle cx="12" cy="8" r="4"/>', '<path d="M4.500 20c.6-4 3.700-6 7.500-6s6.900 2 7.500 6z"/>']
    };
    var items = [
      ["index.html", "home", "الرئيسية"],
      ["library.html", "book", "المكتبة"],
      ["gallery.html", "photo", "المعرض"],
      ["account.html", "user", "حسابي"]
    ];
    var here = items.map(function (x) { return x[0]; }).indexOf(page);
    var nav = document.createElement("nav");
    nav.className = "bnav";
    nav.setAttribute("aria-label", "التنقل السريع");
    items.forEach(function (it, i) {
      var a = document.createElement("a");
      a.href = it[0];
      if (i === here) { a.className = "active"; a.setAttribute("aria-current", "page"); }
      a.innerHTML = (i === here ? '<b class="bnav-pill" aria-hidden="true"></b>' : "") +
        '<svg class="ic-' + it[1] + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[it[1]].join("") + "</svg><span>" + it[2] + "</span>";
      // اتجاه حركة الصفحة التالية (من اليمين لليسار حسب ترتيب التبويبات)
      a.addEventListener("click", function (e) {
        if (i === here) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
        try { if (here > -1) sessionStorage.setItem("dar-nav", i > here ? "fwd" : "back"); } catch (x) {}
      });
      nav.appendChild(a);
    });
    document.body.appendChild(nav);
    document.body.classList.add("has-bnav");
  });

  /* ===== حماية النماذج من السبام والروبوتات =====
     1) حقل مخفي لا يراه الإنسان (الروبوتات تملؤه)  2) فاصل قصير بعد فتح الصفحة  3) فاصل بين الإرسالات */
  window.darGuard = {
    attach: function (form) {
      if (!form || form.dataset.guard) return;
      form.dataset.guard = "1";
      form.dataset.t0 = String(Date.now());
      var hp = document.createElement("input");
      hp.type = "text"; hp.name = "hp_confirm_email"; hp.tabIndex = -1;
      hp.autocomplete = "off"; hp.className = "hp-field";
      hp.setAttribute("aria-hidden", "true");
      form.appendChild(hp);
    },
    // يرجّع "" لو كل شيء سليم، أو رسالة خطأ، أو "__bot__" لو الحقل المخفي ممتلئ
    check: function (form, key, cooldownSec) {
      var hp = form && form.querySelector(".hp-field");
      if (hp && hp.value) return "__bot__";
      var t0 = form ? Number(form.dataset.t0 || 0) : 0;
      if (t0 && Date.now() - t0 < 2500) return "انتظر لحظة ثم أعد المحاولة.";
      if (key) {
        try {
          var last = Number(localStorage.getItem("dar-last-" + key) || 0);
          var wait = Math.ceil((last + cooldownSec * 1000 - Date.now()) / 1000);
          if (wait > 0) return "تم الإرسال قبل قليل. انتظر " + wait + " ثانية ثم أعد المحاولة.";
          localStorage.setItem("dar-last-" + key, String(Date.now()));
        } catch (e) {}
      }
      return "";
    }
  };

  /* ===== تنبيه انقطاع/عودة الاتصال بالإنترنت ===== */
  (function () {
    var bar = null, timer = null;
    function ensure() {
      if (bar) return bar;
      bar = document.createElement("div");
      bar.setAttribute("role", "status");
      bar.setAttribute("aria-live", "polite");
      document.body.appendChild(bar);
      return bar;
    }
    function show(msg, cls) {
      if (document.body.hasAttribute("data-no-offbar")) return;
      clearTimeout(timer);
      var b = ensure();
      b.className = "offbar " + cls;
      b.textContent = msg;
      void b.offsetWidth;
      b.classList.add("show");
    }
    function offline() { show("أنت غير متصل بالإنترنت — بعض الميزات لن تعمل حتى يعود الاتصال", "off"); }
    function online() {
      show("عاد الاتصال بالإنترنت", "on");
      timer = setTimeout(function () { if (bar) bar.classList.remove("show"); }, 2600);
    }
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    document.addEventListener("DOMContentLoaded", function () { if (!navigator.onLine) offline(); });
  })();

  /* ===== شكل الأرقام: إنجليزية 123 (الافتراضي) أو عربية ١٢٣ في كل الموقع ===== */
  (function () {
    if (/admin\.html$/i.test(location.pathname)) { window.darDigits = null; return; }
    var KEY = "dar-digits", AR = "٠١٢٣٤٥٦٧٨٩";
    var SKIP = "script,style,textarea,input,select,option,code,pre,noscript,svg,[dir='ltr'],[data-no-digits],.hp-field,.font-ctl,.annc-x";
    function mode() { try { return localStorage.getItem(KEY) === "ar" ? "ar" : "en"; } catch (e) { return "en"; } }
    function conv(s, m) {
      return m === "ar"
        ? s.replace(/[0-9]/g, function (d) { return AR.charAt(+d); })
        : s.replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); });
    }
    function fix(n, m) {
      if (!/[0-9٠-٩]/.test(n.nodeValue)) return;
      var p = n.parentElement;
      if (!p || p.closest(SKIP)) return;
      var v = conv(n.nodeValue, m);
      if (v !== n.nodeValue) n.nodeValue = v;
    }
    function walk(root, m) {
      if (root.nodeType === 3) { fix(root, m); return; }
      if (root.nodeType !== 1) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) fix(n, m);
    }
    function label() {
      var b = document.getElementById("digitsBtn");
      if (b) b.textContent = mode() === "ar" ? "123" : "١٢٣";
    }
    window.darDigits = {
      toggle: function () {
        var m = mode() === "ar" ? "en" : "ar";
        try { localStorage.setItem(KEY, m); } catch (e) {}
        walk(document.body, m); label();
      },
      label: label
    };
    function start() {
      walk(document.body, mode());
      new MutationObserver(function (muts) {
        var m = mode();
        muts.forEach(function (x) {
          if (x.type === "characterData") fix(x.target, m);
          else x.addedNodes.forEach(function (n) { walk(n, m); });
        });
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  })();

  /* ===== شريط تقدّم القراءة (يظهر في الصفحات الطويلة فقط) ===== */
  (function () {
    if (/admin\.html$/i.test(location.pathname)) return;
    var bar = null, fill = null, ticking = false;
    function build() {
      if (bar) return;
      bar = document.createElement("div"); bar.className = "rbar"; bar.setAttribute("aria-hidden", "true");
      fill = document.createElement("i"); bar.appendChild(fill); document.body.appendChild(bar);
    }
    function update() {
      ticking = false;
      var h = document.documentElement, max = h.scrollHeight - window.innerHeight;
      if (max < window.innerHeight * 1.5) { if (bar) bar.style.display = "none"; return; }
      build(); bar.style.display = "";
      var p = Math.min(1, Math.max(0, (window.pageYOffset || h.scrollTop) / max));
      fill.style.transform = "scaleX(" + p + ")";
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    window.addEventListener("load", req);
    document.addEventListener("DOMContentLoaded", req);
  })();

  /* ===== النوافذ كلوحات سفلية على الموبايل: السحب لتحت من الرأس يغلقها ===== */
  (function sheetDrag() {
    var mq = window.matchMedia("(max-width:720px)"), st = null;
    document.addEventListener("touchstart", function (e) {
      if (!mq.matches || !e.target.closest) return;
      var head = e.target.closest(".modal-head");
      if (!head) return;
      var box = head.closest(".modal-box");
      if (!box) return;
      st = { y: e.touches[0].clientY, box: box, dy: 0, t: Date.now() };
    }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      if (!st) return;
      var dy = Math.max(0, e.touches[0].clientY - st.y);
      st.dy = dy; st.box.style.transition = "none"; st.box.style.transform = "translateY(" + dy + "px)";
    }, { passive: true });
    document.addEventListener("touchend", function () {
      if (!st) return;
      var box = st.box, dy = st.dy, fast = Date.now() - st.t < 280 && dy > 50;
      box.style.transition = ""; box.style.transform = "";
      if (dy > 110 || fast) {
        var btn = box.querySelector(".modal-head button");
        if (btn) btn.click(); else if (box.closest(".modal")) box.closest(".modal").classList.remove("open");
      }
      st = null;
    }, { passive: true });
  })();
})();
