/* Accessibility toolbar (נגישות). Plain JS, no dependencies.
   Choices are kept only in this browser (localStorage key "pp-a11y") and are never sent anywhere. */
(function () {
  'use strict';
  var KEY = 'pp-a11y';
  var root = document.documentElement;
  var he = (root.getAttribute('lang') || '').toLowerCase().indexOf('he') === 0;

  var T = he ? {
    open: 'תפריט נגישות', title: 'נגישות', note: 'ההגדרות נשמרות בדפדפן זה בלבד.',
    bigger: 'הגדל טקסט', smaller: 'הקטן טקסט', size: 'גודל טקסט',
    contrast: 'ניגודיות גבוהה (כהה)', lightcontrast: 'ניגודיות גבוהה (בהיר)', gray: 'גווני אפור',
    underline: 'הדגשת קישורים', headings: 'הדגשת כותרות', readable: 'גופן קריא',
    bigcursor: 'סמן גדול', nomotion: 'עצירת אנימציות', reset: 'איפוס הגדרות', close: 'סגירה',
    statement: 'הצהרת נגישות', on: 'פעיל', off: 'כבוי'
  } : {
    open: 'Accessibility menu', title: 'Accessibility', note: 'Settings are saved in this browser only.',
    bigger: 'Larger text', smaller: 'Smaller text', size: 'Text size',
    contrast: 'High contrast (dark)', lightcontrast: 'High contrast (light)', gray: 'Grayscale',
    underline: 'Underline links', headings: 'Highlight headings', readable: 'Readable font',
    bigcursor: 'Large cursor', nomotion: 'Stop animations', reset: 'Reset settings', close: 'Close',
    statement: 'Accessibility statement', on: 'on', off: 'off'
  };

  // toggle id -> html class
  var TOGGLES = [
    ['contrast', 'a11y-contrast'], ['lightcontrast', 'a11y-lightcontrast'], ['gray', 'a11y-gray'],
    ['underline', 'a11y-underline'], ['headings', 'a11y-headings'], ['readable', 'a11y-readable'],
    ['bigcursor', 'a11y-bigcursor'], ['nomotion', 'a11y-nomotion']
  ];
  var SIZES = [100, 115, 130, 150];
  var state = { size: 0, on: {} };

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (typeof s.size === 'number' && s.size >= 0 && s.size < SIZES.length) state.size = s.size;
      if (s.on && typeof s.on === 'object') state.on = s.on;
    } catch (e) { /* storage blocked or corrupt: start from defaults */ }
    // Respect the system setting on first visit.
    if (!localStorage.getItem(KEY) && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.on.nomotion = true;
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function apply() {
    root.style.fontSize = SIZES[state.size] === 100 ? '' : SIZES[state.size] + '%';
    TOGGLES.forEach(function (t) { root.classList.toggle(t[1], !!state.on[t[0]]); });
  }

  load();
  apply();

  function build() {
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'a11y-fab';
    fab.setAttribute('aria-label', T.open);
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'a11y-panel');
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm8 6.5v2c-2.2 0-4.2-.3-5.5-.6v3.1l2.7 7.5-1.9.7-2.6-6.8h-1.4l-2.6 6.8-1.9-.7 2.7-7.5v-3.1C8.2 10.2 6.2 10.5 4 10.5v-2c3 0 5.7-.5 7-.5h2c1.3 0 4 .5 7 .5z"/></svg>';

    var panel = document.createElement('div');
    panel.id = 'a11y-panel';
    panel.className = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', T.title);
    panel.hidden = true;

    var h = document.createElement('h2');
    h.textContent = T.title;
    var note = document.createElement('p');
    note.className = 'a11y-note';
    note.textContent = T.note;
    panel.appendChild(h);
    panel.appendChild(note);

    // text size row
    var sizeRow = document.createElement('div');
    sizeRow.className = 'a11y-row';
    sizeRow.setAttribute('role', 'group');
    sizeRow.setAttribute('aria-label', T.size);
    var smaller = optButton(T.smaller + ' (A−)');
    var bigger = optButton(T.bigger + ' (A+)');
    smaller.addEventListener('click', function () { state.size = Math.max(0, state.size - 1); update(); });
    bigger.addEventListener('click', function () { state.size = Math.min(SIZES.length - 1, state.size + 1); update(); });
    sizeRow.appendChild(smaller);
    sizeRow.appendChild(bigger);
    panel.appendChild(sizeRow);
    var sizeLive = document.createElement('span');
    sizeLive.className = 'sr-only';
    sizeLive.setAttribute('role', 'status');
    panel.appendChild(sizeLive);

    var grid = document.createElement('div');
    grid.className = 'a11y-grid';
    grid.style.marginTop = '8px';
    var buttons = {};
    TOGGLES.forEach(function (t) {
      var b = optButton(T[t[0]]);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        var turnOn = !state.on[t[0]];
        // the two contrast modes and grayscale exclude each other
        if (turnOn && t[0] === 'contrast') { state.on.lightcontrast = false; }
        if (turnOn && t[0] === 'lightcontrast') { state.on.contrast = false; }
        state.on[t[0]] = turnOn;
        update();
      });
      buttons[t[0]] = b;
      grid.appendChild(b);
    });
    panel.appendChild(grid);

    var row2 = document.createElement('div');
    row2.className = 'a11y-row';
    var reset = optButton(T.reset);
    reset.addEventListener('click', function () { state = { size: 0, on: {} }; update(); });
    var close = optButton(T.close);
    close.addEventListener('click', function () { setOpen(false, true); });
    row2.appendChild(reset);
    row2.appendChild(close);
    panel.appendChild(row2);

    var links = document.createElement('p');
    links.className = 'a11y-links';
    var a = document.createElement('a');
    a.href = he ? 'accessibility-he.html' : 'accessibility.html';
    a.textContent = T.statement;
    links.appendChild(a);
    panel.appendChild(links);

    function optButton(text) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'a11y-opt';
      b.textContent = text;
      return b;
    }

    function update() {
      apply();
      save();
      TOGGLES.forEach(function (t) { buttons[t[0]].setAttribute('aria-pressed', state.on[t[0]] ? 'true' : 'false'); });
      smaller.disabled = state.size === 0;
      bigger.disabled = state.size === SIZES.length - 1;
      sizeLive.textContent = T.size + ': ' + SIZES[state.size] + '%';
    }

    function setOpen(open, returnFocus) {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { (panel.querySelector('button:not([disabled])') || panel).focus(); }
      else if (returnFocus) { fab.focus(); }
    }

    fab.addEventListener('click', function () { setOpen(panel.hidden, true); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { setOpen(false, true); }
    });
    // Close when focus or a click leaves the widget.
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !fab.contains(e.target)) { setOpen(false, false); }
    });
    panel.addEventListener('focusout', function (e) {
      if (!panel.hidden && e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== fab) { setOpen(false, false); }
    });

    document.body.appendChild(panel);
    document.body.appendChild(fab);
    update();
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', build); } else { build(); }
})();
