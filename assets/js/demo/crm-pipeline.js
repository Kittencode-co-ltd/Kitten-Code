/**
 * KITTEN CODE demo — CRM sales pipeline (demo/crm-pipeline.html).
 * One screen: a sales board for a sample packaging supplier. Add a lead, move deals through the
 * stages, log follow-ups (stale deals are flagged), win or lose deals and watch the weighted forecast.
 * Sample companies and values only.
 */
(function () {
  'use strict';

  var STAGES = [['lead', .1], ['contact', .3], ['proposal', .6], ['won', 1]];
  var DEALS = [
    ['d1', 'Baan Rice Mill', 85000, 'lead', 'Nok', 2], ['d2', 'Siam Parts', 240000, 'contact', 'Arm', 9], ['d3', 'Lanna Coffee', 120000, 'proposal', 'Nok', 1],
    ['d4', 'Green Farm', 60000, 'contact', 'Bee', 3], ['d5', 'Chiang Mai Print', 150000, 'won', 'Arm', 0], ['d6', 'Ocean Foods', 300000, 'lead', 'Bee', 12]
  ];
  var STALE = 7;

  function seed() {
    return { deals: DEALS.map(function (d) { return { id: d[0], n: d[1], v: d[2], st: d[3], who: d[4], age: d[5], acts: [] }; }), lost: 1, sel: 'd2', name: '', val: 50000, seq: 7 };
  }
  function prob(st) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i][0] === st) return STAGES[i][1]; }
  function idx(st) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i][0] === st) return i; }
  function find(S, id) { for (var i = 0; i < S.deals.length; i++) if (S.deals[i].id === id) return S.deals[i]; }
  function now() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function k(n) { return n >= 1000000 ? '฿' + (n / 1000000).toFixed(2) + 'M' : '฿' + Math.round(n / 1000) + 'k'; }

  function render(c) {
    var S = c.S, open = S.deals.filter(function (d) { return d.st !== 'won'; });
    var pipe = open.reduce(function (a, d) { return a + d.v; }, 0);
    var fc = S.deals.reduce(function (a, d) { return a + d.v * prob(d.st); }, 0);
    var won = S.deals.filter(function (d) { return d.st === 'won'; }).reduce(function (a, d) { return a + d.v; }, 0);
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_open') + '</span><b>' + open.length + '</b></div><div><span>' + c.tx('k_pipe') + '</span><b>' + c.baht(pipe) + '</b></div>' +
      '<div><span>' + c.tx('k_fc') + '</span><b>' + c.baht(Math.round(fc)) + '</b></div><div><span>' + c.tx('k_won') + '</span><b>' + c.baht(won) + '</b></div></div>';
    var board = '<div class="nx-kan" style="--n:4;margin-top:14px">' + STAGES.map(function (s) {
      var list = S.deals.filter(function (d) { return d.st === s[0]; });
      return '<div class="nx-col"><h4>' + c.tx('s_' + s[0]) + '<small>' + list.length + ' · ' + k(list.reduce(function (a, d) { return a + d.v; }, 0)) + '</small></h4>' + list.map(function (d) {
        var stale = d.st !== 'won' && d.age >= STALE;
        return '<button type="button" class="nx-deal' + (S.sel === d.id ? ' is-sel' : '') + (d.mine ? ' is-me' : '') + c.fresh('dl' + d.id + d.st) + '" data-act="sel" data-v="' + d.id + '"><b>' + c.esc(d.n) + '</b>' + c.baht(d.v) + ' · ' + c.esc(d.who) +
          (stale ? '<br><span class="dk-st warn">' + c.tx('stale', { n: d.age }) + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    }).join('') + '</div>';
    var d = find(S, S.sel), det;
    if (d) {
      var i = idx(d.st), stale = d.st !== 'won' && d.age >= STALE;
      det = '<div class="dk-card' + c.fresh('det' + d.id) + '"><h4><i class="bi bi-building"></i> ' + c.esc(d.n) + '<small>' + c.tx('s_' + d.st) + '</small></h4><dl class="nx-kv"><dt>' + c.tx('value') + '</dt><dd>' + c.baht(d.v) + '</dd><dt>' + c.tx('chance') + '</dt><dd>' + Math.round(prob(d.st) * 100) + '%</dd><dt>' + c.tx('owner') + '</dt><dd>' + c.esc(d.who) + '</dd><dt>' + c.tx('last') + '</dt><dd>' + (d.age ? c.tx('days_ago', { n: d.age }) : c.tx('today')) + (stale ? ' <span class="dk-st warn">' + c.tx('stale_short') + '</span>' : '') + '</dd></dl>' +
        (d.st === 'won' ? '<span class="dk-st ok">' + c.tx('is_won') + '</span>' :
          '<div class="nx-acts">' + (i > 0 ? '<button type="button" class="dk-btn ghost sm" data-act="move" data-v="-1"><i class="bi bi-arrow-left"></i> ' + c.tx('s_' + STAGES[i - 1][0]) + '</button>' : '') +
          '<button type="button" class="dk-btn sm' + (i === 2 ? ' ok' : '') + '" data-act="move" data-v="1">' + (i === 2 ? '<i class="bi bi-trophy"></i> ' + c.tx('win') : c.tx('s_' + STAGES[i + 1][0]) + ' <i class="bi bi-arrow-right"></i>') + '</button>' +
          '<button type="button" class="dk-btn ghost sm" data-act="call"><i class="bi bi-telephone"></i> ' + c.tx('log_call') + '</button><button type="button" class="dk-btn ghost sm" data-act="lose"><i class="bi bi-x-lg"></i> ' + c.tx('lose') + '</button></div>') +
        (d.acts.length ? '<ul class="dk-log" style="margin-top:12px">' + d.acts.slice().reverse().map(function (a, j) { return '<li class="' + (j === 0 ? c.fresh('ac' + d.id + d.acts.length) : '') + '"><time>' + a.t + '</time><span>' + c.tx('a_' + a.k, { s: c.t('s_' + (a.s || d.st)) }) + '</span></li>'; }).join('') + '</ul>' : '') + '</div>';
    } else det = '<div class="dk-card"><p class="dk-empty">' + c.tx('pick') + '</p></div>';
    var add = '<div class="dk-card"><h4><i class="bi bi-plus-circle"></i> ' + c.tx('add_h') + '</h4><form class="dk-row" data-act-submit="add" style="align-items:flex-end">' +
      '<label class="dk-field" style="flex:2">' + c.tx('company') + '<input class="dk-input" data-bind="name" value="' + c.esc(S.name) + '" placeholder="' + c.tx('company_ph') + '" maxlength="40"></label>' +
      '<label class="dk-field" style="flex:1">' + c.tx('value') + '<input class="dk-input" type="number" min="1000" step="1000" data-bind="val" value="' + c.esc(S.val) + '"></label>' +
      '<button type="submit" class="dk-btn"><i class="bi bi-plus-lg"></i> ' + c.tx('add') + '</button></form><p class="dk-muted nx-tip">' + c.tx('add_tip') + '</p>' +
      '<p class="dk-muted nx-tip">' + c.tx('lost_n', { n: S.lost }) + ' · ' + c.tx('fc_tip') + '</p></div>';
    c.console.innerHTML = stats + board + '<div class="dk-grid2" style="margin-top:14px">' + det + add + '</div>';
  }

  KCDemo.create({
    key: 'crm',
    hints: {
      1: ['form[data-act-submit="add"] input[data-bind="name"]'],
      2: ['[data-act="move"][data-v="1"]', '.nx-deal'],
      3: ['[data-act="call"]', '.nx-deal'],
      4: ['[data-act="move"][data-v="1"].ok', '[data-act="sel"][data-v="d3"]']
    },
    seed: seed,
    render: render,
    actions: {
      sel: function (c, v) { c.S.sel = v; },
      add: function (c) {
        var S = c.S, n = String(S.name || '').trim(), v = Math.max(1000, Number(S.val) || 0);
        if (!n) { c.toast(c.t('need_name'), 'bi-exclamation-circle'); return false; }
        var id = 'n' + (S.seq++);
        S.deals.push({ id: id, n: n, v: v, st: 'lead', who: c.t('you'), age: 0, acts: [{ k: 'new', t: now() }], mine: true });
        S.sel = id; S.name = ''; c.tick(1);
      },
      move: function (c, v) {
        var S = c.S, d = find(S, S.sel); if (!d || d.st === 'won') return false;
        var i = idx(d.st) + Number(v); if (i < 0 || i >= STAGES.length) return false;
        d.st = STAGES[i][0]; d.age = 0; d.acts.push({ k: 'move', s: d.st, t: now() });
        if (d.st === 'proposal') c.tick(2);
        if (d.st === 'won') { c.tick(4); c.toast(c.t('t_won', { n: d.n, v: c.baht(d.v) }), 'bi-trophy'); }
      },
      call: function (c) { var d = find(c.S, c.S.sel); if (!d || d.st === 'won') return false; d.age = 0; d.acts.push({ k: 'call', t: now() }); c.tick(3); },
      lose: function (c) {
        var S = c.S, d = find(S, S.sel); if (!d || d.st === 'won') return false;
        S.deals = S.deals.filter(function (x) { return x.id !== d.id; }); S.lost++; S.sel = null; c.toast(c.t('t_lost', { n: d.n }), 'bi-x-circle');
      }
    }
  });
})();
