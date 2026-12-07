/**
 * KITTEN CODE demo — requirements to workflow & use cases (demo/requirements-workflow.html).
 * One screen: tick the requirements for a sample laundry pickup app; the workflow diagram,
 * actors and use cases draw themselves; open a use case; add a decision; get a spec summary.
 * Sample project and sample effort figures only.
 */
(function () {
  'use strict';

  // id, actor, flow order (0 = not a flow step), screens, sample days
  var REQ = [
    ['order', 'customer', 1, 2, 6], ['pay', 'customer', 2, 1, 5], ['assign', 'admin', 3, 1, 4], ['driver', 'driver', 4, 2, 6],
    ['track', 'customer', 5, 1, 3], ['price', 'admin', 0, 1, 3], ['report', 'owner', 0, 1, 4], ['notify', 'system', 0, 0, 3]
  ];
  var ACTORS = [['customer', 'bi-person'], ['admin', 'bi-person-gear'], ['driver', 'bi-truck'], ['owner', 'bi-person-badge'], ['system', 'bi-gear']];

  function seed() { return { on: ['order', 'pay'], check: false, uc: null, spec: null }; }
  function req(id) { for (var i = 0; i < REQ.length; i++) if (REQ[i][0] === id) return REQ[i]; }
  function picked(S) { return REQ.filter(function (r) { return S.on.indexOf(r[0]) > -1; }); }

  function flow(c, S) {
    var steps = picked(S).filter(function (r) { return r[2]; }).sort(function (a, b) { return a[2] - b[2]; });
    if (!steps.length) return '<p class="dk-empty">' + c.tx('flow_empty') + '</p>';
    var bell = S.on.indexOf('notify') > -1 ? ' <i class="bi bi-bell" title="LINE"></i>' : '';
    var out = ['<span class="nx-node"><small>' + c.tx('start') + '</small></span>'];
    steps.forEach(function (r) {
      out.push('<span class="nx-node' + c.fresh('n' + r[0]) + '"><small>' + c.tx('a_' + r[1]) + '</small>' + c.tx('node_' + r[0]) + bell + '</span>');
      if (r[0] === 'pay' && S.check) out.push('<span class="nx-node is-dec' + c.fresh('dec') + '"><small>' + c.tx('dec') + '</small>' + c.tx('dec_q') + '<small>' + c.tx('dec_no') + '</small></span>');
    });
    out.push('<span class="nx-node"><small>' + c.tx('end') + '</small></span>');
    return '<div class="nx-flow">' + out.join('<i class="bi bi-arrow-right nx-arrow"></i>') + '</div>';
  }

  function render(c) {
    var S = c.S, P = picked(S);
    var screens = P.reduce(function (a, r) { return a + r[3]; }, 0) + (S.check ? 1 : 0);
    var actors = ACTORS.filter(function (a) { return P.some(function (r) { return r[1] === a[0]; }); });
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_reqs') + '</span><b>' + P.length + '</b></div><div><span>' + c.tx('k_actors') + '</span><b>' + actors.length + '</b></div>' +
      '<div><span>' + c.tx('k_ucs') + '</span><b>' + P.length + '</b></div><div><span>' + c.tx('k_screens') + '</span><b>' + screens + '</b></div></div>';
    var reqs = '<div class="dk-card"><h4><i class="bi bi-list-check"></i> ' + c.tx('reqs_h') + '<small>' + c.tx('project') + '</small></h4>' + REQ.map(function (r) {
      return '<label class="nx-pick"><input type="checkbox" data-act="req" data-v="' + r[0] + '"' + (S.on.indexOf(r[0]) > -1 ? ' checked' : '') + '><span>' + c.tx('r_' + r[0]) + '<small>' + c.tx('a_' + r[1]) + '</small></span></label>';
    }).join('') + '</div>';
    var u = S.uc && S.on.indexOf(S.uc) > -1 ? req(S.uc) : null;
    var ucs = '<div class="dk-card"><h4><i class="bi bi-diagram-2"></i> ' + c.tx('uc_h') + '</h4>' +
      (actors.length ? '<div class="nx-uc">' + actors.map(function (a) {
        return '<b><i class="bi ' + a[1] + '"></i> ' + c.tx('a_' + a[0]) + '</b><ul>' + P.filter(function (r) { return r[1] === a[0]; }).map(function (r) {
          return '<li><button type="button" class="nx-link" style="color:inherit;font-size:inherit;font-weight:500;text-decoration:' + (S.uc === r[0] ? 'underline' : 'none') + '" data-act="uc" data-v="' + r[0] + '">' + c.tx('uc_' + r[0]) + '</button></li>';
        }).join('') + '</ul>';
      }).join('') + '</div>' : '<p class="dk-empty">' + c.tx('uc_empty') + '</p>') +
      (u ? '<div class="dk-card' + c.fresh('ud' + u[0]) + '" style="margin-top:12px;background:var(--dm-soft);border:0"><h4>' + c.tx('uc_' + u[0]) + '<small>' + c.tx('a_' + u[1]) + '</small></h4><ol style="margin:0;padding-left:18px;font-size:.84rem">' +
        c.t('ucs_' + u[0]).split('|').map(function (s) { return '<li>' + c.esc(s) + '</li>'; }).join('') + '</ol><p class="dk-muted nx-tip">' + c.tx('uc_screens', { n: u[3] }) + '</p></div>' : '<p class="dk-muted nx-tip">' + c.tx('uc_tip') + '</p>') + '</div>';
    var wf = '<div class="dk-card"><h4><i class="bi bi-bezier2"></i> ' + c.tx('wf_h') + '<small>' + c.tx('wf_sub') + '</small></h4>' + flow(c, S) +
      '<div class="nx-acts"><button type="button" class="dk-btn ' + (S.check ? 'ghost' : '') + ' sm" data-act="check"' + (S.on.indexOf('pay') < 0 ? ' disabled' : '') + '><i class="bi bi-signpost-split"></i> ' + c.tx(S.check ? 'dec_off' : 'dec_on') + '</button></div>' +
      '<p class="dk-muted nx-tip">' + c.tx('wf_tip') + '</p></div>';
    var spec = '<div class="dk-card"><h4><i class="bi bi-file-earmark-text"></i> ' + c.tx('spec_h') + '</h4>' +
      (S.spec ? '<pre class="nx-out' + c.fresh('sp' + S.spec) + '">' + c.esc(summary(c, S, P, actors, screens)) + '</pre>' : '<p class="dk-muted">' + c.tx('spec_d') + '</p>') +
      '<div class="nx-acts"><button type="button" class="dk-btn" data-act="spec"' + (P.length < 4 ? ' disabled' : '') + '><i class="bi bi-magic"></i> ' + c.tx('spec_btn') + '</button>' +
      (P.length < 4 ? '<span class="dk-muted">' + c.tx('spec_need') + '</span>' : '') + '</div></div>';
    c.console.innerHTML = stats + '<div class="dk-grid2" style="margin-top:14px">' + reqs + ucs + '</div><div style="margin-top:14px">' + wf + '</div><div style="margin-top:14px">' + spec + '</div>';
  }

  function summary(c, S, P, actors, screens) {
    var days = P.reduce(function (a, r) { return a + r[4]; }, 0) + (S.check ? 1 : 0);
    var lines = [c.t('project'), '', c.t('k_actors') + ': ' + actors.map(function (a) { return c.t('a_' + a[0]); }).join(', '), '',
      c.t('uc_h').replace(/^\d+\.\s*/, '') + ':'].concat(P.map(function (r, i) { return (i + 1) + '. ' + c.t('uc_' + r[0]) + ' (' + c.t('a_' + r[1]) + ')'; }))
      .concat(['', c.t('k_screens') + ': ' + screens, c.t('effort', { a: Math.round(days * .85), b: Math.round(days * 1.2) }), c.t('sample')]);
    return lines.join('\n');
  }

  KCDemo.create({
    key: 'req',
    hints: {
      1: ['.nx-pick input:not(:checked)'],
      2: ['[data-act="check"]:not([disabled])', '.nx-pick input[data-v="pay"]'],
      3: ['[data-act="uc"]'],
      4: ['[data-act="spec"]:not([disabled])', '.nx-pick input:not(:checked)']
    },
    seed: seed,
    render: render,
    actions: {
      req: function (c, v) {
        var S = c.S, i = S.on.indexOf(v);
        if (i > -1) S.on.splice(i, 1); else S.on.push(v);
        if (v === 'pay' && i > -1) S.check = false;
        S.spec = null;
        if (S.on.length >= 4) c.tick(1);
      },
      check: function (c) { if (c.S.on.indexOf('pay') < 0) return false; c.S.check = !c.S.check; c.S.spec = null; if (c.S.check) c.tick(2); },
      uc: function (c, v) { c.S.uc = v; c.tick(3); },
      spec: function (c) { if (c.S.on.length < 4) return false; c.S.spec = (c.S.spec || 0) + 1; c.tick(4); }
    }
  });
})();
