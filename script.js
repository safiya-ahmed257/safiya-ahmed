(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.section'));
  var aside = document.getElementById('aside');
  var scrim = document.getElementById('scrim');
  var toggler = document.getElementById('nav-toggler');

  /* ---------- Mobile sidebar ---------- */
  function setAside(open) {
    aside.classList.toggle('open', open);
    scrim.classList.toggle('open', open);
    toggler.setAttribute('aria-expanded', String(open));
    toggler.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggler.addEventListener('click', function () { setAside(!aside.classList.contains('open')); });
  scrim.addEventListener('click', function () { setAside(false); });

  /* ---------- Sections: only the open one is visible ---------- */
  var pendingTimer = null;
  var pendingSwap = null;

  function finishPending() {
    if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
    if (pendingSwap) { pendingSwap(); pendingSwap = null; }
  }

  function show(id, opts) {
    opts = opts || {};
    finishPending();

    var target = null;
    panels.forEach(function (p) { if (p.id === id) target = p; });
    if (!target) target = panels[0];

    var current = null;
    panels.forEach(function (p) { if (!p.hidden) current = p; });

    tabs.forEach(function (t) {
      var on = t.getAttribute('data-target') === target.id;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });

    if (opts.updateHash !== false) history.replaceState(null, '', '#' + target.id);
    if (current === target) return;

    function swap() {
      panels.forEach(function (p) { p.hidden = p !== target; p.classList.remove('leaving'); });
      if (opts.scrollTop !== false) window.scrollTo(0, 0);
    }

    if (current && !reduce && !opts.instant) {
      current.classList.add('leaving');
      pendingSwap = swap;
      pendingTimer = setTimeout(finishPending, 300);
    } else {
      swap();
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      show(tab.getAttribute('data-target'));
      setAside(false);
    });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.focus(); show(next.getAttribute('data-target')); }
    });
  });

  document.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function () { show(el.getAttribute('data-goto')); setAside(false); });
  });

  window.addEventListener('hashchange', function () {
    show(location.hash.replace('#', ''), { updateHash: false });
  });

  show(location.hash.replace('#', '') || 'home', { instant: true, scrollTop: false, updateHash: !!location.hash });

  /* ---------- Theme colours + day/night ---------- */
  var switcher = document.getElementById('style-switcher');
  var gear = document.getElementById('style-gear');
  var colorButtons = Array.prototype.slice.call(document.querySelectorAll('.color'));
  var modeToggle = document.getElementById('theme-toggle');

  function setSwitcher(open) {
    switcher.classList.toggle('open', open);
    gear.setAttribute('aria-expanded', String(open));
    gear.setAttribute('aria-label', open ? 'Close theme settings' : 'Open theme settings');
  }
  gear.addEventListener('click', function (e) { e.stopPropagation(); setSwitcher(!switcher.classList.contains('open')); });
  document.addEventListener('click', function (e) {
    if (!switcher.contains(e.target)) setSwitcher(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setSwitcher(false); setAside(false); }
  });

  function markColor(color) {
    colorButtons.forEach(function (b) {
      var on = b.getAttribute('data-color').toLowerCase() === color.toLowerCase();
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  var savedColor = null;
  try { savedColor = localStorage.getItem('accent'); } catch (e) {}
  markColor(savedColor || '#E8213F');

  colorButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-color');
      root.style.setProperty('--accent', c);
      markColor(c);
      try { localStorage.setItem('accent', c); } catch (e) {}
    });
  });

  var modeLabel = document.getElementById('mode-label');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var isDark = theme === 'dark';
    modeToggle.setAttribute('aria-checked', String(isDark));
    if (modeLabel) modeLabel.textContent = isDark ? 'Day mode' : 'Night mode';
  }
  applyTheme(root.getAttribute('data-theme') || 'light');
  modeToggle.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ---------- Typing headline ---------- */
  var typingEl = document.getElementById('typing');
  var words = ['Assistant Merchandiser', 'Clothing & Textile Postgraduate', 'Sampling Coordinator'];
  if (typingEl && !reduce) {
    var w = 0, c = 0, deleting = false;
    (function tick() {
      var word = words[w];
      typingEl.textContent = word.slice(0, c);
      var delay = deleting ? 45 : 95;
      if (!deleting && c === word.length) { deleting = true; delay = 1500; }
      else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
      else { c += deleting ? -1 : 1; }
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Contact form: opens the visitor's email app ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var body = d.get('message') + '\n\nFrom: ' + d.get('name') + ' (' + d.get('email') + ')';
      location.href = 'mailto:punno119@gmail.com?subject=' + encodeURIComponent(d.get('subject')) +
        '&body=' + encodeURIComponent(body);
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
