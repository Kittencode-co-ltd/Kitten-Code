/**
 * KITTEN CODE demo — project scope & effort estimator (demo/project-estimator.html).
 * Pick a project type, features, scale and platforms; see effort, timeline and a budget range
 * at a sample day rate the visitor sets, then turn it into a brief to email. Sample maths only.
 */
(function () {
  'use strict';

  var TYPES = { web: [10, 'bi-window'], webapp: [25, 'bi-window-stack'], mobile: [35, 'bi-phone'], erp: [40, 'bi-buildings'], bot: [15, 'bi-chat-dots'] };
  var FEATS = { login: 4, pay: 6, admin: 8, report: 6, booking: 7, stock: 8, line: 4, notif: 3, map: 5, etax: 6, ai: 10, lang: 3 };
  var SCALE = { s: 1, m: 1.25, l: 1.6 };
  var PHASES = [['disc', .1], ['design', .15], ['build', .55], ['test', .15], ['launch', .05]];
  var TEAM = 3;

  function seed() { return { type: null, feats: [], scale: 's', plat: ['web'], design: 'tpl', rate: 4000, brief: null, seq: 0 }; }

  function calc(S) {
    if (!S.type) return null;
    var base = TYPES[S.type][0];
    var feats = S.feats.map(function (k) { return [k, FEATS[k]]; });
    var core = base + feats.reduce(function (a, f) { return a + f[1]; }, 0);
    var extraPlat = S.type === 'web' ? 0 : Math.max(0, S.plat.length - 1);
    var platDays = Math.round(core * .35 * extraPlat);
    var scaled = (core + platDays) * SCALE[S.scale];
    var designDays = S.design === 'custom' ? Math.round(scaled * .12) : 0;
    var total = Math.round(scaled + designDays);
    var weeks = Math.max(3, Math.ceil(total / (TEAM * 5)) + 1);
    var mid = total * Math.max(1000, Math.min(20000, Number(S.rate) || 4000));
    return { base: base, feats: feats, platDays: platDays, scaleAdd: Math.round((core + platDays) * (SCALE[S.scale] - 1)), designDays: designDays, total: total, weeks: weeks, lo: Math.round(mid * .85 / 1000) * 1000, hi: Math.round(mid * 1.15 / 1000) * 1000 };
  }

  function chip(c, act, v, on, icon, label, sub) {
    return '<button type="button" class="pe-chip' + (on ? ' is-on' : '') + '" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + on + '">' +
      (icon ? '<i class="bi ' + icon + '"></i>' : '') + '<span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>';
  }

  function brief(c, S, r) {
    var lines = [
      c.t('b_type') + ': ' + c.t('ty_' + S.type),
      c.t('b_feats') + ': ' + (S.feats.length ? S.feats.map(function (k) { return c.t('f_' + k); }).join(', ') : '-'),
      c.t('b_scale') + ': ' + c.t('sc_' + S.scale) + ' · ' + S.plat.map(function (p) { return c.t('pl_' + p); }).join(' + ') + ' · ' + c.t('ds_' + S.design),
      c.t('b_est') + ': ' + r.total + ' ' + c.t('pdays') + ', ~' + r.weeks + ' ' + c.t('weeks')
    ];
    return lines;
  }

  function render(c) {
    var S = c.S, r = calc(S);
    var left = '<div class="dk-card"><h4>' + c.tx('q_type') + '</h4><div class="pe-grid">' + Object.keys(TYPES).map(function (k) {
      return chip(c, 'type', k, S.type === k, TYPES[k][1], c.tx('ty_' + k), c.tx('tyd_' + k));
    }).join('') + '</div></div>' +
      '<div class="dk-card' + (S.type ? '' : ' is-muted') + '"><h4>' + c.tx('q_feats') + '<small>' + c.tx('picked', { n: S.feats.length }) + '</small></h4><div class="pe-feats">' + Object.keys(FEATS).map(function (k) {
        return chip(c, 'feat', k, S.feats.indexOf(k) >= 0, null, c.tx('f_' + k), '+' + FEATS[k] + ' ' + c.tx('pd_short'));
      }).join('') + '</div></div>' +
      '<div class="dk-card' + (S.type ? '' : ' is-muted') + '"><h4>' + c.tx('q_scale') + '</h4>' +
      '<p class="dk-muted">' + c.tx('users') + '</p><div class="pe-seg">' + ['s', 'm', 'l'].map(function (k) { return chip(c, 'scale', k, S.scale === k, null, c.tx('sc_' + k), c.tx('scd_' + k)); }).join('') + '</div>' +
      '<p class="dk-muted">' + c.tx('platforms') + '</p><div class="pe-seg">' + ['web', 'ios', 'android'].map(function (k) { return chip(c, 'plat', k, S.plat.indexOf(k) >= 0, { web: 'bi-globe2', ios: 'bi-apple', android: 'bi-android2' }[k], c.tx('pl_' + k)); }).join('') + '</div>' +
      '<p class="dk-muted">' + c.tx('design') + '</p><div class="pe-seg">' + ['tpl', 'custom'].map(function (k) { return chip(c, 'design', k, S.design === k, null, c.tx('ds_' + k), c.tx('dsd_' + k)); }).join('') + '</div></div>';

    var right;
    if (!r) {
      right = '<div class="dk-card pe-empty"><i class="bi bi-calculator"></i><p>' + c.tx('start') + '</p></div>';
    } else {
      var rows = [[c.t('ty_' + S.type) + ' · ' + c.t('r_base'), r.base]].concat(r.feats.map(function (f) { return [c.t('f_' + f[0]), f[1]]; }));
      if (r.platDays) rows.push([c.t('r_plat', { n: S.plat.length }), r.platDays]);
      if (r.scaleAdd) rows.push([c.t('r_scale', { s: c.t('sc_' + S.scale) }), r.scaleAdd]);
      if (r.designDays) rows.push([c.t('ds_custom'), r.designDays]);
      var wk = 0;
      var gantt = PHASES.map(function (p) {
        var w = p[0] === 'design' && S.design === 'custom' ? p[1] + .08 : p[1];
        var x = wk; wk += w;
        return '<div class="pe-ph"><span>' + c.tx('ph_' + p[0]) + '</span><div class="pe-lane"><i class="pe-bar pe-' + p[0] + '" style="--x:' + (x / 1.08 * 100).toFixed(1) + '%;--w:' + (w / 1.08 * 100).toFixed(1) + '%"></i></div></div>';
      }).join('');
      right = '<div class="qc-stats qc-stats-3"><div><span>' + c.tx('k_effort') + '</span><b>' + r.total + ' ' + c.tx('pd_short') + '</b></div>' +
        '<div><span>' + c.tx('k_time') + '</span><b>' + r.weeks + ' ' + c.tx('weeks') + '</b></div>' +
        '<div><span>' + c.tx('k_team') + '</span><b>' + TEAM + ' ' + c.tx('people') + '</b></div></div>' +
        '<div class="dk-card"><h4>' + c.tx('breakdown') + '</h4><table class="dk-table pe-tbl"><tbody>' + rows.map(function (x, i) {
          return '<tr class="' + c.fresh('row' + S.type + x[0]).trim() + '"><td>' + c.esc(x[0]) + '</td><td class="r">' + x[1] + ' ' + c.tx('pd_short') + '</td></tr>';
        }).join('') + '</tbody><tfoot><tr><td>' + c.tx('total') + '</td><td class="r">' + r.total + ' ' + c.tx('pd_short') + '</td></tr></tfoot></table></div>' +
        '<div class="dk-card"><h4>' + c.tx('timeline') + '<small>' + c.tx('weeks_n', { n: r.weeks }) + '</small></h4>' + gantt + '</div>' +
        '<div class="dk-card pe-budget"><h4>' + c.tx('budget') + '</h4>' +
        '<label class="dk-field pe-rate"><span>' + c.tx('rate') + '</span><input class="dk-input" type="number" min="1000" max="20000" step="500" data-bind="rate" value="' + S.rate + '"></label>' +
        '<strong class="pe-range">' + c.baht(r.lo) + ' – ' + c.baht(r.hi) + '</strong>' +
        '<p class="dk-muted">' + c.tx('rate_note') + '</p>' +
        '<button type="button" class="dk-btn" data-act="brief"><i class="bi bi-file-earmark-text"></i> ' + c.tx('make_brief') + '</button></div>';
      if (S.brief) {
        var lines = brief(c, S, r);
        var body = encodeURIComponent(c.t('mail_intro') + '\n\n' + lines.join('\n') + '\n\n' + c.t('b_ref') + ': ' + S.brief);
        right += '<div class="dk-card pe-brief' + c.fresh('brief' + S.brief) + '"><h4>' + c.tx('brief') + '<small>' + c.esc(S.brief) + '</small></h4><ul>' + lines.map(function (l) { return '<li>' + c.esc(l) + '</li>'; }).join('') + '</ul>' +
          '<a class="dk-btn ok" data-keep href="mailto:kittencode.co.ltd@gmail.com?subject=' + encodeURIComponent(c.t('mail_subj') + ' ' + S.brief) + '&body=' + body + '"><i class="bi bi-envelope"></i> ' + c.tx('send_brief') + '</a></div>';
      }
    }
    c.console.innerHTML = '<div class="pe-wrap"><div class="pe-left">' + left + '</div><div class="pe-right">' + right + '</div></div>';
  }

  KCDemo.create({
    key: 'est',
    hints: {
      1: ['[data-act="type"]'],
      2: ['[data-act="feat"]:not(.is-on)', '[data-act="type"]'],
      3: ['[data-act="plat"]:not(.is-on)', '[data-act="scale"]:not(.is-on)', '[data-act="type"]'],
      4: ['[data-act="brief"]', '[data-act="type"]']
    },
    seed: seed,
    render: render,
    onInput: function (c) {
      // keep focus in the field: update the range in place
      var r = calc(Object.assign({}, c.S, { rate: Math.max(1000, Math.min(20000, Number(c.S.rate) || 4000)) }));
      var el = c.console.querySelector('.pe-range');
      if (r && el) el.textContent = c.baht(r.lo) + ' – ' + c.baht(r.hi);
    },
    actions: {
      type: function (c, v) { c.S.type = v; c.S.brief = null; if (v === 'web') c.S.plat = ['web']; c.tick(1); },
      feat: function (c, v) {
        if (!c.S.type) return false;
        var i = c.S.feats.indexOf(v);
        if (i >= 0) c.S.feats.splice(i, 1); else c.S.feats.push(v);
        c.S.brief = null;
        if (c.S.feats.length >= 3) c.tick(2);
      },
      scale: function (c, v) { if (!c.S.type) return false; c.S.scale = v; c.S.brief = null; c.tick(3); },
      plat: function (c, v) {
        if (!c.S.type) return false;
        var P = c.S.plat, i = P.indexOf(v);
        if (i >= 0) { if (P.length === 1) return false; P.splice(i, 1); } else P.push(v);
        if (c.S.type === 'web' && v !== 'web') c.S.type = 'webapp';
        c.S.brief = null; c.tick(3);
      },
      design: function (c, v) { if (!c.S.type) return false; c.S.design = v; c.S.brief = null; c.tick(3); },
      brief: function (c) { c.S.seq += 1; c.S.brief = 'EST-' + (2400 + c.S.seq); c.tick(4); }
    }
  });
})();
