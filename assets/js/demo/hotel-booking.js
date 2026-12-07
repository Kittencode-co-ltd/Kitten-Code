/**
 * KITTEN CODE demo — hotel & resort booking with front desk (demo/hotel-booking.html).
 * Phone: a guest picks dates and a room type, pays, gets a digital key after check-in and sends requests.
 * Console: the front desk sees the room board, checks the guest into a clean room, and housekeeping
 * marks rooms clean. Sample rooms and sample prices only.
 */
(function () {
  'use strict';

  var ME = '@me', GUEST = 'Fah';
  var TYPES = [['garden', 1800, 'bi-tree'], ['pool', 2900, 'bi-water'], ['villa', 4500, 'bi-house-heart']];
  var ROOMS = [['101', 'garden', 'free'], ['102', 'garden', 'dirty'], ['103', 'garden', 'busy'], ['201', 'pool', 'busy'], ['202', 'pool', 'dirty'], ['203', 'pool', 'free'], ['301', 'villa', 'busy'], ['302', 'villa', 'dirty']];
  var STARTS = [0, 2, 5];
  var REQS = ['late', 'towel', 'pickup'];

  function seed() {
    var r = {}; ROOMS.forEach(function (x) { r[x[0]] = x[2]; });
    return { view: 'book', start: null, nights: 2, type: null, paid: false, room: null, rooms: r, sel: '101', reqs: [], done: [], notif: null };
  }
  function ty(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === id) return TYPES[i]; }
  function rType(no) { for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i][0] === no) return ROOMS[i][1]; }
  function day(n) { var d = new Date(), l = document.documentElement.lang || 'en'; d.setDate(d.getDate() + n); try { return d.toLocaleDateString(l === 'zh' ? 'zh-CN' : l, { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return d.toDateString(); } }
  function total(S) { return S.type ? ty(S.type)[1] * S.nights : 0; }
  function free(S, t) { return ROOMS.filter(function (r) { return r[1] === t && S.rooms[r[0]] === 'free'; }).length; }
  function stay(c, S) { return day(STARTS[S.start]) + ' – ' + day(STARTS[S.start] + S.nights) + ' · ' + c.t('nights', { n: S.nights }); }

  function phone(c) {
    var S = c.S, body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo nx-logo"><i class="bi bi-brightness-alt-high"></i></span><div><b>Kitten Resort</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    if (S.view === 'pay') {
      body = '<div class="qa-card nx-card nx-big"><small>' + c.tx('rt_' + S.type) + '</small><small>' + c.esc(stay(c, S)) + '</small><span class="nx-amt">' + c.baht(total(S)) + '</span><div class="nx-qr">' + c.fakeQR('hotel' + S.type + S.start + S.nights, 'PromptPay') + '</div><p class="nx-note">' + c.tx('sample') + '</p></div>' +
        '<button type="button" class="qa-primary" data-act="pay"><i class="bi bi-check2-circle"></i> ' + c.tx('paid_btn') + '</button><button type="button" class="nx-link" data-act="view" data-v="book">' + c.tx('back') + '</button>';
    } else if (!S.paid) {
      body = '<p class="qa-sub">' + c.tx('checkin') + '</p><div class="nx-chips">' + STARTS.map(function (d, i) {
        return '<button type="button" class="nx-chip' + (S.start === i ? ' is-on' : '') + '" data-act="start" data-v="' + i + '">' + day(d) + '</button>';
      }).join('') + '</div><div class="qa-card nx-row"><i class="bi bi-moon-stars"></i><span><b>' + c.tx('nights', { n: S.nights }) + '</b></span><button type="button" class="nx-btn ghost" data-act="nights" data-v="-1" aria-label="-">−</button><button type="button" class="nx-btn ghost" data-act="nights" data-v="1" aria-label="+">+</button></div>' +
        '<p class="qa-sub">' + c.tx('room') + ' <span class="nx-note">' + c.tx('sample') + '</span></p>' + TYPES.map(function (t) {
          return '<button type="button" class="qa-card nx-row' + (S.type === t[0] ? ' is-sel' : '') + '" data-act="type" data-v="' + t[0] + '"><i class="bi ' + t[2] + '"></i><span><b>' + c.tx('rt_' + t[0]) + '</b><small>' + c.tx('rd_' + t[0]) + '</small></span><span style="flex:none;text-align:right"><b>' + c.baht(t[1]) + '</b><small>' + c.tx('per_night') + '</small></span></button>';
        }).join('') +
        '<button type="button" class="qa-primary" data-act="view" data-v="pay"' + (S.type && S.start != null ? '' : ' disabled') + '><i class="bi bi-qr-code"></i> ' + (S.type && S.start != null ? c.tx('book_btn', { a: c.baht(total(S)) }) : c.tx('book_pick')) + '</button>';
    } else {
      body = '<div class="qa-card nx-card' + c.fresh('bk' + S.room) + '"><b>' + c.tx('rt_' + S.type) + '</b><small>' + c.esc(stay(c, S)) + '</small><small>' + c.tx('conf', { n: 'KR-2418' }) + '</small></div>' +
        (S.room ? '<div class="qa-card nx-card nx-big' + c.fresh('key') + '"><i class="bi bi-key"></i><b>' + c.tx('key_h', { r: S.room }) + '</b><small>' + c.tx('key_d') + '</small></div>' : '<div class="qa-card nx-row"><i class="bi bi-hourglass-split"></i><span><b>' + c.tx('wait_in') + '</b><small>' + c.tx('wait_in_d') + '</small></span></div>') +
        '<p class="qa-sub">' + c.tx('req_h') + '</p><div class="nx-chips">' + REQS.map(function (r) {
          var on = S.reqs.indexOf(r) > -1, dn = S.done.indexOf(r) > -1;
          return '<button type="button" class="nx-chip' + (on ? ' is-on' : '') + '" data-act="req" data-v="' + r + '"' + (on ? ' disabled' : '') + '>' + (dn ? '<i class="bi bi-check2"></i> ' : on ? '<i class="bi bi-clock"></i> ' : '') + c.tx('rq_' + r) + '</button>';
        }).join('') + '</div>';
    }
    c.phone.innerHTML = '<header class="qa-head nx-head"><div class="qa-shop"><span class="qa-logo nx-logo"><i class="bi bi-brightness-alt-high"></i></span><div><strong>Kitten Resort</strong><small>' + c.tx('app') + '</small></div></div></header>' + notif + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S, st = S.rooms;
    var cnt = function (k) { return ROOMS.filter(function (r) { return st[r[0]] === k; }).length; };
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_occ') + '</span><b>' + Math.round(cnt('busy') / ROOMS.length * 100) + '%</b></div><div><span>' + c.tx('k_free') + '</span><b>' + cnt('free') + '</b></div>' +
      '<div><span>' + c.tx('k_dirty') + '</span><b>' + cnt('dirty') + '</b></div><div><span>' + c.tx('k_arr') + '</span><b>' + (3 + (S.paid ? 1 : 0)) + '</b></div></div>';
    var board = '<div class="dk-card"><h4>' + c.tx('board_h') + '<small><span class="dk-st ok">' + c.tx('rs_free') + '</span> <span class="dk-st info">' + c.tx('rs_busy') + '</span> <span class="dk-st warn">' + c.tx('rs_dirty') + '</span></small></h4><div class="nx-grid">' + ROOMS.map(function (r) {
      return '<button type="button" class="nx-cell is-' + st[r[0]] + (S.sel === r[0] ? ' is-sel' : '') + c.fresh('c' + r[0] + st[r[0]]) + '" data-act="sel" data-v="' + r[0] + '"><b>' + r[0] + '</b>' + c.tx('rt_' + r[1]) + '<br><small>' + (S.room === r[0] ? c.tx('you', { n: GUEST }) : c.tx('rs_' + st[r[0]])) + '</small></button>';
    }).join('') + '</div>';
    var s = S.sel, sst = st[s], want = S.paid && !S.room ? S.type : null, act;
    if (sst === 'dirty') act = '<button type="button" class="dk-btn" data-act="clean"><i class="bi bi-stars"></i> ' + c.tx('clean', { r: s }) + '</button>';
    else if (sst === 'free' && want && rType(s) === want) act = '<button type="button" class="dk-btn" data-act="checkin"><i class="bi bi-key"></i> ' + c.tx('check_in', { n: GUEST, r: s }) + '</button>';
    else if (sst === 'free' && want) act = '<span class="dk-muted">' + c.tx('wrong_type', { t: c.t('rt_' + want) }) + '</span>';
    else act = '<span class="dk-muted">' + c.tx('rs_' + sst) + '</span>';
    board += '<div class="nx-acts"><b style="font-size:.86rem">' + c.tx('room_n', { r: s }) + '</b>' + act + '</div><p class="dk-muted nx-tip">' + c.tx('board_tip') + '</p></div>';
    var arr = '<div class="dk-card"><h4>' + c.tx('arr_h') + '</h4><div class="nx-list">' + (S.paid ? '<div class="nx-li is-me' + c.fresh('arr') + '"><span class="nx-ic"><i class="bi bi-person"></i></span><span><b>' + c.tx('you', { n: GUEST }) + '</b><small>' + c.tx('rt_' + S.type) + ' · ' + c.tx('nights', { n: S.nights }) + '</small></span><span class="dk-st ' + (S.room ? 'ok' : 'warn') + '">' + (S.room ? c.tx('in_room', { r: S.room }) : c.tx('arriving')) + '</span></div>' : '') +
      [['Somchai T.', 'pool', 'in_room', '201'], ['Lisa M.', 'villa', 'arriving'], ['Ken W.', 'garden', 'arriving']].map(function (g) {
        return '<div class="nx-li"><span class="nx-ic"><i class="bi bi-person"></i></span><span><b>' + g[0] + '</b><small>' + c.tx('rt_' + g[1]) + '</small></span><span class="dk-st ' + (g[3] ? 'ok' : 'warn') + '">' + c.tx(g[2], { r: g[3] }) + '</span></div>';
      }).join('') + '</div>' + (S.paid && !S.room ? '<p class="dk-muted nx-tip">' + c.tx('arr_tip', { t: c.t('rt_' + S.type) }) + '</p>' : '') +
      (S.reqs.length ? '<h4 style="margin-top:14px">' + c.tx('req_h') + '</h4><div class="nx-list">' + S.reqs.map(function (r) {
        var dn = S.done.indexOf(r) > -1;
        return '<div class="nx-li' + c.fresh('rq' + r + dn) + '"><span class="nx-ic"><i class="bi bi-bell"></i></span><span><b>' + c.tx('rq_' + r) + '</b><small>' + c.tx('you', { n: GUEST }) + (S.room ? ' · ' + S.room : '') + '</small></span>' + (dn ? '<span class="dk-st ok">' + c.tx('rq_done') + '</span>' : '<button type="button" class="dk-btn sm" data-act="reqdone" data-v="' + r + '">' + c.tx('rq_do') + '</button>') + '</div>';
      }).join('') + '</div>' : '') + '</div>';
    c.console.innerHTML = stats + '<div class="nx-wrap" style="margin-top:14px">' + board + arr + '</div>';
  }

  KCDemo.create({
    key: 'hotel',
    hints: {
      1: ['[data-act="view"][data-v="pay"]:not([disabled])', '[data-act="type"]', '[data-act="start"]'],
      2: ['[data-act="pay"]', '[data-act="view"][data-v="pay"]:not([disabled])'],
      3: ['[data-act="checkin"]', '.nx-cell.is-free'],
      4: ['[data-act="clean"]', '.nx-cell.is-dirty']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      view: function (c, v) { if (v === 'pay' && !(c.S.type && c.S.start != null)) return false; c.S.view = v; if (v === 'pay') c.tick(1); },
      start: function (c, v) { c.S.start = Number(v); },
      nights: function (c, v) { var n = c.S.nights + Number(v); if (n < 1 || n > 7) return false; c.S.nights = n; },
      type: function (c, v) { c.S.type = v; },
      pay: function (c) {
        if (c.S.paid) return false;
        c.S.paid = true; c.S.view = 'stay'; c.S.notif = { k: 'n_paid', v: { n: 'KR-2418' } }; c.tick(2); c.nudge('staff');
        c.toast(c.t('t_new', { n: GUEST, t: c.t('rt_' + c.S.type) }), 'bi-calendar-check');
        if (!free(c.S, c.S.type)) c.toast(c.t('t_none', { t: c.t('rt_' + c.S.type) }), 'bi-exclamation-circle');
      },
      sel: function (c, v) { c.S.sel = v; },
      clean: function (c) { var s = c.S.sel; if (c.S.rooms[s] !== 'dirty') return false; c.S.rooms[s] = 'free'; c.tick(4); c.toast(c.t('t_clean', { r: s }), 'bi-stars'); },
      checkin: function (c) {
        var S = c.S, s = S.sel;
        if (!S.paid || S.room || S.rooms[s] !== 'free' || rType(s) !== S.type) return false;
        S.rooms[s] = 'busy'; S.room = s; S.notif = { k: 'n_in', v: { r: s } }; c.tick(3); c.nudge('phone');
      },
      req: function (c, v) {
        if (c.S.reqs.indexOf(v) > -1) return false;
        c.S.reqs.push(v); c.nudge('staff'); c.toast(c.t('t_req', { r: c.t('rq_' + v) }), 'bi-bell');
      },
      reqdone: function (c, v) { if (c.S.done.indexOf(v) > -1) return false; c.S.done.push(v); c.S.notif = { k: 'n_req', v: { r: c.t('rq_' + v) } }; c.nudge('phone'); }
    }
  });
})();
