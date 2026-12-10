/* Language switch (EN / HE) and first-visit language detection. Plain JS, no dependencies.
   Every page exists as an English file and a Hebrew file (name-he.html) that link to each other with
   <link rel="alternate" hreflang>. The visitor's explicit choice (the EN/HE button) is kept only in this browser
   (localStorage key "pp-lang") and is never sent anywhere. */
(function () {
  'use strict';
  var KEY = 'pp-lang';
  var root = document.documentElement;
  var here = (root.getAttribute('lang') || 'en').toLowerCase().indexOf('he') === 0 ? 'he' : 'en';

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* ignore */ } }

  function browserWantsHebrew() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    var first = String(list[0] || '').toLowerCase();
    return first === 'he' || first.indexOf('he-') === 0 || first === 'iw' || first.indexOf('iw-') === 0;
  }

  function alternate(lang) {
    var l = document.querySelector('link[rel="alternate"][hreflang="' + lang + '"]');
    return l ? l.getAttribute('href') : null;
  }

  // First arrival on an English page: go to the Hebrew version when the visitor chose Hebrew earlier, or has never chosen
  // and the browser's preferred language is Hebrew. Anything else stays on the English default.
  if (here === 'en') {
    var pref = get();
    if (pref === 'he' || (!pref && browserWantsHebrew())) {
      var target = alternate('he');
      if (target) { location.replace(target + location.hash); return; }
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-set-lang]') : null;
    if (a) set(a.getAttribute('data-set-lang'));
  });
})();
