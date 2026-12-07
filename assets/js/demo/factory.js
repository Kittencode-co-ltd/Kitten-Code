/**
 * Live demo: factory suite, HRM + ERP + POS (demo/factory.html).
 * Phone: an employee clocks in and asks for leave.
 * Staff screen: HR (attendance, leave approval, overtime), production (orders that use raw
 * materials by recipe), stock levels with low-stock warnings, and a sales counter for finished goods.
 */
(function () {
  'use strict';
  if (!window.KCDemo) return;

  var BOM = {
    jar: { chili: 0.2, garlic: 0.05, jar: 1, label: 1 },
    pack: { chili: 0.15, lemongrass: 0.1, pouch: 1, label: 1 }
  };
  var PRICE = { jar: 89, pack: 45 };
  var UNIT = { chili: 'kg', garlic: 'kg', lemongrass: 'kg', jar: 'pcs', pouch: 'pcs', label: 'pcs' };
  var MIN = { chili: 15, garlic: 5, lemongrass: 5, jar: 100, pouch: 80, label: 150 };

  function hhmm(ts) { var d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

  function seed() {
    return {
      tab: 'hr',
      emps: [
        { id: 'me', n: 'Somsak K.', dept: 'line2', in: null, st: 'none', ot: 4 },
        { id: 'e2', n: 'Malee T.', dept: 'line1', in: '07:48', st: 'present', ot: 6 },
        { id: 'e3', n: 'Arthit W.', dept: 'line1', in: '08:07', st: 'late', ot: 2 },
        { id: 'e4', n: 'Nok J.', dept: 'qc', in: '07:55', st: 'present', ot: 0 },
        { id: 'e5', n: 'Preecha L.', dept: 'store', in: null, st: 'leave', ot: 3 },
        { id: 'e6', n: 'Ying C.', dept: 'line2', in: '07:59', st: 'present', ot: 5 }
      ],
      leaves: [{ id: 'L1', emp: 'Arthit W.', type: 'personal', day: 'fri', st: 'pending' }],
      raw: { chili: 42, garlic: 9.5, lemongrass: 6, jar: 260, pouch: 120, label: 480 },
      fg: { jar: 48, pack: 20 },
      orders: [{ id: 'MO-1041', prod: 'pack', qty: 40, st: 'running' }],
      seq: 1041,
      plan: { prod: 'jar', qty: 100 },
      cart: {}, sales: 12450, bills: 7,
      leaveForm: { type: 'sick', day: 'tomorrow' },
      phoneView: 'home', notif: null
    };
  }

  function need(prod, qty) { var o = {}; Object.keys(BOM[prod]).forEach(function (k) { o[k] = +(BOM[prod][k] * qty).toFixed(2); }); return o; }
  function short(S, prod, qty) {
    var n = need(prod, qty), out = [];
    Object.keys(n).forEach(function (k) { if (S.raw[k] < n[k]) out.push(k); });
    return out;
  }
  function fmt(v, k) { return (UNIT[k] === 'kg' ? (+v).toFixed(1) : Math.round(v)) + ' ' + UNIT[k]; }

  function phone(c) {
    var S = c.S, me = S.emps[0], body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo"><i class="bi bi-buildings"></i></span><div><b>HR</b>' + c.tx(S.notif) + '</div></div>' : '';
    if (S.phoneView === 'leave') {
      var types = ['sick', 'personal', 'vacation'], days = ['tomorrow', 'fri', 'mon'];
      body = '<div class="qa-sheet-head"><button type="button" class="qa-back" data-act="pview" data-v="home" aria-label="' + c.tx('back') + '"><i class="bi bi-arrow-left"></i></button><h3>' + c.tx('req_leave') + '</h3><span></span></div>' +
        '<p class="qa-sub">' + c.tx('leave_type') + '</p><div class="qa-pills">' + types.map(function (x) { return '<button type="button" class="qa-pill' + (S.leaveForm.type === x ? ' is-on' : '') + '" data-act="ltype" data-v="' + x + '">' + c.tx('lt_' + x) + '</button>'; }).join('') + '</div>' +
        '<p class="qa-sub">' + c.tx('leave_day') + '</p><div class="qa-pills">' + days.map(function (x) { return '<button type="button" class="qa-pill' + (S.leaveForm.day === x ? ' is-on' : '') + '" data-act="lday" data-v="' + x + '">' + c.tx('d_' + x) + '</button>'; }).join('') + '</div>' +
        '<div class="qa-card fa-quota"><span>' + c.tx('quota') + '</span><b>' + c.tx('quota_val') + '</b></div>' +
        '<button type="button" class="qa-primary" data-act="sendleave"><i class="bi bi-send"></i> ' + c.tx('send_req') + '</button>';
    } else {
      var mine = S.leaves.filter(function (l) { return l.me; });
      var clock = me.in
        ? '<div class="fa-clock is-in"><i class="bi bi-check-circle-fill"></i><b>' + c.tx('clocked_in') + ' ' + me.in + '</b><small><i class="bi bi-geo-alt-fill"></i> ' + c.tx('loc_ok') + '</small></div>'
        : '<button type="button" class="fa-clock" data-act="clockin"><i class="bi bi-fingerprint"></i><b>' + c.tx('clock_in') + '</b><small><i class="bi bi-geo-alt"></i> ' + c.tx('loc_ok') + '</small></button>';
      body = '<p class="qa-sub">' + c.tx('hello') + ', Somsak · ' + c.tx('dept_line2') + '</p>' + clock +
        '<div class="fa-tiles"><div class="qa-card"><small>' + c.tx('ot_week') + '</small><b>' + me.ot + ' ' + c.tx('hrs') + '</b></div><div class="qa-card"><small>' + c.tx('leave_left') + '</small><b>' + c.tx('quota_val') + '</b></div></div>' +
        '<button type="button" class="qa-opt" data-act="pview" data-v="leave"><i class="bi bi-calendar2-x"></i> ' + c.tx('req_leave') + '<b><i class="bi bi-chevron-right"></i></b></button>' +
        (mine.length ? '<div class="qa-card"><p class="qa-sub">' + c.tx('my_requests') + '</p>' + mine.slice().reverse().map(function (l) {
          var cls = { pending: 'warn', approved: 'ok', rejected: 'bad' }[l.st];
          return '<div class="fa-req' + c.fresh('ph' + l.id + l.st) + '"><span>' + c.tx('lt_' + l.type) + ' · ' + c.tx('d_' + l.day) + '</span><span class="dk-st ' + cls + '">' + c.tx('ls_' + l.st) + '</span></div>';
        }).join('') + '</div>' : '');
    }
    c.phone.innerHTML = '<header class="qa-head"><div class="qa-shop"><span class="qa-logo"><i class="bi bi-person-badge"></i></span><div><strong>Kitten Foods</strong><small>' + c.tx('staff_app') + '</small></div></div></header>' +
      notif + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S;
    var present = S.emps.filter(function (e) { return e.st === 'present' || e.st === 'late'; }).length;
    var low = Object.keys(MIN).filter(function (k) { return S.raw[k] < MIN[k]; }).length;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('at_work') + '</span><b>' + present + ' / ' + S.emps.length + '</b></div>' +
      '<div><span>' + c.tx('open_mo') + '</span><b>' + S.orders.filter(function (o) { return o.st !== 'done'; }).length + '</b></div>' +
      '<div><span>' + c.tx('low_stock') + '</span><b class="' + (low ? 'fa-red' : '') + '">' + low + '</b></div>' +
      '<div><span>' + c.tx('sales_today') + '</span><b>' + c.baht(S.sales) + '</b></div></div>';
    var pend = S.leaves.filter(function (l) { return l.st === 'pending'; }).length;
    var tabs = '<div class="qc-tabs" role="tablist">' + [['hr', 'bi-people', pend], ['prod', 'bi-gear-wide-connected', 0], ['stock', 'bi-box-seam', low], ['pos', 'bi-cart3', 0]].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + (t[2] ? ' <small>' + t[2] + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    var body = '';
    if (S.tab === 'hr') {
      body = '<div class="dk-grid2 fa-hr"><div class="dk-card"><h4>' + c.tx('attendance') + '<small>' + c.tx('today') + '</small></h4><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('emp') + '</th><th>' + c.tx('dept') + '</th><th>' + c.tx('in') + '</th><th>' + c.tx('status') + '</th><th class="r">OT</th></tr></thead><tbody>' +
        S.emps.map(function (e) {
          var cls = { present: 'ok', late: 'warn', leave: 'info', none: '' }[e.st];
          return '<tr class="' + (e.id === 'me' ? 'ev-me ' + c.fresh('emp' + e.st).trim() : '') + '"><td><b>' + c.esc(e.n) + '</b>' + (e.id === 'me' ? ' <span class="qc-you">' + c.tx('you') + '</span>' : '') + '</td><td>' + c.tx('dept_' + e.dept) + '</td><td>' + (e.in || '—') + '</td><td><span class="dk-st ' + cls + '">' + c.tx('es_' + e.st) + '</span></td><td class="r">' + e.ot + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' +
        '<div class="dk-card"><h4>' + c.tx('leave_reqs') + '<small>' + pend + ' ' + c.tx('pending') + '</small></h4><ul class="fa-leaves">' +
        S.leaves.slice().reverse().map(function (l) {
          var cls = { pending: 'warn', approved: 'ok', rejected: 'bad' }[l.st];
          return '<li class="' + c.fresh('lv' + l.id + l.st).trim() + (l.me ? ' is-mine' : '') + '"><div><b>' + c.esc(l.emp) + '</b>' + (l.me ? ' <span class="qc-you">' + c.tx('you') + '</span>' : '') + '<small>' + c.tx('lt_' + l.type) + ' · ' + c.tx('d_' + l.day) + '</small></div>' +
            (l.st === 'pending' ? '<div class="dk-row"><button type="button" class="dk-btn sm ok" data-act="approve" data-v="' + l.id + '">' + c.tx('approve') + '</button><button type="button" class="dk-btn sm ghost" data-act="reject" data-v="' + l.id + '">' + c.tx('reject') + '</button></div>' : '<span class="dk-st ' + cls + '">' + c.tx('ls_' + l.st) + '</span>') + '</li>';
        }).join('') + '</ul></div></div>';
    } else if (S.tab === 'prod') {
      var p = S.plan, sh = short(S, p.prod, p.qty), n = need(p.prod, p.qty);
      body = '<div class="dk-grid2"><div class="dk-card fa-plan"><h4>' + c.tx('new_mo') + '</h4>' +
        '<div class="dk-row"><label class="dk-field">' + c.tx('product') + '<select class="dk-select" data-act-change="pprod">' + ['jar', 'pack'].map(function (k) { return '<option value="' + k + '"' + (p.prod === k ? ' selected' : '') + '>' + c.tx('p_' + k) + '</option>'; }).join('') + '</select></label>' +
        '<label class="dk-field">' + c.tx('qty') + '<div class="qa-party sm"><button type="button" data-act="pqty" data-v="-50" aria-label="-"><i class="bi bi-dash"></i></button><b>' + p.qty + '</b><button type="button" data-act="pqty" data-v="50" aria-label="+"><i class="bi bi-plus"></i></button></div></label></div>' +
        '<p class="dk-muted">' + c.tx('uses') + '</p><table class="dk-table"><tbody>' + Object.keys(n).map(function (k) {
          var bad = S.raw[k] < n[k];
          return '<tr><td>' + c.tx('m_' + k) + '</td><td class="r">' + fmt(n[k], k) + '</td><td class="r ' + (bad ? 'fa-red' : 'dk-muted') + '">' + c.tx('have') + ' ' + fmt(S.raw[k], k) + '</td></tr>';
        }).join('') + '</tbody></table>' +
        (sh.length ? '<p class="fa-warn"><i class="bi bi-exclamation-triangle"></i> ' + c.tx('not_enough') + '</p>' : '') +
        '<button type="button" class="dk-btn" data-act="startmo"' + (sh.length ? ' disabled' : '') + '><i class="bi bi-play-fill"></i> ' + c.tx('start_mo') + '</button></div>' +
        '<div class="dk-card"><h4>' + c.tx('orders') + '</h4><ul class="fa-mos">' + S.orders.slice().reverse().map(function (o) {
          var cls = { running: 'acc', done: 'ok' }[o.st];
          return '<li class="' + c.fresh('mo' + o.id + o.st).trim() + '"><div><b>' + o.id + '</b><small>' + c.tx('p_' + o.prod) + ' × ' + o.qty + '</small></div><span class="dk-st ' + cls + '">' + c.tx('ms_' + o.st) + '</span>' +
            (o.st === 'running' ? '<button type="button" class="dk-btn sm dark" data-act="finish" data-v="' + o.id + '">' + c.tx('finish') + '</button>' : '') + '</li>';
        }).join('') + '</ul></div></div>';
    } else if (S.tab === 'stock') {
      body = '<div class="dk-grid2"><div class="dk-card"><h4>' + c.tx('raw') + '</h4>' + Object.keys(MIN).map(function (k) {
        var pct = Math.min(100, S.raw[k] / (MIN[k] * 3) * 100), lowk = S.raw[k] < MIN[k];
        return '<div class="ev-bud"><div class="dk-row"><span>' + c.tx('m_' + k) + '</span><span class="dk-sp"></span>' + (lowk ? '<span class="dk-st bad">' + c.tx('reorder') + '</span>' : '') + '<small>' + fmt(S.raw[k], k) + '</small></div><div class="dk-bar ' + (lowk ? 'bad' : 'ok') + '"><i style="--w:' + pct + '%"></i></div></div>';
      }).join('') + '<button type="button" class="dk-btn ghost sm" data-act="restock"><i class="bi bi-truck"></i> ' + c.tx('restock') + '</button></div>' +
        '<div class="dk-card"><h4>' + c.tx('finished') + '</h4><table class="dk-table"><thead><tr><th>' + c.tx('product') + '</th><th class="r">' + c.tx('in_stock') + '</th><th class="r">' + c.tx('price') + '</th></tr></thead><tbody>' +
        ['jar', 'pack'].map(function (k) { return '<tr class="' + c.fresh('fg' + k + S.fg[k]).trim() + '"><td>' + c.tx('p_' + k) + '</td><td class="r"><b>' + S.fg[k] + '</b></td><td class="r">' + c.baht(PRICE[k]) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    } else {
      var items = Object.keys(S.cart), total = items.reduce(function (a, k) { return a + S.cart[k] * PRICE[k]; }, 0);
      body = '<div class="dk-grid2"><div class="fa-pos">' + ['jar', 'pack'].map(function (k) {
        return '<button type="button" class="fa-prod" data-act="add" data-v="' + k + '"' + ((S.cart[k] || 0) >= S.fg[k] ? ' disabled' : '') + '><span class="fa-pic ' + k + '" aria-hidden="true"></span><b>' + c.tx('p_' + k) + '</b><small>' + c.baht(PRICE[k]) + ' · ' + c.tx('in_stock') + ' ' + S.fg[k] + '</small></button>';
      }).join('') + '</div>' +
        '<div class="dk-card fa-bill"><h4>' + c.tx('bill') + '<small>' + c.tx('bills_today') + ' ' + S.bills + '</small></h4>' +
        (items.length ? '<table class="dk-table"><tbody>' + items.map(function (k) { return '<tr><td>' + c.tx('p_' + k) + '</td><td class="r">× ' + S.cart[k] + '</td><td class="r">' + c.baht(S.cart[k] * PRICE[k]) + '</td><td class="r"><button type="button" class="dk-btn sm ghost" data-act="rm" data-v="' + k + '" aria-label="-"><i class="bi bi-dash"></i></button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="dk-empty">' + c.tx('bill_empty') + '</p>') +
        '<div class="dk-row fa-total"><span>' + c.tx('total') + '</span><span class="dk-sp"></span><b>' + c.baht(total) + '</b></div>' +
        '<button type="button" class="dk-btn" data-act="checkout"' + (items.length ? '' : ' disabled') + '><i class="bi bi-receipt"></i> ' + c.tx('checkout') + '</button>' +
        (S.lastBill ? '<p class="dk-muted fa-last' + c.fresh('bill' + S.bills) + '"><i class="bi bi-check2-circle"></i> ' + c.tx('paid_bill', { n: S.lastBill }) + '</p>' : '') + '</div></div>';
    }
    c.console.innerHTML = stats + tabs + '<div class="ev-body">' + body + '</div>';
  }

  KCDemo.create({
    key: 'factory',
    hints: {
      1: ['[data-act="clockin"]', '[data-act="pview"][data-v="home"]'],
      2: function (c) {
        return c.S.leaves.some(function (l) { return l.me && l.st === 'pending'; })
          ? ['.fa-leaves li.is-mine [data-act="approve"]', '[data-act="tab"][data-v="hr"]']
          : ['[data-act="sendleave"]', '[data-act="pview"][data-v="leave"]'];
      },
      3: ['[data-act="finish"]', '[data-act="startmo"]', '[data-act="tab"][data-v="prod"]'],
      4: ['[data-act="checkout"]', '[data-act="add"]', '[data-act="tab"][data-v="pos"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      pview: function (c, v) { c.S.phoneView = v; },
      ltype: function (c, v) { c.S.leaveForm.type = v; },
      lday: function (c, v) { c.S.leaveForm.day = v; },
      clockin: function (c) {
        var me = c.S.emps[0]; me.in = hhmm(c.now()); me.st = 'present';
        c.S.tab = 'hr'; c.tick(1); c.nudge('staff');
      },
      sendleave: function (c) {
        c.S.leaves.push({ id: 'L' + (c.S.leaves.length + 1) + '-' + (c.now() % 1000), emp: 'Somsak K.', type: c.S.leaveForm.type, day: c.S.leaveForm.day, st: 'pending', me: 1 });
        c.S.phoneView = 'home'; c.S.tab = 'hr'; c.nudge('staff');
      },
      approve: function (c, v) {
        c.S.leaves.forEach(function (l) { if (l.id === v) { l.st = 'approved'; if (l.me) { c.S.notif = 'n_ok'; c.tick(2); c.nudge('phone'); } } });
      },
      reject: function (c, v) {
        c.S.leaves.forEach(function (l) { if (l.id === v) { l.st = 'rejected'; if (l.me) { c.S.notif = 'n_no'; c.nudge('phone'); } } });
      },
      tab: function (c, v) { c.S.tab = v; },
      pprod: function (c, v) { c.S.plan.prod = v; },
      pqty: function (c, v) { c.S.plan.qty = Math.max(50, Math.min(500, c.S.plan.qty + Number(v))); },
      startmo: function (c) {
        var p = c.S.plan;
        if (short(c.S, p.prod, p.qty).length) return;
        var n = need(p.prod, p.qty);
        Object.keys(n).forEach(function (k) { c.S.raw[k] = +(c.S.raw[k] - n[k]).toFixed(2); });
        c.S.seq += 1;
        c.S.orders.push({ id: 'MO-' + c.S.seq, prod: p.prod, qty: p.qty, st: 'running', mine: 1 });
      },
      finish: function (c, v) {
        c.S.orders.forEach(function (o) { if (o.id === v && o.st === 'running') { o.st = 'done'; c.S.fg[o.prod] += o.qty; c.tick(3); } });
      },
      restock: function (c) { Object.keys(MIN).forEach(function (k) { if (c.S.raw[k] < MIN[k] * 2) c.S.raw[k] = +(MIN[k] * 3).toFixed(2); }); },
      add: function (c, v) { if ((c.S.cart[v] || 0) < c.S.fg[v]) c.S.cart[v] = (c.S.cart[v] || 0) + 1; c.S.lastBill = null; },
      rm: function (c, v) { c.S.cart[v] -= 1; if (c.S.cart[v] <= 0) delete c.S.cart[v]; },
      checkout: function (c) {
        var total = 0;
        Object.keys(c.S.cart).forEach(function (k) { c.S.fg[k] -= c.S.cart[k]; total += c.S.cart[k] * PRICE[k]; });
        if (!total) return;
        c.S.sales += total; c.S.bills += 1; c.S.lastBill = c.baht(total); c.S.cart = {};
        c.tick(4);
      }
    }
  });
})();
