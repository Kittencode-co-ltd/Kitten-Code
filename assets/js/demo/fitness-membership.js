/**
 * KITTEN CODE demo — fitness membership & class booking (demo/fitness-membership.html).
 * Phone: a member buys a plan, books classes (seat limits, waitlist) and shows a QR at the door.
 * Console: the front desk sees class rosters, frees seats (the waitlist moves up), scans QR check-ins
 * and reads the member list. Sample data and sample prices only.
 */
(function () {
  'use strict';

  var ME = '@me', MEMBER = { name: 'Mint', id: 'M-0427' };
  var PKGS = [{ id: 'm1', days: 30, price: 1290 }, { id: 'v10', visits: 10, price: 1500 }, { id: 'm3', days: 90, price: 3290 }];
  var CLASSES = [
    { id: 'yoga', t: '07:00', coach: 'Nok', cap: 12, n: 9, len: 60 },
    { id: 'hiit', t: '12:15', coach: 'Arm', cap: 10, n: 10, len: 45 },
    { id: 'spin', t: '18:00', coach: 'Bee', cap: 16, n: 13, len: 45 },
    { id: 'box', t: '19:30', coach: 'Kong', cap: 8, n: 5, len: 60 }
  ];
  var NAMES = ['Arm K.', 'Fern T.', 'Bank P.', 'Nan W.', 'Tong R.', 'Mai C.', 'Golf J.', 'Praew N.', 'Beam L.', 'Earth S.', 'Jane P.', 'Oat M.', 'Pim D.', 'Ton V.', 'Mew A.', 'Kao B.', 'Ice R.', 'Fon H.'];
  var MEMBERS = [['Ploy S.', 'm3', 41, 'today'], ['Arm K.', 'm1', 12, 'today'], ['Fern T.', 'v10', 4, 'yday'], ['Bank P.', 'm3', 77, 'week'], ['Nan W.', 'm1', 3, 'today'], ['Tong R.', 'v10', 7, 'week']];
  var LOG = [['Arm K.', '06:48'], ['Nan W.', '06:55'], ['Fern T.', '07:02'], ['Ploy S.', '11:58']];

  function seed() {
    var rosters = {}, off = 0;
    CLASSES.forEach(function (k) { rosters[k.id] = NAMES.slice(off % 8, off % 8 + k.n); off += 3; });
    return {
      view: 'home', tab: 'classes', sel: 'hiit', pick: null, pkg: null, left: 0, until: null, inAt: null, notif: null,
      rosters: rosters, wait: { yoga: [], hiit: ['Ploy S.'], spin: [], box: [] },
      log: LOG.map(function (l) { return { n: l[0], t: l[1], ok: true }; })
    };
  }
  function cls(id) { for (var i = 0; i < CLASSES.length; i++) if (CLASSES[i].id === id) return CLASSES[i]; }
  function pkg(id) { for (var i = 0; i < PKGS.length; i++) if (PKGS[i].id === id) return PKGS[i]; }
  function full(S, id) { return S.rosters[id].length >= cls(id).cap; }
  function mine(S, id) { return S.rosters[id].indexOf(ME) > -1; }
  function waitPos(S, id) { return S.wait[id].indexOf(ME) + 1; }
  function active(S) { return !!S.pkg && S.left > 0; }
  function lang() { var l = document.documentElement.lang || 'en'; return l === 'zh' ? 'zh-CN' : l; }
  function dateIn(n) { var d = new Date(); d.setDate(d.getDate() + n); try { return d.toLocaleDateString(lang(), { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d.toDateString(); } }
  function now() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function who(c, n) { return n === ME ? c.tx('you', { n: MEMBER.name }) : c.esc(n); }
  function leftText(c, S) { return S.pkg === 'v10' ? c.tx('visits_left', { n: S.left }) : c.tx('valid_until', { d: S.until }); }
  function bar(S, id) {
    var k = cls(id), n = S.rosters[id].length;
    return '<span class="ft-bar' + (n >= k.cap ? ' is-full' : n / k.cap > .75 ? ' is-near' : '') + '"><i style="width:' + Math.round(n / k.cap * 100) + '%"></i></span>';
  }

  function promote(c, id) {
    var S = c.S, r = S.rosters[id], w = S.wait[id], moved = 0;
    while (r.length < cls(id).cap && w.length) {
      var p = w.shift(); r.push(p); moved++;
      if (p === ME) { S.notif = { k: 'n_promo', v: { c: c.t('cl_' + id) } }; c.nudge('phone'); }
      c.toast(c.t('promo_toast', { n: p === ME ? MEMBER.name : p, c: c.t('cl_' + id) }), 'bi-arrow-up-circle');
    }
    if (moved) c.tick(4);
    return moved;
  }

  function phone(c) {
    var S = c.S, body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo ft-logo"><i class="bi bi-activity"></i></span><div><b>Kitten Gym</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    var nav = S.view === 'pay' ? '' : '<nav class="ft-nav">' + [['home', 'bi-person-badge'], ['classes', 'bi-calendar-week'], ['pkgs', 'bi-tags']].map(function (v) {
      return '<button type="button" data-act="view" data-v="' + v[0] + '"' + (S.view === v[0] ? ' aria-current="page"' : '') + '><i class="bi ' + v[1] + '"></i> ' + c.tx('nav_' + v[0]) + '</button>';
    }).join('') + '</nav>';
    if (S.view === 'pay' && S.pick) {
      var p = pkg(S.pick);
      body = '<div class="qa-sheet-head"><button type="button" class="qa-back" data-act="view" data-v="pkgs" aria-label="' + c.tx('back') + '"><i class="bi bi-arrow-left"></i></button><h3>PromptPay</h3><span></span></div>' +
        '<div class="qa-card ft-pp"><small>' + c.tx('pk_' + p.id) + '</small><b class="ft-amt">' + c.baht(p.price) + '</b><div class="ft-qr">' + c.fakeQR('gym' + p.id, 'PromptPay') + '</div><small>' + c.tx('price_note') + '</small></div>' +
        '<button type="button" class="qa-primary" data-act="buy"><i class="bi bi-check2-circle"></i> ' + c.tx('paid_btn') + '</button>';
    } else if (S.view === 'pkgs') {
      body = (S.pkg ? '<div class="qa-card ft-cur"><i class="bi bi-patch-check"></i><div><b>' + c.tx('current', { p: c.t('pk_' + S.pkg) }) + '</b><small>' + leftText(c, S) + '</small></div></div>' : '') +
        '<p class="qa-sub">' + c.tx('pick_plan') + ' <span class="ft-note">' + c.tx('price_note') + '</span></p>' +
        PKGS.map(function (p) {
          return '<button type="button" class="qa-card ft-pkg' + (S.pick === p.id ? ' is-sel' : '') + '" data-act="pkg" data-v="' + p.id + '"><span><b>' + c.tx('pk_' + p.id) + '</b><small>' + c.tx('pkd_' + p.id) + '</small></span><strong>' + c.baht(p.price) + '</strong></button>';
        }).join('') +
        '<button type="button" class="qa-primary" data-act="view" data-v="pay"' + (S.pick ? '' : ' disabled') + '><i class="bi bi-qr-code"></i> ' + c.tx('buy_btn') + '</button>';
    } else if (S.view === 'classes') {
      body = '<p class="qa-sub">' + c.tx('today_classes') + '</p>' + CLASSES.map(function (k) {
        var n = S.rosters[k.id].length, act;
        if (mine(S, k.id)) act = '<span class="dk-st ok">' + c.tx('booked') + '</span><button type="button" class="ft-link" data-act="cancel" data-v="' + k.id + '">' + c.tx('cancel') + '</button>';
        else if (waitPos(S, k.id)) act = '<span class="dk-st warn">' + c.tx('on_wait', { n: waitPos(S, k.id) }) + '</span>';
        else if (!active(S)) act = '<button type="button" class="ft-btn ghost" data-act="view" data-v="pkgs">' + c.tx('need_plan') + '</button>';
        else if (n >= k.cap) act = '<button type="button" class="ft-btn ghost" data-act="wait" data-v="' + k.id + '">' + c.tx('join_wait') + '</button>';
        else act = '<button type="button" class="ft-btn" data-act="book" data-v="' + k.id + '">' + c.tx('book') + '</button>';
        return '<div class="qa-card ft-cls' + (mine(S, k.id) ? ' is-mine' : '') + c.fresh('c' + k.id + n + mine(S, k.id)) + '"><div class="ft-time"><b>' + k.t + '</b><small>' + c.tx('mins', { n: k.len }) + '</small></div>' +
          '<div class="ft-ci"><b>' + c.tx('cl_' + k.id) + '</b><small>' + c.tx('coach', { n: k.coach }) + '</small>' + bar(S, k.id) + '<small>' + c.tx(n >= k.cap ? 'full' : 'seats', { n: n, c: k.cap }) + '</small></div><div class="ft-ca">' + act + '</div></div>';
      }).join('');
    } else {
      var mineL = CLASSES.filter(function (k) { return mine(S, k.id); });
      var card = active(S) ? '<div class="qa-card ft-card' + c.fresh('card' + S.pkg) + '"><div class="ft-ch"><span><small>Kitten Gym</small><b>' + MEMBER.name + '</b><small>' + MEMBER.id + '</small></span><span class="ft-plan">' + c.tx('pk_' + S.pkg) + '</span></div>' +
        '<div class="ft-mqr">' + c.fakeQR('member' + MEMBER.id, 'Member') + '</div><small class="ft-show">' + (S.inAt ? '<i class="bi bi-check2-circle"></i> ' + c.tx('in_at', { t: S.inAt }) : c.tx('show_qr')) + '</small><small class="ft-left">' + leftText(c, S) + '</small></div>'
        : '<div class="qa-card ft-none"><i class="bi bi-person-badge"></i><b>' + c.tx('no_plan') + '</b><small>' + c.tx('no_plan_d') + '</small><button type="button" class="qa-primary" data-act="view" data-v="pkgs">' + c.tx('see_plans') + '</button></div>';
      body = '<p class="qa-sub">' + c.tx('hi', { n: MEMBER.name }) + '</p>' + card + '<p class="qa-sub">' + c.tx('my_bookings') + '</p>' +
        (mineL.length ? mineL.map(function (k) { return '<div class="qa-card ft-bk"><b>' + k.t + '</b><span>' + c.tx('cl_' + k.id) + '<small>' + c.tx('coach', { n: k.coach }) + '</small></span></div>'; }).join('')
          : '<p class="qa-sub ft-empty">' + c.tx('no_bookings') + ' <button type="button" class="ft-link" data-act="view" data-v="classes">' + c.tx('see_classes') + '</button></p>');
    }
    c.phone.innerHTML = '<header class="qa-head ft-head"><div class="qa-shop"><span class="qa-logo ft-logo"><i class="bi bi-activity"></i></span><div><strong>Kitten Gym</strong><small>' + c.tx('app') + '</small></div></div></header>' + notif + nav + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S;
    var booked = CLASSES.reduce(function (a, k) { return a + S.rosters[k.id].length; }, 0), cap = CLASSES.reduce(function (a, k) { return a + k.cap; }, 0);
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_members') + '</span><b>' + (248 + (S.pkg ? 1 : 0)) + '</b></div>' +
      '<div><span>' + c.tx('k_in') + '</span><b>' + S.log.filter(function (l) { return l.ok; }).length + '</b></div><div><span>' + c.tx('k_classes') + '</span><b>' + CLASSES.length + '</b></div><div><span>' + c.tx('k_fill') + '</span><b>' + Math.round(booked / cap * 100) + '%</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' + [['classes', 'bi-calendar-week'], ['door', 'bi-qr-code-scan'], ['members', 'bi-people']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + '</button>';
    }).join('') + '</div>';
    var body;
    if (S.tab === 'classes') {
      var k = cls(S.sel), r = S.rosters[k.id], w = S.wait[k.id];
      body = '<div class="ft-wrap"><div class="dk-card"><h4>' + c.tx('schedule') + '</h4><div class="ft-sched">' + CLASSES.map(function (x) {
        var n = S.rosters[x.id].length;
        return '<button type="button" class="ft-row' + (S.sel === x.id ? ' is-sel' : '') + '" data-act="sel" data-v="' + x.id + '"><b>' + x.t + '</b><span>' + c.tx('cl_' + x.id) + '<small>' + c.tx('coach', { n: x.coach }) + '</small></span>' + bar(S, x.id) + '<em>' + n + '/' + x.cap + (S.wait[x.id].length ? ' · +' + S.wait[x.id].length : '') + '</em></button>';
      }).join('') + '</div></div>' +
        '<div class="dk-card ft-roster"><h4>' + c.tx('cl_' + k.id) + ' · ' + k.t + '<small>' + c.tx(r.length >= k.cap ? 'full' : 'seats', { n: r.length, c: k.cap }) + '</small></h4><ol>' + r.map(function (n, i) {
          return '<li class="' + (n === ME ? 'is-me' : '') + c.fresh('r' + k.id + n) + '"><span>' + who(c, n) + '</span><button type="button" class="ft-x" data-act="drop" data-v="' + k.id + '|' + i + '" aria-label="' + c.tx('remove') + '" title="' + c.tx('remove') + '"><i class="bi bi-x-lg"></i></button></li>';
        }).join('') + '</ol><p class="ft-wl"><b>' + c.tx('waitlist') + '</b> ' + (w.length ? w.map(function (n, i) { return '<span>' + (i + 1) + '. ' + who(c, n) + '</span>'; }).join('') : '<span class="dk-muted">' + c.tx('wait_none') + '</span>') + '</p><p class="dk-muted ft-tip">' + c.tx('drop_tip') + '</p></div></div>';
    } else if (S.tab === 'door') {
      body = '<div class="ft-wrap"><div class="dk-card ft-door"><h4>' + c.tx('door_h') + '</h4><div class="ft-cam"><span></span><i class="bi bi-qr-code"></i></div><p class="dk-muted">' + c.tx('door_tip', { n: MEMBER.name }) + '</p>' +
        '<button type="button" class="dk-btn" data-act="scan"><i class="bi bi-qr-code-scan"></i> ' + c.tx('scan', { n: MEMBER.name }) + '</button></div>' +
        '<div class="dk-card"><h4>' + c.tx('log_h') + '</h4><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('time') + '</th><th>' + c.tx('member') + '</th><th>' + c.tx('result') + '</th></tr></thead><tbody>' +
        S.log.slice().reverse().map(function (l, i) {
          return '<tr class="' + (l.n === ME ? 'ev-me' : '') + (i === 0 ? c.fresh('lg' + S.log.length) : '') + '"><td>' + l.t + '</td><td>' + who(c, l.n) + (l.c ? '<small class="ft-for"> · ' + c.tx('cl_' + l.c) + '</small>' : '') + '</td><td><span class="dk-st ' + (l.ok ? 'ok' : 'bad') + '">' + c.tx(l.ok ? 'r_ok' : 'r_no') + '</span></td></tr>';
        }).join('') + '</tbody></table></div></div></div>';
    } else {
      var rows = MEMBERS.map(function (m) { return { n: m[0], p: m[1], left: m[1] === 'v10' ? c.tx('visits_left', { n: m[2] }) : c.tx('days_left', { n: m[2] }), last: c.tx('lv_' + m[3]) }; });
      if (S.pkg) rows.unshift({ n: ME, p: S.pkg, left: S.pkg === 'v10' ? c.tx('visits_left', { n: S.left }) : c.tx('days_left', { n: pkg(S.pkg).days }), last: S.inAt ? c.tx('lv_today') : '—' });
      body = '<div class="dk-card"><h4>' + c.tx('members_h') + '<small>' + c.tx('members_n', { n: 248 + (S.pkg ? 1 : 0) }) + '</small></h4><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('member') + '</th><th>' + c.tx('plan') + '</th><th>' + c.tx('left') + '</th><th>' + c.tx('last') + '</th></tr></thead><tbody>' +
        rows.map(function (m) { return '<tr class="' + (m.n === ME ? 'ev-me' + c.fresh('mrow') : '') + '"><td><b>' + who(c, m.n) + '</b></td><td>' + c.tx('pk_' + m.p) + '</td><td>' + m.left + '</td><td>' + m.last + '</td></tr>'; }).join('') +
        '</tbody></table></div></div>';
    }
    c.console.innerHTML = stats + tabs + body;
  }

  KCDemo.create({
    key: 'fit',
    hints: {
      1: ['[data-act="buy"]', '.ft-pkg', '[data-act="view"][data-v="pkgs"]'],
      2: ['[data-act="book"]', '[data-act="view"][data-v="classes"]'],
      3: ['[data-act="scan"]', '[data-act="tab"][data-v="door"]'],
      4: ['.ft-roster [data-act="drop"]', '[data-act="sel"][data-v="hiit"]', '[data-act="tab"][data-v="classes"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      tab: function (c, v) { c.S.tab = v; },
      sel: function (c, v) { c.S.sel = v; },
      view: function (c, v) { if (v === 'pay' && !c.S.pick) return false; c.S.view = v; },
      pkg: function (c, v) { c.S.pick = v; },
      buy: function (c) {
        var p = pkg(c.S.pick); if (!p) return false;
        c.S.pkg = p.id; c.S.left = p.visits || p.days; c.S.until = dateIn(p.days || 180); c.S.view = 'home';
        c.S.notif = { k: 'n_paid', v: { p: c.t('pk_' + p.id) } }; c.tick(1); c.nudge('staff');
      },
      book: function (c, v) {
        if (!active(c.S)) { c.S.view = 'pkgs'; return; }
        if (full(c.S, v) || mine(c.S, v)) return false;
        c.S.rosters[v].push(ME); c.S.sel = v; c.S.notif = { k: 'n_booked', v: { c: c.t('cl_' + v), t: cls(v).t } };
        c.tick(2); c.nudge('staff');
      },
      cancel: function (c, v) {
        var r = c.S.rosters[v], i = r.indexOf(ME); if (i < 0) return false;
        r.splice(i, 1); c.toast(c.t('cancelled'), 'bi-calendar-x'); promote(c, v);
      },
      wait: function (c, v) {
        if (!active(c.S) || waitPos(c.S, v) || mine(c.S, v)) return false;
        c.S.wait[v].push(ME); c.S.sel = v; c.toast(c.t('wait_toast', { n: waitPos(c.S, v) }), 'bi-hourglass-split');
      },
      drop: function (c, v) {
        var p = String(v).split('|'), r = c.S.rosters[p[0]], i = Number(p[1]);
        if (!r || i >= r.length) return false;
        var n = r.splice(i, 1)[0];
        if (n === ME) c.S.notif = { k: 'n_dropped', v: { c: c.t('cl_' + p[0]) } };
        if (!promote(c, p[0])) c.toast(c.t('seat_freed'), 'bi-person-dash');
      },
      scan: function (c) {
        var S = c.S;
        if (S.inAt) { c.toast(c.t('already', { t: S.inAt }), 'bi-info-circle'); return false; }
        if (!active(S)) { S.log.push({ n: ME, t: now(), ok: false }); c.toast(c.t('denied'), 'bi-x-octagon'); return; }
        var next = CLASSES.filter(function (k) { return mine(S, k.id); })[0];
        if (S.pkg === 'v10') S.left--;
        S.inAt = now(); S.log.push({ n: ME, t: S.inAt, ok: true, c: next ? next.id : null });
        S.notif = { k: 'n_in', v: { t: S.inAt } }; c.tick(3); c.nudge('phone');
      }
    }
  });
})();
