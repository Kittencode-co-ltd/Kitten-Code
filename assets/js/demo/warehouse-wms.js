/**
 * KITTEN CODE demo — warehouse management system (demo/warehouse-wms.html).
 * Receive a purchase order by barcode and put it away, pick a sales order along the shortest route,
 * run a blind count of one bin and read the stock card. Barcodes are simulated; type one or press Scan.
 */
(function () {
  'use strict';

  var SKU = {
    s1: { bc: '8850000000011', bin: 'A-01-02', q: 120, cs: 12 },
    s2: { bc: '8850000000028', bin: 'A-02-01', q: 64, cs: 1 },
    s3: { bc: '8850000000035', bin: 'B-01-03', q: 40, cs: 1 },
    s4: { bc: '8850000000042', bin: 'B-02-02', q: 18, cs: 1 },
    s5: { bc: '8850000000059', bin: 'C-01-01', q: 52, cs: 6 }
  };
  var PO = { s1: 2, s3: 3, s5: 2 }, SO = { s1: 1, s2: 2, s4: 1 }, COUNT = 's4', REAL = 16;
  var BINS = ['A-01-01', 'A-01-02', 'A-02-01', 'A-02-02', 'B-01-01', 'B-01-03', 'B-02-01', 'B-02-02', 'C-01-01', 'C-01-02', 'C-02-01', 'C-02-02'];

  function seed() {
    var st = {}; Object.keys(SKU).forEach(function (k) { st[k] = SKU[k].q; });
    return { tab: 'recv', stock: st, rcv: { s1: 0, s3: 0, s5: 0 }, put: false, pick: { s1: 0, s2: 0, s4: 0 }, packed: false, cnt: '', counted: false, moves: [], card: 's4', flash: null };
  }
  function done(o, plan) { return Object.keys(plan).every(function (k) { return o[k] >= plan[k]; }); }
  function route(plan) { return Object.keys(plan).sort(function (a, b) { return SKU[a].bin < SKU[b].bin ? -1 : 1; }); }
  function nextPick(S) { return route(SO).filter(function (k) { return S.pick[k] < SO[k]; })[0]; }
  function stamp() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function move(S, k, q, type, ref) { S.stock[k] += q; S.moves.push({ k: k, q: q, type: type, ref: ref, at: stamp(), bal: S.stock[k] }); }

  function floor(c, hot, okSet) {
    var aisles = ['A', 'B', 'C'];
    return '<div class="wm-floor">' + aisles.map(function (a) {
      return '<div class="wm-aisle"><span>' + a + '</span>' + BINS.filter(function (b) { return b.charAt(0) === a; }).map(function (b) {
        return '<i class="' + (b === hot ? 'is-hot' : okSet && okSet[b] ? 'is-ok' : '') + '" title="' + b + '"></i>';
      }).join('') + '</div>';
    }).join('') + '<div class="wm-dock"><i class="bi bi-truck"></i> ' + c.tx('dock') + '</div></div>';
  }

  function scanner(c, label) {
    return '<form class="wm-scan" data-act-submit="scan"><i class="bi bi-upc-scan"></i><input class="dk-input" name="bc" inputmode="numeric" placeholder="' + c.tx('scan_ph') + '" autocomplete="off"><button type="submit" class="dk-btn sm">' + label + '</button></form>' +
      (c.S.flash ? '<p class="wm-flash is-' + c.S.flash.t + c.fresh('f' + c.S.flash.id) + '">' + c.tx(c.S.flash.k, c.S.flash.v) + '</p>' : '');
  }

  function render(c) {
    var S = c.S, body, side;
    var tabs = '<div class="qc-tabs" role="tablist">' + [['recv', 'bi-box-arrow-in-down'], ['pick', 'bi-cart-check'], ['count', 'bi-123'], ['stock', 'bi-journal-text']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + '</button>';
    }).join('') + '</div>';
    var total = Object.keys(S.stock).reduce(function (a, k) { return a + S.stock[k]; }, 0);
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_units') + '</span><b>' + c.num(total) + '</b></div><div><span>' + c.tx('k_sku') + '</span><b>' + Object.keys(SKU).length + '</b></div>' +
      '<div><span>' + c.tx('k_acc') + '</span><b>' + (S.counted ? '99.4%' : '98.9%') + '</b></div><div><span>' + c.tx('k_moves') + '</span><b>' + S.moves.length + '</b></div></div>';
    function line(k, got, want, act, cur) {
      var full = got >= want;
      return '<tr class="' + (full ? 'is-done' : '') + (cur ? ' is-cur' : '') + c.fresh('l' + k + got).replace('is-fresh', got ? 'is-fresh' : '') + '"><td><b>' + c.tx('p_' + k) + '</b><small>' + SKU[k].bc + '</small></td><td>' + SKU[k].bin + '</td><td class="r"><b>' + got + '</b> / ' + want + '</td><td class="r">' +
        (full ? '<i class="bi bi-check-circle-fill wm-ok"></i>' : '<button type="button" class="dk-btn ghost sm" data-act="' + act + '" data-v="' + k + '"><i class="bi bi-upc-scan"></i> ' + c.tx('scan') + '</button>') + '</td></tr>';
    }
    if (S.tab === 'recv') {
      var rcvd = done(S.rcv, PO);
      body = '<div class="dk-card"><h4>' + c.tx('po_h') + '<small>' + c.tx('po_from') + '</small></h4>' + scanner(c, c.tx('scan')) +
        '<div class="dk-scroll"><table class="dk-table wm-tbl"><thead><tr><th>' + c.tx('item') + '</th><th>' + c.tx('bin') + '</th><th class="r">' + c.tx('cartons') + '</th><th></th></tr></thead><tbody>' +
        Object.keys(PO).map(function (k) { return line(k, S.rcv[k], PO[k], 'rscan'); }).join('') + '</tbody></table></div>' +
        '<div class="dk-row wm-foot"><p class="dk-muted">' + c.tx(S.put ? 'put_done' : rcvd ? 'put_ready' : 'recv_tip') + '</p><span class="dk-sp"></span><button type="button" class="dk-btn ok" data-act="putaway"' + (rcvd && !S.put ? '' : ' disabled') + '><i class="bi bi-box-arrow-in-right"></i> ' + c.tx('putaway') + '</button></div></div>';
      var okb = {}; if (S.put) Object.keys(PO).forEach(function (k) { okb[SKU[k].bin] = 1; });
      side = floor(c, !S.put && rcvd ? SKU[Object.keys(PO)[0]].bin : null, okb);
    } else if (S.tab === 'pick') {
      var nx = nextPick(S), picked = done(S.pick, SO);
      body = '<div class="dk-card"><h4>' + c.tx('so_h') + '<small>' + c.tx('so_to') + '</small></h4>' + scanner(c, c.tx('scan')) +
        '<div class="dk-scroll"><table class="dk-table wm-tbl"><thead><tr><th>' + c.tx('item') + '</th><th>' + c.tx('bin') + '</th><th class="r">' + c.tx('qty') + '</th><th></th></tr></thead><tbody>' +
        route(SO).map(function (k) { return line(k, S.pick[k], SO[k], 'pscan', k === nx); }).join('') + '</tbody></table></div>' +
        '<div class="dk-row wm-foot"><p class="dk-muted">' + c.tx(S.packed ? 'packed_note' : picked ? 'pack_ready' : 'route_tip', { b: nx ? SKU[nx].bin : '' }) + '</p><span class="dk-sp"></span><button type="button" class="dk-btn ok" data-act="pack"' + (picked && !S.packed ? '' : ' disabled') + '><i class="bi bi-box-seam"></i> ' + c.tx('pack') + '</button></div></div>';
      var okp = {}; route(SO).forEach(function (k) { if (S.pick[k] >= SO[k]) okp[SKU[k].bin] = 1; });
      side = floor(c, nx ? SKU[nx].bin : null, okp);
    } else if (S.tab === 'count') {
      var k = COUNT, n = S.cnt === '' ? null : Number(S.cnt), diff = n === null ? null : n - S.stock[k];
      body = '<div class="dk-card wm-count"><h4>' + c.tx('cc_h', { b: SKU[k].bin }) + '<small>' + c.tx('blind') + '</small></h4>' +
        '<div class="wm-cc"><div><b>' + c.tx('p_' + k) + '</b><small>' + SKU[k].bc + '</small></div>' +
        (S.counted ? '<span class="dk-st ok">' + c.tx('posted') + '</span>' : '<label class="dk-field">' + c.tx('counted') + '<input class="dk-input" type="number" min="0" max="999" data-bind="cnt" value="' + c.esc(S.cnt) + '" placeholder="0"></label>') + '</div>' +
        (S.counted ? '<p class="dk-muted">' + c.tx('cc_done', { n: S.moves.filter(function (m) { return m.type === 'adj'; })[0].q }) + '</p>' :
          '<div class="wm-var' + (diff === null ? '' : diff === 0 ? ' is-ok' : ' is-bad') + '">' + (diff === null ? c.tx('cc_tip') : c.tx('variance', { s: S.stock[k], n: n, d: (diff > 0 ? '+' : '') + diff })) + '</div>' +
          '<div class="dk-row"><button type="button" class="dk-btn ghost sm" data-act="suggest"><i class="bi bi-magic"></i> ' + c.tx('try_n', { n: REAL }) + '</button><span class="dk-sp"></span><button type="button" class="dk-btn" data-act="post"' + (n === null ? ' disabled' : '') + '><i class="bi bi-check2"></i> ' + c.tx('post') + '</button></div>') + '</div>';
      side = floor(c, SKU[k].bin, null);
    } else {
      var card = S.card;
      body = '<div class="dk-card"><h4>' + c.tx('stock_h') + '</h4><div class="dk-scroll"><table class="dk-table wm-tbl"><thead><tr><th>' + c.tx('item') + '</th><th>' + c.tx('bin') + '</th><th class="r">' + c.tx('on_hand') + '</th></tr></thead><tbody>' +
        Object.keys(SKU).map(function (k) { return '<tr class="wm-row' + (card === k ? ' is-cur' : '') + '" data-act="card" data-v="' + k + '"><td><b>' + c.tx('p_' + k) + '</b></td><td>' + SKU[k].bin + '</td><td class="r"><b>' + c.num(S.stock[k]) + '</b></td></tr>'; }).join('') + '</tbody></table></div></div>';
      var mv = S.moves.filter(function (m) { return m.k === card; });
      side = '<div class="dk-card wm-card"><h4>' + c.tx('card_h') + '<small>' + c.tx('p_' + card) + '</small></h4><ul class="wm-mv">' +
        mv.slice().reverse().map(function (m) { return '<li><span class="wm-t is-' + m.type + '">' + c.tx('t_' + m.type) + '</span><div><b>' + (m.q > 0 ? '+' : '') + m.q + '</b><small>' + m.ref + ' · ' + m.at + '</small></div><span class="wm-bal">' + m.bal + '</span></li>'; }).join('') +
        '<li><span class="wm-t is-open">' + c.tx('t_open') + '</span><div><b>' + SKU[card].q + '</b><small>' + c.tx('opening') + '</small></div><span class="wm-bal">' + SKU[card].q + '</span></li></ul></div>';
    }
    c.console.innerHTML = stats + tabs + '<div class="wm-wrap"><div class="wm-main">' + body + '</div><div class="wm-side">' + (S.tab === 'stock' ? '' : '<h5 class="wm-fh">' + c.tx('floor') + '</h5>') + side + '</div></div>';
  }

  function scanInto(c, k, plan, got, ref, type) {
    var S = c.S;
    if (!plan[k]) { S.flash = { t: 'bad', k: 'wrong', v: { p: c.t('p_' + k) }, id: Date.now() }; return; }
    if (got[k] >= plan[k]) { S.flash = { t: 'bad', k: 'enough', v: { p: c.t('p_' + k) }, id: Date.now() }; return; }
    got[k] += 1;
    S.flash = { t: 'ok', k: 'scanned', v: { p: c.t('p_' + k), n: got[k], m: plan[k] }, id: Date.now() };
  }

  KCDemo.create({
    key: 'wms',
    hints: {
      1: ['[data-act="putaway"]:not([disabled])', '[data-act="rscan"]', '[data-act="tab"][data-v="recv"]'],
      2: ['[data-act="pack"]:not([disabled])', '.is-cur [data-act="pscan"]', '[data-act="pscan"]', '[data-act="tab"][data-v="pick"]'],
      3: ['[data-act="post"]:not([disabled])', '[data-act="suggest"]', '[data-act="tab"][data-v="count"]'],
      4: ['.wm-row', '[data-act="tab"][data-v="stock"]']
    },
    seed: seed,
    render: render,
    onInput: function (c) { var b = c.console.querySelector('[data-act="post"]'); if (b) b.disabled = c.S.cnt === ''; },
    actions: {
      tab: function (c, v) { c.S.tab = v; c.S.flash = null; },
      rscan: function (c, v) { scanInto(c, v, PO, c.S.rcv); },
      pscan: function (c, v) {
        var nx = nextPick(c.S);
        if (v !== nx && c.S.pick[v] < SO[v]) c.toast(c.t('off_route', { b: SKU[nx].bin }), 'bi-signpost-split');
        scanInto(c, v, SO, c.S.pick);
      },
      scan: function (c, fd) {
        var bc = String(fd.get('bc') || '').replace(/\D/g, '');
        var k = Object.keys(SKU).filter(function (x) { return SKU[x].bc === bc; })[0];
        if (!k) { c.S.flash = { t: 'bad', k: 'unknown', v: { b: bc || '—' }, id: Date.now() }; return; }
        if (c.S.tab === 'recv') scanInto(c, k, PO, c.S.rcv); else if (c.S.tab === 'pick') scanInto(c, k, SO, c.S.pick);
      },
      putaway: function (c) {
        var S = c.S; if (S.put || !done(S.rcv, PO)) return false;
        Object.keys(PO).forEach(function (k) { move(S, k, PO[k] * SKU[k].cs, 'in', 'PO-7781'); });
        S.put = true; S.flash = null; c.tick(1);
      },
      pack: function (c) {
        var S = c.S; if (S.packed || !done(S.pick, SO)) return false;
        Object.keys(SO).forEach(function (k) { move(S, k, -SO[k], 'out', 'SO-5520'); });
        S.packed = true; S.flash = null; c.tick(2);
      },
      suggest: function (c) { c.S.cnt = String(REAL); },
      post: function (c) {
        var S = c.S; if (S.counted || S.cnt === '') return false;
        var d = Number(S.cnt) - S.stock[COUNT];
        move(S, COUNT, d, 'adj', 'CC-' + SKU[COUNT].bin);
        S.counted = true; c.tick(3);
      },
      card: function (c, v) { c.S.card = v; c.tick(4); }
    }
  });
})();
