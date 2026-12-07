/**
 * Live demo: cinema / concert ticketing (demo/ticketing.html).
 * Phone: pick a showtime and seats, hold them with a countdown, pay, get a QR e-ticket.
 * Staff screen: live seat map with sales, and a door scanner that refuses a ticket used twice.
 */
(function () {
  'use strict';
  if (!window.KCDemo) return;

  var ROWS = 'ABCDEFGH'.split('');
  var COLS = 10;
  var PRICE = { std: 180, pre: 260 };
  var SHOWS = ['13:30', '16:10', '19:00', '21:40'];
  var HOLD_MS = 5 * 60000;

  function tier(seat) { return seat[0] >= 'G' ? 'pre' : 'std'; }
  function price(seat) { return PRICE[tier(seat)]; }
  function allSeats() { var a = []; ROWS.forEach(function (r) { for (var c = 1; c <= COLS; c++) a.push(r + c); }); return a; }

  function seedSold(i) {
    var fill = [0.3, 0.45, 0.68, 0.38][i], h = 7 + i * 13, out = [];
    allSeats().forEach(function (s) { h = (h * 9301 + 49297) % 233280; if (h / 233280 < fill) out.push(s); });
    return out;
  }

  function seed() {
    return { show: 2, sel: [], sold: [0, 1, 2, 3].map(seedSold), held: null, tickets: [], view: 'pick', tab: 'map', scans: [], seq: 1200, live: null };
  }

  function sum(seats) { return seats.reduce(function (a, s) { return a + price(s); }, 0); }
  function clock(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function hhmm(ts) { var d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

  function seatMap(c, show, opts) {
    var S = c.S, sold = S.sold[show], mine = [];
    S.tickets.forEach(function (tk) { if (tk.show === show) mine = mine.concat(tk.seats); });
    var held = S.held && S.held.show === show ? S.held.seats : [];
    var rows = ROWS.map(function (r) {
      var cells = '';
      for (var n = 1; n <= COLS; n++) {
        var id = r + n, cls = 'tk-seat ' + tier(id), dis = '';
        if (mine.indexOf(id) !== -1) cls += ' is-mine', dis = ' disabled';
        else if (held.indexOf(id) !== -1) cls += ' is-held', dis = ' disabled';
        else if (sold.indexOf(id) !== -1) cls += ' is-sold' + (S.live && S.live.seat === id && S.live.show === show ? ' is-new' : ''), dis = ' disabled';
        else if (opts.pick && S.sel.indexOf(id) !== -1) cls += ' is-sel';
        if (n === 6) cells += '<span class="tk-aisle"></span>';
        cells += opts.pick
          ? '<button type="button" class="' + cls + '" data-act="seat" data-v="' + id + '" aria-label="' + id + '"' + dis + '></button>'
          : '<span class="' + cls + '" title="' + id + '"></span>';
      }
      return '<div class="tk-row"><em>' + r + '</em>' + cells + '<em>' + r + '</em></div>';
    }).join('');
    return '<div class="tk-map' + (opts.big ? ' big' : '') + '"><div class="tk-screen">' + c.tx('screen') + '</div>' + rows + '</div>';
  }

  function legend(c) {
    return '<div class="tk-legend"><span><i class="tk-seat std"></i>' + c.tx('normal') + ' ' + c.baht(PRICE.std) + '</span>' +
      '<span><i class="tk-seat pre"></i>' + c.tx('premium') + ' ' + c.baht(PRICE.pre) + '</span>' +
      '<span><i class="tk-seat is-sold"></i>' + c.tx('taken') + '</span><span><i class="tk-seat is-sel"></i>' + c.tx('yours') + '</span></div>';
  }

  function phoneHtml(c) {
    var S = c.S, body;
    var head = '<header class="qa-head tk-head"><div class="tk-poster" aria-hidden="true"><i class="bi bi-film"></i></div>' +
      '<div><strong>' + c.tx('movie') + '</strong><small>' + c.tx('meta') + '</small></div></header>';
    if (S.view === 'hold' && S.held) {
      var left = S.held.until - c.now();
      body = '<div class="qa-pad"><div class="qa-sheet-head"><button type="button" class="qa-back" data-act="cancel" aria-label="' + c.tx('back') + '"><i class="bi bi-arrow-left"></i></button><h3>' + c.tx('hold_title') + '</h3><span></span></div>' +
        '<div class="qa-card tk-hold"><span>' + c.tx('hold_left') + '</span><b class="tk-count" data-countdown>' + clock(left) + '</b><div class="dk-bar"><i style="--w:' + Math.max(0, left / HOLD_MS * 100) + '%" data-countbar></i></div></div>' +
        '<div class="qa-card"><p class="qa-sub">' + SHOWS[S.held.show] + ' · ' + c.tx('seats') + '</p><p class="tk-seats">' + S.held.seats.join(', ') + '</p></div>' +
        '<div class="qa-ppcard"><p class="qa-pplogo">PromptPay</p>' + c.fakeQR('tk' + S.held.seats.join(''), c.t('pay_mock')) +
        '<p class="qa-amount">' + c.baht(sum(S.held.seats)) + '</p><p class="qa-mock"><i class="bi bi-exclamation-triangle"></i> ' + c.tx('pay_mock') + '</p></div>' +
        '<button type="button" class="qa-primary" data-act="pay"><i class="bi bi-check2-circle"></i> ' + c.tx('pay_sim') + '</button></div>';
    } else if (S.view === 'ticket' && S.tickets.length) {
      var tk = S.tickets[S.tickets.length - 1];
      body = '<div class="qa-pad"><p class="qa-h">' + c.tx('ticket_title') + '</p>' +
        '<div class="tk-ticket"><div class="tk-tt"><b>' + c.tx('movie') + '</b><span>' + SHOWS[tk.show] + ' · Hall 3</span></div>' +
        '<div class="tk-tseats">' + tk.seats.map(function (s) { return '<span>' + s + '</span>'; }).join('') + '</div>' +
        '<div class="tk-tqr">' + c.fakeQR(tk.id, tk.id) + '<small>' + tk.id + '</small></div>' +
        '<p class="tk-tstate ' + (tk.used ? 'used' : '') + '">' + (tk.used ? c.tx('ok') : c.tx('ticket_hint')) + '</p></div>' +
        '<button type="button" class="qa-ghost" data-act="more"><i class="bi bi-plus-lg"></i> ' + c.tx('book_more') + '</button></div>';
    } else {
      var shows = SHOWS.map(function (s, i) {
        return '<button type="button" class="qa-pill' + (S.show === i ? ' is-on' : '') + '" data-act="show" data-v="' + i + '">' + s + '</button>';
      }).join('');
      var bar = S.sel.length
        ? '<button type="button" class="qa-cartbar" data-act="hold"><span class="qa-count">' + S.sel.length + '</span><span>' + S.sel.join(', ') + '</span><b>' + c.baht(sum(S.sel)) + '</b></button>'
        : '<p class="tk-hint">' + c.tx('pick_hint') + '</p>';
      body = '<div class="qa-pad tk-pick">' + (S.expired ? '<p class="tk-expired"><i class="bi bi-hourglass-bottom"></i> ' + c.tx('expired') + '</p>' : '') +
        '<p class="qa-sub">' + c.tx('showtimes') + '</p><div class="qa-pills">' + shows + '</div>' +
        seatMap(c, S.show, { pick: true }) + legend(c) + '</div>' + bar;
    }
    c.phone.innerHTML = head + '<div class="qa-body qa-v-' + S.view + '">' + body + '</div>';
  }

  function consoleHtml(c) {
    var S = c.S, show = S.show;
    var total = ROWS.length * COLS, sold = S.sold[show].length;
    S.tickets.forEach(function (tk) { if (tk.show === show) sold += tk.seats.length; });
    var rev = S.sold[show].reduce(function (a, s) { return a + price(s); }, 0);
    S.tickets.forEach(function (tk) { if (tk.show === show) rev += sum(tk.seats); });
    var stats = '<div class="qc-stats"><div><span>' + c.tx('sold_pct') + ' · ' + SHOWS[show] + '</span><b>' + Math.round(sold / total * 100) + '%</b></div>' +
      '<div><span>' + c.tx('revenue') + '</span><b>' + c.baht(rev) + '</b></div>' +
      '<div><span>' + c.tx('left') + '</span><b>' + (total - sold - (S.held && S.held.show === show ? S.held.seats.length : 0)) + '</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' +
      '<button type="button" role="tab" data-act="tab" data-v="map" aria-selected="' + (S.tab === 'map') + '"><i class="bi bi-grid-3x3-gap"></i> ' + c.tx('tab_map') + '</button>' +
      '<button type="button" role="tab" data-act="tab" data-v="door" aria-selected="' + (S.tab === 'door') + '"><i class="bi bi-upc-scan"></i> ' + c.tx('tab_door') + ' <small>' + S.tickets.length + '</small></button></div>';
    var body;
    if (S.tab === 'map') {
      body = (S.live && S.live.show === show ? '<p class="tk-live' + c.fresh('live' + S.live.seat) + '"><i class="bi bi-lightning-charge"></i> ' + c.tx('live', { seats: S.live.seat }) + '</p>' : '') +
        seatMap(c, show, { big: true }) +
        '<div class="tk-legend"><span><i class="tk-seat std"></i>' + c.tx('free') + '</span><span><i class="tk-seat is-sold"></i>' + c.tx('taken') + '</span>' +
        '<span><i class="tk-seat is-held"></i>' + c.tx('held') + '</span><span><i class="tk-seat is-mine"></i>' + c.tx('yours') + '</span></div>';
    } else {
      var last = S.tickets[S.tickets.length - 1];
      var log = S.scans.slice().reverse().map(function (s) {
        return '<li class="tk-scan ' + (s.ok ? 'ok' : 'bad') + c.fresh('scan' + s.t) + '"><i class="bi ' + (s.ok ? 'bi-check-circle-fill' : 'bi-x-octagon-fill') + '"></i>' +
          '<div><b>' + s.id + '</b> · ' + c.esc(s.seats) + '<small>' + (s.ok ? c.tx('ok') : c.tx('dup', { time: s.first })) + '</small></div><time>' + hhmm(s.t) + '</time></li>';
      }).join('');
      body = '<div class="tk-door"><div class="tk-scanner' + (S.flash ? ' ' + S.flash : '') + '" aria-hidden="true"><i class="bi bi-upc-scan"></i><span class="tk-beam"></span></div>' +
        '<div class="dk-row"><button type="button" class="dk-btn" data-act="scan"' + (last ? '' : ' disabled') + '><i class="bi bi-qr-code-scan"></i> ' + c.tx('scan_yours') + '</button>' +
        '<button type="button" class="dk-btn ghost" data-act="scanother"><i class="bi bi-people"></i> ' + c.tx('scan_other') + '</button></div>' +
        '<p class="dk-muted">' + c.tx('scan_log') + '</p><ul class="tk-log">' + (log || '<li class="dk-empty">' + c.tx('none') + '</li>') + '</ul></div>';
    }
    c.console.innerHTML = stats + tabs + body;
    S.flash = null;
  }

  var ctx = KCDemo.create({
    key: 'ticket',
    hints: {
      1: ['[data-act="hold"]', '[data-act="seat"]'],
      2: ['[data-act="pay"]', '[data-act="hold"]', '[data-act="seat"]'],
      3: ['[data-act="scan"]', '[data-act="tab"][data-v="door"]'],
      4: ['[data-act="scan"]', '[data-act="tab"][data-v="door"]']
    },
    seed: seed,
    render: function (c) { phoneHtml(c); consoleHtml(c); },
    actions: {
      show: function (c, v) { c.S.show = Number(v); c.S.sel = []; c.S.expired = false; },
      seat: function (c, v) {
        var i = c.S.sel.indexOf(v);
        if (i !== -1) c.S.sel.splice(i, 1);
        else if (c.S.sel.length < 6) c.S.sel.push(v);
        c.S.expired = false;
        phoneHtml(c); c.bump('.qa-cartbar');
        return false;
      },
      hold: function (c) {
        if (!c.S.sel.length) return;
        c.S.held = { show: c.S.show, seats: c.S.sel.slice().sort(), until: c.now() + HOLD_MS };
        c.S.sel = []; c.S.view = 'hold'; c.S.tab = 'map';
        c.tick(1); c.nudge('staff');
      },
      cancel: function (c) { c.S.sel = c.S.held ? c.S.held.seats : []; c.S.held = null; c.S.view = 'pick'; },
      pay: function (c) {
        if (!c.S.held) return;
        c.S.seq += 1;
        c.S.tickets.push({ id: 'TK-' + c.S.seq, show: c.S.held.show, seats: c.S.held.seats, used: false });
        c.S.held = null; c.S.view = 'ticket';
        c.tick(2);
      },
      more: function (c) { c.S.view = 'pick'; },
      tab: function (c, v) { c.S.tab = v; },
      scan: function (c) {
        var tk = c.S.tickets[c.S.tickets.length - 1];
        if (!tk) return;
        var entry = { id: tk.id, seats: tk.seats.join(', '), t: c.now() };
        if (tk.used) { entry.ok = false; entry.first = tk.usedAt; c.tick(4); c.S.flash = 'bad'; }
        else { tk.used = true; tk.usedAt = hhmm(c.now()); entry.ok = true; c.tick(3); c.S.flash = 'ok'; }
        c.S.scans.push(entry);
        c.nudge('phone');
      },
      scanother: function (c) {
        var s = c.S.sold[c.S.show];
        c.S.scans.push({ id: 'TK-' + (900 + (Math.random() * 99 | 0)), seats: s[Math.random() * s.length | 0] || 'A1', t: c.now(), ok: true });
        c.S.flash = 'ok';
      }
    },
    every: function (c) {
      // other people keep booking the show you are looking at
      var S = c.S, show = S.show, taken = S.sold[show].concat(S.sel, S.held ? S.held.seats : []);
      S.tickets.forEach(function (tk) { taken = taken.concat(tk.seats); });
      var free = allSeats().filter(function (s) { return taken.indexOf(s) === -1; });
      if (free.length > 8 && Math.random() < 0.6) {
        var seat = free[Math.random() * free.length | 0];
        S.sold[show].push(seat); S.live = { show: show, seat: seat };
        c.save(); c.render();
      }
    }
  });

  // hold countdown, once a second while seats are held
  if (ctx) setInterval(function () {
    var S = ctx.S;
    if (!S.held) return;
    var left = S.held.until - Date.now();
    if (left <= 0) {
      S.held = null; S.view = 'pick'; S.expired = true; ctx.save(); ctx.render(); return;
    }
    var el = ctx.phone.querySelector('[data-countdown]'), bar = ctx.phone.querySelector('[data-countbar]');
    if (el) el.textContent = clock(left);
    if (bar) bar.style.setProperty('--w', (left / HOLD_MS * 100) + '%');
  }, 1000);
})();
