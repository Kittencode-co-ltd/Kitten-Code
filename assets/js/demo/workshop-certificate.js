/**
 * KITTEN CODE demo — workshop sign-up, QR check-in and verifiable certificates (demo/workshop-certificate.html).
 * Phone: the attendee registers, gets a QR ticket and later the certificate.
 * Console: the organiser sees sign-ups, scans at the door, issues certificates and anyone can verify one by ID.
 */
(function () {
  'use strict';

  var CAP = { am: 30, pm: 24 };
  var NAMES = ['Ploy S.', 'Tee K.', 'Nok P.', 'Bank R.', 'Fon T.', 'Art W.', 'Mint C.', 'Pim J.', 'Ice N.', 'Joy L.', 'Aom D.', 'Kwan M.', 'Beam H.', 'Golf Y.'];
  var YEAR = new Date().getFullYear();

  function seed() { return { me: null, form: { name: '', sess: 'am' }, tab: 'reg', issued: false, q: '', res: null, notif: null }; }

  function others() {
    return NAMES.map(function (n, i) { return { n: n, sess: i % 3 === 2 ? 'pm' : 'am', inn: i % 4 !== 3, id: 'KA-' + YEAR + '-' + ('000' + (101 + i)).slice(-4) }; });
  }
  function eventDate() { var d = new Date(); d.setDate(d.getDate() + 3); return d; }
  function lang() { var l = document.documentElement.lang || 'en'; return l === 'zh' ? 'zh-CN' : l; }
  function fmt(d) { try { return d.toLocaleDateString(lang(), { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d.toDateString(); } }

  function phone(c) {
    var S = c.S, me = S.me, body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo ws-logo"><i class="bi bi-mortarboard"></i></span><div><b>Kitten Academy</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    var hero = '<div class="ws-hero"><small>' + c.tx('workshop') + '</small><h3>' + c.tx('course') + '</h3><p><i class="bi bi-calendar3"></i> ' + c.esc(fmt(eventDate())) + '</p></div>';
    if (!me) {
      body = hero + '<p class="qa-sub">' + c.tx('about') + '</p>' +
        '<form class="ws-form" data-act-submit="register"><label class="dk-field">' + c.tx('your_name') + '<input class="dk-input" name="name" maxlength="40" placeholder="' + c.tx('name_ph') + '" value="' + c.esc(S.form.name) + '"></label>' +
        '<div class="ws-sess">' + ['am', 'pm'].map(function (k) {
          var used = others().filter(function (o) { return o.sess === k; }).length;
          return '<label class="ws-opt"><input type="radio" name="sess" value="' + k + '"' + (S.form.sess === k ? ' checked' : '') + '><span><b>' + c.tx('s_' + k) + '</b><small>' + c.tx('seats_left', { n: CAP[k] - used }) + '</small></span></label>';
        }).join('') + '</div>' +
        '<button type="submit" class="qa-primary"><i class="bi bi-pencil-square"></i> ' + c.tx('register') + '</button></form>';
    } else if (me.cert) {
      body = '<div class="ws-cert' + c.fresh('cert' + me.id) + '"><small>' + c.tx('cert_of') + '</small><b class="ws-cn">' + c.esc(me.name) + '</b><span>' + c.tx('cert_for') + '</span><strong>' + c.tx('course') + '</strong>' +
        '<div class="ws-cf"><div><small>' + c.tx('issued_on') + '</small>' + c.esc(fmt(eventDate())) + '<small>' + c.tx('cert_id') + '</small><b>' + me.id + '</b></div><div class="ws-cqr">' + c.fakeQR(me.id, '') + '</div></div></div>' +
        '<p class="qa-sub ws-vnote"><i class="bi bi-patch-check"></i> ' + c.tx('verify_note') + '</p>' +
        '<button type="button" class="qa-primary" data-act="share"><i class="bi bi-linkedin"></i> ' + c.tx('share') + '</button>';
    } else {
      body = hero + '<div class="qa-card ws-tk' + (me.inn ? ' is-in' : '') + '"><div class="dk-row"><b>' + c.esc(me.name) + '</b><span class="dk-sp"></span><span class="dk-st ' + (me.inn ? 'ok' : 'info') + '">' + c.tx(me.inn ? 'st_in' : 'st_reg') + '</span></div>' +
        '<small>' + c.tx('s_' + me.sess) + '</small><div class="ws-qr">' + c.fakeQR(me.id + 'tk', me.inn ? '' : c.t('show_door')) + (me.inn ? '<span class="ws-ok"><i class="bi bi-check-lg"></i></span>' : '') + '</div></div>' +
        '<p class="qa-sub">' + c.tx(me.inn ? 'after_in' : 'before_in') + '</p>';
    }
    c.phone.innerHTML = '<header class="qa-head"><div class="qa-shop"><span class="qa-logo ws-logo"><i class="bi bi-mortarboard"></i></span><div><strong>Kitten Academy</strong><small>' + c.tx('academy_sub') + '</small></div></div></header>' + notif + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S, me = S.me, list = others();
    if (me) list = list.concat([{ n: me.name, sess: me.sess, inn: me.inn, id: me.id, me: 1 }]);
    var regs = list.length, inn = list.filter(function (o) { return o.inn; }).length;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_reg') + '</span><b>' + regs + '</b></div><div><span>' + c.tx('k_in') + '</span><b>' + inn + '</b></div>' +
      '<div><span>' + c.tx('k_rate') + '</span><b>' + Math.round(inn / regs * 100) + '%</b></div><div><span>' + c.tx('k_cert') + '</span><b>' + (S.issued ? inn : 0) + '</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' + [['reg', 'bi-people'], ['door', 'bi-qr-code-scan'], ['cert', 'bi-award'], ['verify', 'bi-patch-check']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + '</button>';
    }).join('') + '</div>';
    var body;
    if (S.tab === 'reg' || S.tab === 'cert') {
      var cert = S.tab === 'cert';
      body = '<div class="dk-card"><h4>' + c.tx(cert ? 'cert_h' : 'reg_h') + '<small>' + c.tx('cap', { a: list.filter(function (o) { return o.sess === 'am'; }).length, b: CAP.am, c: list.filter(function (o) { return o.sess === 'pm'; }).length, d: CAP.pm }) + '</small></h4>' +
        (cert ? '<div class="dk-row ws-issue"><p class="dk-muted">' + c.tx(S.issued ? 'issued_note' : 'issue_note', { n: inn }) + '</p><span class="dk-sp"></span><button type="button" class="dk-btn' + (S.issued ? ' ghost' : '') + '" data-act="issue"' + (S.issued ? ' disabled' : '') + '><i class="bi bi-award"></i> ' + c.tx(S.issued ? 'issued' : 'issue', { n: inn }) + '</button></div>' : '') +
        '<div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('name') + '</th><th>' + c.tx('session') + '</th><th>' + c.tx('status') + '</th>' + (cert ? '<th>' + c.tx('cert_id') + '</th>' : '') + '</tr></thead><tbody>' +
        list.slice().reverse().map(function (o) {
          var st = o.inn ? (S.issued && cert ? ['ok', 'st_cert'] : ['ok', 'st_in']) : ['info', 'st_reg'];
          return '<tr class="' + (o.me ? 'ev-me' + c.fresh('row' + o.id + o.inn + S.issued) : '') + '"><td><b>' + c.esc(o.n) + '</b></td><td>' + c.tx('s_' + o.sess + '_s') + '</td><td><span class="dk-st ' + st[0] + '">' + c.tx(st[1]) + '</span></td>' + (cert ? '<td class="ws-id">' + (o.inn && S.issued ? o.id : '—') + '</td>' : '') + '</tr>';
        }).join('') + '</tbody></table></div></div>';
    } else if (S.tab === 'door') {
      var ready = me && !me.inn;
      body = '<div class="dk-grid2"><div class="dk-card ws-scan"><h4>' + c.tx('door_h') + '</h4><div class="ws-view' + (me && me.inn ? ' is-ok' + c.fresh('ok' + me.id) : '') + '"><i class="bi ' + (me && me.inn ? 'bi-check-circle' : 'bi-qr-code-scan') + '"></i><span>' + c.tx(me ? (me.inn ? 'scan_ok' : 'scan_ready') : 'scan_wait') + '</span>' + (me && me.inn ? '<b>' + c.esc(me.name) + '</b>' : '') + '</div>' +
        '<button type="button" class="dk-btn" data-act="scan"' + (ready ? '' : ' disabled') + '><i class="bi bi-qr-code-scan"></i> ' + c.tx('scan') + '</button></div>' +
        '<div class="dk-card"><h4>' + c.tx('recent_in') + '</h4><ul class="ws-log">' + list.filter(function (o) { return o.inn; }).slice(-6).reverse().map(function (o) {
          return '<li class="' + (o.me ? 'is-me' : '') + '"><i class="bi bi-check2"></i> <b>' + c.esc(o.n) + '</b><small>' + c.tx('s_' + o.sess + '_s') + '</small></li>';
        }).join('') + '</ul></div></div>';
    } else {
      var r = S.res;
      body = '<div class="dk-card ws-verify"><h4>' + c.tx('verify_h') + '</h4><p class="dk-muted">' + c.tx('verify_sub') + '</p>' +
        '<form class="ws-vform" data-act-submit="verify"><input class="dk-input" name="q" placeholder="KA-' + YEAR + '-0000" value="' + c.esc(S.q) + '" autocomplete="off"><button type="submit" class="dk-btn"><i class="bi bi-search"></i> ' + c.tx('verify') + '</button></form>' +
        (me && me.cert ? '<button type="button" class="ws-try" data-act="verify" data-v="' + me.id + '">' + c.tx('try_yours', { id: me.id }) + '</button>' : '<p class="dk-muted">' + c.tx('try_sample', { id: list[0].id }) + '</p>') +
        (r ? '<div class="ws-res ' + (r.ok ? 'ok' : 'bad') + c.fresh('res' + S.q) + '"><i class="bi ' + (r.ok ? 'bi-patch-check-fill' : 'bi-x-octagon') + '"></i><div>' + (r.ok
          ? '<b>' + c.tx('valid') + '</b><span>' + c.esc(r.n) + ' · ' + c.tx('course') + '</span><small>' + c.tx('cert_id') + ' ' + c.esc(S.q) + ' · ' + c.esc(fmt(eventDate())) + '</small>'
          : '<b>' + c.tx('invalid') + '</b><span>' + c.tx('invalid_sub') + '</span>') + '</div></div>' : '') + '</div>';
    }
    c.console.innerHTML = stats + tabs + body;
  }

  KCDemo.create({
    key: 'train',
    hints: {
      1: ['.ws-form [type="submit"]', '.ws-form input[name="name"]'],
      2: ['[data-act="scan"]', '[data-act="tab"][data-v="door"]', '.ws-form [type="submit"]'],
      3: ['[data-act="issue"]', '[data-act="tab"][data-v="cert"]', '[data-act="scan"]', '[data-act="tab"][data-v="door"]'],
      4: ['.ws-try', '.ws-vform [type="submit"]', '[data-act="tab"][data-v="verify"]', '[data-act="issue"]', '[data-act="tab"][data-v="cert"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      tab: function (c, v) { c.S.tab = v; },
      register: function (c, fd) {
        var name = String(fd.get('name') || '').trim().slice(0, 40) || c.t('guest');
        var sess = fd.get('sess') === 'pm' ? 'pm' : 'am';
        c.S.form = { name: name, sess: sess };
        c.S.me = { name: name, sess: sess, inn: false, cert: false, id: 'KA-' + YEAR + '-' + ('000' + (101 + NAMES.length)).slice(-4) };
        c.S.notif = { k: 'n_reg', v: { d: fmt(eventDate()) } };
        c.S.tab = 'reg';
        c.tick(1); c.nudge('staff');
      },
      scan: function (c) {
        var me = c.S.me; if (!me || me.inn) return false;
        me.inn = true; c.S.notif = { k: 'n_in' };
        c.tick(2); c.nudge('phone');
      },
      issue: function (c) {
        if (c.S.issued) return false;
        c.S.issued = true;
        if (c.S.me && c.S.me.inn) { c.S.me.cert = true; c.S.notif = { k: 'n_cert' }; c.nudge('phone'); }
        c.tick(3);
      },
      verify: function (c, v) {
        var q = (typeof v === 'string' ? v : String(v.get('q') || '')).trim().toUpperCase();
        var S = c.S, hit = null;
        others().forEach(function (o) { if (o.id === q && o.inn) hit = o.n; });
        if (S.me && S.me.cert && S.me.id === q) hit = S.me.name;
        S.q = q; S.tab = 'verify'; S.res = { ok: !!hit, n: hit };
        if (hit) c.tick(4);
      },
      share: function (c) { c.toast(c.t('shared'), 'bi-link-45deg'); return false; }
    }
  });
})();
