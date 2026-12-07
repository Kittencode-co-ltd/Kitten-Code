/**
 * KITTEN CODE demo — PC builder with compatibility checks (demo/pc-builder.html).
 * Pick parts by category; sockets, memory type, power, card length and case size are checked as you go.
 * Parts and prices are samples for the demo.
 */
(function () {
  'use strict';

  var CATS = [['cpu', 'bi-cpu'], ['mb', 'bi-motherboard'], ['ram', 'bi-memory'], ['gpu', 'bi-gpu-card'], ['ssd', 'bi-device-ssd'], ['psu', 'bi-plug'], ['case', 'bi-pc']];
  var P = {
    cpu: { c1: { n: '6-core 4.7 GHz', sock: 'AM5', w: 65, p: 6900 }, c2: { n: '8-core 5.0 GHz', sock: 'AM5', w: 120, p: 11900 }, c3: { n: '6-core 4.4 GHz', sock: 'LGA1700', w: 65, p: 5900 }, c4: { n: '14-core 5.3 GHz', sock: 'LGA1700', w: 125, p: 11500 } },
    mb: { m1: { n: 'B650 ATX', sock: 'AM5', mem: 'DDR5', ff: 'ATX', p: 5200 }, m2: { n: 'A620 mATX', sock: 'AM5', mem: 'DDR5', ff: 'mATX', p: 3300 }, m3: { n: 'B760 ATX', sock: 'LGA1700', mem: 'DDR5', ff: 'ATX', p: 4600 }, m4: { n: 'H610 mATX', sock: 'LGA1700', mem: 'DDR4', ff: 'mATX', p: 2600 } },
    ram: { r1: { n: '16 GB DDR4 3200', mem: 'DDR4', p: 1300 }, r2: { n: '32 GB DDR5 5600', mem: 'DDR5', p: 3400 }, r3: { n: '64 GB DDR5 6000', mem: 'DDR5', p: 7200 } },
    gpu: { g1: { n: '8 GB · 1080p', w: 160, len: 240, p: 9900 }, g2: { n: '12 GB · 1440p', w: 220, len: 300, p: 17900 }, g3: { n: '16 GB · 4K', w: 320, len: 336, p: 32900 } },
    ssd: { s1: { n: '500 GB NVMe', p: 1200 }, s2: { n: '1 TB NVMe', p: 2100 }, s3: { n: '2 TB NVMe Gen4', p: 4300 } },
    psu: { p1: { n: '550 W 80+ Bronze', watt: 550, p: 1700 }, p2: { n: '750 W 80+ Gold', watt: 750, p: 3200 }, p3: { n: '1000 W 80+ Gold', watt: 1000, p: 4900 } },
    'case': { k1: { n: 'Compact mATX', gpu: 280, ff: ['mATX'], p: 1600 }, k2: { n: 'Mid tower', gpu: 340, ff: ['ATX', 'mATX'], p: 2400 }, k3: { n: 'Mid tower airflow', gpu: 400, ff: ['ATX', 'mATX'], p: 3200 } }
  };
  var PRESETS = {
    office: { cpu: 'c3', mb: 'm4', ram: 'r1', gpu: 'g1', ssd: 's1', psu: 'p1', 'case': 'k1' },
    gaming: { cpu: 'c1', mb: 'm1', ram: 'r2', gpu: 'g2', ssd: 's2', psu: 'p2', 'case': 'k2' },
    creator: { cpu: 'c2', mb: 'm1', ram: 'r3', gpu: 'g3', ssd: 's3', psu: 'p3', 'case': 'k3' }
  };
  var BUILD_FEE = 800;

  function seed() { return { cat: 'cpu', b: {}, sent: null, seq: 0 }; }
  function part(b, k) { return b[k] ? P[k][b[k]] : null; }
  function draw(b) { var c = part(b, 'cpu'), g = part(b, 'gpu'); return (c ? c.w : 0) + (g ? g.w : 0) + 80; }
  function need(b) { return Math.ceil(draw(b) * 1.3 / 10) * 10; }

  function checks(b) {
    var c = part(b, 'cpu'), m = part(b, 'mb'), r = part(b, 'ram'), g = part(b, 'gpu'), s = part(b, 'psu'), k = part(b, 'case');
    return [
      ['sock', c && m ? c.sock === m.sock : null, { a: c ? c.sock : '', b: m ? m.sock : '' }],
      ['mem', m && r ? m.mem === r.mem : null, { a: m ? m.mem : '', b: r ? r.mem : '' }],
      ['power', s && c ? s.watt >= need(b) : null, { a: s ? s.watt : '', b: need(b) }],
      ['len', g && k ? g.len <= k.gpu : null, { a: g ? g.len : '', b: k ? k.gpu : '' }],
      ['ff', m && k ? k.ff.indexOf(m.ff) >= 0 : null, { a: m ? m.ff : '', b: k ? k.ff.join('/') : '' }]
    ];
  }
  function allOk(b) { return CATS.every(function (x) { return b[x[0]]; }) && checks(b).every(function (x) { return x[1] === true; }); }
  // would this part break something already chosen?
  function clash(b, cat, id) {
    var t = {}; Object.keys(b).forEach(function (k) { t[k] = b[k]; }); t[cat] = id;
    return checks(t).some(function (x) { return x[1] === false; });
  }

  function render(c) {
    var S = c.S, b = S.b;
    var total = CATS.reduce(function (a, x) { var p = part(b, x[0]); return a + (p ? p.p : 0); }, 0);
    var cats = '<div class="pc-cats">' + CATS.map(function (x) {
      var p = part(b, x[0]);
      return '<button type="button" class="pc-cat' + (S.cat === x[0] ? ' is-on' : '') + (p ? ' is-set' : '') + '" data-act="cat" data-v="' + x[0] + '"><i class="bi ' + x[1] + '"></i><span><b>' + c.tx('c_' + x[0]) + '</b><small>' + (p ? c.esc(p.n) : c.tx('choose')) + '</small></span>' + (p ? '<i class="bi bi-check2 pc-ok"></i>' : '') + '</button>';
    }).join('') + '</div>';
    var list = '<div class="pc-list">' + Object.keys(P[S.cat]).map(function (id) {
      var p = P[S.cat][id], on = b[S.cat] === id, bad = !on && clash(b, S.cat, id);
      var spec = [p.sock, p.mem && S.cat !== 'mb' ? '' : '', p.ff, p.w ? p.w + ' W' : '', p.len ? p.len + ' mm' : '', p.gpu ? c.t('gpu_max', { n: p.gpu }) : ''].filter(Boolean).join(' · ');
      if (S.cat === 'mb') spec = [p.sock, p.mem, p.ff].join(' · ');
      return '<button type="button" class="pc-part' + (on ? ' is-on' : '') + (bad ? ' is-warn' : '') + '" data-act="pick" data-v="' + id + '"><span><b>' + c.esc(p.n) + '</b><small>' + c.esc(spec || ' ') + '</small>' + (bad ? '<em><i class="bi bi-exclamation-triangle"></i> ' + c.tx('wont_fit') + '</em>' : '') + '</span><strong>' + c.baht(p.p) + '</strong></button>';
    }).join('') + '</div>';
    var ck = checks(b);
    var watt = draw(b), psu = part(b, 'psu'), cap = psu ? psu.watt : 1000;
    var sum = '<div class="dk-card"><h4>' + c.tx('checks') + '</h4><ul class="pc-checks">' + ck.map(function (x) {
      var st = x[1] === null ? 'wait' : x[1] ? 'ok' : 'bad';
      return '<li class="is-' + st + c.fresh('ck' + x[0] + st) + '"><i class="bi ' + { wait: 'bi-dash-circle', ok: 'bi-check-circle-fill', bad: 'bi-x-circle-fill' }[st] + '"></i><div><b>' + c.tx('ck_' + x[0]) + '</b><small>' + (x[1] === null ? c.tx('ck_wait') : c.tx('ckd_' + x[0], x[2])) + '</small></div></li>';
    }).join('') + '</ul>' +
      '<div class="pc-watt"><div class="dk-row"><span>' + c.tx('power_draw') + '</span><span class="dk-sp"></span><b>' + watt + ' W</b><span class="dk-muted">/ ' + (psu ? psu.watt + ' W' : '—') + '</span></div><div class="pc-bar"><i style="--w:' + Math.min(100, watt / cap * 100).toFixed(0) + '%"' + (psu && watt * 1.3 > psu.watt ? ' class="is-bad"' : '') + '></i></div></div></div>' +
      '<div class="dk-card pc-sum"><h4>' + c.tx('your_build') + '<small>' + c.tx('n_parts', { n: Object.keys(b).length, t: CATS.length }) + '</small></h4>' +
      '<div class="dk-row"><span>' + c.tx('parts') + '</span><span class="dk-sp"></span><b>' + c.baht(total) + '</b></div><div class="dk-row"><span>' + c.tx('assembly') + '</span><span class="dk-sp"></span><b>' + c.baht(BUILD_FEE) + '</b></div>' +
      '<div class="dk-row pc-tot"><span>' + c.tx('total') + '</span><span class="dk-sp"></span><b>' + c.baht(total + BUILD_FEE) + '</b></div>' +
      '<p class="dk-muted">' + c.tx('sample_note') + '</p>' +
      (S.sent ? '<div class="pc-sent' + c.fresh('s' + S.sent) + '"><i class="bi bi-check2-circle"></i><div><b>' + c.tx('sent_h', { n: S.sent }) + '</b><small>' + c.tx('sent_sub') + '</small></div></div>'
        : '<button type="button" class="dk-btn" data-act="send"' + (allOk(b) ? '' : ' disabled') + '><i class="bi bi-tools"></i> ' + c.tx('book') + '</button>' + (allOk(b) ? '' : '<p class="dk-muted pc-why">' + c.tx('book_why') + '</p>')) + '</div>';
    var presets = '<div class="pc-pre"><span class="dk-muted">' + c.tx('presets') + '</span>' + Object.keys(PRESETS).map(function (k) {
      return '<button type="button" class="dk-btn ghost sm" data-act="preset" data-v="' + k + '">' + c.tx('pr_' + k) + '</button>';
    }).join('') + (Object.keys(b).length ? '<button type="button" class="dk-btn ghost sm" data-act="clear"><i class="bi bi-x-lg"></i> ' + c.tx('clear') + '</button>' : '') + '</div>';
    c.console.innerHTML = presets + '<div class="pc-wrap"><div class="pc-left">' + cats + '</div><div class="pc-mid"><div class="dk-card"><h4>' + c.tx('c_' + S.cat) + '</h4>' + list + '</div></div><div class="pc-right">' + sum + '</div></div>';
  }

  KCDemo.create({
    key: 'pc',
    hints: {
      1: ['[data-act="pick"]', '[data-act="cat"][data-v="cpu"]'],
      2: ['[data-act="preset"]'],
      3: ['[data-act="cat"][data-v="gpu"]', '[data-act="preset"]'],
      4: ['[data-act="send"]:not([disabled])', '[data-act="preset"]']
    },
    seed: seed,
    render: render,
    actions: {
      cat: function (c, v) { c.S.cat = v; },
      pick: function (c, v) {
        var S = c.S;
        if (S.b[S.cat] === v) delete S.b[S.cat]; else S.b[S.cat] = v;
        S.sent = null;
        if (S.cat === 'cpu' && S.b.cpu) c.tick(1);
        // move on to the next empty category
        if (S.b[S.cat]) { var next = CATS.filter(function (x) { return !S.b[x[0]]; })[0]; if (next) S.cat = next[0]; }
        if (allOk(S.b)) c.tick(3); // a hand-picked change that keeps the full build valid
      },
      preset: function (c, v) { var b = {}; Object.keys(PRESETS[v]).forEach(function (k) { b[k] = PRESETS[v][k]; }); c.S.b = b; c.S.sent = null; c.tick(2); },
      clear: function (c) { c.S.b = {}; c.S.sent = null; c.S.cat = 'cpu'; },
      send: function (c) { if (!allOk(c.S.b)) return false; c.S.seq += 1; c.S.sent = 'PC-' + (5100 + c.S.seq); c.tick(4); }
    }
  });
})();
