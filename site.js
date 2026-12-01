/* Coach Ty Alexander — site interactions
   Footer year, mobile menu, Road to Miami ruler, mobile apply bar. */
(function () {
  'use strict';

  // Where did this visitor come from? Saved once per visit, sent with any form.
  try {
    var q = new URLSearchParams(location.search);
    var src = q.get('src') || q.get('utm_source');
    var ss = window.sessionStorage;
    if (!ss.getItem('ty_src')) {
      var ref = '';
      try { if (document.referrer) { var rh = new URL(document.referrer).hostname; if (rh !== location.hostname) ref = rh; } } catch (e) {}
      ss.setItem('ty_src', src || ref || 'direct');
      ss.setItem('ty_land', location.pathname);
    } else if (src) { ss.setItem('ty_src', src); }
    var fill = function () {
      document.querySelectorAll('input[name="source"]').forEach(function (i) { i.value = ss.getItem('ty_src') || ''; });
      document.querySelectorAll('input[name="landing"]').forEach(function (i) { i.value = ss.getItem('ty_land') || ''; });
    };
    fill();
    document.addEventListener('submit', fill, true);
  } catch (e) {}

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // Mobile menu (full-screen sheet)
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('mobileMenu');
  if (toggle && menu) {
    var setOpen = function (open) {
      menu.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', function () {
      setOpen(!menu.classList.contains('open'));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && menu.classList.contains('open')) setOpen(false);
    });
  }

  // Road to Miami ruler: 20 weekly ticks, Mon Nov 9 2026 to Mar 28 2027.
  // The HTML ships a static week-1 state; this sets the real week.
  var rulers = document.querySelectorAll('[data-ruler]');
  if (rulers.length) {
    var WEEKS = 20;
    var days = Math.floor((Date.now() - new Date(2026, 10, 9).getTime()) / 864e5);
    var week = days < 0 ? 0 : Math.min(WEEKS, Math.floor(days / 7) + 1);
    var text = week === 0 ? 'Starts November 9' : 'Week ' + week + ' of ' + WEEKS;
    rulers.forEach(function (r) {
      var ticks = r.querySelectorAll('.ruler-ticks i:not(.end)');
      for (var i = 0; i < ticks.length; i++) {
        ticks[i].className = i < week - 1 ? 'done' : (i === week - 1 ? 'now' : '');
        ticks[i].style.setProperty('--n', i);
      }
      r.style.setProperty('--step', Math.round(600 / Math.max(week, 1)) + 'ms');
      var label = r.querySelector('.ruler-week');
      if (label) label.textContent = text;
      r.setAttribute('aria-label', 'Road to Miami: ' + (week === 0 ? 'training starts November 9' : 'week ' + week + ' of ' + WEEKS) + '. Miami is March 28. Not registered yet.');
    });
  }

  // Book bar bottom sheet (phones): pick a pack without leaving the page.
  var sheetEl = document.getElementById('mSheet');
  if (sheetEl) {
    var opener = document.querySelector('[data-sheet-open]'), panel = sheetEl.querySelector('.m-sheet-panel');
    var openSheet = function () { sheetEl.hidden = false; requestAnimationFrame(function () { sheetEl.classList.add('open'); }); document.documentElement.classList.add('sheet-lock'); if (opener) opener.setAttribute('aria-expanded', 'true'); var first = sheetEl.querySelector('.m-pack'); if (first) first.focus({ preventScroll: true }); };
    var closeSheet = function () { sheetEl.classList.remove('open'); document.documentElement.classList.remove('sheet-lock'); if (opener) { opener.setAttribute('aria-expanded', 'false'); opener.focus({ preventScroll: true }); } setTimeout(function () { if (!sheetEl.classList.contains('open')) sheetEl.hidden = true; }, 260); };
    document.querySelectorAll('[data-sheet-open]').forEach(function (b) { b.addEventListener('click', openSheet); });
    sheetEl.querySelectorAll('[data-sheet-close]').forEach(function (b) { b.addEventListener('click', closeSheet); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheetEl.hidden) closeSheet(); });
    var y0 = null;
    panel.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener('touchmove', function (e) { if (y0 === null) return; var dy = e.touches[0].clientY - y0; if (dy > 0) panel.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    panel.addEventListener('touchend', function (e) { if (y0 === null) return; var dy = e.changedTouches[0].clientY - y0; panel.style.transform = ''; y0 = null; if (dy > 80) closeSheet(); });
  }

  // Text Ty links open with a starter message that fits the page.
  try {
    var pth = location.pathname;
    var topic = /strength|personal-trainer/.test(pth) ? 'strength training for myself' : (/baseline/.test(pth) ? 'the free movement check' : 'basketball training for my player');
    var body = encodeURIComponent('Hi Coach Ty, I have a question about ' + topic + '.');
    document.querySelectorAll('a[href="sms:+17273006573"]').forEach(function (a) { a.href = 'sms:+17273006573?&body=' + body; });
  } catch (e) {}

  // Mobile apply bar: appears once the page's top section has scrolled out.
  var bar = document.querySelector('.sticky-cta');
  if (bar) {
    var hero = document.querySelector('[data-hero]');
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        bar.classList.toggle('show', !entries[0].isIntersecting);
      }).observe(hero);
    } else {
      bar.classList.add('show');
    }
  }
})();
