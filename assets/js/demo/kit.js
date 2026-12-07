/**
 * KITTEN CODE — shared toolkit for the live demo pages (demo/*.html, built by scripts/demo_pages.py).
 *
 * KCDemo.create({ key, seed, render, version }) wires up what every demo has:
 *   - state saved in this browser only (localStorage), with a Reset button
 *   - text from assets/i18n/<lang>.json under demo.<key>.*, re-rendered on kc:langchange
 *   - [data-act] click delegation inside the demo, [data-bind] inputs written into state
 *   - the "Try these" missions checklist and the closing "I want a system like this" panel
 *   - the phone / staff switch on small screens
 * Nothing is sent anywhere.
 */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function baht(n, dec) {
    return '฿' + Number(n).toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  }
  function num(n) { return Number(n).toLocaleString('en-US'); }

  // a QR-looking pattern for samples; random modules, not a scannable or payable code
  function fakeQR(seedStr, label) {
    var N = 29, c = 4, h = 2166136261;
    seedStr = String(seedStr);
    for (var i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619) >>> 0;
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }
    function finder(x, y) {
      return '<rect x="' + x * c + '" y="' + y * c + '" width="' + 7 * c + '" height="' + 7 * c + '" fill="#111"/>' +
        '<rect x="' + (x + 1) * c + '" y="' + (y + 1) * c + '" width="' + 5 * c + '" height="' + 5 * c + '" fill="#fff"/>' +
        '<rect x="' + (x + 2) * c + '" y="' + (y + 2) * c + '" width="' + 3 * c + '" height="' + 3 * c + '" fill="#111"/>';
    }
    var out = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var inF = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
      if (!inF && rnd() > 0.52) out += '<rect x="' + x * c + '" y="' + y * c + '" width="' + c + '" height="' + c + '" fill="#111"/>';
    }
    return '<svg viewBox="0 0 ' + N * c + ' ' + N * c + '" class="qd-qr" role="img" aria-label="' + esc(label || 'QR') + '">' +
      '<rect width="100%" height="100%" fill="#fff"/>' + out + finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7) + '</svg>';
  }

  function create(cfg) {
    var root = document.querySelector('[data-demo="' + cfg.key + '"]');
    if (!root) return null;
    var phone = root.querySelector('[data-demo-phone]');
    var konsole = root.querySelector('[data-demo-console]');
    var KEY = 'kc-demo-' + cfg.key + '-v' + (cfg.version || 1);
    var seen = {};
    var acts = cfg.actions || {};

    var ctx = {
      root: root, phone: phone, console: konsole, reduce: reduce,
      esc: esc, baht: baht, num: num, fakeQR: fakeQR,
      now: function () { return Date.now(); }
    };

    ctx.t = function (k, vars) {
      var full = k.indexOf('@') === 0 ? k.slice(1) : 'demo.' + cfg.key + '.' + k;
      var v = window.KCi18n && window.KCi18n.t ? window.KCi18n.t(full) : null;
      if (v == null) v = k;
      if (typeof v === 'string' && vars) Object.keys(vars).forEach(function (n) { v = v.split('{' + n + '}').join(vars[n]); });
      return v;
    };
    ctx.tx = function (k, vars) { return esc(ctx.t(k, vars)); };

    try { ctx.S = JSON.parse(localStorage.getItem(KEY)) || cfg.seed(ctx); } catch (e) { ctx.S = cfg.seed(ctx); }
    ctx.save = function () { try { localStorage.setItem(KEY, JSON.stringify(ctx.S)); } catch (e) { } };

    // ' is-fresh' the first time an id is drawn, so new rows can animate in once
    ctx.fresh = function (id) { if (seen[id]) return ''; seen[id] = 1; return ' is-fresh'; };

    ctx.bump = function (sel) {
      if (reduce) return;
      var el = root.querySelector(sel);
      if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    };

    // missions
    var mList = document.querySelectorAll('[data-demo-missions] li');
    var done = document.querySelector('[data-demo-done]');
    var hints = cfg.hints || {};
    function drawMissions(just) {
      var all = true, nextSet = false;
      mList.forEach(function (li) {
        var n = li.getAttribute('data-m');
        var ok = !!(ctx.S._done && ctx.S._done[n]);
        if (!ok) all = false;
        li.classList.toggle('is-done', ok);
        li.classList.toggle('is-next', !ok && !nextSet);
        if (!ok && !nextSet) nextSet = true;
        if (hints[n]) {
          var sb = li.querySelector('.qd-show');
          if (!sb) {
            sb = document.createElement('button');
            sb.type = 'button'; sb.className = 'qd-show'; sb.setAttribute('data-show', n);
            li.appendChild(sb);
          }
          sb.hidden = ok;
          sb.innerHTML = '<i class="bi bi-cursor" aria-hidden="true"></i> ' + esc(ctx.t('@demo.common.show_me'));
        }
        if (String(just) === n && !reduce) { li.classList.remove('pop'); void li.offsetWidth; li.classList.add('pop'); }
      });
      if (!done) return;
      if (all && mList.length && done.hidden) { done.hidden = false; requestAnimationFrame(function () { done.classList.add('is-in'); }); }
      if (!all) { done.hidden = true; done.classList.remove('is-in'); }
    }
    ctx.tick = function (n) {
      ctx.S._done = ctx.S._done || {};
      if (ctx.S._done[n]) return;
      ctx.S._done[n] = 1;
      drawMissions(n);
      var li = document.querySelector('[data-demo-missions] li[data-m="' + n + '"] span[data-i18n]');
      if (li) ctx.toast(ctx.t('@demo.common.done_toast', { m: li.textContent }), 'bi-check-circle-fill');
    };

    // toast: one quiet line at the bottom that confirms what just happened
    var toastEl = null, toastT = null;
    ctx.toast = function (text, icon) {
      if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.className = 'dk-toast'; toastEl.setAttribute('role', 'status');
        document.body.appendChild(toastEl);
      }
      toastEl.innerHTML = '<i class="bi ' + (icon || 'bi-info-circle') + '" aria-hidden="true"></i> ' + esc(text);
      toastEl.classList.remove('is-on'); void toastEl.offsetWidth; toastEl.classList.add('is-on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
    };

    // "Show me": find where the next step happens and point at it once
    function spot(n) {
      var sels = typeof hints[n] === 'function' ? hints[n](ctx) : (hints[n] || []), el = null;
      for (var i = 0; i < sels.length && !el; i++) {
        var list = root.querySelectorAll(sels[i]);
        for (var j = 0; j < list.length; j++) if (!list[j].disabled && !list[j].closest('[hidden]')) { el = list[j]; break; }
      }
      if (!el) return;
      var side = ctx.phone && ctx.phone.contains(el) ? 'phone' : 'staff';
      if (sw && getComputedStyle(sw).display !== 'none' && stage.getAttribute('data-side') !== side) {
        var b = sw.querySelector('[data-side="' + side + '"]'); if (b) b.click();
      }
      requestAnimationFrame(function () {
        el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
        el.classList.remove('dk-spot'); void el.offsetWidth; el.classList.add('dk-spot');
        setTimeout(function () { el.classList.remove('dk-spot'); }, 2600);
        if (el.focus) try { el.focus({ preventScroll: true }); } catch (e) { }
      });
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.qd-show');
      if (b) spot(b.getAttribute('data-show'));
    });

    // phone / staff switch (small screens)
    var stage = root.querySelector('.qd-stage');
    var sw = root.querySelector('[data-demo-switch]');
    ctx.nudge = function (side) {
      var b = sw && sw.querySelector('[data-side="' + side + '"]');
      if (!b || reduce || getComputedStyle(sw).display === 'none' || stage.getAttribute('data-side') === side) return;
      b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
    };
    if (sw) sw.addEventListener('click', function (e) {
      var b = e.target.closest('[data-side]');
      if (!b) return;
      var v = b.getAttribute('data-side');
      stage.setAttribute('data-side', v);
      sw.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      var top = sw.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    });

    function parseNum(t) { var m = /^(.*?)(-?[\d,]+(?:\.\d+)?)(.*)$/.exec(t || ''); return m ? { pre: m[1], n: Number(m[2].replace(/,/g, '')), dec: (m[2].split('.')[1] || '').length, post: m[3] } : null; }
    function countUp(el, from, to) {
      var t0 = performance.now(), dur = 520;
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        var v = from.n + (to.n - from.n) * e;
        el.textContent = to.pre + v.toLocaleString('en-US', { minimumFractionDigits: to.dec, maximumFractionDigits: to.dec }) + to.post;
        if (p < 1 && el.isConnected) requestAnimationFrame(step);
      })(t0);
    }
    if (sw && stage) {
      var x0 = null, y0 = 0;
      stage.addEventListener('touchstart', function (e) {
        if (e.target.closest('.dk-scroll, .ag-cards, .qa-chips, .cl-days, input, select, textarea, svg')) { x0 = null; return; }
        x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener('touchend', function (e) {
        if (x0 == null || getComputedStyle(sw).display === 'none') return;
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
        var to = dx < 0 ? 'staff' : 'phone';
        if (stage.getAttribute('data-side') === to) return;
        var b = sw.querySelector('[data-side="' + to + '"]'); if (b) b.click();
      }, { passive: true });
    }

    // full-screen button for showing the demo in a meeting
    var bar = document.querySelector('.qd-bar');
    if (bar && document.documentElement.requestFullscreen) {
      var fs = document.createElement('button');
      fs.type = 'button'; fs.className = 'qd-reset qd-fs';
      bar.insertBefore(fs, bar.querySelector('[data-demo-reset]'));
      var fsLabel = function () {
        var on = !!document.fullscreenElement;
        fs.innerHTML = '<i class="bi bi-' + (on ? 'fullscreen-exit' : 'arrows-fullscreen') + '" aria-hidden="true"></i> ' + esc(ctx.t(on ? '@demo.common.exit_fs' : '@demo.common.fullscreen'));
      };
      fs.addEventListener('click', function () {
        if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(function () { });
      });
      document.addEventListener('fullscreenchange', fsLabel);
      document.addEventListener('kc:langchange', fsLabel);
      fsLabel();
    }

    // emails sent from the page say which steps were tried, so the first reply can be specific
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="mailto:"]');
      if (!a || !ctx.S._done || a.hasAttribute('data-keep')) return;
      var done = [];
      mList.forEach(function (li) { if (ctx.S._done[li.getAttribute('data-m')]) { var sp = li.querySelector('span[data-i18n]'); if (sp) done.push(sp.textContent); } });
      if (!done.length) return;
      var href = a.getAttribute('href').replace(/&body=.*$/, '');
      a.setAttribute('href', href + '&body=' + encodeURIComponent(ctx.t('@demo.common.mail_tried', { list: done.join('; ') }) + '\n\n'));
    }, true);

    ctx.render = function () {
      var before = Array.prototype.map.call(root.querySelectorAll('.qc-stats b'), function (b) { return b.textContent; });
      cfg.render(ctx);
      drawMissions();
      if (reduce) return;
      Array.prototype.forEach.call(root.querySelectorAll('.qc-stats b'), function (b, i) {
        if (before[i] == null || before[i] === b.textContent) return;
        var a = parseNum(before[i]), z = parseNum(b.textContent);
        if (a && z && a.pre === z.pre && a.post === z.post) countUp(b, a, z);
      });
    };

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !root.contains(b)) return;
      var fn = acts[b.getAttribute('data-act')];
      if (!fn) return;
      if (b.tagName === 'A') e.preventDefault();
      var keep = fn(ctx, b.getAttribute('data-v'), b);
      ctx.save();
      if (keep !== false) ctx.render();
    });
    root.addEventListener('input', function (e) {
      var f = e.target.closest('[data-bind]');
      if (!f) return;
      var path = f.getAttribute('data-bind').split('.');
      var o = ctx.S;
      for (var i = 0; i < path.length - 1; i++) o = o[path[i]];
      o[path[path.length - 1]] = f.type === 'number' ? Number(f.value) : f.type === 'checkbox' ? f.checked : f.value;
      ctx.save();
      if (cfg.onInput) cfg.onInput(ctx, f);
    });
    root.addEventListener('change', function (e) {
      var f = e.target.closest('select[data-act-change]');
      if (!f) return;
      var fn = acts[f.getAttribute('data-act-change')];
      if (fn) { fn(ctx, f.value, f); ctx.save(); ctx.render(); }
    });
    root.addEventListener('submit', function (e) {
      var f = e.target.closest('form[data-act-submit]');
      if (!f) return;
      e.preventDefault();
      var fn = acts[f.getAttribute('data-act-submit')];
      if (fn) { var keep = fn(ctx, new FormData(f), f); ctx.save(); if (keep !== false) ctx.render(); }
    });

    var reset = document.querySelector('[data-demo-reset]');
    if (reset) reset.addEventListener('click', function () {
      ctx.S = cfg.seed(ctx); seen = {}; ctx.save();
      if (cfg.onReset) cfg.onReset(ctx);
      ctx.render();
    });

    if (cfg.every) setInterval(function () { if (!document.hidden) cfg.every(ctx); }, cfg.everyMs || 20000);

    var started = false;
    function start() { started = true; ctx.render(); }
    document.addEventListener('kc:langchange', start);
    setTimeout(function () { if (!started) start(); }, 2500);
    return ctx;
  }

  window.KCDemo = { create: create, esc: esc, baht: baht, fakeQR: fakeQR };
})();
