/**
 * KITTEN CODE demo — online shop with cart, payment & stock (demo/online-shop.html).
 * Phone: a customer adds items to the cart, pays by PromptPay and follows the order.
 * Console: the shop packs and ships orders, and stock drops on payment; low items can be restocked.
 * Sample products, prices and stock only.
 */
(function () {
  'use strict';

  var ME = '@me', BUYER = 'Pim';
  var ITEMS = [['beans', 390, 24, 'bi-cup-hot'], ['mug', 290, 3, 'bi-cup'], ['tote', 250, 12, 'bi-bag'], ['tee', 450, 0, 'bi-person-standing']];
  var LOW = 5, SHIP = 40;
  var ORDERS = [['#1042', 'Nok', 2, 'shipped'], ['#1043', 'Tee', 1, 'paid'], ['#1044', 'Joy', 3, 'packed']];

  function seed() {
    var st = {}; ITEMS.forEach(function (i) { st[i[0]] = i[2]; });
    return { view: 'shop', tab: 'orders', cart: {}, stock: st, order: null, notif: null };
  }
  function it(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i][0] === id) return ITEMS[i]; }
  function count(S) { return Object.keys(S.cart).reduce(function (a, k) { return a + S.cart[k]; }, 0); }
  function sub(S) { return Object.keys(S.cart).reduce(function (a, k) { return a + S.cart[k] * it(k)[1]; }, 0); }

  function phone(c) {
    var S = c.S, body, n = count(S);
    var notif = S.notif ? '<div class="qa-notif" data-act="notif"><span class="qa-logo nx-logo"><i class="bi bi-bag-heart"></i></span><div><b>Kitten Store</b>' + c.tx(S.notif.k, S.notif.v) + '</div></div>' : '';
    var nav = '<nav class="nx-nav">' + [['shop', 'bi-shop'], ['cart', 'bi-cart3'], ['orders', 'bi-box-seam']].map(function (v) {
      return '<button type="button" data-act="view" data-v="' + v[0] + '"' + (S.view === v[0] ? ' aria-current="page"' : '') + '><i class="bi ' + v[1] + '"></i> ' + c.tx('nav_' + v[0]) + (v[0] === 'cart' && n ? ' (' + n + ')' : '') + '</button>';
    }).join('') + '</nav>';
    if (S.view === 'pay') {
      body = '<div class="qa-card nx-card nx-big"><small>' + c.tx('pay_h') + '</small><span class="nx-amt">' + c.baht(sub(S) + SHIP) + '</span><div class="nx-qr">' + c.fakeQR('shop' + sub(S), 'PromptPay') + '</div><p class="nx-note">' + c.tx('sample') + '</p></div>' +
        '<button type="button" class="qa-primary" data-act="pay"><i class="bi bi-check2-circle"></i> ' + c.tx('paid_btn') + '</button><button type="button" class="nx-link" data-act="view" data-v="cart">' + c.tx('back') + '</button>';
    } else if (S.view === 'cart') {
      var keys = Object.keys(S.cart);
      body = keys.length ? keys.map(function (k) {
        return '<div class="qa-card nx-row"><i class="bi ' + it(k)[3] + '"></i><span><b>' + c.tx('i_' + k) + '</b><small>' + c.baht(it(k)[1]) + '</small></span><button type="button" class="nx-btn ghost" data-act="dec" data-v="' + k + '" aria-label="-">−</button><b>' + S.cart[k] + '</b><button type="button" class="nx-btn ghost" data-act="add" data-v="' + k + '" aria-label="+">+</button></div>';
      }).join('') + '<div class="qa-card nx-card"><div class="nx-row"><span>' + c.tx('subtotal') + '</span><b>' + c.baht(sub(S)) + '</b></div><div class="nx-row"><span>' + c.tx('ship') + '</span><b>' + c.baht(SHIP) + '</b></div><div class="nx-row" style="border-top:1px solid var(--qa-line);margin-top:6px;padding-top:6px"><span><b>' + c.tx('total') + '</b></span><b>' + c.baht(sub(S) + SHIP) + '</b></div></div>' +
        '<button type="button" class="qa-primary" data-act="view" data-v="pay"><i class="bi bi-qr-code"></i> ' + c.tx('checkout') + '</button>'
        : '<div class="qa-card nx-card nx-big"><i class="bi bi-cart3"></i><small>' + c.tx('cart_empty') + '</small><button type="button" class="nx-btn ghost" data-act="view" data-v="shop">' + c.tx('nav_shop') + '</button></div>';
    } else if (S.view === 'orders') {
      var o = S.order;
      body = o ? '<div class="qa-card nx-card' + c.fresh('o' + o.st) + '"><b>' + o.no + '</b><small>' + c.tx('items_n', { n: o.n }) + ' · ' + c.baht(o.total) + '</small>' + (o.track ? '<small>' + c.tx('track', { t: o.track }) + '</small>' : '') + '</div><div class="qa-card nx-card"><ol class="nx-steps">' +
        ['paid', 'packed', 'shipped'].map(function (s, i) { var k = ['paid', 'packed', 'shipped'].indexOf(o.st); return '<li class="' + (i <= k ? 'is-done' : i === k + 1 ? 'is-now' : '') + '">' + c.tx('st_' + s) + '</li>'; }).join('') + '</ol></div>'
        : '<div class="qa-card nx-card nx-big"><i class="bi bi-box-seam"></i><small>' + c.tx('no_orders') + '</small></div>';
    } else {
      body = '<p class="qa-sub">' + c.tx('new_in') + ' <span class="nx-note">' + c.tx('sample') + '</span></p>' + ITEMS.map(function (i) {
        var left = S.stock[i[0]] - (S.cart[i[0]] || 0);
        return '<div class="qa-card nx-row' + (S.stock[i[0]] ? '' : ' is-off') + '"><i class="bi ' + i[3] + '"></i><span><b>' + c.tx('i_' + i[0]) + '</b><small>' + c.baht(i[1]) + ' · ' + (S.stock[i[0]] ? (S.stock[i[0]] <= LOW ? c.tx('only', { n: S.stock[i[0]] }) : c.tx('in_stock')) : c.tx('sold_out')) + '</small></span>' +
          (S.stock[i[0]] ? '<button type="button" class="nx-btn" data-act="add" data-v="' + i[0] + '"' + (left > 0 ? '' : ' disabled') + '>' + (S.cart[i[0]] ? c.tx('in_cart', { n: S.cart[i[0]] }) : c.tx('add')) + '</button>' : '') + '</div>';
      }).join('') + (n ? '<button type="button" class="qa-primary" data-act="view" data-v="cart"><i class="bi bi-cart3"></i> ' + c.tx('go_cart', { n: n }) + '</button>' : '');
    }
    c.phone.innerHTML = '<header class="qa-head nx-head"><div class="qa-shop"><span class="qa-logo nx-logo"><i class="bi bi-bag-heart"></i></span><div><strong>Kitten Store</strong><small>' + c.tx('app') + '</small></div></div></header>' + notif + nav + '<div class="qa-body"><div class="qa-pad">' + body + '</div></div>';
  }

  function konsole(c) {
    var S = c.S;
    var orders = ORDERS.map(function (o) { return { no: o[0], n: o[1], q: o[2], st: o[3] }; });
    if (S.order) orders.unshift({ no: S.order.no, n: ME, q: S.order.n, st: S.order.st });
    var low = ITEMS.filter(function (i) { return S.stock[i[0]] <= LOW; }).length;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('k_orders') + '</span><b>' + orders.length + '</b></div><div><span>' + c.tx('k_ship') + '</span><b>' + orders.filter(function (o) { return o.st !== 'shipped'; }).length + '</b></div>' +
      '<div><span>' + c.tx('k_sales') + '</span><b>' + c.baht(3870 + (S.order ? S.order.total : 0)) + '</b></div><div><span>' + c.tx('k_low') + '</span><b>' + low + '</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' + [['orders', 'bi-receipt'], ['stock', 'bi-boxes']].map(function (t) {
      return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"><i class="bi ' + t[1] + '"></i> ' + c.tx('tab_' + t[0]) + (t[0] === 'stock' && low ? '<small>' + low + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    var ST = { paid: 'info', packed: 'warn', shipped: 'ok' }, body;
    if (S.tab === 'orders') {
      body = '<div class="dk-card"><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('order') + '</th><th>' + c.tx('customer') + '</th><th class="r">' + c.tx('qty') + '</th><th>' + c.tx('status') + '</th><th></th></tr></thead><tbody>' +
        orders.map(function (o) {
          var me = o.n === ME;
          var act = me && o.st === 'paid' ? '<button type="button" class="dk-btn sm" data-act="pack"><i class="bi bi-box-seam"></i> ' + c.tx('pack') + '</button>' : me && o.st === 'packed' ? '<button type="button" class="dk-btn sm" data-act="ship"><i class="bi bi-truck"></i> ' + c.tx('ship_btn') + '</button>' : '';
          return '<tr class="' + (me ? 'ev-me' + c.fresh('or' + o.st) : '') + '"><td><b>' + o.no + '</b></td><td>' + (me ? c.tx('you', { n: BUYER }) : c.esc(o.n)) + '</td><td class="r">' + o.q + '</td><td><span class="dk-st ' + ST[o.st] + '">' + c.tx('st_' + o.st) + '</span></td><td>' + act + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (S.order ? '' : '<p class="dk-muted nx-tip">' + c.tx('wait_order') + '</p>') + '</div>';
    } else {
      body = '<div class="dk-card"><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('item') + '</th><th class="r">' + c.tx('price') + '</th><th style="min-width:120px">' + c.tx('stock') + '</th><th></th></tr></thead><tbody>' +
        ITEMS.map(function (i) {
          var s = S.stock[i[0]], lo = s <= LOW;
          return '<tr class="' + c.fresh('s' + i[0] + s) + '"><td><b>' + c.tx('i_' + i[0]) + '</b></td><td class="r">' + c.baht(i[1]) + '</td><td><span class="dk-bar ' + (s === 0 ? 'bad' : lo ? 'warn' : 'ok') + '"><i style="--w:' + Math.min(100, Math.round(s / 30 * 100)) + '%"></i></span><small class="dk-muted">' + c.tx('pcs', { n: s }) + (lo ? ' · ' + c.tx(s ? 'low' : 'sold_out') : '') + '</small></td><td>' +
            (lo ? '<button type="button" class="dk-btn sm" data-act="restock" data-v="' + i[0] + '"><i class="bi bi-plus-lg"></i> ' + c.tx('restock') + '</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="dk-muted nx-tip">' + c.tx('stock_tip', { n: LOW }) + '</p></div>';
    }
    c.console.innerHTML = stats + tabs + body;
  }

  KCDemo.create({
    key: 'shop',
    hints: {
      1: ['[data-act="add"]:not([disabled])', '[data-act="view"][data-v="shop"]'],
      2: ['[data-act="pay"]', '[data-act="view"][data-v="pay"]', '[data-act="view"][data-v="cart"]'],
      3: ['[data-act="pack"]', '[data-act="ship"]', '[data-act="tab"][data-v="orders"]'],
      4: ['[data-act="restock"]', '[data-act="tab"][data-v="stock"]']
    },
    seed: seed,
    render: function (c) { phone(c); konsole(c); },
    actions: {
      notif: function (c) { c.S.notif = null; },
      view: function (c, v) { if (v === 'pay' && !count(c.S)) return false; c.S.view = v; },
      tab: function (c, v) { c.S.tab = v; },
      add: function (c, v) {
        var S = c.S; if ((S.cart[v] || 0) >= S.stock[v]) { c.toast(c.t('no_more'), 'bi-exclamation-circle'); return false; }
        S.cart[v] = (S.cart[v] || 0) + 1;
        if (count(S) >= 2) c.tick(1);
      },
      dec: function (c, v) { var S = c.S; if (!S.cart[v]) return false; S.cart[v]--; if (!S.cart[v]) delete S.cart[v]; },
      pay: function (c) {
        var S = c.S, n = count(S); if (!n) return false;
        Object.keys(S.cart).forEach(function (k) { S.stock[k] -= S.cart[k]; });
        S.order = { no: '#1045', n: n, total: sub(S) + SHIP, st: 'paid' };
        S.cart = {}; S.view = 'orders'; S.tab = 'orders'; S.notif = { k: 'n_paid', v: { o: '#1045' } };
        c.tick(2); c.nudge('staff'); c.toast(c.t('t_order', { n: BUYER }), 'bi-bag-check');
      },
      pack: function (c) { if (!c.S.order || c.S.order.st !== 'paid') return false; c.S.order.st = 'packed'; c.S.notif = { k: 'n_packed' }; },
      ship: function (c) {
        if (!c.S.order || c.S.order.st !== 'packed') return false;
        c.S.order.st = 'shipped'; c.S.order.track = 'TH2412' + (1000 + Math.floor(Math.random() * 9000));
        c.S.notif = { k: 'n_shipped', v: { t: c.S.order.track } }; c.tick(3); c.nudge('phone');
      },
      restock: function (c, v) { c.S.stock[v] += 20; c.tick(4); c.toast(c.t('t_restock', { i: c.t('i_' + v) }), 'bi-boxes'); }
    }
  });
})();
