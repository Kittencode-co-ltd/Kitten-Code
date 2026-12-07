/**
 * Live demo: event agency assistant (demo/event-agency.html).
 * Phone: a guest's e-invitation, RSVP and QR pass.
 * Staff screen: the agency's board for one event: timeline tasks, suppliers, budget, guest list and check-in.
 */
(function () {
  'use strict';
  if (!window.KCDemo) return;

  var CATS = ['venue', 'food', 'av', 'decor', 'marketing'];
  var BUDGET = { venue: 120000, food: 95000, av: 60000, decor: 40000, marketing: 25000 };

  function seed() {
    return {
      tab: 'plan',
      tasks: [
        { id: 't1', ph: 'plan', done: 1 }, { id: 't2', ph: 'plan', done: 1 }, { id: 't3', ph: 'plan', done: 0 },
        { id: 't4', ph: 'prep', done: 0 }, { id: 't5', ph: 'prep', done: 0 }, { id: 't6', ph: 'prep', done: 0 },
        { id: 't7', ph: 'day', done: 0 }, { id: 't8', ph: 'day', done: 0 }
      ],
      sup: [
        { id: 's1', cat: 'venue', amt: 110000, st: 'paid' },
        { id: 's2', cat: 'food', amt: 88000, st: 'confirmed' },
        { id: 's3', cat: 'av', amt: 54000, st: 'quote' },
        { id: 's4', cat: 'decor', amt: 36000, st: 'quote' },
        { id: 's5', cat: 'marketing', amt: 12500, st: 'confirmed' }
      ],
      extra: [{ cat: 'marketing', item: 'Facebook ads', amt: 8000 }],
      guests: [
        { n: 'Somchai P.', co: 'Siam Retail', r: 'yes', in: 1 },
        { n: 'Napat K.', co: 'Blue Ocean Media', r: 'yes', in: 0 },
        { n: 'Kanya S.', co: 'Northern Foods', r: 'yes', in: 0 },
        { n: 'Lisa M.', co: 'Hotel Partners', r: 'no', in: 0 },
        { n: 'Tanawat R.', co: 'Café Chain TH', r: 'pending', in: 0 },
        { n: 'Pim A.', co: 'Lifestyle Mag', r: 'yes', in: 0 }
      ],
      me: { name: '', plus: 0, attend: 'yes', sent: 0, checked: 0 },
      notif: null
    };
  }

  function spent(S, cat) {
    var a = 0;
    S.sup.forEach(function (s) { if (s.cat === cat && s.st !== 'quote') a += s.amt; });
    S.extra.forEach(function (e) { if (e.cat === cat) a += e.amt; });
    return a;
  }
  function guestsAll(S) {
    var g = S.guests.slice();
    if (S.me.sent) g.unshift({ n: S.me.name || 'Guest', co: '', r: S.me.attend, in: S.me.checked, me: 1, plus: S.me.plus });
    return g;
  }

  function phone(c) {
    var S = c.S, me = S.me, body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo"><i class="bi bi-calendar2-event"></i></span><div><b>' + c.tx('ev_name') + '</b>' + c.tx(S.notif) + '</div></div>' : '';
    var card = '<div class="ev-inv"><p class="ev-kick">' + c.tx('invited') + '</p><h3>' + c.tx('ev_name') + '</h3>' +
      '<p><i class="bi bi-calendar3"></i> ' + c.tx('ev_date') + '</p><p><i class="bi bi-geo-alt"></i> ' + c.tx('ev_venue') + '</p></div>';
    if (!me.sent) {
      body = card + '<form class="qa-card ev-rsvp" data-act-submit="rsvp">' +
        '<label class="dk-field">' + c.tx('your_name') + '<input class="dk-input" name="name" data-bind="me.name" required maxlength="40" value="' + c.esc(me.name) + '" placeholder="' + c.tx('name_ph') + '"></label>' +
        '<div class="qa-pills" role="radiogroup">' +
        '<button type="button" class="qa-pill' + (me.attend === 'yes' ? ' is-on' : '') + '" data-act="attend" data-v="yes">' + c.tx('going') + '</button>' +
        '<button type="button" class="qa-pill' + (me.attend === 'no' ? ' is-on' : '') + '" data-act="attend" data-v="no">' + c.tx('not_going') + '</button></div>' +
        '<label class="dk-field">' + c.tx('plus') + '<div class="qa-party sm"><button type="button" data-act="plus" data-v="-1" aria-label="-"><i class="bi bi-dash"></i></button><b>' + me.plus + '</b><button type="button" data-act="plus" data-v="1" aria-label="+"><i class="bi bi-plus"></i></button></div></label>' +
        '<button type="submit" class="qa-primary"><i class="bi bi-send"></i> ' + c.tx('send_rsvp') + '</button></form>';
    } else if (me.attend === 'no') {
      body = card + '<div class="qa-card"><p class="qa-h">' + c.tx('thanks_no') + '</p></div><button type="button" class="qa-ghost" data-act="undo">' + c.tx('change') + '</button>';
    } else {
      body = card + '<div class="ev-pass' + (me.checked ? ' is-in' : '') + '"><p>' + c.tx('your_pass') + '</p>' + c.fakeQR('ev' + me.name, c.t('your_pass')) +
        '<b>' + c.esc(me.name) + (me.plus ? ' +' + me.plus : '') + '</b><span>' + (me.checked ? c.tx('welcome') : c.tx('show_pass')) + '</span></div>' +
        (me.checked ? '<div class="qa-card"><p class="qa-sub">' + c.tx('agenda') + '</p><ul class="ev-agenda"><li><b>18:00</b>' + c.tx('ag1') + '</li><li><b>18:45</b>' + c.tx('ag2') + '</li><li><b>19:30</b>' + c.tx('ag3') + '</li></ul></div>' : '') +
        '<button type="button" class="qa-ghost" data-act="undo">' + c.tx('change') + '</button>';
    }
    c.phone.innerHTML = '<header class="qa-head"><div class="qa-shop"><span class="qa-logo"><i class="bi bi-stars"></i></span><div><strong>' + c.tx('agency') + '</strong><small>' + c.tx('e_invite') + '</small></div></div></header>' +
      notif + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S;
    var done = S.tasks.filter(function (t) { return t.done; }).length;
    var tb = CATS.reduce(function (a, k) { return a + BUDGET[k]; }, 0);
    var ts = CATS.reduce(function (a, k) { return a + spent(S, k); }, 0);
    var g = guestsAll(S), yes = g.filter(function (x) { return x.r === 'yes'; }).length, inn = g.filter(function (x) { return x.in; }).length;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('days_left') + '</span><b>12</b></div>' +
      '<div><span>' + c.tx('progress') + '</span><b>' + Math.round(done / S.tasks.length * 100) + '%</b></div>' +
      '<div><span>' + c.tx('budget_used') + '</span><b>' + Math.round(ts / tb * 100) + '%</b></div>' +
      '<div><span>' + c.tx('rsvp') + '</span><b>' + yes + ' / ' + g.length + '</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' + [['plan', 'bi-list-check'], ['sup', 'bi-truck'], ['budget', 'bi-cash-coin'], ['guests', 'bi-people']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) +
        (t[0] === 'guests' ? ' <small>' + inn + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    var body = '';
    if (S.tab === 'plan') {
      body = '<div class="dk-bar ok ev-prog"><i style="--w:' + (done / S.tasks.length * 100) + '%"></i></div><div class="dk-grid3">' + ['plan', 'prep', 'day'].map(function (ph) {
        return '<div class="dk-card"><h4>' + c.tx('ph_' + ph) + '</h4><ul class="ev-tasks">' + S.tasks.filter(function (t) { return t.ph === ph; }).map(function (t) {
          return '<li><button type="button" class="ev-check' + (t.done ? ' is-done' : '') + '" data-act="task" data-v="' + t.id + '" aria-pressed="' + !!t.done + '"><span><i class="bi bi-check-lg"></i></span>' + c.tx('tasks.' + t.id) + '</button></li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div>';
    } else if (S.tab === 'sup') {
      body = '<div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('supplier') + '</th><th>' + c.tx('category') + '</th><th class="r">' + c.tx('amount') + '</th><th>' + c.tx('status') + '</th><th></th></tr></thead><tbody>' +
        S.sup.map(function (s) {
          var next = { quote: ['confirmed', 'confirm'], confirmed: ['paid', 'mark_paid'] }[s.st];
          var cls = { quote: 'warn', confirmed: 'info', paid: 'ok' }[s.st];
          return '<tr class="' + c.fresh(s.id + s.st).trim() + '"><td><b>' + c.tx('sups.' + s.id) + '</b></td><td>' + c.tx('cat_' + s.cat) + '</td><td class="r">' + c.baht(s.amt) + '</td>' +
            '<td><span class="dk-st ' + cls + '">' + c.tx('st_' + s.st) + '</span></td><td class="r">' +
            (next ? '<button type="button" class="dk-btn sm' + (s.st === 'quote' ? '' : ' ghost') + '" data-act="sup" data-v="' + s.id + '">' + c.tx(next[1]) + '</button>' : '<i class="bi bi-check2-all" style="color:#1e9e5a"></i>') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    } else if (S.tab === 'budget') {
      body = '<div class="dk-grid2"><div class="dk-card"><h4>' + c.tx('by_cat') + '<small>' + c.baht(ts) + ' / ' + c.baht(tb) + '</small></h4>' + CATS.map(function (k) {
        var sp = spent(S, k), pct = sp / BUDGET[k] * 100;
        return '<div class="ev-bud"><div class="dk-row"><span>' + c.tx('cat_' + k) + '</span><span class="dk-sp"></span><small>' + c.baht(sp) + ' / ' + c.baht(BUDGET[k]) + '</small></div>' +
          '<div class="dk-bar ' + (pct > 100 ? 'bad' : pct > 85 ? 'warn' : 'ok') + '"><i style="--w:' + Math.min(100, pct) + '%"></i></div></div>';
      }).join('') + '</div>' +
        '<form class="dk-card ev-exp" data-act-submit="expense"><h4>' + c.tx('add_exp') + '</h4>' +
        '<label class="dk-field">' + c.tx('category') + '<select class="dk-select" name="cat">' + CATS.map(function (k) { return '<option value="' + k + '">' + c.tx('cat_' + k) + '</option>'; }).join('') + '</select></label>' +
        '<label class="dk-field">' + c.tx('item') + '<input class="dk-input" name="item" required maxlength="40" placeholder="' + c.tx('item_ph') + '"></label>' +
        '<label class="dk-field">' + c.tx('amount') + '<input class="dk-input" name="amt" type="number" min="1" max="1000000" required placeholder="5000"></label>' +
        '<button type="submit" class="dk-btn"><i class="bi bi-plus-lg"></i> ' + c.tx('add') + '</button>' +
        '<ul class="dk-log">' + S.extra.slice().reverse().map(function (e, i) { return '<li class="' + (i === 0 ? c.fresh('ex' + S.extra.length).trim() : '') + '"><code>' + c.tx('cat_' + e.cat) + '</code>' + c.esc(e.item) + '<span class="dk-sp"></span>' + c.baht(e.amt) + '</li>'; }).join('') + '</ul></form></div>';
    } else {
      body = '<div class="dk-row ev-door"><button type="button" class="dk-btn" data-act="scanme"' + (S.me.sent && S.me.attend === 'yes' && !S.me.checked ? '' : ' disabled') + '><i class="bi bi-qr-code-scan"></i> ' + c.tx('scan_pass') + '</button>' +
        '<span class="dk-muted">' + c.tx('checked_in') + ': <b>' + inn + '</b> / ' + yes + '</span></div>' +
        '<div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('guest') + '</th><th>' + c.tx('company') + '</th><th>RSVP</th><th>' + c.tx('door') + '</th></tr></thead><tbody>' +
        g.map(function (x, i) {
          var rc = { yes: 'ok', no: 'bad', pending: 'warn' }[x.r];
          return '<tr class="' + (x.me ? 'ev-me ' + c.fresh('me' + x.r + x.in).trim() : '') + '"><td><b>' + c.esc(x.n) + (x.plus ? ' +' + x.plus : '') + '</b>' + (x.me ? ' <span class="qc-you">' + c.tx('you') + '</span>' : '') + '</td><td>' + c.esc(x.co || '—') + '</td>' +
            '<td><span class="dk-st ' + rc + '">' + c.tx('r_' + x.r) + '</span></td><td>' +
            (x.in ? '<span class="dk-st ok">' + c.tx('in') + '</span>' : x.r === 'yes' ? '<button type="button" class="dk-btn sm ghost" data-act="checkin" data-v="' + (x.me ? 'me' : i - (S.me.sent ? 1 : 0)) + '">' + c.tx('check_in') + '</button>' : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    c.console.innerHTML = stats + tabs + '<div class="ev-body">' + body + '</div>';
  }

  function checkMe(c) {
    c.S.me.checked = 1; c.S.notif = 'n_in'; c.tick(4); c.nudge('phone');
  }

  KCDemo.create({
    key: 'event',
    hints: {
      1: ['.ev-rsvp input', '.ev-rsvp [type="submit"]'],
      2: ['[data-act="task"]', '[data-act="tab"][data-v="plan"]'],
      3: ['[data-act="sup"]', '[data-act="tab"][data-v="sup"]'],
      4: ['[data-act="scanme"]', '[data-act="checkin"][data-v="me"]', '[data-act="tab"][data-v="guests"]', '.ev-rsvp input']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      attend: function (c, v) { c.S.me.attend = v; },
      plus: function (c, v) { c.S.me.plus = Math.max(0, Math.min(4, c.S.me.plus + Number(v))); },
      rsvp: function (c, fd) {
        var n = String(fd.get('name') || '').trim();
        if (!n) return false;
        c.S.me.name = n; c.S.me.sent = 1; c.S.tab = 'guests'; c.S.notif = null;
        c.tick(1); c.nudge('staff');
      },
      undo: function (c) { c.S.me.sent = 0; c.S.me.checked = 0; c.S.notif = null; },
      notif: function (c) { c.S.notif = null; },
      tab: function (c, v) { c.S.tab = v; },
      task: function (c, v) { c.S.tasks.forEach(function (t) { if (t.id === v) t.done = t.done ? 0 : 1; }); c.tick(2); },
      sup: function (c, v) {
        c.S.sup.forEach(function (s) { if (s.id === v) s.st = s.st === 'quote' ? 'confirmed' : 'paid'; });
        c.tick(3);
      },
      expense: function (c, fd, form) {
        var amt = Number(fd.get('amt')), item = String(fd.get('item') || '').trim();
        if (!item || !(amt > 0)) return false;
        c.S.extra.push({ cat: String(fd.get('cat')), item: item.slice(0, 40), amt: Math.min(amt, 1000000) });
        form.reset();
      },
      scanme: function (c) { checkMe(c); },
      checkin: function (c, v) {
        if (v === 'me') return checkMe(c);
        var g = c.S.guests[Number(v)];
        if (g) g.in = 1;
      }
    }
  });
})();
