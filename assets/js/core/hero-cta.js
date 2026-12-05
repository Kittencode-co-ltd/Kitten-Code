/**
 * KITTEN CODE — the two hero buttons (home page only).
 *
 * - The labels "decode" from code glyphs into the words when the buttons arrive and on hover,
 *   the same idea as the hero title.
 * - A soft light follows the pointer inside each button, and the button leans a few pixels
 *   towards it (mouse and trackpad only).
 * Everything resolves to the current translation, and nothing runs for reduced motion or crawlers.
 */
(function () {
  'use strict';

  var btns = document.querySelectorAll('.hero-ctas .minimal-tech-btn, .hero-ctas .hero-mail-btn');
  if (!btns.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isBot = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|embedly/i.test(navigator.userAgent || '');
  if (reduce || isBot) return;

  var GLYPHS = '<>/{}[]=+*#_01';
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function graphemes(s) {
    if (window.Intl && Intl.Segmenter) {
      return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), function (x) { return x.segment; });
    }
    return Array.from(s);
  }

  function decode(label) {
    if (label._kcRun) return;
    var full = label.textContent;
    var chars = graphemes(full);
    var total = chars.length, frame = 0, perChar = 2.2, lead = 6;
    label._kcRun = true;
    label.style.width = label.getBoundingClientRect().width + 'px';
    label.classList.add('is-decoding');
    var last = full;
    function stop() { label.style.width = ''; label.classList.remove('is-decoding'); label._kcRun = false; }
    (function tick() {
      // the language was switched mid-way: i18n.js has written the new words, leave them
      if (label.textContent !== last) { stop(); return; }
      var done = Math.floor(Math.max(0, frame - lead) / perChar);
      var out = '';
      for (var i = 0; i < total; i++) {
        if (i < done || chars[i] === ' ') out += chars[i];
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      label.textContent = last = out;
      frame++;
      if (done < total) requestAnimationFrame(tick);
      else { label.textContent = full; stop(); }
    })();
  }

  btns.forEach(function (btn, n) {
    var label = btn.querySelector('[data-i18n]');
    // arrive: decode once the button has wiped in (CSS animation delay)
    setTimeout(function () { decode(label); }, 950 + n * 150);
    btn.addEventListener('mouseenter', function () { decode(label); });
    btn.addEventListener('focus', function () { decode(label); });

    if (!fine) return;
    btn.addEventListener('pointermove', function (e) {
      var r = btn.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      btn.style.setProperty('--mx', x + 'px');
      btn.style.setProperty('--my', y + 'px');
      btn.style.translate = ((x / r.width - 0.5) * 8).toFixed(1) + 'px ' + ((y / r.height - 0.5) * 6).toFixed(1) + 'px';
    });
    btn.addEventListener('pointerleave', function () { btn.style.translate = ''; });
  });
})();
