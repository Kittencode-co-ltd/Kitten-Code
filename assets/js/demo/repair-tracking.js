/**
 * KITTEN CODE demo — repair tracking (demo/repair-tracking.html).
 * Console: the front desk books in a device, the technician diagnoses, quotes, repairs and hands over.
 * Phone: the customer follows the job by number, approves the quote and gets a pickup QR. Sample data only.
 */
(function () {
  'use strict';

  var FLOW = ['recv', 'diag', 'quote', 'repair', 'ready', 'done'];
  var PARTS = {
    phone: { screen: 2900, battery: 1200, port: 700 },
    laptop: { screen: 4500, battery: 2500, keyboard: 1800, ssd: 2200 },
    pc: { psu: 1900, ssd: 2200, clean: 500 }
  };
  var LABOUR = { phone: 300, laptop: 500, pc: 400 };
  var DEV_ICON = { phone: 'bi-phone', laptop: 'bi-laptop', pc: 'bi-pc-display' };
  var BOARD = [
    ['RP-2311', 'Ploy', 'phone', 'repair'], ['RP-2312', 'Tee', 'laptop', 'quote'], ['RP-2313', 'Nok', 'pc', 'diag'],
    ['RP-2314', 'Bank', 'phone', 'ready'], ['RP-2315', 'Fon', 'laptop', 'recv'], ['RP-2316', 'Art', 'phone', 'repair']
  ];

  function seed() { return { job: null, form: { dev: 'phone', prob: 'p_screen' }, pick: [], notif: null, seq: 0, look: '' }; }

  function total(j) {
    return j.parts.reduce(function (a, k) { return a + PARTS[j.dev][k]; }, 0) + LABOUR[j.dev];
  }
  function idx(st) { return FLOW.indexOf(st); }
  function warranty() { var d = new Date(); d.setDate(d.getDate() + 90); return d; }
  function lang() { var l = document.documentElement.lang || 'en'; return l === 'zh' ? 'zh-CN' : l; }

  function phone(c) {
    var S = c.S, j = S.job, body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo rp-logo"><i class="bi bi-tools"></i></span><div><b>Kitten Fix</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    if (!j || !S.found) {
      body = '<h3 class="rp-h">' + c.tx('track_h') + '</h3><p class="qa-sub">' + c.tx('track_sub') + '</p>' +
        '<form class="rp-find" data-act-submit="find"><input class="dk-input" name="no" placeholder="RP-0000" value="' + c.esc(S.look) + '" autocomplete="off"><button type="submit" class="qa-primary">' + c.tx('track_btn') + '</button></form>' +
        (j ? '<button type="button" class="rp-recent" data-act="find" data-v="' + j.no + '"><i class="bi bi-clock-history"></i> ' + c.tx('recent') + ' <b>' + j.no + '</b></button>' : '<p class="qa-sub rp-tip"><i class="bi bi-info-circle"></i> ' + c.tx('track_tip') + '</p>') +
        (S.miss ? '<p class="rp-miss">' + c.tx('not_found') + '</p>' : '');
    } else {
      var at = idx(j.st);
      body = '<div class="qa-card rp-dev"><i class="bi ' + DEV_ICON[j.dev] + '"></i><div><b>' + c.tx('dv_' + j.dev) + '</b><small>' + c.tx(j.prob) + '</small></div><span class="rp-no">' + j.no + '</span></div>';
      if (j.st === 'quote') {
        body += '<div class="qa-card rp-quote' + c.fresh('q' + j.no) + '"><p class="qa-sub">' + c.tx('quote_h') + '</p>' + j.parts.map(function (k) {
          return '<div class="dk-row"><span>' + c.tx('pt_' + k) + '</span><span class="dk-sp"></span><b>' + c.baht(PARTS[j.dev][k]) + '</b></div>';
        }).join('') + '<div class="dk-row"><span>' + c.tx('labour') + '</span><span class="dk-sp"></span><b>' + c.baht(LABOUR[j.dev]) + '</b></div>' +
          '<div class="dk-row rp-sum"><span>' + c.tx('total') + '</span><span class="dk-sp"></span><b>' + c.baht(total(j)) + '</b></div>' +
          '<div class="rp-ok"><button type="button" class="qa-primary" data-act="approve"><i class="bi bi-check2"></i> ' + c.tx('approve') + '</button><button type="button" class="rp-dec" data-act="decline">' + c.tx('decline') + '</button></div></div>';
      }
      if (j.st === 'ready' || j.st === 'done') {
        body += '<div class="qa-card rp-pick' + c.fresh('p' + j.no + j.st) + '">' + (j.st === 'ready'
          ? '<p class="qa-sub">' + c.tx('pick_h') + '</p><div class="rp-qr">' + c.fakeQR(j.no + 'pick', j.no) + '</div><div class="dk-row rp-sum"><span>' + c.tx('to_pay') + '</span><span class="dk-sp"></span><b>' + c.baht(j.declined ? 200 : total(j)) + '</b></div>'
          : '<div class="rp-war"><i class="bi bi-shield-check"></i><div><b>' + c.tx('war_h') + '</b><small>' + c.tx('war_until', { d: warranty().toLocaleDateString(lang(), { day: 'numeric', month: 'short', year: 'numeric' }) }) + '</small></div></div>') + '</div>';
      }
      body += '<ol class="rp-tl">' + FLOW.map(function (st, i) {
        var cls = i < at ? 'is-done' : i === at ? 'is-now' : '';
        var lab = st === 'quote' && j.declined ? c.tx('s_declined') : c.tx('s_' + st);
        return '<li class="' + cls + '"><span class="rp-pt">' + (i < at ? '<i class="bi bi-check"></i>' : '') + '</span><div><b>' + lab + '</b>' + (j.log[st] ? '<small>' + j.log[st] + '</small>' : '') + '</div></li>';
      }).join('') + '</ol>' +
        '<button type="button" class="rp-recent" data-act="back"><i class="bi bi-search"></i> ' + c.tx('other_job') + '</button>';
    }
    c.phone.innerHTML = '<header class="qa-head"><div class="qa-shop"><span class="qa-logo rp-logo"><i class="bi bi-tools"></i></span><div><strong>Kitten Fix</strong><small>' + c.tx('shop_sub') + '</small></div></div></header>' + notif + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S, j = S.job;
    var cols = ['recv', 'diag', 'quote', 'repair', 'ready'];
    var rows = BOARD.map(function (b) { return { no: b[0], name: b[1], dev: b[2], st: b[3] }; });
    if (j && j.st !== 'done') rows.push({ no: j.no, name: j.name, dev: j.dev, st: j.st, me: 1 });
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_open') + '</span><b>' + rows.length + '</b></div>' +
      '<div><span>' + c.tx('k_wait') + '</span><b>' + rows.filter(function (r) { return r.st === 'quote'; }).length + '</b></div>' +
      '<div><span>' + c.tx('k_ready') + '</span><b>' + rows.filter(function (r) { return r.st === 'ready'; }).length + '</b></div>' +
      '<div><span>' + c.tx('k_avg') + '</span><b>' + c.tx('days', { n: '2.4' }) + '</b></div></div>';
    var board = '<div class="dk-scroll"><div class="rp-board">' + cols.map(function (st) {
      var list = rows.filter(function (r) { return r.st === st; });
      return '<div class="rp-col"><h5>' + c.tx('s_' + st) + ' <small>' + list.length + '</small></h5>' + list.map(function (r) {
        return '<div class="rp-card' + (r.me ? ' is-me' + c.fresh('c' + r.no + r.st) : '') + '"><i class="bi ' + DEV_ICON[r.dev] + '"></i><div><b>' + r.no + '</b><small>' + c.esc(r.me ? c.t('you') : r.name) + ' · ' + c.tx('dv_' + r.dev) + '</small></div></div>';
      }).join('') + '</div>';
    }).join('') + '</div></div>';

    var desk;
    if (!j || j.st === 'done') {
      desk = '<h4>' + c.tx('new_job') + (j ? '<small>' + c.tx('last', { no: j.no }) + '</small>' : '') + '</h4>' +
        '<p class="dk-muted">' + c.tx('device') + '</p><div class="rp-seg">' + Object.keys(PARTS).map(function (d) {
          return '<button type="button" class="rp-opt' + (S.form.dev === d ? ' is-on' : '') + '" data-act="dev" data-v="' + d + '"><i class="bi ' + DEV_ICON[d] + '"></i> ' + c.tx('dv_' + d) + '</button>';
        }).join('') + '</div>' +
        '<label class="dk-field">' + c.tx('problem') + '<select class="dk-select" data-act-change="prob">' + ['p_screen', 'p_power', 'p_slow', 'p_water'].map(function (p) {
          return '<option value="' + p + '"' + (S.form.prob === p ? ' selected' : '') + '>' + c.tx(p) + '</option>';
        }).join('') + '</select></label>' +
        '<button type="button" class="dk-btn" data-act="bookin"><i class="bi bi-box-arrow-in-down"></i> ' + c.tx('bookin') + '</button>';
    } else {
      var acts = '';
      if (j.st === 'recv') acts = '<button type="button" class="dk-btn" data-act="diag"><i class="bi bi-search"></i> ' + c.tx('a_diag') + '</button>';
      else if (j.st === 'diag') acts = '<p class="dk-muted">' + c.tx('pick_parts') + '</p><div class="rp-parts">' + Object.keys(PARTS[j.dev]).map(function (k) {
        var on = S.pick.indexOf(k) >= 0;
        return '<button type="button" class="rp-opt' + (on ? ' is-on' : '') + '" data-act="part" data-v="' + k + '" aria-pressed="' + on + '">' + c.tx('pt_' + k) + ' <small>' + c.baht(PARTS[j.dev][k]) + '</small></button>';
      }).join('') + '</div><button type="button" class="dk-btn" data-act="sendq"' + (S.pick.length ? '' : ' disabled') + '><i class="bi bi-send"></i> ' + c.tx('a_quote') + '</button>';
      else if (j.st === 'quote') acts = '<p class="dk-muted"><i class="bi bi-hourglass-split"></i> ' + c.tx('waiting') + '</p>';
      else if (j.st === 'repair') acts = '<button type="button" class="dk-btn ok" data-act="readyup"><i class="bi bi-patch-check"></i> ' + c.tx(j.declined ? 'a_return' : 'a_ready') + '</button>';
      else if (j.st === 'ready') acts = '<button type="button" class="dk-btn ok" data-act="handover"><i class="bi bi-qr-code-scan"></i> ' + c.tx('a_hand') + '</button>';
      desk = '<h4>' + c.tx('your_job') + '<small>' + j.no + '</small></h4><div class="rp-job"><i class="bi ' + DEV_ICON[j.dev] + '"></i><div><b>' + c.tx('dv_' + j.dev) + '</b><small>' + c.tx(j.prob) + '</small></div><span class="dk-st ' + (j.st === 'ready' ? 'ok' : j.st === 'quote' ? 'warn' : 'info') + '">' + c.tx('s_' + j.st) + '</span></div>' + acts;
    }
    c.console.innerHTML = stats + '<div class="rp-wrap"><div class="dk-card rp-desk">' + desk + '</div><div class="dk-card"><h4>' + c.tx('board') + '</h4>' + board + '</div></div>';
  }

  function stamp() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function move(c, st) { var j = c.S.job; j.st = st; j.log[st] = stamp(); }

  KCDemo.create({
    key: 'repair',
    hints: {
      1: ['[data-act="bookin"]'],
      2: ['[data-act="approve"]', '[data-act="sendq"]', '[data-act="part"]', '[data-act="diag"]', '[data-act="bookin"]'],
      3: ['[data-act="readyup"]', '[data-act="approve"]', '[data-act="sendq"]', '[data-act="part"]', '[data-act="diag"]', '[data-act="bookin"]'],
      4: ['[data-act="handover"]', '[data-act="readyup"]', '[data-act="approve"]', '[data-act="sendq"]', '[data-act="part"]', '[data-act="diag"]', '[data-act="bookin"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      dev: function (c, v) { c.S.form.dev = v; },
      prob: function (c, v, el) { c.S.form.prob = el.value; },
      bookin: function (c) {
        var S = c.S; S.seq += 1;
        S.job = { no: 'RP-' + (2400 + S.seq), name: 'you', dev: S.form.dev, prob: S.form.prob, st: 'recv', parts: [], log: { recv: stamp() } };
        S.pick = []; S.found = true; S.look = S.job.no; S.miss = false;
        S.notif = { k: 'n_recv', v: { no: S.job.no } };
        c.tick(1); c.nudge('phone');
      },
      find: function (c, v, form) {
        var S = c.S, no = (typeof v === 'string' ? v : (v.get('no') || '')).trim().toUpperCase();
        S.look = no;
        S.found = !!(S.job && S.job.no === no); S.miss = !S.found;
      },
      back: function (c) { c.S.found = false; c.S.miss = false; },
      diag: function (c) { move(c, 'diag'); },
      part: function (c, v) { var P = c.S.pick, i = P.indexOf(v); if (i >= 0) P.splice(i, 1); else P.push(v); },
      sendq: function (c) {
        var S = c.S; if (!S.pick.length) return false;
        S.job.parts = S.pick.slice(); move(c, 'quote'); S.found = true;
        S.notif = { k: 'n_quote', v: { t: c.baht(total(S.job)) } };
        c.nudge('phone');
      },
      approve: function (c) { move(c, 'repair'); c.S.notif = null; c.tick(2); c.nudge('staff'); },
      decline: function (c) { var j = c.S.job; j.declined = true; j.parts = []; move(c, 'repair'); c.S.notif = null; c.nudge('staff'); },
      readyup: function (c) { move(c, 'ready'); c.S.notif = { k: 'n_ready', v: { no: c.S.job.no } }; c.S.found = true; c.tick(3); c.nudge('phone'); },
      handover: function (c) { move(c, 'done'); c.S.notif = { k: 'n_done' }; c.tick(4); c.nudge('phone'); }
    }
  });
})();
