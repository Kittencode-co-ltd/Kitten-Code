/**
 * KITTEN CODE — live demo hub (demo/index.html).
 * Builds two filter rows (system type and industry) from the cards' data-cats / data-ind,
 * combines them, and writes the "n min to try" label on each card.
 */
(function () {
  'use strict';
  var wrap = document.querySelector('[data-demo-filter]');
  if (!wrap) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.demo-card'));
  var TYPE_ORDER = ['pos', 'erp', 'crm', 'hrm', 'booking', 'iot', 'ai'];
  var IND_ORDER = ['food', 'retail', 'event', 'factory', 'health', 'office', 'home', 'edu'];
  var pick = { cats: 'all', ind: 'all' };

  function t(k, fb) {
    var v = window.KCi18n && window.KCi18n.t ? window.KCi18n.t(k) : null;
    return v && v !== k ? v : fb;
  }
  function has(card, group, v) {
    return v === 'all' || (' ' + (card.getAttribute('data-' + group) || '') + ' ').indexOf(' ' + v + ' ') !== -1;
  }
  function label(group, v) {
    if (v === 'all') return t('demo.common.all', 'All');
    if (group === 'cats') return v === 'booking' || v === 'iot' ? t('demo.cat.' + v, v) : v.toUpperCase();
    return t('demo.ind.' + v, v);
  }

  function build(group, order) {
    var row = wrap.querySelector('[data-group="' + group + '"]');
    var seen = {};
    cards.forEach(function (c) { (c.getAttribute('data-' + group) || '').split(/\s+/).forEach(function (v) { if (v) seen[v] = 1; }); });
    ['all'].concat(order.filter(function (v) { return seen[v]; })).forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-v', v);
      row.appendChild(b);
    });
    row.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]');
      if (!b) return;
      pick[group] = b.getAttribute('data-v');
      apply(true);
    });
  }

  function apply(animate) {
    var n = 0;
    cards.forEach(function (c) {
      var show = has(c, 'cats', pick.cats) && has(c, 'ind', pick.ind);
      c.hidden = !show;
      if (show && animate) { c.style.setProperty('--i', n); c.classList.remove('is-shown'); void c.offsetWidth; c.classList.add('is-shown'); }
      if (show) n++;
    });
    ['cats', 'ind'].forEach(function (g) {
      var row = wrap.querySelector('[data-group="' + g + '"]');
      var other = g === 'cats' ? 'ind' : 'cats';
      row.setAttribute('aria-label', g === 'cats' ? t('demo.common.by_type', 'System') : t('demo.common.by_ind', 'Industry'));
      row.querySelectorAll('button').forEach(function (b) {
        var v = b.getAttribute('data-v');
        var count = cards.filter(function (c) { return has(c, g, v) && has(c, other, pick[other]); }).length;
        var on = pick[g] === v;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.disabled = !count && !on;
        b.innerHTML = '';
        b.appendChild(document.createTextNode(label(g, v) + ' '));
        var s = document.createElement('small'); s.textContent = count; b.appendChild(s);
      });
    });
    if (res) {
      res.querySelector('b').textContent = n;
      res.querySelector('span').textContent = t('demo.hub.count', 'systems');
      var clr = res.querySelector('button');
      clr.textContent = t('demo.common.clear', 'Clear filters');
      clr.hidden = pick.cats === 'all' && pick.ind === 'all';
    }
    var empty = document.querySelector('[data-demo-empty]');
    if (empty) empty.hidden = n > 0;
  }

  function times() {
    var tpl = t('demo.common.min_try', '{n} min to try');
    cards.forEach(function (c) {
      var m = c.getAttribute('data-min');
      if (!m) return;
      var el = c.querySelector('.demo-time');
      if (!el) {
        el = document.createElement('span');
        el.className = 'demo-time';
        el.innerHTML = '<i class="bi bi-stopwatch" aria-hidden="true"></i><span></span>';
        (c.querySelector('.demo-foot') || c.querySelector('.demo-tags')).appendChild(el);
      }
      el.lastChild.textContent = (c.querySelector('.demo-foot') ? t('demo.common.min', '{n} min') : tpl).replace('{n}', m);
    });
  }

  var res = document.createElement('div');
  res.className = 'demo-result';
  res.setAttribute('aria-live', 'polite');
  res.innerHTML = '<p><b></b> <span></span></p><button type="button" hidden></button>';
  wrap.appendChild(res);
  res.querySelector('button').addEventListener('click', function () { pick.cats = 'all'; pick.ind = 'all'; apply(true); });

  build('cats', TYPE_ORDER);
  build('ind', IND_ORDER);
  apply(false);
  times();
  document.addEventListener('kc:langchange', function () { apply(false); times(); });
})();
