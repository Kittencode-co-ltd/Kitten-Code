/**
 * KITTEN CODE demo — HR: time clock, leave & payroll (demo/hr-payroll.html).
 * Phone: an employee clocks in with location, asks for leave and reads the payslip.
 * Console: HR sees today's attendance, approves leave and runs payroll with sample deductions.
 * Sample people, salaries and rates only.
 */
(function () {
  'use strict';

  var ME = '@me', EMP = 'Nan';
  var STAFF = [[ME, 18000, 1200], ['Arm K.', 22000, 0], ['Fern T.', 16500, 800], ['Bank P.', 25000, 2400], ['Ploy S.', 19500, 0]];
  var ATT = [['Arm K.', '08:41', 'ok'], ['Fern T.', '08:56', 'ok'], ['Bank P.', '09:12', 'late'], ['Ploy S.', null, 'leave']];
  var LEAVES = [['Ploy S.', 'sick', 0, 'ok'], ['Arm K.', 'annual', 2, 'wait']];
  var DAYS = [3, 4, 8];
  var SSO_RATE = .05, SSO_CAP = 875;

  function seed() { return { view: 'home', tab: 'time', inAt: null, ltype: 'annual', lday: null, leave: null, decided: {}, paid: false, notif: null }; }
  function now() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function day(n) { var d = new Date(), l = document.documentElement.lang || 'en'; d.setDate(d.getDate() + n); try { return d.toLocaleDateString(l === 'zh' ? 'zh-CN' : l, { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return d.toDateString(); } }
  function sso(b) { return Math.min(Math.round(b * SSO_RATE), SSO_CAP); }
  function who(c, n) { return n === ME ? c.tx('you', { n: EMP }) : c.esc(n); }

  function phone(c) {
    var S = c.S, body, me = STAFF[0];
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo nx-logo"><i class="bi bi-person-workspace"></i></span><div><b>Kitten Works HR</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    var nav = '<nav class="nx-nav">' + [['home', 'bi-clock'], ['leave', 'bi-calendar2-minus'], ['pay', 'bi-receipt']].map(function (v) {
      return '<button type="button" data-act="view" data-v="' + v[0] + '"' + (S.view === v[0] ? ' aria-current="page"' : '') + '><i class="bi ' + v[1] + '"></i> ' + c.tx('nav_' + v[0]) + '</button>';
    }).join('') + '</nav>';
    if (S.view === 'leave') {
      body = '<div class="qa-card nx-card"><div class="nx-row"><span>' + c.tx('lt_annual') + '</span><b>' + c.tx('days_left', { n: S.leave && S.leave.st === 'ok' && S.leave.t === 'annual' ? 5 : 6 }) + '</b></div><div class="nx-row"><span>' + c.tx('lt_sick') + '</span><b>' + c.tx('days_left', { n: 30 }) + '</b></div></div>' +
        (S.leave ? '<div class="qa-card nx-row' + c.fresh('lv' + S.leave.st) + '"><i class="bi bi-calendar2-minus"></i><span><b>' + c.tx('lt_' + S.leave.t) + '</b><small>' + day(DAYS[S.leave.d]) + '</small></span><span class="dk-st ' + (S.leave.st === 'ok' ? 'ok' : 'warn') + '">' + c.tx('ls_' + S.leave.st) + '</span></div>'
          : '<p class="qa-sub">' + c.tx('l_type') + '</p><div class="nx-chips">' + ['annual', 'sick', 'personal'].map(function (t) {
            return '<button type="button" class="nx-chip' + (S.ltype === t ? ' is-on' : '') + '" data-act="ltype" data-v="' + t + '">' + c.tx('lt_' + t) + '</button>';
          }).join('') + '</div><p class="qa-sub">' + c.tx('l_day') + '</p><div class="nx-chips">' + DAYS.map(function (d, i) {
            return '<button type="button" class="nx-chip' + (S.lday === i ? ' is-on' : '') + '" data-act="lday" data-v="' + i + '">' + day(d) + '</button>';
          }).join('') + '</div><button type="button" class="qa-primary" data-act="ask"' + (S.lday == null ? ' disabled' : '') + '><i class="bi bi-send"></i> ' + c.tx('ask') + '</button>');
    } else if (S.view === 'pay') {
      body = S.paid ? '<div class="qa-card nx-card' + c.fresh('slip') + '"><b>' + c.tx('slip_h') + '</b><small>' + c.tx('period') + '</small>' +
        [['base', me[1]], ['ot', me[2]], ['sso', -sso(me[1])]].map(function (r) { return '<div class="nx-row" style="margin-top:6px"><span>' + c.tx('p_' + r[0]) + '</span><b>' + (r[1] < 0 ? '−' : '') + c.baht(Math.abs(r[1])) + '</b></div>'; }).join('') +
        '<div class="nx-row" style="margin-top:8px;border-top:1px solid var(--qa-line);padding-top:8px"><span><b>' + c.tx('p_net') + '</b></span><b>' + c.baht(me[1] + me[2] - sso(me[1])) + '</b></div><p class="nx-note">' + c.tx('sample') + '</p></div>'
        : '<div class="qa-card nx-card nx-big"><i class="bi bi-receipt"></i><small>' + c.tx('slip_wait') + '</small></div>';
    } else {
      body = '<div class="qa-card nx-card nx-big' + c.fresh('in' + !!S.inAt) + '"><small>' + day(0) + '</small><span class="nx-amt">' + (S.inAt || '--:--') + '</span><small><i class="bi bi-geo-alt"></i> ' + c.tx('geo') + '</small>' +
        (S.inAt ? '<span class="dk-st ok">' + c.tx('clocked', { t: S.inAt }) + '</span>' : '<button type="button" class="qa-primary" data-act="clock"><i class="bi bi-fingerprint"></i> ' + c.tx('clock') + '</button>') + '</div>' +
        '<p class="qa-sub">' + c.tx('hi', { n: EMP }) + '</p><div class="qa-card nx-row"><i class="bi bi-calendar2-check"></i><span><b>' + c.tx('shift') + '</b><small>08:30–17:30</small></span></div>';
    }
    c.phone.innerHTML = '<header class="qa-head nx-head"><div class="qa-shop"><span class="qa-logo nx-logo"><i class="bi bi-person-workspace"></i></span><div><strong>Kitten Works HR</strong><small>' + c.tx('app') + '</small></div></div></header>' + notif + nav + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S;
    var att = ATT.map(function (a) { return { n: a[0], t: a[1], st: a[2] }; });
    att.unshift({ n: ME, t: S.inAt, st: S.inAt ? (S.inAt > '09:00' ? 'late' : 'ok') : 'none' });
    var leaves = LEAVES.map(function (l, i) { return { id: 'l' + i, n: l[0], t: l[1], d: l[2], st: S.decided['l' + i] || l[3] }; });
    if (S.leave) leaves.unshift({ id: 'me', n: ME, t: S.leave.t, d: S.leave.d, st: S.leave.st });
    var waiting = leaves.filter(function (l) { return l.st === 'wait'; }).length;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_staff') + '</span><b>' + STAFF.length + '</b></div><div><span>' + c.tx('k_in') + '</span><b>' + att.filter(function (a) { return a.t; }).length + '/' + STAFF.length + '</b></div>' +
      '<div><span>' + c.tx('k_leave') + '</span><b>' + waiting + '</b></div><div><span>' + c.tx('k_payroll') + '</span><b>' + c.baht(STAFF.reduce(function (a, s) { return a + s[1] + s[2] - sso(s[1]); }, 0)) + '</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' + [['time', 'bi-clock-history'], ['leave', 'bi-calendar2-minus'], ['payroll', 'bi-cash-stack']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + (t[0] === 'leave' && waiting ? '<small>' + waiting + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    var body, STC = { ok: 'ok', late: 'warn', leave: 'info', none: '' };
    if (S.tab === 'time') {
      body = '<div class="dk-card"><h4>' + c.tx('att_h') + '<small>' + day(0) + '</small></h4><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('emp') + '</th><th>' + c.tx('in') + '</th><th>' + c.tx('where') + '</th><th>' + c.tx('status') + '</th></tr></thead><tbody>' +
        att.map(function (a) { return '<tr class="' + (a.n === ME ? 'ev-me' + c.fresh('att' + a.t) : '') + '"><td><b>' + who(c, a.n) + '</b></td><td>' + (a.t || '—') + '</td><td>' + (a.t ? c.tx('geo_short') : '—') + '</td><td><span class="dk-st ' + STC[a.st] + '">' + c.tx('a_' + a.st) + '</span></td></tr>'; }).join('') +
        '</tbody></table></div><p class="dk-muted nx-tip">' + c.tx('att_tip') + '</p></div>';
    } else if (S.tab === 'leave') {
      body = '<div class="dk-card"><h4>' + c.tx('leave_h') + '</h4><div class="nx-list">' + leaves.map(function (l) {
        return '<div class="nx-li' + (l.n === ME ? ' is-me' + c.fresh('lq' + l.st) : '') + '"><span class="nx-ic"><i class="bi bi-calendar2-minus"></i></span><span><b>' + who(c, l.n) + '</b><small>' + c.tx('lt_' + l.t) + ' · ' + day(DAYS[l.d]) + '</small></span>' +
          (l.st === 'wait' ? '<span class="dk-row"><button type="button" class="dk-btn sm ghost" data-act="decide" data-v="' + l.id + '|no">' + c.tx('reject') + '</button><button type="button" class="dk-btn sm ok" data-act="decide" data-v="' + l.id + '|ok">' + c.tx('approve') + '</button></span>' : '<span class="dk-st ' + (l.st === 'ok' ? 'ok' : 'bad') + '">' + c.tx('ls_' + l.st) + '</span>') + '</div>';
      }).join('') + '</div>' + (S.leave ? '' : '<p class="dk-muted nx-tip">' + c.tx('leave_tip') + '</p>') + '</div>';
    } else {
      body = '<div class="dk-card"><h4>' + c.tx('pay_h') + '<small>' + c.tx('period') + '</small></h4><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('emp') + '</th><th class="r">' + c.tx('p_base') + '</th><th class="r">' + c.tx('p_ot') + '</th><th class="r">' + c.tx('p_sso') + '</th><th class="r">' + c.tx('p_net') + '</th></tr></thead><tbody>' +
        STAFF.map(function (s) { return '<tr class="' + (s[0] === ME ? 'ev-me' : '') + '"><td><b>' + who(c, s[0]) + '</b></td><td class="r">' + c.num(s[1]) + '</td><td class="r">' + c.num(s[2]) + '</td><td class="r">−' + c.num(sso(s[1])) + '</td><td class="r"><b>' + c.num(s[1] + s[2] - sso(s[1])) + '</b></td></tr>'; }).join('') +
        '</tbody></table></div><div class="nx-acts">' + (S.paid ? '<span class="dk-st ok">' + c.tx('sent', { n: STAFF.length }) + '</span>' : '<button type="button" class="dk-btn" data-act="run"><i class="bi bi-send-check"></i> ' + c.tx('run') + '</button>') +
        '</div><p class="dk-muted nx-tip">' + c.tx('pay_tip') + '</p></div>';
    }
    c.console.innerHTML = stats + tabs + body;
  }

  KCDemo.create({
    key: 'hr',
    hints: {
      1: ['[data-act="clock"]', '[data-act="view"][data-v="home"]'],
      2: ['[data-act="ask"]:not([disabled])', '[data-act="lday"]', '[data-act="view"][data-v="leave"]'],
      3: ['[data-act="decide"][data-v="me|ok"]', '[data-act="tab"][data-v="leave"]'],
      4: ['[data-act="run"]', '[data-act="tab"][data-v="payroll"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      view: function (c, v) { c.S.view = v; },
      tab: function (c, v) { c.S.tab = v; },
      clock: function (c) { if (c.S.inAt) return false; c.S.inAt = now(); c.S.tab = 'time'; c.tick(1); c.nudge('staff'); },
      ltype: function (c, v) { c.S.ltype = v; },
      lday: function (c, v) { c.S.lday = Number(v); },
      ask: function (c) {
        if (c.S.lday == null || c.S.leave) return false;
        c.S.leave = { t: c.S.ltype, d: c.S.lday, st: 'wait' }; c.S.tab = 'leave'; c.tick(2); c.nudge('staff');
        c.toast(c.t('t_ask', { n: EMP }), 'bi-calendar2-minus');
      },
      decide: function (c, v) {
        var p = String(v).split('|'), st = p[1];
        if (p[0] === 'me') {
          if (!c.S.leave || c.S.leave.st !== 'wait') return false;
          c.S.leave.st = st; c.S.notif = { k: st === 'ok' ? 'n_ok' : 'n_no', v: { d: day(DAYS[c.S.leave.d]) } }; c.nudge('phone');
          if (st === 'ok') c.tick(3); else c.S.leave = null;
        } else c.S.decided[p[0]] = st;
      },
      run: function (c) { if (c.S.paid) return false; c.S.paid = true; c.S.notif = { k: 'n_slip' }; c.tick(4); c.nudge('phone'); }
    }
  });
})();
