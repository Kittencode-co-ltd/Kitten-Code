/**
 * KITTEN CODE demo — delivery app with live rider tracking (demo/delivery-tracking.html).
 * Phone: the customer orders and follows the rider on a map. Console: the kitchen accepts the order,
 * the dispatcher assigns a rider and watches the trip. The map and the rider's movement are simulated.
 */
(function () {
  'use strict';

  var MENU = { kmg: 60, kpw: 70, tea: 35 }, FEE = 15;
  var SHOP = [70, 150], HOME = [250, 44];
  var ROUTE = [SHOP, [70, 100], [170, 100], [170, 44], HOME];
  var RIDERS = { r1: { n: 'Somchai', at: [40, 176], v: 'bi-scooter' }, r2: { n: 'Nid', at: [214, 172], v: 'bi-scooter' }, r3: { n: 'Lek', at: [262, 120], v: 'bi-bicycle' } };
  var FLOW = ['new', 'cooking', 'ready', 'assigned', 'onway', 'done'];
  var timer = null;

  function seed() { return { cart: {}, order: null, seq: 0, notif: null }; }
  function sub(cart) { return Object.keys(cart).reduce(function (a, k) { return a + MENU[k] * cart[k]; }, 0); }
  function count(cart) { return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0); }
  function dist(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); }
  function km(r) { return (dist(RIDERS[r].at, SHOP) / 80).toFixed(1); }
  function path(r) { var a = RIDERS[r].at; return [a, [a[0], SHOP[1]]].concat(ROUTE); }
  function lens(pts) { var out = [0]; for (var i = 1; i < pts.length; i++) out.push(out[i - 1] + dist(pts[i - 1], pts[i])); return out; }
  function at(pts, p) {
    var L = lens(pts), d = p * L[L.length - 1];
    for (var i = 1; i < pts.length; i++) if (d <= L[i]) { var f = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; }
    return pts[pts.length - 1];
  }
  function shopP(r) { var pts = path(r), L = lens(pts); return L[2] / L[L.length - 1]; }
  function eta(o) { if (!o.rider) return 25; return Math.max(1, Math.round((1 - o.p) * 18)); }

  function map(c, o, all) {
    var streets = '<path class="dl-st" d="M0 100H300M0 44H300M0 150H300M70 0V200M170 0V200M250 0V200"/>' +
      '<rect class="dl-park" x="190" y="112" width="44" height="26" rx="4"/><rect class="dl-park" x="92" y="56" width="58" height="30" rx="4"/>';
    var route = '';
    if (o && o.rider) {
      var pts = path(o.rider);
      route = '<polyline class="dl-route" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>';
    } else if (o) route = '<polyline class="dl-route is-plan" points="' + ROUTE.map(function (p) { return p.join(','); }).join(' ') + '"/>';
    var pins = '<g class="dl-pin dl-shop" transform="translate(' + SHOP + ')"><circle r="9"/><text y="4">' + '♨' + '</text></g><g class="dl-pin dl-home" transform="translate(' + HOME + ')"><circle r="9"/><text y="4">⌂</text></g>';
    var riders = Object.keys(RIDERS).filter(function (r) { return all || (o && o.rider === r); }).map(function (r) {
      var pos = o && o.rider === r ? at(path(r), o.p) : RIDERS[r].at;
      return '<g class="dl-rider' + (o && o.rider === r ? ' is-mine' : '') + '" data-rider="' + r + '" transform="translate(' + pos[0].toFixed(1) + ',' + pos[1].toFixed(1) + ')"><circle r="7"/><text y="3">' + RIDERS[r].n.charAt(0) + '</text></g>';
    }).join('');
    return '<svg class="dl-map" viewBox="0 0 300 200" role="img" aria-label="' + c.tx('map') + '">' + streets + route + pins + riders + '</svg>';
  }

  function phone(c) {
    var S = c.S, o = S.order, body;
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo dl-logo"><i class="bi bi-bag"></i></span><div><b>Kitten Eats</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    if (!o) {
      var n = count(S.cart);
      body = '<p class="qa-sub">' + c.tx('deliver_to') + ' <b>' + c.tx('home') + '</b> · ' + c.tx('mins', { n: 25 }) + '</p>' + Object.keys(MENU).map(function (k) {
        var q = S.cart[k] || 0;
        return '<div class="qa-card dl-item"><span class="dl-thumb dl-' + k + '"></span><div><b>' + c.tx('i_' + k) + '</b><small>' + c.baht(MENU[k]) + '</small></div><div class="dl-qty">' + (q ? '<button type="button" data-act="qty" data-v="' + k + ':-1" aria-label="-">−</button><b>' + q + '</b>' : '') + '<button type="button" data-act="qty" data-v="' + k + ':1" aria-label="+">+</button></div></div>';
      }).join('') +
        '<div class="dl-foot"><div class="dk-row"><span>' + c.tx('fee') + '</span><span class="dk-sp"></span><span>' + c.baht(FEE) + '</span></div><button type="button" class="qa-primary" data-act="order"' + (n ? '' : ' disabled') + '><i class="bi bi-bag-check"></i> ' + c.tx('order_btn', { n: n, t: c.baht(sub(S.cart) + (n ? FEE : 0)) }) + '</button></div>';
    } else {
      var i = FLOW.indexOf(o.st);
      body = '<div class="dl-pmap">' + map(c, o, false) + '</div>' +
        '<div class="qa-card dl-trk"><div class="dk-row"><b>' + c.tx('s_' + o.st) + '</b><span class="dk-sp"></span>' + (o.st === 'done' ? '<i class="bi bi-check-circle-fill dl-ok"></i>' : '<span class="dl-eta">' + c.tx('eta', { n: eta(o) }) + '</span>') + '</div>' +
        '<div class="dl-bar"><i style="--w:' + (i / (FLOW.length - 1) * 100) + '%"></i></div>' +
        (o.rider ? '<div class="dl-rd"><span class="dl-av"><i class="bi ' + RIDERS[o.rider].v + '"></i></span><div><b>' + RIDERS[o.rider].n + '</b><small>' + c.tx('rider') + ' · 1กข 4521</small></div><button type="button" class="dl-call" data-act="call" aria-label="' + c.tx('call') + '"><i class="bi bi-telephone"></i></button></div>' : '<p class="qa-sub">' + c.tx('wait_rider') + '</p>') + '</div>' +
        (o.st === 'done' ? '<div class="qa-card dl-proof"><i class="bi bi-image"></i><div><b>' + c.tx('proof') + '</b><small>' + c.tx('proof_sub') + '</small></div></div><button type="button" class="qa-primary" data-act="again"><i class="bi bi-arrow-repeat"></i> ' + c.tx('again') + '</button>' : '') +
        '<p class="qa-sub dl-no">' + c.tx('order_no', { n: o.no, t: c.baht(o.total) }) + '</p>';
    }
    c.phone.innerHTML = '<header class="qa-head"><div class="qa-shop"><span class="qa-logo dl-logo"><i class="bi bi-bag"></i></span><div><strong>Kitten Eats</strong><small>' + c.tx('shop_sub') + '</small></div></div></header>' + notif + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S, o = S.order;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_orders') + '</span><b>' + (128 + S.seq) + '</b></div><div><span>' + c.tx('k_time') + '</span><b>' + c.tx('mins', { n: 22 }) + '</b></div>' +
      '<div><span>' + c.tx('k_riders') + '</span><b>' + Object.keys(RIDERS).length + '</b></div><div><span>' + c.tx('k_ontime') + '</span><b>96%</b></div></div>';
    var card;
    if (!o) card = '<p class="dk-empty">' + c.tx('no_order') + '</p>';
    else {
      var act = '';
      if (o.st === 'new') act = '<button type="button" class="dk-btn" data-act="accept"><i class="bi bi-fire"></i> ' + c.tx('a_accept') + '</button>';
      else if (o.st === 'cooking') act = '<button type="button" class="dk-btn ok" data-act="ready"><i class="bi bi-bag-check"></i> ' + c.tx('a_ready') + '</button>';
      else if (o.st === 'ready') act = '<p class="dk-muted">' + c.tx('pick_rider') + '</p><div class="dl-riders">' + Object.keys(RIDERS).sort(function (a, b) { return km(a) - km(b); }).map(function (r, idx) {
        return '<button type="button" class="dl-ropt" data-act="assign" data-v="' + r + '"><span class="dl-av"><i class="bi ' + RIDERS[r].v + '"></i></span><span><b>' + RIDERS[r].n + '</b><small>' + c.tx('km', { n: km(r) }) + (idx === 0 ? ' · ' + c.tx('nearest') : '') + '</small></span><i class="bi bi-chevron-right"></i></button>';
      }).join('') + '</div>';
      else if (o.st !== 'done') act = '<p class="dk-muted"><i class="bi bi-broadcast"></i> ' + c.tx('tracking', { n: RIDERS[o.rider].n }) + '</p>';
      else act = '<p class="dk-muted"><i class="bi bi-check2-circle"></i> ' + c.tx('delivered_in', { n: 19 }) + '</p>';
      card = '<div class="dl-ord"><div class="dk-row"><b>' + o.no + '</b><span class="dk-sp"></span><span class="dk-st ' + (o.st === 'done' ? 'ok' : o.st === 'new' ? 'warn' : 'info') + '">' + c.tx('s_' + o.st) + '</span></div><ul>' + Object.keys(o.items).map(function (k) {
        return '<li><span>' + o.items[k] + '×</span> ' + c.tx('i_' + k) + '</li>';
      }).join('') + '</ul></div>' + act;
    }
    var queue = '<table class="dk-table"><tbody>' + [['#KD-1291', 'onway', 'Nid'], ['#KD-1290', 'done', 'Lek'], ['#KD-1289', 'done', 'Somchai']].map(function (r) {
      return '<tr><td>' + r[0] + '</td><td><span class="dk-st ' + (r[1] === 'done' ? 'ok' : 'info') + '">' + c.tx('s_' + r[1]) + '</span></td><td class="r">' + r[2] + '</td></tr>';
    }).join('') + '</tbody></table>';
    c.console.innerHTML = stats + '<div class="dl-wrap"><div class="dk-card dl-side"><h4>' + c.tx('your_order') + '</h4>' + card + '<h4 class="dl-h2">' + c.tx('earlier') + '</h4>' + queue + '</div><div class="dk-card"><h4>' + c.tx('live_map') + '</h4><div class="dl-cmap">' + map(c, o, true) + '</div></div></div>';
  }

  function paint(c) {
    var o = c.S.order; if (!o || !o.rider) return;
    var pos = at(path(o.rider), o.p);
    document.querySelectorAll('[data-rider="' + o.rider + '"]').forEach(function (g) { g.setAttribute('transform', 'translate(' + pos[0].toFixed(1) + ',' + pos[1].toFixed(1) + ')'); });
    var e = document.querySelector('.dl-eta'); if (e) e.textContent = c.t('eta', { n: eta(o) });
  }
  function drive(c) {
    if (timer) return;
    timer = setInterval(function () {
      var o = c.S.order;
      if (!o || !o.rider || o.st === 'done') { clearInterval(timer); timer = null; return; }
      o.p = Math.min(1, o.p + .016);
      if (o.st === 'assigned' && o.p >= shopP(o.rider)) { o.st = 'onway'; c.S.notif = { k: 'n_onway', v: { n: RIDERS[o.rider].n } }; c.save(); c.render(); return; }
      if (o.p >= 1) { o.st = 'done'; c.S.notif = { k: 'n_done' }; c.tick(4); c.save(); c.render(); return; }
      paint(c);
      if (Math.round(o.p * 1000) % 80 < 16) c.save();
    }, 250);
  }

  var ctx = KCDemo.create({
    key: 'deliv',
    hints: {
      1: ['[data-act="order"]:not([disabled])', '[data-act="qty"]'],
      2: ['[data-act="ready"]', '[data-act="accept"]', '[data-act="order"]', '[data-act="qty"]'],
      3: ['[data-act="assign"]', '[data-act="ready"]', '[data-act="accept"]', '[data-act="qty"]'],
      4: ['.dl-pmap', '[data-act="assign"]', '[data-act="ready"]', '[data-act="accept"]', '[data-act="qty"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    onReset: function () { if (timer) { clearInterval(timer); timer = null; } },
    actions: {
      notif: function (c) { c.S.notif = null; },
      qty: function (c, v) { var p = v.split(':'), k = p[0], q = (c.S.cart[k] || 0) + Number(p[1]); if (q <= 0) delete c.S.cart[k]; else c.S.cart[k] = Math.min(9, q); },
      order: function (c) {
        var S = c.S; if (!count(S.cart)) return false;
        S.seq += 1; S.order = { no: '#KD-' + (1291 + S.seq), items: S.cart, total: sub(S.cart) + FEE, st: 'new', rider: null, p: 0 }; S.cart = {};
        S.notif = { k: 'n_placed' }; c.tick(1); c.nudge('staff');
      },
      accept: function (c) { c.S.order.st = 'cooking'; c.S.notif = { k: 'n_cooking' }; },
      ready: function (c) { c.S.order.st = 'ready'; c.tick(2); },
      assign: function (c, v) {
        var o = c.S.order; if (!o || o.st !== 'ready') return false;
        o.rider = v; o.st = 'assigned'; o.p = 0; c.S.notif = { k: 'n_rider', v: { n: RIDERS[v].n } };
        c.tick(3); c.nudge('phone'); drive(c);
      },
      call: function (c) { c.toast(c.t('calling', { n: RIDERS[c.S.order.rider].n }), 'bi-telephone'); return false; },
      again: function (c) { c.S.order = null; c.S.notif = null; }
    }
  });
  if (ctx && ctx.S.order && ctx.S.order.rider && ctx.S.order.st !== 'done') drive(ctx);
})();
