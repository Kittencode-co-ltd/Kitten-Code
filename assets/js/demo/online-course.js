/**
 * KITTEN CODE demo — online course, quiz & learner progress (demo/online-course.html).
 * Phone: a learner watches lessons, unlocks the quiz, passes it and gets a certificate.
 * Console: the trainer sees every learner's progress and scores, the hardest question,
 * and reminds learners who have fallen behind. Sample data only.
 */
(function () {
  'use strict';

  var ME = '@me', LEARNER = 'Mint';
  var LESSONS = [['l1', 8], ['l2', 12], ['l3', 10]];
  var ANSWER = [1, 2, 0];
  var PASS = 2;
  var PEOPLE = [['Arm K.', 3, 3, 'today'], ['Fern T.', 3, 2, 'today'], ['Bank P.', 1, null, 'd6'], ['Nan W.', 2, null, 'yday'], ['Golf J.', 3, 1, 'd2']];
  var RATES = [92, 64, 81];

  function seed() { return { view: 'lessons', watched: [], ans: [null, null, null], score: null, tries: 0, reminded: false, cert: null, notif: null }; }
  function nDone(S) { return S.watched.length; }
  function pct(n) { return Math.round(n / LESSONS.length * 100); }
  function today() { var d = new Date(), l = document.documentElement.lang || 'en'; try { return d.toLocaleDateString(l === 'zh' ? 'zh-CN' : l, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d.toDateString(); } }

  function phone(c) {
    var S = c.S, body, all = nDone(S) === LESSONS.length;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo nx-logo"><i class="bi bi-mortarboard"></i></span><div><b>Kitten AI Class</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    var nav = '<nav class="nx-nav" style="--n:2">' + [['lessons', 'bi-play-btn'], ['quiz', 'bi-patch-question']].map(function (v) {
      return '<button type="button" data-act="view" data-v="' + v[0] + '"' + (S.view === v[0] ? ' aria-current="page"' : '') + '><i class="bi ' + v[1] + '"></i> ' + c.tx('nav_' + v[0]) + '</button>';
    }).join('') + '</nav>';
    if (S.view === 'lessons') {
      body = '<div class="qa-card nx-card"><b>' + c.tx('course') + '</b><span class="nx-bar"><i style="--w:' + pct(nDone(S)) + '%"></i></span><small>' + c.tx('progress', { n: nDone(S), t: LESSONS.length }) + '</small></div>' +
        LESSONS.map(function (l, i) {
          var done = S.watched.indexOf(l[0]) > -1;
          return '<div class="qa-card nx-row' + c.fresh('l' + l[0] + done) + '"><i class="bi ' + (done ? 'bi-check-circle-fill' : 'bi-play-circle') + '"></i><span><b>' + (i + 1) + '. ' + c.tx('ls_' + l[0]) + '</b><small>' + c.tx('mins', { n: l[1] }) + '</small></span>' +
            (done ? '<small>' + c.tx('watched') + '</small>' : '<button type="button" class="nx-btn" data-act="watch" data-v="' + l[0] + '">' + c.tx('watch') + '</button>') + '</div>';
        }).join('') +
        (all ? '<button type="button" class="qa-primary" data-act="view" data-v="quiz"><i class="bi bi-patch-question"></i> ' + c.tx('go_quiz') + '</button>' : '<p class="nx-note">' + c.tx('quiz_lock') + '</p>');
    } else if (S.cert) {
      body = '<div class="qa-card nx-card nx-big' + c.fresh('cert') + '"><i class="bi bi-award"></i><small>Kitten AI Class</small><b>' + c.tx('cert_h') + '</b><b style="font-size:18px">' + LEARNER + '</b><small>' + c.tx('course') + '</small><small>' + c.tx('cert_d', { s: S.score, t: ANSWER.length, d: S.cert }) + '</small></div>' +
        '<p class="nx-note">' + c.tx('cert_note') + '</p>';
    } else if (!all) {
      body = '<div class="qa-card nx-card nx-big"><i class="bi bi-lock"></i><small>' + c.tx('quiz_lock') + '</small><button type="button" class="nx-btn ghost" data-act="view" data-v="lessons">' + c.tx('nav_lessons') + '</button></div>';
    } else {
      var checked = S.score != null;
      body = (checked ? '<div class="qa-card nx-card nx-big' + c.fresh('sc' + S.tries) + '"><b>' + c.tx('score', { s: S.score, t: ANSWER.length }) + '</b><small>' + c.tx(S.score >= PASS ? 'passed' : 'failed', { p: PASS }) + '</small></div>' : '<p class="qa-sub">' + c.tx('quiz_d', { p: PASS, t: ANSWER.length }) + '</p>') +
        ANSWER.map(function (a, q) {
          return '<div class="qa-card nx-qz"><p>' + (q + 1) + '. ' + c.tx('q' + (q + 1)) + '</p>' + [0, 1, 2].map(function (o) {
            var cls = S.ans[q] === o ? ' is-on' : '';
            if (checked && S.ans[q] === o) cls = o === a ? ' is-ok' : ' is-bad';
            return '<button type="button" class="nx-opt' + cls + '" data-act="ans" data-v="' + q + '|' + o + '"' + (checked ? ' disabled' : '') + '>' + c.tx('q' + (q + 1) + '_' + o) + '</button>';
          }).join('') + '</div>';
        }).join('') +
        (checked ? '<button type="button" class="qa-primary" data-act="retry"><i class="bi bi-arrow-repeat"></i> ' + c.tx('retry') + '</button>'
          : '<button type="button" class="qa-primary" data-act="submit"' + (S.ans.indexOf(null) > -1 ? ' disabled' : '') + '><i class="bi bi-send-check"></i> ' + c.tx('submit') + '</button>');
    }
    c.phone.innerHTML = '<header class="qa-head nx-head"><div class="qa-shop"><span class="qa-logo nx-logo"><i class="bi bi-mortarboard"></i></span><div><strong>Kitten AI Class</strong><small>' + c.tx('app') + '</small></div></div></header>' + notif + nav + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S;
    var rows = PEOPLE.map(function (p) { return { n: p[0], l: p[1], s: p[2], last: p[3] }; });
    rows.unshift({ n: ME, l: nDone(S), s: S.cert ? S.score : S.score != null ? S.score : null, last: S.watched.length ? 'today' : 'never' });
    var done = rows.filter(function (r) { return r.s != null; });
    var passed = done.filter(function (r) { return r.s >= PASS; }).length;
    var avgP = Math.round(rows.reduce(function (a, r) { return a + pct(r.l); }, 0) / rows.length);
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_learners') + '</span><b>' + rows.length + '</b></div><div><span>' + c.tx('k_progress') + '</span><b>' + avgP + '%</b></div>' +
      '<div><span>' + c.tx('k_pass') + '</span><b>' + passed + '/' + done.length + '</b></div><div><span>' + c.tx('k_certs') + '</span><b>' + passed + '</b></div></div>';
    var behind = rows.filter(function (r) { return r.last === 'd6'; })[0];
    var table = '<div class="dk-card"><h4>' + c.tx('learners_h') + '<small>' + c.tx('course') + '</small></h4><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('learner') + '</th><th>' + c.tx('lessons') + '</th><th>' + c.tx('quiz') + '</th><th>' + c.tx('last') + '</th><th></th></tr></thead><tbody>' +
      rows.map(function (r) {
        var me = r.n === ME;
        var st = r.s == null ? '<span class="dk-muted">—</span>' : '<span class="dk-st ' + (r.s >= PASS ? 'ok' : 'bad') + '">' + r.s + '/' + ANSWER.length + '</span>';
        var act = r.last === 'd6' ? (S.reminded ? '<span class="dk-st info">' + c.tx('reminded') + '</span>' : '<button type="button" class="dk-btn sm" data-act="remind"><i class="bi bi-bell"></i> ' + c.tx('remind') + '</button>') : '';
        return '<tr class="' + (me ? 'ev-me' + c.fresh('me' + r.l + r.s) : '') + '"><td><b>' + (me ? c.tx('you', { n: LEARNER }) : c.esc(r.n)) + '</b></td><td style="min-width:110px"><span class="dk-bar' + (r.last === 'd6' ? ' warn' : '') + '"><i style="--w:' + pct(r.l) + '%"></i></span><small class="dk-muted">' + r.l + '/' + LESSONS.length + '</small></td><td>' + st + '</td><td>' + c.tx('lv_' + r.last) + '</td><td>' + act + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="dk-muted nx-tip">' + c.tx('remind_tip', { n: behind.n }) + '</p></div>';
    var hard = '<div class="dk-card"><h4>' + c.tx('qa_h') + '</h4>' + RATES.map(function (r, i) {
      return '<div style="margin-bottom:10px"><div class="dk-row"><b style="font-size:.82rem">' + (i + 1) + '. ' + c.tx('q' + (i + 1)) + '</b></div><div class="dk-row"><span class="dk-bar' + (r < 70 ? ' warn' : ' ok') + '" style="flex:1"><i style="--w:' + r + '%"></i></span><small class="dk-muted">' + c.tx('correct', { n: r }) + '</small></div></div>';
    }).join('') + '<p class="dk-muted nx-tip">' + c.tx('qa_tip') + '</p></div>';
    c.console.innerHTML = stats + '<div class="nx-wrap" style="margin-top:14px">' + table + hard + '</div>';
  }

  KCDemo.create({
    key: 'course',
    hints: {
      1: ['[data-act="watch"]', '[data-act="view"][data-v="lessons"]'],
      2: ['[data-act="watch"]', '[data-act="view"][data-v="lessons"]'],
      3: ['[data-act="submit"]:not([disabled])', '[data-act="retry"]', '.nx-opt', '[data-act="view"][data-v="quiz"]'],
      4: ['[data-act="remind"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      view: function (c, v) { c.S.view = v; },
      watch: function (c, v) {
        if (c.S.watched.indexOf(v) > -1) return false;
        c.S.watched.push(v); c.tick(1); c.nudge('staff');
        if (nDone(c.S) === LESSONS.length) { c.tick(2); c.S.notif = { k: 'n_unlock' }; }
      },
      ans: function (c, v) { var p = String(v).split('|'); if (c.S.score != null) return false; c.S.ans[Number(p[0])] = Number(p[1]); },
      submit: function (c) {
        var S = c.S; if (S.ans.indexOf(null) > -1) return false;
        S.score = ANSWER.filter(function (a, i) { return S.ans[i] === a; }).length; S.tries++;
        if (S.score >= PASS) { S.cert = today(); S.notif = { k: 'n_cert' }; c.tick(3); }
        c.nudge('staff');
      },
      retry: function (c) { c.S.score = null; c.S.ans = [null, null, null]; },
      remind: function (c) {
        if (c.S.reminded) return false;
        c.S.reminded = true; c.tick(4); c.toast(c.t('t_remind', { n: 'Bank P.' }), 'bi-bell');
      }
    }
  });
})();
