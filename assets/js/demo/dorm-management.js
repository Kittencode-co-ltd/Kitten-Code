/**
 * KITTEN CODE demo — dorm & apartment management (demo/dorm-management.html).
 * Console: the owner reads meters, issues the month's bills, sends LINE notices and sees who has paid.
 * Phone: the tenant of room 204 gets the bill with a PromptPay QR, pays and reads notices. Sample data only.
 */
(function () {
  'use strict';

  var RATE = { e: 8, w: 18 }, RENT = 4500, ME = '204';
  var ROOMS = ['101', '102', '103', '104', '201', '202', '203', '204', '301', '302', '303', '304'];
  var VACANT = { '103': 1, '302': 1 }, LATE = { '301': 1 };
  var NOTICES = ['water', 'clean', 'fire'];

  function prev(r, k) { var n = Number(r); return k === 'e' ? 1200 + n % 97 * 3 : 300 + n % 41; }
  function used(r, k) { var n = Number(r); return k === 'e' ? 90 + n % 7 * 14 : 5 + n % 5; }
  function seed() { return { tab: 'meter', e: '', w: '', saved: false, billed: false, paid: false, sent: [], notif: null, view: 'home', fix: null }; }
  function myUse(S) { return { e: Number(S.e) - prev(ME, 'e'), w: Number(S.w) - prev(ME, 'w') }; }
  function bill(S, r) {
    var u = r === ME ? myUse(S) : { e: used(r, 'e'), w: used(r, 'w') };
    return { e: u.e, w: u.w, te: u.e * RATE.e, tw: u.w * RATE.w, total: RENT + u.e * RATE.e + u.w * RATE.w };
  }
  function month() { try { return new Date().toLocaleDateString(lang(), { month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function lang() { var l = document.documentElement.lang || 'en'; return l === 'zh' ? 'zh-CN' : l; }

  function phone(c) {
    var S = c.S, body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo dr-logo"><i class="bi bi-house-door"></i></span><div><b>Kitten Residence</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    var b = S.billed ? bill(S, ME) : null;
    var billCard = b ? '<div class="qa-card dr-bill' + c.fresh('bill' + S.billed) + '"><div class="dk-row"><b>' + c.tx('bill_h', { m: month() }) + '</b><span class="dk-sp"></span><span class="dk-st ' + (S.paid ? 'ok' : 'warn') + '">' + c.tx(S.paid ? 'paid' : 'unpaid') + '</span></div>' +
      '<div class="dr-lines"><div><span>' + c.tx('rent') + '</span><b>' + c.baht(RENT) + '</b></div><div><span>' + c.tx('elec', { n: b.e }) + '</span><b>' + c.baht(b.te) + '</b></div><div><span>' + c.tx('water', { n: b.w }) + '</span><b>' + c.baht(b.tw) + '</b></div><div class="dr-tot"><span>' + c.tx('total') + '</span><b>' + c.baht(b.total) + '</b></div></div>' +
      (S.paid ? '<p class="qa-sub dr-rc"><i class="bi bi-receipt"></i> ' + c.tx('receipt_no', { n: 'R-' + ME + '-' + (new Date().getMonth() + 1) }) + '</p>' : '<button type="button" class="qa-primary" data-act="view" data-v="pay"><i class="bi bi-qr-code"></i> ' + c.tx('pay_btn') + '</button>') + '</div>' : '<div class="qa-card dr-wait"><i class="bi bi-hourglass"></i> ' + c.tx('no_bill') + '</div>';
    if (S.view === 'pay' && b && !S.paid) {
      body = '<div class="qa-sheet-head"><button type="button" class="qa-back" data-act="view" data-v="home" aria-label="' + c.tx('back') + '"><i class="bi bi-arrow-left"></i></button><h3>PromptPay</h3><span></span></div>' +
        '<div class="qa-card dr-pp"><b class="dr-amt">' + c.baht(b.total) + '</b><div class="dr-qr">' + c.fakeQR('pp' + ME + b.total, 'PromptPay') + '</div><small>' + c.tx('pp_note') + '</small></div>' +
        '<button type="button" class="qa-primary" data-act="pay"><i class="bi bi-check2-circle"></i> ' + c.tx('paid_btn') + '</button>';
    } else {
      body = '<div class="dr-room"><small>' + c.tx('room') + '</small><b>' + ME + '</b></div>' + billCard +
        '<p class="qa-sub">' + c.tx('notices') + '</p>' + (S.sent.length ? S.sent.slice().reverse().map(function (n, i) {
          return '<div class="qa-card dr-note' + c.fresh('n' + n.id) + '"><i class="bi bi-megaphone"></i><div><b>' + c.tx('nt_' + n.k) + '</b><small>' + c.tx('ntd_' + n.k) + '</small></div></div>';
        }).join('') : '<p class="qa-sub dr-none">' + c.tx('no_notice') + '</p>');
    }
    c.phone.innerHTML = '<header class="qa-head dr-line"><div class="qa-shop"><span class="qa-logo dr-logo"><i class="bi bi-house-door"></i></span><div><strong>Kitten Residence</strong><small>LINE OA</small></div></div></header>' + notif + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S;
    var occ = ROOMS.filter(function (r) { return !VACANT[r]; });
    var paidN = S.billed ? occ.filter(function (r) { return r === ME ? S.paid : !LATE[r] && Number(r) % 3 !== 0; }).length : 0;
    var due = S.billed ? occ.reduce(function (a, r) { return a + bill(S, r).total; }, 0) : 0;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_occ') + '</span><b>' + occ.length + '/' + ROOMS.length + '</b></div>' +
      '<div><span>' + c.tx('k_billed') + '</span><b>' + c.baht(due) + '</b></div><div><span>' + c.tx('k_paid') + '</span><b>' + paidN + '/' + occ.length + '</b></div><div><span>' + c.tx('k_late') + '</span><b>' + (S.billed ? 1 : 0) + '</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' + [['meter', 'bi-speedometer'], ['bills', 'bi-receipt'], ['rooms', 'bi-grid-3x3-gap'], ['notice', 'bi-megaphone']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + '</button>';
    }).join('') + '</div>';
    var body;
    if (S.tab === 'meter') {
      var okE = Number(S.e) > prev(ME, 'e'), okW = Number(S.w) > prev(ME, 'w');
      body = '<div class="dk-card"><h4>' + c.tx('meter_h', { m: month() }) + '<small>' + c.tx('rates', { e: RATE.e, w: RATE.w }) + '</small></h4><div class="dk-scroll"><table class="dk-table dr-mt"><thead><tr><th>' + c.tx('room') + '</th><th class="r">' + c.tx('e_prev') + '</th><th>' + c.tx('e_now') + '</th><th class="r">' + c.tx('w_prev') + '</th><th>' + c.tx('w_now') + '</th></tr></thead><tbody>' +
        occ.map(function (r) {
          if (r === ME) return '<tr class="ev-me"><td><b>' + r + '</b></td><td class="r">' + prev(r, 'e') + '</td><td><input class="dk-input dr-in' + (S.e && !okE ? ' is-bad' : '') + '" type="number" inputmode="numeric" data-bind="e" value="' + c.esc(S.e) + '" placeholder="' + (prev(r, 'e') + 120) + '"' + (S.saved ? ' disabled' : '') + '></td><td class="r">' + prev(r, 'w') + '</td><td><input class="dk-input dr-in' + (S.w && !okW ? ' is-bad' : '') + '" type="number" inputmode="numeric" data-bind="w" value="' + c.esc(S.w) + '" placeholder="' + (prev(r, 'w') + 6) + '"' + (S.saved ? ' disabled' : '') + '></td></tr>';
          return '<tr><td>' + r + '</td><td class="r">' + prev(r, 'e') + '</td><td>' + (prev(r, 'e') + used(r, 'e')) + '</td><td class="r">' + prev(r, 'w') + '</td><td>' + (prev(r, 'w') + used(r, 'w')) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="dk-row dr-act"><p class="dk-muted">' + c.tx(S.saved ? 'saved_note' : 'meter_tip') + '</p><span class="dk-sp"></span>' +
        (S.saved ? '<button type="button" class="dk-btn ghost sm" data-act="edit"><i class="bi bi-pencil"></i> ' + c.tx('edit') + '</button>' : '<button type="button" class="dk-btn" data-act="fill"><i class="bi bi-magic"></i> ' + c.tx('fill') + '</button><button type="button" class="dk-btn" data-act="savem"' + (okE && okW ? '' : ' disabled') + '><i class="bi bi-check2"></i> ' + c.tx('save') + '</button>') + '</div></div>';
    } else if (S.tab === 'bills') {
      body = '<div class="dk-card"><h4>' + c.tx('bills_h', { m: month() }) + '</h4>' + (S.billed ? '<div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('room') + '</th><th class="r">' + c.tx('rent') + '</th><th class="r">' + c.tx('elec_s') + '</th><th class="r">' + c.tx('water_s') + '</th><th class="r">' + c.tx('total') + '</th><th>' + c.tx('status') + '</th></tr></thead><tbody>' +
        occ.map(function (r) {
          var b = bill(S, r), st = r === ME ? (S.paid ? 'paid' : 'unpaid') : LATE[r] ? 'late' : Number(r) % 3 === 0 ? 'unpaid' : 'paid';
          return '<tr class="' + (r === ME ? 'ev-me' + c.fresh('bp' + S.paid) : '') + '"><td><b>' + r + '</b></td><td class="r">' + c.num(RENT) + '</td><td class="r">' + c.num(b.te) + '</td><td class="r">' + c.num(b.tw) + '</td><td class="r"><b>' + c.num(b.total) + '</b></td><td><span class="dk-st ' + { paid: 'ok', unpaid: 'warn', late: 'bad' }[st] + '">' + c.tx(st) + '</span></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="dr-gen"><p class="dk-muted">' + c.tx(S.saved ? 'gen_ready' : 'gen_wait') + '</p><button type="button" class="dk-btn" data-act="gen"' + (S.saved ? '' : ' disabled') + '><i class="bi bi-send"></i> ' + c.tx('gen') + '</button></div>') + '</div>';
    } else if (S.tab === 'rooms') {
      body = '<div class="dk-card"><h4>' + c.tx('rooms_h') + '</h4><div class="dr-grid">' + ROOMS.map(function (r) {
        var st = VACANT[r] ? 'vac' : LATE[r] && S.billed ? 'late' : r === ME && S.billed && !S.paid ? 'due' : 'occ';
        return '<div class="dr-cell is-' + st + (r === ME ? ' is-me' : '') + '"><b>' + r + '</b><small>' + c.tx('rs_' + st) + '</small></div>';
      }).join('') + '</div><div class="dr-legend">' + ['occ', 'due', 'late', 'vac'].map(function (k) { return '<span class="is-' + k + '">' + c.tx('rs_' + k) + '</span>'; }).join('') + '</div></div>';
    } else {
      body = '<div class="dk-card"><h4>' + c.tx('notice_h') + '<small>' + c.tx('to_all', { n: occ.length }) + '</small></h4><div class="dr-nts">' + NOTICES.map(function (k) {
        var done = S.sent.some(function (n) { return n.k === k; });
        return '<div class="dr-nt"><i class="bi bi-megaphone"></i><div><b>' + c.tx('nt_' + k) + '</b><small>' + c.tx('ntd_' + k) + '</small></div>' + (done ? '<span class="dk-st ok">' + c.tx('sent') + '</span>' : '<button type="button" class="dk-btn sm" data-act="notice" data-v="' + k + '"><i class="bi bi-line"></i> ' + c.tx('send') + '</button>') + '</div>';
      }).join('') + '</div></div>';
    }
    c.console.innerHTML = stats + tabs + body;
  }

  KCDemo.create({
    key: 'dorm',
    hints: {
      1: ['[data-act="savem"]:not([disabled])', '[data-act="fill"]', '[data-act="tab"][data-v="meter"]'],
      2: ['[data-act="gen"]', '[data-act="tab"][data-v="bills"]', '[data-act="fill"]'],
      3: ['[data-act="pay"]', '[data-act="view"][data-v="pay"]', '[data-act="gen"]', '[data-act="tab"][data-v="bills"]'],
      4: ['[data-act="notice"]', '[data-act="tab"][data-v="notice"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    onInput: function (c) {
      var okE = Number(c.S.e) > prev(ME, 'e'), okW = Number(c.S.w) > prev(ME, 'w');
      var b = c.console.querySelector('[data-act="savem"]');
      if (b) b.disabled = !(okE && okW);
    },
    actions: {
      notif: function (c) { c.S.notif = null; },
      tab: function (c, v) { c.S.tab = v; },
      view: function (c, v) { c.S.view = v; },
      fill: function (c) { c.S.e = String(prev(ME, 'e') + 126); c.S.w = String(prev(ME, 'w') + 7); },
      savem: function (c) {
        if (!(Number(c.S.e) > prev(ME, 'e') && Number(c.S.w) > prev(ME, 'w'))) return false;
        c.S.saved = true; c.S.tab = 'bills'; c.tick(1);
      },
      edit: function (c) { if (c.S.billed) { c.toast(c.t('locked'), 'bi-lock'); return false; } c.S.saved = false; },
      gen: function (c) {
        if (!c.S.saved) return false;
        c.S.billed = true; c.S.notif = { k: 'n_bill', v: { t: c.baht(bill(c.S, ME).total) } };
        c.tick(2); c.nudge('phone');
      },
      pay: function (c) { c.S.paid = true; c.S.view = 'home'; c.S.notif = { k: 'n_paid' }; c.tick(3); c.nudge('staff'); },
      notice: function (c, v) {
        if (c.S.sent.some(function (n) { return n.k === v; })) return false;
        c.S.sent.push({ k: v, id: c.S.sent.length + 1 }); c.S.notif = { k: 'n_notice', v: { t: c.t('nt_' + v) } };
        c.tick(4); c.nudge('phone');
      }
    }
  });
})();
