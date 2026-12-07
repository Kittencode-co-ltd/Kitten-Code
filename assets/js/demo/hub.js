/**
 * KITTEN CODE — live demo hub (demo/index.html).
 * Builds the filter row(s) (industry; system type if its row is present) from the cards' data-cats / data-ind,
 * combines them, and writes the "n min to try" label on each card.
 */
(function () {
  'use strict';
  var wrap = document.querySelector('[data-demo-filter]');
  if (!wrap) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.demo-card'));
  var TYPE_ORDER = ['pos', 'erp', 'crm', 'hrm', 'booking', 'iot', 'ai'];
  var IND_ORDER = ['food', 'retail', 'event', 'factory', 'health', 'office', 'home', 'stay', 'edu'];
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
    if (!row) return;
    var lab = row.querySelector('.demo-filter-l');
    if (lab && group === 'ind') wrap.insertBefore(lab, wrap.firstChild);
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
      afterPick(row, b);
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
      if (!row) return;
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
        var nm = document.createElement('span'); nm.textContent = label(g, v); b.appendChild(nm);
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
    if (sel) {
      sel.innerHTML = '';
      wrap.querySelectorAll('[data-group="ind"] button').forEach(function (b) {
        var o = document.createElement('option');
        o.value = b.getAttribute('data-v');
        o.textContent = b.firstChild.textContent + ' (' + b.lastChild.textContent + ')';
        o.selected = o.value === pick.ind;
        sel.appendChild(o);
      });
      sel.setAttribute('aria-label', t('demo.common.by_ind', 'Industry'));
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

  // Phones: the list becomes one dropdown.
  var sel = document.createElement('select');
  sel.className = 'demo-select form-select';
  wrap.appendChild(sel);
  sel.addEventListener('change', function () {
    pick.ind = sel.value;
    apply(true);
    var row = wrap.querySelector('[data-group="ind"]');
    afterPick(row, row.querySelector('button.is-on'));
  });

  var res = document.createElement('div');
  res.className = 'demo-result';
  res.setAttribute('aria-live', 'polite');
  res.innerHTML = '<p><b></b> <span></span></p><button type="button" hidden></button>';
  wrap.appendChild(res);
  res.querySelector('button').addEventListener('click', function () {
    pick.cats = 'all'; pick.ind = 'all'; apply(true);
    var row = wrap.querySelector('.demo-filter'); if (row) { row.scrollLeft = 0; afterPick(row, row.querySelector('button')); }
  });

  // Hero numbers: counted from the cards, so they stay right when demos are added or removed.
  function stats() {
    var seen = { ind: {}, cats: {} };
    cards.forEach(function (c) {
      ['ind', 'cats'].forEach(function (g) { (c.getAttribute('data-' + g) || '').split(/\s+/).forEach(function (v) { if (v) seen[g][v] = 1; }); });
    });
    var set = function (k, n) { var el = document.querySelector('[data-stat="' + k + '"]'); if (el) el.textContent = n; };
    set('demos', cards.length);
    set('ind', Object.keys(seen.ind).length);
    set('types', Object.keys(seen.cats).length);
  }
  // After a pick: keep the chosen chip in view, put the choice in the URL (?ind=…) so it can be shared,
  // and bring the cards into view if they are below the fold.
  function afterPick(row, b) {
    var r = row.getBoundingClientRect(), br = b.getBoundingClientRect();
    if (br.left < r.left || br.right > r.right) row.scrollLeft += br.left - r.left - (r.width - br.width) / 2;
    try {
      var u = new URL(location.href);
      ['ind', 'cats'].forEach(function (g) { if (pick[g] === 'all') u.searchParams.delete(g); else u.searchParams.set(g, pick[g]); });
      u.hash = '';
      history.replaceState(null, '', u.pathname + u.search);
    } catch (e) {}
    var grid = document.querySelector('.demo-grid');
    if (grid && grid.getBoundingClientRect().top > window.innerHeight * 0.55) {
      window.scrollTo({ top: grid.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
    }
    fade();
  }
  function fade() {
    wrap.querySelectorAll('.demo-filter').forEach(function (row) {
      row.classList.toggle('at-end', row.scrollLeft + row.clientWidth >= row.scrollWidth - 4);
    });
  }
  function stuck() {
    var top = parseFloat(getComputedStyle(wrap).top) || 0;
    wrap.classList.toggle('is-stuck', wrap.getBoundingClientRect().top <= top + 1 && window.scrollY > 0);
  }

  // Thai has no spaces between words, so the browser may break the headline mid-phrase.
  // Keep each space-separated phrase on one line (very narrow phones keep the normal break).
  function headline() {
    var h = document.querySelector('.demo-hero .demo-h1');
    if (!h) return;
    var txt = h.textContent;
    if ((document.documentElement.lang || '').indexOf('th') !== 0 || window.innerWidth < 360) { if (h.children.length) h.textContent = txt; return; }
    h.innerHTML = '';
    txt.split(' ').forEach(function (w, i) {
      if (i) h.appendChild(document.createTextNode(' '));
      var sp = document.createElement('span'); sp.style.whiteSpace = 'nowrap'; sp.textContent = w; h.appendChild(sp);
    });
  }

  stats();
  headline();
  window.addEventListener('resize', headline);
  build('cats', TYPE_ORDER);
  build('ind', IND_ORDER);
  // Start from ?ind=… / ?cats=… when the link carries one we know.
  try {
    var q = new URLSearchParams(location.search);
    ['ind', 'cats'].forEach(function (g) {
      var v = q.get(g);
      if (v && wrap.querySelector('[data-group="' + g + '"] button[data-v="' + v + '"]')) pick[g] = v;
    });
  } catch (e) {}
  apply(false);
  wrap.querySelectorAll('.demo-filter').forEach(function (row) { row.addEventListener('scroll', fade, { passive: true }); });
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; stuck(); });
  }, { passive: true });
  window.addEventListener('resize', fade);
  stuck(); fade();
  // Opened with ?ind=…: show that tile even when the row scrolls sideways (phones).
  var onRow = wrap.querySelector('.demo-filter'), onBtn = onRow && onRow.querySelector('button.is-on');
  if (onBtn && onBtn.getAttribute('data-v') !== 'all') onRow.scrollLeft = onBtn.offsetLeft - onRow.offsetLeft - 12;
  times();
  document.addEventListener('kc:langchange', function () { apply(false); times(); headline(); });
})();
