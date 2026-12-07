/**
 * KITTEN CODE demo — video review & approval (demo/video-review.html).
 * A 30-second sample "video" drawn in HTML: play it, leave time-coded comments, request changes,
 * let the editor upload version 2 and approve the final cut. No real video is uploaded.
 */
(function () {
  'use strict';

  var LEN = 30;
  var SEG = [['intro', 0], ['product', 8], ['offer', 18], ['end', 26]];
  var timer = null, ctxRef = null;

  function seed() {
    return { ver: 1, view: 1, t: 0, st: 'review', seq: 2, notes: [{ id: 1, t: 3.2, k: 'seed1', by: 'editor', ver: 1, done: false }, { id: 2, t: 21.5, k: 'seed2', by: 'editor', ver: 1, done: false }] };
  }
  function seg(t) { var s = SEG[0][0]; SEG.forEach(function (x) { if (t >= x[1]) s = x[0]; }); return s; }
  function tc(t) { var s = Math.floor(t); return '0:' + ('0' + s).slice(-2) + '.' + Math.floor((t - s) * 10); }

  function scene(c, t, v) {
    var s = seg(t);
    return '<div class="vr-scene is-' + s + ' v' + v + '"><div class="vr-sky"></div><div class="vr-logo"><i class="bi bi-cake2"></i><b>Kitten Bakery</b></div>' +
      '<div class="vr-prod"><span></span><span></span><span></span></div><div class="vr-cap">' + c.tx('sc_' + s + (v === 2 && s === 'offer' ? '_v2' : '')) + '</div><div class="vr-wm">' + c.tx('draft_wm', { v: v }) + '</div></div>';
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function play(c) {
    stop();
    if (c.S.t >= LEN - .05) c.S.t = 0;
    timer = setInterval(function () {
      c.S.t = Math.min(LEN, c.S.t + .1);
      paint(c);
      if (c.S.t >= LEN) { stop(); c.save(); c.render(); }
    }, 100);
  }
  // cheap update while playing: playhead, time and the scene only
  function paint(c) {
    var root = c.console, S = c.S;
    var ph = root.querySelector('.vr-ph'); if (ph) ph.style.left = (S.t / LEN * 100) + '%';
    var tm = root.querySelector('.vr-time'); if (tm) tm.textContent = tc(S.t) + ' / 0:30';
    var st = root.querySelector('.vr-stage');
    if (st && st.getAttribute('data-seg') !== seg(S.t)) { st.setAttribute('data-seg', seg(S.t)); st.innerHTML = scene(c, S.t, S.view); }
    var at = root.querySelector('.vr-at'); if (at) at.textContent = tc(S.t);
  }

  function render(c) {
    ctxRef = c;
    var S = c.S, v = S.view;
    var notes = S.notes.filter(function (n) { return n.ver === v || (v === 2 && n.ver === 1 && n.by === 'client'); });
    var marks = S.notes.filter(function (n) { return n.ver === v; }).map(function (n) {
      return '<button type="button" class="vr-mk' + (n.by === 'client' ? ' is-client' : '') + (n.done ? ' is-done' : '') + '" style="left:' + (n.t / LEN * 100) + '%" data-act="jump" data-v="' + n.id + '" aria-label="' + tc(n.t) + '"></button>';
    }).join('');
    var ticks = ''; for (var i = 0; i < LEN; i++) ticks += '<button type="button" class="vr-sec" data-act="seek" data-v="' + i + '" aria-label="0:' + ('0' + i).slice(-2) + '"></button>';
    var player = '<div class="dk-card vr-player"><div class="vr-stage" data-seg="' + seg(S.t) + '">' + scene(c, S.t, v) + '</div>' +
      '<div class="vr-ctl"><button type="button" class="vr-play" data-act="play" aria-label="' + c.tx(timer ? 'pause' : 'play') + '"><i class="bi ' + (timer ? 'bi-pause-fill' : 'bi-play-fill') + '"></i></button>' +
      '<div class="vr-track"><div class="vr-secs">' + ticks + '</div>' + marks + '<span class="vr-ph" style="left:' + (S.t / LEN * 100) + '%"></span></div><span class="vr-time">' + tc(S.t) + ' / 0:30</span></div>' +
      (S.ver === 2 ? '<div class="vr-vers">' + [1, 2].map(function (n) { return '<button type="button" class="' + (v === n ? 'is-on' : '') + '" data-act="ver" data-v="' + n + '">' + c.tx('version', { n: n }) + (n === 2 ? ' · ' + c.tx('latest') : '') + '</button>'; }).join('') + '</div>' : '') + '</div>';

    var stBadge = { review: ['info', 'st_review'], changes: ['warn', 'st_changes'], approved: ['ok', 'st_approved'] }[S.st];
    var side = '<div class="dk-card vr-side"><h4>' + c.tx('comments') + '<small>' + c.tx('version', { n: v }) + '</small></h4>' +
      '<form class="vr-add" data-act-submit="comment"><span class="vr-at">' + tc(S.t) + '</span><input class="dk-input" name="txt" maxlength="120" placeholder="' + c.tx('add_ph') + '" autocomplete="off"' + (S.st === 'approved' ? ' disabled' : '') + '><button type="submit" class="dk-btn sm"' + (S.st === 'approved' ? ' disabled' : '') + '>' + c.tx('add') + '</button></form>' +
      '<div class="vr-quick">' + ['q1', 'q2', 'q3'].map(function (k) { return '<button type="button" data-act="quick" data-v="' + k + '"' + (S.st === 'approved' ? ' disabled' : '') + '>' + c.tx(k) + '</button>'; }).join('') + '</div>' +
      '<ul class="vr-list">' + notes.slice().sort(function (a, b) { return a.t - b.t; }).map(function (n) {
        return '<li class="' + (n.done ? 'is-done' : '') + c.fresh('n' + n.id + n.done) + '"><button type="button" class="vr-tc" data-act="jump" data-v="' + n.id + '">' + tc(n.t) + '</button><div><b>' + c.tx(n.by === 'client' ? 'you' : 'editor') + (n.ver !== v ? ' · ' + c.tx('version', { n: n.ver }) : '') + '</b><p>' + (n.k ? c.tx(n.k) : c.esc(n.txt)) + '</p>' + (n.done ? '<small><i class="bi bi-check2"></i> ' + c.tx(n.fixed ? 'fixed_v2' : 'resolved') + '</small>' : '') + '</div>' +
          (!n.done && S.st !== 'approved' ? '<button type="button" class="vr-res" data-act="resolve" data-v="' + n.id + '" aria-label="' + c.tx('resolve') + '"><i class="bi bi-check2-circle"></i></button>' : '') + '</li>';
      }).join('') + '</ul></div>';
    var open = S.notes.filter(function (n) { return n.by === 'client' && !n.done; }).length;
    var appr = '<div class="dk-card vr-appr"><div class="dk-row"><h4>' + c.tx('approval') + '</h4><span class="dk-sp"></span><span class="dk-st ' + stBadge[0] + c.fresh('st' + S.st) + '">' + c.tx(stBadge[1]) + '</span></div>' +
      (S.st === 'approved' ? '<p class="dk-muted">' + c.tx('approved_note', { v: S.ver }) + '</p><button type="button" class="dk-btn ghost sm" data-act="dl"><i class="bi bi-download"></i> ' + c.tx('download') + '</button>'
        : S.st === 'changes' ? '<p class="dk-muted">' + c.tx('changes_note', { n: open }) + '</p><button type="button" class="dk-btn" data-act="upload"><i class="bi bi-cloud-arrow-up"></i> ' + c.tx('upload_v2') + '</button>'
          : '<div class="vr-btns"><button type="button" class="dk-btn ghost" data-act="changes"' + (open ? '' : ' disabled') + '><i class="bi bi-arrow-counterclockwise"></i> ' + c.tx('req_changes', { n: open }) + '</button><button type="button" class="dk-btn ok" data-act="approve"><i class="bi bi-check2-all"></i> ' + c.tx('approve') + '</button></div>' + (open ? '' : '<p class="dk-muted">' + c.tx('need_note') + '</p>')) + '</div>';
    c.console.innerHTML = '<div class="vr-head"><div><b>' + c.tx('project') + '</b><small>' + c.tx('project_sub') + '</small></div></div><div class="vr-wrap"><div class="vr-left">' + player + appr + '</div>' + side + '</div>';
  }

  KCDemo.create({
    key: 'video',
    hints: {
      1: ['.vr-quick button', '.vr-add input'],
      2: ['[data-act="changes"]:not([disabled])', '.vr-quick button'],
      3: ['[data-act="upload"]', '[data-act="changes"]', '.vr-quick button'],
      4: ['[data-act="approve"]', '[data-act="upload"]', '[data-act="changes"]']
    },
    seed: seed,
    render: render,
    onReset: function () { stop(); },
    actions: {
      play: function (c) { if (timer) { stop(); } else play(c); },
      seek: function (c, v) { c.S.t = Number(v) + .5; if (!timer) return; },
      jump: function (c, v) { var n = c.S.notes.filter(function (x) { return String(x.id) === v; })[0]; if (n) { stop(); c.S.t = n.t; } },
      ver: function (c, v) { stop(); c.S.view = Number(v); c.S.t = 0; },
      comment: function (c, fd, form) {
        var txt = String(fd.get('txt') || '').trim().slice(0, 120);
        if (!txt || c.S.st === 'approved') return false;
        stop(); c.S.seq += 1;
        c.S.notes.push({ id: c.S.seq, t: Math.round(c.S.t * 10) / 10, txt: txt, by: 'client', ver: c.S.view, done: false });
        c.tick(1);
      },
      quick: function (c, v) {
        if (c.S.st === 'approved') return false;
        stop(); c.S.seq += 1;
        c.S.notes.push({ id: c.S.seq, t: Math.round(c.S.t * 10) / 10, k: v, by: 'client', ver: c.S.view, done: false });
        c.tick(1);
      },
      resolve: function (c, v) { c.S.notes.forEach(function (n) { if (String(n.id) === v) n.done = true; }); },
      changes: function (c) {
        if (!c.S.notes.some(function (n) { return n.by === 'client' && !n.done; })) return false;
        stop(); c.S.st = 'changes'; c.toast(c.t('sent_editor'), 'bi-send'); c.tick(2);
      },
      upload: function (c) {
        stop();
        c.S.notes.forEach(function (n) { if (n.by === 'client' && !n.done) { n.done = true; n.fixed = true; } if (n.by === 'editor') n.done = true; });
        c.S.ver = 2; c.S.view = 2; c.S.t = 0; c.S.st = 'review';
        c.S.seq += 1; c.S.notes.push({ id: c.S.seq, t: 19, k: 'v2_note', by: 'editor', ver: 2, done: false });
        c.tick(3);
      },
      approve: function (c) { stop(); c.S.st = 'approved'; c.tick(4); },
      dl: function (c) { c.toast(c.t('dl_toast'), 'bi-download'); return false; }
    }
  });
})();
