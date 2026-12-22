/* ==========================================================================
   ICPC OTU Community — الحركة والتفاعل
   جافاسكريبت عادي، من غير أي مكتبة. كل جزء في دالة صغيرة عشان تعدّل بسهولة.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var html = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. شريط تقدم القراءة + حالة الهيدر ---------- */
  function initScroll() {
    var bar = doc.getElementById('progressBar');
    var nav = doc.getElementById('nav');
    var ticking = false;

    function update() {
      var h = doc.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      if (bar) bar.style.width = pct.toFixed(2) + '%';
      if (nav) nav.classList.toggle('scrolled', h.scrollTop > 12);
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* ---------- 2. قائمة الموبايل ---------- */
  function initMenu() {
    var burger = doc.getElementById('burger');
    var links = doc.getElementById('navLinks');
    if (!burger || !links) return;

    function setOpen(open) {
      links.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });

    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  /* ---------- 3. ظهور العناصر عند التمرير ---------- */
  function initReveal() {
    var items = doc.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduce) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  /* ---------- 4. الأرقام بتعد ---------- */
  function initCounters() {
    var nums = doc.querySelectorAll('[data-count]');
    if (!nums.length) return;

    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (reduce) { el.textContent = target; return; }
      var start = null;
      var dur = 1100;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---------- 5. تمييز القسم الحالي في القائمة ---------- */
  function initActiveSection() {
    var links = Array.prototype.slice.call(doc.querySelectorAll('.nav-links a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var sec = doc.getElementById(id);
      if (sec) map[id] = a;
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = map[entry.target.id];
        if (!a) return;
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('active'); });
          a.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(map).forEach(function (id) { io.observe(doc.getElementById(id)); });
  }

  /* ---------- 6. حاسبة الدرجات ----------
     الأساس 100 درجة: 6 شيتات × 10 + 4 كونتستات × 10، والبونص بيتزاد فوقهم. */
  var BASE = 100;
  var CALC_TEXT = {
    ar: { locked: 'لم تبلغ النصاب', unlocked: 'الشهادة مستحقة' },
    en: { locked: 'Below the threshold', unlocked: 'Certificate earned' }
  };

  function initCalc() {
    var sheets = doc.getElementById('cSheets');
    var contests = doc.getElementById('cContests');
    var bonus = doc.getElementById('cBonus');
    if (!sheets || !contests || !bonus) return;

    var outSheets = doc.getElementById('cSheetsOut');
    var outContests = doc.getElementById('cContestsOut');
    var outBonus = doc.getElementById('cBonusOut');
    var total = doc.getElementById('calcTotal');
    var pctEl = doc.getElementById('calcPct');
    var fill = doc.getElementById('calcFill');
    var badge = doc.getElementById('calcBadge');

    function render() {
      var s = parseInt(sheets.value, 10);
      var c = parseInt(contests.value, 10);
      var b = parseInt(bonus.value, 10);
      var points = s * 10 + c * 10 + b;
      var pct = Math.round((points / BASE) * 100);

      outSheets.textContent = s;
      outContests.textContent = c;
      outBonus.textContent = b;
      total.textContent = points;
      pctEl.textContent = pct + '%';
      fill.style.width = Math.min(pct, 100) + '%';

      var passed = points >= BASE / 2;
      badge.classList.toggle('on', passed);
      var lang = html.getAttribute('lang') === 'en' ? 'en' : 'ar';
      badge.textContent = CALC_TEXT[lang][passed ? 'unlocked' : 'locked'];
      if (passed) badge.removeAttribute('data-en'); else badge.setAttribute('data-en', CALC_TEXT.en.locked);
    }

    [sheets, contests, bonus].forEach(function (input) {
      input.addEventListener('input', render);
    });
    // الحاسبة بتعيد الحساب لو اللغة اتغيرت
    doc.addEventListener('langchange', render);
    render();
  }

  /* ---------- 7. تشيك ليست الطالب (بتتحفظ على الجهاز) ---------- */
  function initChecklist() {
    var list = doc.getElementById('checklist');
    if (!list) return;
    var boxes = Array.prototype.slice.call(list.querySelectorAll('input[type="checkbox"]'));
    var fill = doc.getElementById('checkFill');
    var count = doc.getElementById('checkCount');
    var KEY = 'icpc-otu-checklist';

    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { saved = {}; }

    function save() {
      var data = {};
      boxes.forEach(function (b) { data[b.getAttribute('data-key')] = b.checked; });
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* المتصفح مانع التخزين */ }
    }

    function render() {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      if (fill) fill.style.width = (done / boxes.length) * 100 + '%';
      if (count) count.textContent = done + ' / ' + boxes.length;
    }

    boxes.forEach(function (b) {
      var key = b.getAttribute('data-key');
      if (saved[key]) b.checked = true;
      b.addEventListener('change', function () { save(); render(); });
    });
    render();
  }

  /* ---------- 8. تبديل اللغة عربي / إنجليزي ---------- */
  function initLang() {
    var btn = doc.getElementById('langBtn');
    if (!btn) return;

    // نخزّن النص العربي الأصلي مرة واحدة
    var nodes = doc.querySelectorAll('[data-en]');
    nodes.forEach(function (el) { el.setAttribute('data-ar', el.textContent); });

    function apply(lang) {
      var en = lang === 'en';
      html.setAttribute('lang', en ? 'en' : 'ar');
      html.setAttribute('dir', en ? 'ltr' : 'rtl');
      nodes.forEach(function (el) {
        var text = en ? el.getAttribute('data-en') : el.getAttribute('data-ar');
        if (text !== null) el.textContent = text;
      });
      btn.textContent = en ? 'AR' : 'EN';
      btn.setAttribute('aria-label', en ? 'Switch to Arabic' : 'Switch to English');
      try { localStorage.setItem('icpc-otu-lang', lang); } catch (e) { /* ignore */ }
      doc.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
    }

    btn.addEventListener('click', function () {
      apply(html.getAttribute('lang') === 'en' ? 'ar' : 'en');
    });

    var saved = null;
    try { saved = localStorage.getItem('icpc-otu-lang'); } catch (e) { saved = null; }
    if (saved === 'en') apply('en');
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    initScroll();
    initMenu();
    initReveal();
    initCounters();
    initActiveSection();
    initLang();
    initCalc();
    initChecklist();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
