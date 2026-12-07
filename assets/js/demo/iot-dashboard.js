/**
 * KITTEN CODE demo — IoT dashboard for a cold room and a greenhouse (demo/iot-dashboard.html).
 * Simulated sensors tick every second. Cause a problem, watch the alert, acknowledge it and fix it remotely.
 * Everything is simulated in this browser; no device is connected.
 */
(function () {
  'use strict';

  var SITES = {
    cold: { icon: 'bi-snow', m: { temp: [2, 8, '°C', 1], hum: [70, 90, '%', 0] }, ctl: 'boost', prob: 'door', watch: 'temp' },
    farm: { icon: 'bi-flower2', m: { soil: [40, 80, '%', 0], air: [20, 34, '°C', 1], hum: [55, 85, '%', 0] }, ctl: 'pump', prob: 'heat', watch: 'soil' }
  };
  var LEN = 60;

  function seed() {
    var S = { site: 'cold', v: { temp: 4.2, hum: 81, soil: 58, air: 28.4, fhum: 70 }, h: {}, on: { boost: false, pump: false }, prob: { door: 0, heat: 0 }, alerts: [], seq: 0, fixed: false };
    // a believable last minute of readings
    ['temp', 'hum', 'soil', 'air', 'fhum'].forEach(function (k) {
      S.h[k] = [];
      for (var i = 0; i < LEN; i++) S.h[k].push(+(S.v[k] + Math.sin(i / 6 + k.length) * (k === 'temp' ? .3 : 1.2)).toFixed(2));
    });
    return S;
  }
  function key(site, m) { return site === 'farm' && m === 'hum' ? 'fhum' : m; }
  function noise(a) { return (Math.random() - .5) * a; }
  function out(site, m, v) { var r = SITES[site].m[m]; return v < r[0] || v > r[1]; }
  function clock() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2); }

  function step(c) {
    var S = c.S, v = S.v;
    // cold room
    // the compressor recovers slowly on its own; the boost brings it back fast
    v.temp += (4 - v.temp) * .004 + noise(.06) + (S.prob.door ? .8 : 0) - (S.on.boost ? .6 : 0);
    if (S.on.boost && v.temp < 3) S.on.boost = false; // automation turns the boost off
    v.hum += (81 - v.hum) * .1 + noise(.8) - (S.prob.door ? .6 : 0);
    // greenhouse
    v.soil += -0.08 + noise(.1) - (S.prob.heat ? 2.6 : 0) + (S.on.pump ? 2.2 : 0);
    if (S.on.pump && v.soil > 72) S.on.pump = false;
    v.air += (28.5 - v.air) * .05 + noise(.15) + (S.prob.heat ? .25 : 0);
    v.fhum += (70 - v.fhum) * .08 + noise(.9) - (S.prob.heat ? .5 : 0);
    v.soil = Math.max(5, Math.min(95, v.soil));
    v.temp = Math.max(-2, v.temp);
    ['door', 'heat'].forEach(function (k) { if (S.prob[k]) S.prob[k] -= 1; }); // a problem lasts a few seconds
    ['temp', 'hum', 'soil', 'air', 'fhum'].forEach(function (k) { S.h[k].push(+v[k].toFixed(2)); if (S.h[k].length > LEN) S.h[k].shift(); });
    // alerts
    Object.keys(SITES).forEach(function (site) {
      var w = SITES[site].watch, val = v[key(site, w)], open = S.alerts.filter(function (a) { return a.site === site && !a.done; })[0];
      if (out(site, w, val) && !open) {
        S.seq += 1;
        S.alerts.unshift({ id: S.seq, site: site, m: w, at: clock(), val: +val.toFixed(1), ack: false, done: false });
        S.alerts = S.alerts.slice(0, 6);
        c.toast(c.t('n_alert', { s: c.t('site_' + site) }), 'bi-exclamation-triangle');
        c.tick(2);
      } else if (open && !out(site, w, val)) {
        open.done = true; open.end = clock();
        if (open.ack) { S.fixed = true; c.tick(4); }
      }
    });
  }

  function spark(arr, lo, hi, bad) {
    var W = 220, H = 54, min = Math.min(lo, Math.min.apply(null, arr)), max = Math.max(hi, Math.max.apply(null, arr)), pad = (max - min) * .12 || 1;
    min -= pad; max += pad;
    var X = function (i) { return (i / (arr.length - 1) * W).toFixed(1); }, Y = function (v) { return (H - (v - min) / (max - min) * H).toFixed(1); };
    var d = arr.map(function (v, i) { return (i ? 'L' : 'M') + X(i) + ' ' + Y(v); }).join('');
    return '<svg class="it-spark' + (bad ? ' is-bad' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect class="it-band" x="0" y="' + Y(hi) + '" width="' + W + '" height="' + (Y(lo) - Y(hi)).toFixed(1) + '"/>' +
      '<path d="' + d + '"/><circle r="3" cx="' + X(arr.length - 1) + '" cy="' + Y(arr[arr.length - 1]) + '"/></svg>';
  }

  function render(c) {
    var S = c.S, site = SITES[S.site];
    var tabs = '<div class="qc-tabs" role="tablist">' + Object.keys(SITES).map(function (k) {
      var bad = S.alerts.some(function (a) { return a.site === k && !a.done; });
      return '<button type="button" role="tab" data-act="site" data-v="' + k + '" aria-selected="' + (S.site === k) + '"><i class="bi ' + SITES[k].icon + '"></i> ' + c.tx('site_' + k) + (bad ? ' <span class="it-flag">!</span>' : '') + '</button>';
    }).join('') + '</div>';
    var cards = Object.keys(site.m).map(function (m) {
      var r = site.m[m], k = key(S.site, m), val = S.v[k], bad = out(S.site, m, val);
      return '<div class="dk-card it-m' + (bad ? ' is-bad' : '') + '"><div class="dk-row"><span class="it-l">' + c.tx('m_' + m) + '</span><span class="dk-sp"></span><span class="dk-st ' + (bad ? 'bad' : 'ok') + '">' + c.tx(bad ? 'out' : 'normal') + '</span></div>' +
        '<b class="it-v">' + val.toFixed(r[3]) + '<small>' + r[2] + '</small></b><small class="it-r">' + c.tx('range', { a: r[0], b: r[1], u: r[2] }) + '</small>' + spark(S.h[k], r[0], r[1], bad) + '</div>';
    }).join('');
    var ctl = site.ctl, on = S.on[ctl];
    var open = S.alerts.filter(function (a) { return a.site === S.site && !a.done; })[0];
    var controls = '<div class="dk-card it-ctl"><h4>' + c.tx('controls') + '</h4>' +
      '<div class="it-sw"><div><b>' + c.tx('c_' + ctl) + '</b><small>' + c.tx('cd_' + ctl) + '</small></div><button type="button" class="it-tg' + (on ? ' is-on' : '') + '" data-act="ctl" role="switch" aria-checked="' + on + '"><span></span></button></div>' +
      '<p class="dk-muted it-auto"><i class="bi bi-robot"></i> ' + c.tx('auto_' + ctl) + '</p>' +
      '<div class="it-sim"><p class="dk-muted">' + c.tx('sim_h') + '</p><button type="button" class="dk-btn ghost sm" data-act="prob"' + (S.prob[site.prob] || open ? ' disabled' : '') + '><i class="bi bi-lightning"></i> ' + c.tx('p_' + site.prob) + '</button></div></div>';
    var alerts = '<div class="dk-card"><h4>' + c.tx('alerts') + '<small>' + c.tx('line_note') + '</small></h4>' + (S.alerts.length ? '<ul class="it-al">' + S.alerts.map(function (a) {
      var st = a.done ? ['ok', 'resolved'] : a.ack ? ['warn', 'acked'] : ['bad', 'new'];
      return '<li class="' + (a.done ? 'is-done' : '') + c.fresh('al' + a.id + st[1]) + '"><i class="bi ' + (a.done ? 'bi-check-circle' : 'bi-exclamation-triangle') + '"></i><div><b>' + c.tx('al_' + a.m, { v: a.val }) + '</b><small>' + c.tx('site_' + a.site) + ' · ' + a.at + (a.end ? ' → ' + a.end : '') + (a.ack ? ' · ' + c.tx('by') : '') + '</small></div>' +
        (!a.done && !a.ack ? '<button type="button" class="dk-btn sm" data-act="ack" data-v="' + a.id + '">' + c.tx('ack') + '</button>' : '<span class="dk-st ' + st[0] + '">' + c.tx(st[1]) + '</span>') + '</li>';
    }).join('') + '</ul>' : '<p class="dk-empty">' + c.tx('no_alerts') + '</p>') + '</div>';
    var devices = '<div class="dk-card"><h4>' + c.tx('devices') + '</h4><table class="dk-table"><tbody>' + [['g1', 'ok', '98%'], ['s1', 'ok', '76%'], ['s2', 'ok', '64%'], ['s3', 'warn', '18%']].map(function (d) {
      return '<tr><td>' + c.tx('d_' + d[0]) + '</td><td><span class="dk-st ' + d[1] + '">' + c.tx(d[1] === 'ok' ? 'online' : 'low_batt') + '</span></td><td class="r">' + d[2] + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    c.console.innerHTML = '<div class="it-top">' + tabs + '<span class="it-live"><i class="bi bi-broadcast"></i> ' + c.tx('live') + '</span></div>' +
      '<div class="it-wrap"><div class="it-left"><div class="it-cards">' + cards + '</div>' + alerts + '</div><div class="it-right">' + controls + devices + '</div></div>';
  }

  KCDemo.create({
    key: 'iot',
    hints: {
      1: ['[data-act="site"][aria-selected="false"]'],
      2: ['[data-act="prob"]'],
      3: ['[data-act="ack"]', '[data-act="prob"]'],
      4: ['[data-act="ctl"]', '[data-act="ack"]', '[data-act="prob"]']
    },
    seed: seed,
    render: render,
    every: function (c) { step(c); c.save(); if (!c.console.querySelector('.dk-spot')) c.render(); },
    everyMs: 1000,
    actions: {
      site: function (c, v) { if (c.S.site === v) return false; c.S.site = v; c.tick(1); },
      prob: function (c) { c.S.prob[SITES[c.S.site].prob] = 8; },
      ack: function (c, v) { c.S.alerts.forEach(function (a) { if (String(a.id) === v) a.ack = true; }); c.tick(3); },
      ctl: function (c) { var k = SITES[c.S.site].ctl; c.S.on[k] = !c.S.on[k]; }
    }
  });
})();
