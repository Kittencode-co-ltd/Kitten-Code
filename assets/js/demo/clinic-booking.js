/**
 * KITTEN CODE demo — clinic / salon booking with loyalty points (demo/clinic-booking.html).
 * Phone: the member app (book a treatment, points, rewards). Console: the day's schedule by
 * staff, reminders, check-in, and the customer profile. Sample data in this browser only.
 */
(function () {
  'use strict';

  var SVC = { facial: { min: 60, p: 1200, c: 'cl-a' }, laser: { min: 45, p: 2500, c: 'cl-b' }, consult: { min: 30, p: 0, c: 'cl-c' } };
  var STAFF = ['mai', 'ann'];
  var SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  var REWARDS = { mask: 200, off: 400 };
  var NAMES = ['Ploy', 'Bee', 'Nina', 'Kwan', 'Joy', 'Fah', 'Mint', 'Ice', 'Pim', 'Aom'];
  var GOLD = 500;

  function seed() {
    return { view: 'home', pick: {}, bk: null, pts: 180, visits: 4, spent: 9800, hist: [], used: [], notif: null, tab: 'cal' };
  }

  function h(a, b, c) { var x = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791); return Math.abs(x) % 97; }
  function other(day, s, i) {
    var v = h(day + 3, s + 1, i + 5);
    if (v % 3 !== 0) return null;
    var svcs = Object.keys(SVC);
    return { n: NAMES[v % NAMES.length], svc: svcs[Math.floor(v / 3) % svcs.length] };
  }
  function lang() { var l = document.documentElement.lang || 'en'; return l === 'zh' ? 'zh-CN' : l; }
  function dayDate(i) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; }
  function dayLabel(i, long) {
    try { return dayDate(i).toLocaleDateString(lang(), long ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'short' }); } catch (e) { return dayDate(i).toDateString(); }
  }
  function tier(p) { return p >= GOLD ? 'gold' : 'silver'; }

  function phone(c) {
    var S = c.S, P = S.pick, body = '', head;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo"><i class="bi bi-flower1"></i></span><div><b>Kitten Clinic</b>' + c.tx(S.notif.k, S.notif.v ? fill(c, S.notif.v) : null) + '</div></div>' : '';
    var back = function (to) { return '<button type="button" class="qa-back" data-act="view" data-v="' + to + '" aria-label="' + c.tx('back') + '"><i class="bi bi-arrow-left"></i></button>'; };
    if (S.view === 'svc') {
      body = '<div class="qa-sheet-head">' + back('home') + '<h3>' + c.tx('choose_svc') + '</h3><span></span></div>' + Object.keys(SVC).map(function (k) {
        return '<button type="button" class="qa-opt cl-svc ' + SVC[k].c + '" data-act="svc" data-v="' + k + '"><span class="cl-dot"></span><span>' + c.tx('sv_' + k) + '<small>' + c.tx('min', { n: SVC[k].min }) + '</small></span><b>' + (SVC[k].p ? c.baht(SVC[k].p) : c.tx('free')) + '</b></button>';
      }).join('');
    } else if (S.view === 'staff') {
      body = '<div class="qa-sheet-head">' + back('svc') + '<h3>' + c.tx('choose_staff') + '</h3><span></span></div>' + STAFF.concat(['any']).map(function (k) {
        return '<button type="button" class="qa-opt cl-opt" data-act="staff" data-v="' + k + '"><span class="cl-av ' + k + '">' + (k === 'any' ? '<i class="bi bi-people"></i>' : k.charAt(0).toUpperCase()) + '</span><span>' + c.tx('st_' + k) + '<small>' + c.tx('role_' + k) + '</small></span><b><i class="bi bi-chevron-right"></i></b></button>';
      }).join('');
    } else if (S.view === 'time') {
      var day = P.day || 0;
      body = '<div class="qa-sheet-head">' + back('staff') + '<h3>' + c.tx('choose_time') + '</h3><span></span></div>' +
        '<div class="cl-days">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) {
          var d = dayDate(i);
          return '<button type="button" class="cl-day' + (day === i ? ' is-on' : '') + '" data-act="day" data-v="' + i + '"><small>' + c.esc(dayLabel(i)) + '</small><b>' + d.getDate() + '</b></button>';
        }).join('') + '</div>' +
        '<div class="cl-times">' + SLOTS.map(function (t, si) {
          var off = free(P.staff, day, si) === null;
          return '<button type="button" class="cl-time' + (P.slot === si ? ' is-on' : '') + '" data-act="slot" data-v="' + si + '"' + (off ? ' disabled' : '') + '>' + t + '</button>';
        }).join('') + '</div>' +
        '<div class="qa-card cl-sum"><span class="cl-dot ' + SVC[P.svc].c + '"></span><div><b>' + c.tx('sv_' + P.svc) + '</b><small>' + c.tx('st_' + P.staff) + (P.slot != null ? ' · ' + c.esc(dayLabel(day, true)) + ' ' + SLOTS[P.slot] : '') + '</small></div><b>' + (SVC[P.svc].p ? c.baht(SVC[P.svc].p) : c.tx('free')) + '</b></div>' +
        '<button type="button" class="qa-primary" data-act="confirm"' + (P.slot == null ? ' disabled' : '') + '><i class="bi bi-calendar2-check"></i> ' + c.tx('confirm') + '</button>';
    } else if (S.view === 'done') {
      var b = S.bk;
      body = '<div class="cl-done"><span class="cl-check"><i class="bi bi-check-lg"></i></span><h3>' + c.tx('booked_ok') + '</h3><p class="qa-sub">' + c.tx('booked_note') + '</p></div>' + apptCard(c, b) +
        '<button type="button" class="qa-primary" data-act="view" data-v="home">' + c.tx('done_btn') + '</button>';
    } else {
      var tr = tier(S.pts), pct = Math.min(100, S.pts / GOLD * 100);
      body = '<div class="cl-member ' + tr + '"><div class="dk-row"><span>' + c.tx('member') + '</span><span class="dk-sp"></span><b>' + c.tx('tier_' + tr) + '</b></div>' +
        '<strong class="cl-pts' + c.fresh('pts' + S.pts) + '">' + c.num(S.pts) + ' <small>' + c.tx('pts') + '</small></strong>' +
        '<div class="cl-prog"><i style="--w:' + pct + '%"></i></div><small>' + (tr === 'gold' ? c.tx('is_gold') : c.tx('to_gold', { n: GOLD - S.pts })) + '</small></div>' +
        '<p class="qa-sub">' + c.tx('next_appt') + '</p>' +
        (S.bk && S.bk.st !== 'done' ? apptCard(c, S.bk) : '<button type="button" class="qa-primary" data-act="view" data-v="svc"><i class="bi bi-plus-lg"></i> ' + c.tx('book_now') + '</button>') +
        '<p class="qa-sub">' + c.tx('rewards') + '</p>' + Object.keys(REWARDS).map(function (k) {
          var used = S.used.indexOf(k) >= 0, can = S.pts >= REWARDS[k];
          return '<div class="qa-card cl-rw' + (used ? ' is-used' : '') + '"><i class="bi bi-gift"></i><div><b>' + c.tx('rw_' + k) + '</b><small>' + REWARDS[k] + ' ' + c.tx('pts') + '</small></div>' +
            (used ? '<span class="dk-st ok">' + c.tx('redeemed') + '</span>' : '<button type="button" class="dk-btn sm" data-act="redeem" data-v="' + k + '"' + (can ? '' : ' disabled') + '>' + (can ? c.tx('redeem') : c.tx('need_pts', { n: REWARDS[k] - S.pts })) + '</button>') + '</div>';
        }).join('');
    }
    head = '<header class="qa-head"><div class="qa-shop"><span class="qa-logo cl-logo"><i class="bi bi-flower1"></i></span><div><strong>Kitten Clinic</strong><small>' + c.tx('clinic_sub') + '</small></div></div></header>';
    c.phone.innerHTML = head + notif + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function fill(c, v) { var o = {}; Object.keys(v).forEach(function (k) { o[k] = k === 'svc' ? c.t('sv_' + v[k]) : k === 'day' ? dayLabel(v[k], true) : v[k]; }); return o; }

  function apptCard(c, b) {
    return '<div class="qa-card cl-appt"><span class="cl-dot ' + SVC[b.svc].c + '"></span><div><b>' + c.tx('sv_' + b.svc) + '</b><small>' + c.esc(dayLabel(b.day, true)) + ' · ' + SLOTS[b.slot] + ' · ' + c.tx('st_' + b.staff) + '</small></div>' +
      '<span class="dk-st ' + { booked: 'info', reminded: 'acc', done: 'ok' }[b.st] + '">' + c.tx('s_' + b.st) + '</span></div>';
  }

  // which staff is free for this slot; 'any' picks the first one free
  function free(staff, day, si) {
    var list = staff === 'any' ? STAFF : [staff];
    for (var i = 0; i < list.length; i++) if (!other(day, STAFF.indexOf(list[i]), si)) return list[i];
    return null;
  }

  function konsole(c) {
    var S = c.S, b = S.bk, day = b ? b.day : 0;
    var count = 0, rev = 0;
    STAFF.forEach(function (s, x) { SLOTS.forEach(function (t, si) { var o = other(0, x, si); if (o) { count++; rev += SVC[o.svc].p; } }); });
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('kpi_today') + '</span><b>' + count + '</b></div>' +
      '<div><span>' + c.tx('kpi_rev') + '</span><b>' + c.baht(rev + (S.hist.length ? S.hist.reduce(function (a, x) { return a + SVC[x].p; }, 0) : 0)) + '</b></div>' +
      '<div><span>' + c.tx('kpi_noshow') + '</span><b>' + (b && b.st !== 'booked' ? '3%' : '6%') + '</b></div>' +
      '<div><span>' + c.tx('kpi_return') + '</span><b>68%</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' + [['cal', 'bi-calendar3-week'], ['cust', 'bi-person-vcard']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + '</button>';
    }).join('') + '</div>';
    var body;
    if (S.tab === 'cal') {
      var grid = '<div class="cl-cal" style="--cols:' + STAFF.length + '"><div class="cl-ch"></div>' + STAFF.map(function (s) { return '<div class="cl-ch"><span class="cl-av sm ' + s + '">' + s.charAt(0).toUpperCase() + '</span>' + c.tx('st_' + s) + '</div>'; }).join('') +
        SLOTS.map(function (t, si) {
          return '<div class="cl-tm">' + t + '</div>' + STAFF.map(function (s, x) {
            if (b && b.day === day && b.slot === si && b.staff === s) return '<div class="cl-cell is-me ' + SVC[b.svc].c + c.fresh('bk' + b.day + si + s) + '"><b>' + c.tx('you') + '</b><small>' + c.tx('sv_' + b.svc) + '</small>' + (b.st === 'done' ? '<i class="bi bi-check-circle-fill"></i>' : '') + '</div>';
            var o = other(day, x, si);
            return o ? '<div class="cl-cell ' + SVC[o.svc].c + '"><b>' + o.n + '</b><small>' + c.tx('sv_' + o.svc) + '</small></div>' : '<div class="cl-cell is-free"></div>';
          }).join('');
        }).join('') + '</div>';
      var side = '<div class="dk-card cl-side"><h4>' + c.tx('your_bk') + '</h4>' + (b ? apptCard(c, b) +
        '<div class="cl-acts">' +
        '<button type="button" class="dk-btn ghost sm" data-act="remind"' + (b.st !== 'booked' ? ' disabled' : '') + '><i class="bi bi-bell"></i> ' + (b.st === 'booked' ? c.tx('remind') : c.tx('reminded')) + '</button>' +
        '<button type="button" class="dk-btn ok sm" data-act="complete"' + (b.st === 'done' ? ' disabled' : '') + '><i class="bi bi-check2-circle"></i> ' + c.tx('complete') + '</button></div>' +
        '<p class="dk-muted">' + c.tx('earn_note') + '</p>' : '<p class="dk-empty">' + c.tx('no_bk') + '</p>') + '</div>';
      body = '<div class="cl-wrap"><div class="dk-card"><h4>' + c.tx('schedule') + '<small>' + c.esc(dayLabel(day, true)) + '</small></h4><div class="dk-scroll">' + grid + '</div></div>' + side + '</div>';
    } else {
      var tr = tier(S.pts);
      body = '<div class="dk-grid2"><div class="dk-card cl-prof"><h4>' + c.tx('cust') + '</h4><div class="cl-who"><span class="cl-av lg you"><i class="bi bi-person"></i></span><div><b>' + c.tx('you') + '</b><span class="cl-tier ' + tr + '">' + c.tx('tier_' + tr) + '</span></div></div>' +
        '<div class="fa-tiles"><div class="qa-card"><small>' + c.tx('visits') + '</small><b>' + S.visits + '</b></div><div class="qa-card"><small>' + c.tx('points') + '</small><b class="' + c.fresh('cp' + S.pts).trim() + '">' + c.num(S.pts) + '</b></div><div class="qa-card"><small>' + c.tx('spent') + '</small><b>' + c.baht(S.spent) + '</b></div></div>' +
        '<p class="dk-muted">' + c.tx('history') + '</p><ul class="cl-hist">' + S.hist.slice().reverse().map(function (x, i) { return '<li class="' + c.fresh('h' + (S.hist.length - i)).trim() + '"><span>' + c.tx('today') + '</span><b>' + c.tx('sv_' + x) + '</b><small>+' + Math.floor(SVC[x].p / 10) + ' ' + c.tx('pts') + '</small></li>'; }).join('') +
        '<li><span>' + c.tx('last_month') + '</span><b>' + c.tx('sv_facial') + '</b><small>+120 ' + c.tx('pts') + '</small></li></ul></div>' +
        '<div class="dk-card"><h4>' + c.tx('members') + '</h4><table class="dk-table"><thead><tr><th>' + c.tx('cust') + '</th><th>' + c.tx('tier') + '</th><th class="r">' + c.tx('points') + '</th><th class="r">' + c.tx('visits') + '</th></tr></thead><tbody>' +
        [['Ploy', 820, 14], ['Nina', 455, 7], [c.t('you'), S.pts, S.visits, 1], ['Kwan', 120, 2]].map(function (r) {
          return '<tr class="' + (r[3] ? 'ev-me' : '') + '"><td><b>' + c.esc(r[0]) + '</b></td><td><span class="cl-tier ' + tier(r[1]) + '">' + c.tx('tier_' + tier(r[1])) + '</span></td><td class="r">' + c.num(r[1]) + '</td><td class="r">' + r[2] + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }
    c.console.innerHTML = stats + tabs + body;
  }

  KCDemo.create({
    key: 'clinic',
    hints: {
      1: ['[data-act="confirm"]', '.cl-time', '[data-act="staff"]', '[data-act="svc"]', '[data-act="view"][data-v="svc"]'],
      2: ['[data-act="remind"]', '[data-act="tab"][data-v="cal"]', '[data-act="confirm"]', '[data-act="view"][data-v="svc"]'],
      3: ['[data-act="complete"]', '[data-act="tab"][data-v="cal"]', '[data-act="view"][data-v="svc"]'],
      4: ['[data-act="redeem"]', '[data-act="view"][data-v="home"]', '[data-act="complete"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      view: function (c, v) { c.S.view = v; if (v === 'svc') c.S.pick = {}; },
      svc: function (c, v) { c.S.pick = { svc: v }; c.S.view = 'staff'; },
      staff: function (c, v) { c.S.pick.staff = v; c.S.pick.day = 0; c.S.pick.slot = null; c.S.view = 'time'; },
      day: function (c, v) { c.S.pick.day = Number(v); c.S.pick.slot = null; },
      slot: function (c, v) { c.S.pick.slot = Number(v); },
      confirm: function (c) {
        var P = c.S.pick;
        if (P.slot == null) return false;
        var who = free(P.staff, P.day, P.slot);
        if (!who) return false;
        c.S.bk = { svc: P.svc, staff: who, day: P.day, slot: P.slot, st: 'booked' };
        c.S.view = 'done'; c.S.tab = 'cal';
        c.tick(1); c.nudge('staff');
      },
      tab: function (c, v) { c.S.tab = v; },
      remind: function (c) {
        var b = c.S.bk; if (!b || b.st !== 'booked') return false;
        b.st = 'reminded';
        c.S.notif = { k: 'n_rem', v: { svc: b.svc, day: b.day, t: SLOTS[b.slot] } };
        c.tick(2); c.nudge('phone');
      },
      complete: function (c) {
        var b = c.S.bk; if (!b || b.st === 'done') return false;
        var earn = Math.floor(SVC[b.svc].p / 10) || 20;
        b.st = 'done'; c.S.pts += earn; c.S.visits += 1; c.S.spent += SVC[b.svc].p; c.S.hist.push(b.svc);
        c.S.notif = { k: 'n_pts', v: { n: earn } };
        if (c.S.view === 'done') c.S.view = 'home';
        c.tick(3); c.nudge('phone');
      },
      redeem: function (c, v) {
        if (c.S.used.indexOf(v) >= 0 || c.S.pts < REWARDS[v]) return false;
        c.S.pts -= REWARDS[v]; c.S.used.push(v);
        c.S.notif = { k: 'n_rw' };
        c.tick(4);
      }
    }
  });
})();
