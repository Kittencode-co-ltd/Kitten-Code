/**
 * KITTEN CODE demo — school records, timetable & grades (demo/school-system.html).
 * Phone: a parent sees today's attendance and timetable, published grades and acknowledges the report.
 * Console: the teacher takes attendance, enters scores, publishes grades and reads the class timetable.
 * Sample students and scores only.
 */
(function () {
  'use strict';

  var CHILD = 'Kaew', CLASS = 'P.4/2', MAX = 50;
  var KIDS = [CHILD, 'Ton', 'Mai', 'Pond', 'Bow', 'Earth'];
  var SCORES = { Ton: 42, Mai: 38, Pond: 45, Bow: 29, Earth: 47 };
  var TT = [
    ['th', 'math', 'eng', 'sci', 'soc', 'pe'], ['math', 'th', 'sci', 'eng', 'art', 'comp'], ['eng', 'math', 'th', 'soc', 'sci', 'pe'],
    ['sci', 'eng', 'math', 'th', 'comp', 'art'], ['th', 'sci', 'math', 'eng', 'soc', 'club']
  ];
  var TIMES = ['08:30', '09:30', '10:30', '12:30', '13:30', '14:30'];

  function seed() { var a = {}; KIDS.forEach(function (k) { a[k] = 'p'; }); return { view: 'today', tab: 'att', att: a, attSent: false, score: '', scoreSaved: null, published: false, ack: false, notif: null }; }
  function wd() { var d = new Date().getDay(); return d === 0 || d === 6 ? 0 : d - 1; }
  function grade(s) { var p = s / MAX * 100; return p >= 80 ? '4' : p >= 75 ? '3.5' : p >= 70 ? '3' : p >= 65 ? '2.5' : p >= 60 ? '2' : p >= 55 ? '1.5' : p >= 50 ? '1' : '0'; }
  function allScores(S) { var o = {}; Object.keys(SCORES).forEach(function (k) { o[k] = SCORES[k]; }); if (S.scoreSaved != null) o[CHILD] = S.scoreSaved; return o; }

  function phone(c) {
    var S = c.S, body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo nx-logo"><i class="bi bi-backpack2"></i></span><div><b>Kitten School</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    var nav = '<nav class="nx-nav" style="--n:2">' + [['today', 'bi-calendar-day'], ['grades', 'bi-journal-check']].map(function (v) {
      return '<button type="button" data-act="view" data-v="' + v[0] + '"' + (S.view === v[0] ? ' aria-current="page"' : '') + '><i class="bi ' + v[1] + '"></i> ' + c.tx('nav_' + v[0]) + '</button>';
    }).join('') + '</nav>';
    if (S.view === 'grades') {
      body = S.published ? '<div class="qa-card nx-card' + c.fresh('rep') + '"><b>' + c.tx('rep_h') + '</b><small>' + c.tx('test') + '</small>' +
        '<div class="nx-row" style="margin-top:8px"><span>' + c.tx('sub_math') + '</span><b>' + S.scoreSaved + '/' + MAX + '</b><span class="dk-st ok">' + c.tx('grade', { g: grade(S.scoreSaved) }) + '</span></div>' +
        '<div class="nx-row" style="margin-top:6px"><span>' + c.tx('cls_avg') + '</span><b>' + avg(S) + '/' + MAX + '</b></div><p class="nx-note">' + c.tx('teacher_note') + '</p></div>' +
        (S.ack ? '<span class="dk-st ok">' + c.tx('acked') + '</span>' : '<button type="button" class="qa-primary" data-act="ack"><i class="bi bi-check2-circle"></i> ' + c.tx('ack') + '</button>')
        : '<div class="qa-card nx-card nx-big"><i class="bi bi-journal"></i><small>' + c.tx('no_grades') + '</small></div>';
    } else {
      var st = S.attSent ? S.att[CHILD] : null;
      body = '<div class="qa-card nx-row' + c.fresh('att' + st) + '"><i class="bi ' + (st === 'a' ? 'bi-x-circle' : st ? 'bi-check-circle' : 'bi-clock') + '"></i><span><b>' + c.tx(st === 'a' ? 'kid_abs' : st === 'l' ? 'kid_late' : st ? 'kid_in' : 'kid_wait', { n: CHILD }) + '</b><small>' + CLASS + '</small></span></div>' +
        '<p class="qa-sub">' + c.tx('tt_today') + '</p><div class="qa-card nx-card">' + TT[wd()].map(function (s, i) {
          return '<div class="nx-row" style="padding:4px 0"><small style="width:44px;flex:none">' + TIMES[i] + '</small><span>' + c.tx('sub_' + s) + '</span></div>';
        }).join('') + '</div>';
    }
    c.phone.innerHTML = '<header class="qa-head nx-head"><div class="qa-shop"><span class="qa-logo nx-logo"><i class="bi bi-backpack2"></i></span><div><strong>Kitten School</strong><small>' + c.tx('app', { n: CHILD }) + '</small></div></div></header>' + notif + nav + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function avg(S) { var o = allScores(S), k = Object.keys(o); return Math.round(k.reduce(function (a, x) { return a + o[x]; }, 0) / k.length * 10) / 10; }

  function konsole(c) {
    var S = c.S;
    var present = KIDS.filter(function (k) { return S.att[k] !== 'a'; }).length;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_class') + '</span><b>' + CLASS + '</b></div><div><span>' + c.tx('k_present') + '</span><b>' + present + '/' + KIDS.length + '</b></div>' +
      '<div><span>' + c.tx('k_avg') + '</span><b>' + avg(S) + '</b></div><div><span>' + c.tx('k_ack') + '</span><b>' + (S.published ? (3 + (S.ack ? 1 : 0)) + '/' + KIDS.length : '—') + '</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' + [['att', 'bi-person-check'], ['grades', 'bi-journal-check'], ['tt', 'bi-table']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + '</button>';
    }).join('') + '</div>';
    var body, MARK = { p: 'ok', l: 'warn', a: 'bad' };
    if (S.tab === 'att') {
      body = '<div class="dk-card"><h4>' + c.tx('att_h') + '<small>' + CLASS + '</small></h4><div class="nx-grid">' + KIDS.map(function (k) {
        return '<button type="button" class="nx-cell' + (k === CHILD ? ' is-sel' : '') + c.fresh('a' + k + S.att[k]) + '" data-act="mark" data-v="' + k + '"><b>' + k + '</b><span class="dk-st ' + MARK[S.att[k]] + '">' + c.tx('m_' + S.att[k]) + '</span></button>';
      }).join('') + '</div><div class="nx-acts">' + (S.attSent ? '<span class="dk-st ok">' + c.tx('att_sent') + '</span>' : '') + '<button type="button" class="dk-btn" data-act="sendatt"><i class="bi bi-send"></i> ' + c.tx('att_send') + '</button></div><p class="dk-muted nx-tip">' + c.tx('att_tip', { n: CHILD }) + '</p></div>';
    } else if (S.tab === 'grades') {
      var o = allScores(S);
      body = '<div class="dk-card"><h4>' + c.tx('test') + '<small>' + c.tx('sub_math') + ' · ' + c.tx('max', { n: MAX }) + '</small></h4><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('student') + '</th><th class="r">' + c.tx('score') + '</th><th class="r">' + c.tx('grade_c') + '</th></tr></thead><tbody>' +
        KIDS.map(function (k) {
          var me = k === CHILD;
          return '<tr class="' + (me ? 'ev-me' : '') + '"><td><b>' + k + '</b></td><td class="r">' + (me && !S.published ? '<input class="dk-input nx-score" type="number" min="0" max="' + MAX + '" inputmode="numeric" data-bind="score" value="' + c.esc(S.score) + '" aria-label="' + c.tx('score') + '"> <button type="button" class="dk-btn sm" data-act="savescore">' + c.tx('save') + '</button>' : (o[k] != null ? o[k] : '—')) + '</td><td class="r">' + (o[k] != null ? grade(o[k]) : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div><div class="nx-acts">' + (S.published ? '<span class="dk-st ok">' + c.tx('published') + '</span>' : '<button type="button" class="dk-btn" data-act="publish"' + (S.scoreSaved == null ? ' disabled' : '') + '><i class="bi bi-megaphone"></i> ' + c.tx('publish') + '</button>' + (S.scoreSaved == null ? '<span class="dk-muted">' + c.tx('need_score', { n: CHILD }) + '</span>' : '')) +
        '</div><p class="dk-muted nx-tip">' + c.tx('grade_tip') + '</p></div>';
    } else {
      body = '<div class="dk-card"><h4>' + c.tx('tt_h') + '<small>' + CLASS + '</small></h4><div class="dk-scroll"><table class="nx-tt"><thead><tr><th></th>' + TIMES.map(function (t) { return '<th>' + t + '</th>'; }).join('') + '</tr></thead><tbody>' +
        TT.map(function (row, d) { return '<tr' + (d === wd() ? ' style="background:var(--dm-soft)"' : '') + '><th>' + c.tx('d' + d) + '</th>' + row.map(function (s) { return '<td>' + c.tx('sub_' + s) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table></div><p class="dk-muted nx-tip">' + c.tx('tt_tip') + '</p></div>';
    }
    c.console.innerHTML = stats + tabs + body;
  }

  KCDemo.create({
    key: 'school',
    hints: {
      1: ['[data-act="sendatt"]', '[data-act="tab"][data-v="att"]'],
      2: ['[data-act="savescore"]', '.nx-score', '[data-act="tab"][data-v="grades"]'],
      3: ['[data-act="publish"]:not([disabled])', '[data-act="tab"][data-v="grades"]'],
      4: ['[data-act="ack"]', '[data-act="view"][data-v="grades"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      view: function (c, v) { c.S.view = v; },
      tab: function (c, v) { c.S.tab = v; },
      mark: function (c, v) { var n = { p: 'l', l: 'a', a: 'p' }; c.S.att[v] = n[c.S.att[v]]; },
      sendatt: function (c) {
        var S = c.S, st = S.att[CHILD];
        S.attSent = true; S.notif = { k: st === 'a' ? 'n_abs' : st === 'l' ? 'n_late' : 'n_in', v: { n: CHILD } }; c.tick(1); c.nudge('phone');
      },
      savescore: function (c) {
        var v = Number(c.S.score);
        if (c.S.score === '' || isNaN(v) || v < 0 || v > MAX) { c.toast(c.t('bad_score', { n: MAX }), 'bi-exclamation-circle'); return false; }
        c.S.scoreSaved = v; c.tick(2);
      },
      publish: function (c) {
        if (c.S.scoreSaved == null || c.S.published) return false;
        c.S.published = true; c.S.notif = { k: 'n_grades', v: { n: CHILD } }; c.tick(3); c.nudge('phone');
      },
      ack: function (c) { if (!c.S.published || c.S.ack) return false; c.S.ack = true; c.tick(4); c.nudge('staff'); c.toast(c.t('t_ack', { n: CHILD }), 'bi-check2-circle'); }
    }
  });
})();
