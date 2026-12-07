/**
 * KITTEN CODE demo — sales dashboard with a 7-day forecast (demo/sales-dashboard.html).
 * One wide screen: filters, KPIs, a hand-drawn SVG revenue chart with hover read-out and forecast,
 * top products, a sales-by-hour heatmap and plain-language insights. Sample data made in the browser.
 */
(function () {
  'use strict';

  var BR = { siam: 1.25, cm: 0.85, pk: 1.0 };
  var CH = { store: 0.58, app: 0.3, web: 0.12 };
  var PR = { latte: [75, 0.31], thai: [65, 0.24], matcha: [85, 0.17], crois: [70, 0.16], amer: [60, 0.12] };
  var WD = [0.92, 0.84, 0.88, 0.95, 1.12, 1.3, 1.18]; // Mon..Sun
  var HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
  var HP = [0.5, 0.75, 1.0, 0.85, 0.6, 0.7, 0.9, 0.95, 0.8, 0.6, 0.4, 0.25];
  var DAYS = 180, AVG_BILL = 142;

  function seed() { return { br: 'all', per: 30, ch: 'all', fc: false }; }

  function rng(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
  function lang() { var l = document.documentElement.lang || 'en'; return l === 'zh' ? 'zh-CN' : l; }
  function dayAt(off) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + off); return d; }
  function wd(d) { return (d.getDay() + 6) % 7; } // Mon = 0
  function fmtDay(d, o) { try { return d.toLocaleDateString(lang(), o || { day: 'numeric', month: 'short' }); } catch (e) { return d.toDateString(); } }
  function k(n) { return n >= 1e6 ? '฿' + (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? '฿' + Math.round(n / 1e3) + 'k' : '฿' + Math.round(n); }

  // 90 days of history (oldest first) for the current branch + channel
  function history(S) {
    var brs = S.br === 'all' ? Object.keys(BR) : [S.br];
    var chs = S.ch === 'all' ? Object.keys(CH) : [S.ch];
    var out = [];
    for (var i = DAYS - 1; i >= 0; i--) {
      var d = dayAt(-i), v = 0;
      brs.forEach(function (b) {
        var r = rng(b + d.toDateString());
        var base = 26000 * BR[b] * WD[wd(d)] * (1 + (DAYS - i) * 0.0022) * (0.9 + r() * 0.2);
        chs.forEach(function (ch) { v += base * CH[ch]; });
      });
      out.push({ d: d, v: Math.round(v) });
    }
    return out;
  }
  function forecast(hist) {
    var out = [];
    for (var j = 1; j <= 7; j++) {
      var d = dayAt(j), same = hist.filter(function (x) { return wd(x.d) === wd(d); }).slice(-4);
      var avg = same.reduce(function (a, x) { return a + x.v; }, 0) / same.length;
      out.push({ d: d, v: Math.round(avg * 1.015) });
    }
    return out;
  }
  function pctTxt(v) { var r = Math.round(v * 10) / 10; if (r === 0) r = 0; return (r > 0 ? '+' : '') + r.toFixed(1) + '%'; }
  function sum(a) { return a.reduce(function (s, x) { return s + x.v; }, 0); }

  function chart(c, pts, fc) {
    var W = 640, H = 230, L = 46, R = 12, T = 14, B = 26;
    var all = pts.concat(fc || []);
    var max = Math.max.apply(null, all.map(function (p) { return p.v * (fc ? 1.08 : 1); }));
    var step = Math.pow(10, Math.floor(Math.log10(max / 4))), nice = Math.ceil(max / 4 / step) * step;
    var top = nice * 4, n = all.length;
    var X = function (i) { return L + (W - L - R) * (n === 1 ? 0 : i / (n - 1)); };
    var Y = function (v) { return T + (H - T - B) * (1 - v / top); };
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(' ');
    var area = line + ' L' + X(pts.length - 1).toFixed(1) + ' ' + Y(0) + ' L' + X(0) + ' ' + Y(0) + ' Z';
    var g = '';
    for (var i = 0; i <= 4; i++) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(nice * i) + '" y2="' + Y(nice * i) + '" class="sd-gl"/><text x="' + (L - 8) + '" y="' + (Y(nice * i) + 4) + '" class="sd-ax" text-anchor="end">' + k(nice * i) + '</text>';
    var ticks = '', every = Math.max(1, Math.round(n / 6));
    all.forEach(function (p, i) { if (i % every === 0) ticks += '<text x="' + X(i) + '" y="' + (H - 6) + '" class="sd-ax" text-anchor="middle">' + c.esc(fmtDay(p.d)) + '</text>'; });
    var f = '';
    if (fc) {
      var s = pts.length - 1;
      var fl = 'M' + X(s) + ' ' + Y(pts[s].v) + ' ' + fc.map(function (p, j) { return 'L' + X(s + j + 1).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(' ');
      var band = 'M' + X(s) + ' ' + Y(pts[s].v) + ' ' + fc.map(function (p, j) { return 'L' + X(s + j + 1).toFixed(1) + ' ' + Y(p.v * 1.08).toFixed(1); }).join(' ') +
        ' ' + fc.slice().reverse().map(function (p, j) { return 'L' + X(s + fc.length - j).toFixed(1) + ' ' + Y(p.v * 0.92).toFixed(1); }).join(' ') + ' Z';
      f = '<rect x="' + X(s) + '" y="' + T + '" width="' + (X(n - 1) - X(s)) + '" height="' + (H - T - B) + '" class="sd-fczone"/>' +
        '<path d="' + band + '" class="sd-band"/><path d="' + fl + '" class="sd-fc" pathLength="1"/>';
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="sd-svg" role="img" aria-label="' + c.tx('chart_title') + '" data-n="' + n + '" data-l="' + L + '" data-r="' + R + '" data-w="' + W + '">' +
      '<defs><linearGradient id="biFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent-color)" stop-opacity=".22"/><stop offset="1" stop-color="var(--accent-color)" stop-opacity="0"/></linearGradient></defs>' +
      g + ticks + '<path d="' + area + '" fill="url(#biFill)" class="sd-area"/>' + f +
      '<path d="' + line + '" class="sd-line" pathLength="1"/>' +
      '<line class="sd-cross" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" visibility="hidden"/><circle class="sd-dot" r="5" cx="0" cy="0" visibility="hidden"/></svg>' +
      '<div class="sd-tip" hidden></div>';
  }

  function render(c) {
    var S = c.S, hist = history(S), cur = hist.slice(-S.per), prev = hist.slice(-S.per * 2, -S.per);
    var fc = S.fc ? forecast(hist) : null;
    var rev = sum(cur), pr = sum(prev), chg = (rev - pr) / pr * 100;
    var orders = Math.round(rev / AVG_BILL), bill = rev / orders;
    var key = S.br + S.per + S.ch;
    var fresh = c.fresh('v' + key + (S.fc ? 'f' : ''));

    var chip = function (act, val, cur, label) { return '<button type="button" class="sd-chip" data-act="' + act + '" data-v="' + val + '" aria-pressed="' + (String(cur) === String(val)) + '">' + label + '</button>'; };
    var filters = '<div class="sd-filters">' +
      '<div class="sd-f"><span>' + c.tx('branch') + '</span><div class="sd-chips">' + ['all', 'siam', 'cm', 'pk'].map(function (b) { return chip('br', b, S.br, c.tx('br_' + b)); }).join('') + '</div></div>' +
      '<div class="sd-f"><span>' + c.tx('period') + '</span><div class="sd-seg">' + [7, 30, 90].map(function (p) { return chip('per', p, S.per, c.tx('p' + p)); }).join('') + '</div></div>' +
      '<div class="sd-f"><span>' + c.tx('channel') + '</span><div class="sd-chips">' + ['all', 'store', 'app', 'web'].map(function (x) { return chip('ch', x, S.ch, c.tx('ch_' + x)); }).join('') + '</div></div>' +
      '<label class="et-toggle sd-fct"><input type="checkbox" data-act="fc"' + (S.fc ? ' checked' : '') + '><span></span>' + c.tx('forecast') + '</label></div>';

    var up = chg >= 0;
    var kpis = '<div class="qc-stats qc-stats-4 sd-kpis' + fresh + '">' +
      '<div><span>' + c.tx('kpi_rev') + '</span><b>' + c.baht(rev) + '</b><small class="' + (up ? 'is-up' : 'is-down') + '"><i class="bi bi-arrow-' + (up ? 'up' : 'down') + '-right"></i> ' + Math.abs(chg).toFixed(1) + '% ' + c.tx('vs_prev', { n: S.per }) + '</small></div>' +
      '<div><span>' + c.tx('kpi_orders') + '</span><b>' + c.num(orders) + '</b><small>' + c.tx('per_day', { n: c.num(Math.round(orders / S.per)) }) + '</small></div>' +
      '<div><span>' + c.tx('kpi_bill') + '</span><b>' + c.baht(bill) + '</b><small>' + c.tx('per_order') + '</small></div>' +
      '<div><span>' + c.tx('kpi_fc') + '</span><b>' + (fc ? c.baht(sum(fc)) : '—') + '</b><small>' + (fc ? c.tx('fc_band') : c.tx('fc_off_short')) + '</small></div></div>';

    var ch = '<div class="dk-card sd-chart' + (fresh ? ' is-draw' : '') + '"><h4>' + c.tx('chart_title') + '<small class="sd-legend"><i class="lg-a"></i>' + c.tx('legend_actual') + (fc ? ' <i class="lg-f"></i>' + c.tx('legend_fc') : '') + '</small></h4><div class="sd-plot">' + chart(c, cur, fc) + '</div></div>';

    // top products
    var r = rng(key), shares = Object.keys(PR).map(function (p) { return { p: p, s: PR[p][1] * (0.85 + r() * 0.3) }; });
    var tot = shares.reduce(function (a, x) { return a + x.s; }, 0);
    shares.forEach(function (x) { x.s /= tot; });
    shares.sort(function (a, z) { return z.s - a.s; });
    var top = '<div class="dk-card"><h4>' + c.tx('top_products') + '</h4><ul class="sd-top">' + shares.map(function (x, i) {
      return '<li style="--i:' + i + '"><div class="dk-row"><span>' + c.tx('pr_' + x.p) + '</span><span class="dk-sp"></span><b>' + c.baht(rev * x.s) + '</b><small>' + Math.round(x.s * 100) + '%</small></div><div class="sd-barw"><i class="' + (fresh ? 'is-grow' : '') + '" style="--w:' + (x.s / shares[0].s * 100) + '%"></i></div></li>';
    }).join('') + '</ul></div>';

    // heatmap: weekday x hour
    var hr = rng('h' + key), cells = [], hmax = 0;
    for (var d = 0; d < 7; d++) for (var h = 0; h < HOURS.length; h++) { var v = WD[d] * HP[h] * (0.8 + hr() * 0.4); cells.push(v); if (v > hmax) hmax = v; }
    var peak = cells.indexOf(hmax);
    var mon = dayAt(-wd(dayAt(0)));
    var dname = function (i, long) { var x = new Date(mon); x.setDate(mon.getDate() + i); return fmtDay(x, { weekday: long ? 'long' : 'short' }); };
    var heat = '<div class="dk-card"><h4>' + c.tx('heat_title') + '</h4><div class="sd-heat" style="--cols:' + HOURS.length + '"><span></span>' + HOURS.map(function (x, i) { return '<span class="sd-hh">' + (i % 2 ? '' : x) + '</span>'; }).join('') +
      [0, 1, 2, 3, 4, 5, 6].map(function (di) {
        return '<span class="sd-hd">' + c.esc(dname(di)) + '</span>' + HOURS.map(function (x, hi) {
          var v = cells[di * HOURS.length + hi] / hmax;
          return '<i style="--v:' + Math.round(v * 100) + '%" title="' + c.esc(dname(di)) + ' ' + x + ':00"></i>';
        }).join('');
      }).join('') + '</div><div class="sd-hl"><small>' + c.tx('heat_low') + '</small><span></span><small>' + c.tx('heat_high') + '</small></div></div>';

    // insights
    var byWd = [0, 0, 0, 0, 0, 0, 0], cnt = [0, 0, 0, 0, 0, 0, 0];
    cur.forEach(function (x) { byWd[wd(x.d)] += x.v; cnt[wd(x.d)]++; });
    var avgs = byWd.map(function (v, i) { return cnt[i] ? v / cnt[i] : 0; }), best = avgs.indexOf(Math.max.apply(null, avgs));
    var mean = rev / cur.length;
    var ins = [
      c.t('ins_best', { day: dname(best, 1), pct: Math.round((avgs[best] / mean - 1) * 100) }),
      c.t('ins_top', { item: c.t('pr_' + shares[0].p), pct: Math.round(shares[0].s * 100) }),
      c.t('ins_peak', { h: HOURS[peak % HOURS.length], day: dname(Math.floor(peak / HOURS.length), 1) }),
      fc ? c.t('ins_fc', { amt: c.baht(sum(fc)), chg: pctTxt((sum(fc) / sum(hist.slice(-7)) - 1) * 100) }) : c.t('ins_fc_off')
    ];
    var insight = '<div class="dk-card sd-ins"><h4><i class="bi bi-lightbulb"></i> ' + c.tx('insights') + '</h4><ol>' + ins.map(function (t, i) {
      return '<li class="' + (fresh ? 'is-fresh' : '') + '" style="--i:' + i + '">' + c.esc(t) + '</li>';
    }).join('') + '</ol></div>';

    c.console.innerHTML = filters + kpis + '<div class="sd-grid">' + ch + insight + top + heat + '</div><p class="dk-muted sd-note"><i class="bi bi-info-circle"></i> ' + c.tx('sample_note') + '</p>';
    wireHover(c, cur, fc);
  }

  function wireHover(c, pts, fc) {
    var svg = c.console.querySelector('.sd-svg'), tip = c.console.querySelector('.sd-tip');
    if (!svg) return;
    var all = pts.concat(fc || []), n = all.length, L = 46, R = 12, W = 640;
    var cross = svg.querySelector('.sd-cross'), dot = svg.querySelector('.sd-dot');
    var line = svg.querySelector('.sd-line');
    function show(e) {
      var box = svg.getBoundingClientRect();
      var x = (e.clientX - box.left) / box.width * W;
      var i = Math.max(0, Math.min(n - 1, Math.round((x - L) / (W - L - R) * (n - 1))));
      var p = all[i], isF = i >= pts.length;
      var px = L + (W - L - R) * (n === 1 ? 0 : i / (n - 1));
      // y from the drawn path points
      var path = (isF ? svg.querySelector('.sd-fc') : line).getAttribute('d').split(/[ML]/).filter(Boolean);
      var idx = isF ? i - pts.length + 1 : i, seg = (path[idx] || path[path.length - 1]).trim().split(' ');
      var py = Number(seg[1]);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', px); dot.setAttribute('cy', py); dot.setAttribute('visibility', 'visible');
      dot.classList.toggle('is-fc', isF);
      tip.hidden = false;
      tip.innerHTML = '<small>' + c.esc(fmtDay(p.d, { weekday: 'short', day: 'numeric', month: 'short' })) + (isF ? ' · ' + c.tx('legend_fc') : '') + '</small><b>' + c.baht(p.v) + '</b><small>' + c.tx('orders_n', { n: c.num(Math.round(p.v / AVG_BILL)) }) + '</small>';
      var left = px / W * box.width, tw = tip.offsetWidth;
      tip.style.left = Math.max(0, Math.min(box.width - tw, left - tw / 2)) + 'px';
      tip.style.top = Math.max(0, py / 230 * box.height - tip.offsetHeight - 14) + 'px';
      if (!(c.S._done && c.S._done[3])) { c.tick(3); c.save(); }
    }
    function hide() { cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); tip.hidden = true; }
    svg.addEventListener('pointermove', show);
    svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', hide);
  }

  KCDemo.create({
    key: 'bi',
    hints: {
      1: ['[data-act="br"][data-v="cm"]'],
      2: ['[data-act="per"][data-v="90"]'],
      3: ['.sd-svg'],
      4: ['.sd-fct']
    },
    seed: seed,
    render: render,
    actions: {
      br: function (c, v) { if (c.S.br === v) return false; c.S.br = v; c.tick(1); },
      per: function (c, v) { if (c.S.per === Number(v)) return false; c.S.per = Number(v); c.tick(2); },
      ch: function (c, v) { if (c.S.ch === v) return false; c.S.ch = v; },
      fc: function (c, v, el) { c.S.fc = el.checked; if (el.checked) c.tick(4); }
    }
  });
})();
