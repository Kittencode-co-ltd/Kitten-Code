/**
 * KITTEN CODE — live demo: restaurant queue & scan-to-order (demo/qr-ordering.html).
 *
 * Two screens share one state: the guest's phone (menu, cart, order tracker, PromptPay QR,
 * queue ticket) and the staff screen (kitchen columns, front queue, today's numbers).
 * Everything is sample data kept in this browser's localStorage; nothing leaves the page.
 * Text comes from assets/i18n/<lang>.json (demo.qr.*) and re-renders on kc:langchange.
 */
(function () {
  'use strict';

  var app = document.querySelector('[data-qr-app]');
  var con = document.querySelector('[data-qr-console]');
  if (!app || !con) return;

  var KEY = 'kc-demo-qr-v1';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu: id, category, price, dish style (plate | bowl | glass), two colours
  var MENU = [
    ['kaprao', 'main', 80, 'plate', '#5e7d2a', '#f5c13d'],
    ['padthai', 'main', 90, 'plate', '#d98a3a', '#e8604c'],
    ['crab', 'main', 120, 'plate', '#e9b949', '#f08a5d'],
    ['tomyum', 'soup', 150, 'bowl', '#e0582c', '#f6a04d'],
    ['somtam', 'soup', 60, 'plate', '#9cc24a', '#d94b3d'],
    ['tea', 'drink', 45, 'glass', '#e8893a', '#f4e3c9'],
    ['coffee', 'drink', 50, 'glass', '#6b4430', '#e9dccb'],
    ['mango', 'dessert', 90, 'plate', '#f6c343', '#f7f1e3']
  ];
  var BY_ID = {};
  MENU.forEach(function (m) { BY_ID[m[0]] = m; });
  var CATS = ['all', 'main', 'soup', 'drink', 'dessert'];

  function now() { return Date.now(); }

  function seed() {
    var t = now();
    return {
      mode: 'order', view: 'menu', cat: 'all', tab: 'kitchen',
      cart: {}, note: '', party: 2,
      seq: 41, qseq: 24,
      orders: [
        { id: 'A039', table: '3', items: [['tomyum', 1], ['crab', 1], ['tea', 2]], status: 'cooking', t: t - 6 * 60000 },
        { id: 'A040', table: '12', items: [['padthai', 2], ['coffee', 1]], status: 'new', t: t - 2 * 60000 }
      ],
      mine: [],
      queue: [
        { no: 21, size: 4, status: 'waiting', t: t - 14 * 60000 },
        { no: 22, size: 2, status: 'waiting', t: t - 9 * 60000 },
        { no: 23, size: 3, status: 'waiting', t: t - 3 * 60000 }
      ],
      myQ: null,
      stats: { orders: 38, sales: 9640 },
      paid: false,
      done: {}
    };
  }

  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { S = seed(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  // ---- text
  function t(k, vars) {
    var v = window.KCi18n && window.KCi18n.t ? window.KCi18n.t('demo.qr.' + k) : null;
    if (typeof v !== 'string') v = k;
    if (vars) Object.keys(vars).forEach(function (n) { v = v.replace('{' + n + '}', vars[n]); });
    return v;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function baht(n) { return '฿' + Number(n).toLocaleString('en-US'); }
  function dish(id, size) {
    var m = BY_ID[id];
    return '<span class="qd-dish qd-dish-' + m[3] + (size ? ' ' + size : '') + '" style="--c1:' + m[4] + ';--c2:' + m[5] + '" aria-hidden="true"></span>';
  }
  function name(id) { return t('menu.' + id); }
  function ago(ts) {
    var m = Math.floor((now() - ts) / 60000);
    return m < 1 ? t('just_now') : t('min_ago', { m: m });
  }

  function cartCount() { var n = 0; for (var k in S.cart) n += S.cart[k]; return n; }
  function cartTotal() { var n = 0; for (var k in S.cart) n += S.cart[k] * BY_ID[k][2]; return n; }
  function orderTotal(o) { return o.items.reduce(function (a, it) { return a + BY_ID[it[0]][2] * it[1]; }, 0); }
  function myOrders() { return S.orders.filter(function (o) { return S.mine.indexOf(o.id) !== -1; }); }
  function myLatest() { var m = myOrders(); return m[m.length - 1]; }
  function myBill() { return myOrders().reduce(function (a, o) { return a + orderTotal(o); }, 0); }

  // ---- missions
  function tick(n) {
    if (S.done[n]) return;
    S.done[n] = 1;
    renderMissions(n);
  }

  // ---- PromptPay-style sample QR (random pattern, not a payable code)
  function fakeQR(seedStr) {
    var N = 29, cell = 4, h = 0;
    for (var i = 0; i < seedStr.length; i++) h = (h * 31 + seedStr.charCodeAt(i)) >>> 0;
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }
    function finder(x, y) {
      return '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + 7 * cell + '" height="' + 7 * cell + '" fill="#111"/>' +
        '<rect x="' + (x + 1) * cell + '" y="' + (y + 1) * cell + '" width="' + 5 * cell + '" height="' + 5 * cell + '" fill="#fff"/>' +
        '<rect x="' + (x + 2) * cell + '" y="' + (y + 2) * cell + '" width="' + 3 * cell + '" height="' + 3 * cell + '" fill="#111"/>';
    }
    var out = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var inF = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
      if (!inF && rnd() > 0.52) out += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + cell + '" height="' + cell + '" fill="#111"/>';
    }
    return '<svg viewBox="0 0 ' + N * cell + ' ' + N * cell + '" class="qd-qr" role="img" aria-label="' + esc(t('pay_mock')) + '">' +
      '<rect width="100%" height="100%" fill="#fff"/>' + out + finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7) + '</svg>';
  }

  // ---------------------------------------------------------------- phone
  function phoneHead() {
    return '<header class="qa-head">' +
      '<div class="qa-shop"><span class="qa-logo" aria-hidden="true"><i class="bi bi-shop"></i></span>' +
      '<div><strong>' + esc(t('shop')) + '</strong><small>' + esc(S.mode === 'order' ? t('table') : t('queue')) + '</small></div></div>' +
      '<div class="qa-seg" role="tablist">' +
      '<button type="button" role="tab" data-act="mode" data-v="order" aria-selected="' + (S.mode === 'order') + '">' + esc(t('mode_order')) + '</button>' +
      '<button type="button" role="tab" data-act="mode" data-v="queue" aria-selected="' + (S.mode === 'queue') + '">' + esc(t('mode_queue')) + '</button>' +
      '</div></header>';
  }

  function viewMenu() {
    var chips = CATS.map(function (c) {
      return '<button type="button" class="qa-chip' + (S.cat === c ? ' is-on' : '') + '" data-act="cat" data-v="' + c + '">' + esc(t('cat_' + c)) + '</button>';
    }).join('');
    var list = MENU.filter(function (m) { return S.cat === 'all' || m[1] === S.cat; }).map(function (m, i) {
      var q = S.cart[m[0]] || 0;
      var ctl = q
        ? '<div class="qa-step"><button type="button" data-act="dec" data-v="' + m[0] + '" aria-label="-"><i class="bi bi-dash"></i></button><b>' + q + '</b><button type="button" data-act="inc" data-v="' + m[0] + '" aria-label="+"><i class="bi bi-plus"></i></button></div>'
        : '<button type="button" class="qa-add" data-act="inc" data-v="' + m[0] + '" aria-label="' + esc(name(m[0])) + '"><i class="bi bi-plus-lg"></i></button>';
      return '<li class="qa-item" style="--i:' + i + '">' + dish(m[0]) +
        '<div class="qa-item-txt"><span>' + esc(name(m[0])) + '</span><b>' + baht(m[2]) + '</b></div>' + ctl + '</li>';
    }).join('');
    var n = cartCount();
    var bar = n ? '<button type="button" class="qa-cartbar" data-act="view" data-v="cart"><span class="qa-count">' + n + '</span><span>' + esc(t('view_cart')) + '</span><b>' + baht(cartTotal()) + '</b></button>' : '';
    var track = myLatest() ? '<button type="button" class="qa-track" data-act="view" data-v="status"><i class="bi bi-receipt"></i> ' + esc(t('order_no')) + ' ' + myLatest().id + ' · ' + esc(t('st_' + statusKey(myLatest().status))) + ' <i class="bi bi-chevron-right"></i></button>' : '';
    return '<div class="qa-chips">' + chips + '</div>' + track + '<ul class="qa-menu">' + list + '</ul>' + bar;
  }

  function viewCart() {
    var ids = Object.keys(S.cart);
    var rows = ids.length ? ids.map(function (id) {
      return '<li>' + dish(id, 'sm') + '<span>' + esc(name(id)) + '</span>' +
        '<div class="qa-step"><button type="button" data-act="dec" data-v="' + id + '" aria-label="-"><i class="bi bi-dash"></i></button><b>' + S.cart[id] + '</b><button type="button" data-act="inc" data-v="' + id + '" aria-label="+"><i class="bi bi-plus"></i></button></div>' +
        '<em>' + baht(S.cart[id] * BY_ID[id][2]) + '</em></li>';
    }).join('') : '<li class="qa-empty">' + esc(t('empty')) + '</li>';
    return '<div class="qa-sheet">' +
      '<div class="qa-sheet-head"><button type="button" class="qa-back" data-act="view" data-v="menu" aria-label="' + esc(t('close')) + '"><i class="bi bi-arrow-left"></i></button><h3>' + esc(t('cart_title')) + '</h3><span>' + esc(t('table')) + '</span></div>' +
      '<ul class="qa-lines">' + rows + '</ul>' +
      '<textarea class="qa-note" rows="2" data-note placeholder="' + esc(t('note_ph')) + '">' + esc(S.note) + '</textarea>' +
      '<div class="qa-total"><span>' + esc(t('total')) + '</span><b>' + baht(cartTotal()) + '</b></div>' +
      '<button type="button" class="qa-primary" data-act="send"' + (ids.length ? '' : ' disabled') + '><i class="bi bi-send"></i> ' + esc(t('send')) + '</button>' +
      '</div>';
  }

  function statusKey(s) { return s === 'new' ? 'sent' : s; }

  function viewStatus() {
    var o = myLatest();
    if (!o) { S.view = 'menu'; return viewMenu(); }
    var steps = ['new', 'cooking', 'ready', 'served'];
    var at = steps.indexOf(o.status);
    var track = steps.map(function (s, i) {
      return '<li class="' + (i < at ? 'is-done' : i === at ? 'is-now' : '') + '"><span class="qa-dot"><i class="bi bi-check"></i></span>' + esc(t('st_' + statusKey(s))) + '</li>';
    }).join('');
    var lines = o.items.map(function (it) { return '<li>' + dish(it[0], 'sm') + '<span>' + esc(name(it[0])) + '</span><em>×' + it[1] + '</em></li>'; }).join('');
    var pay = S.paid
      ? '<p class="qa-paid"><i class="bi bi-check-circle-fill"></i> ' + esc(t('paid')) + '</p>'
      : '<button type="button" class="qa-primary qa-pp" data-act="view" data-v="pay"><i class="bi bi-qr-code"></i> ' + esc(t('pay')) + ' · ' + baht(myBill()) + '</button>';
    return '<div class="qa-status">' +
      '<p class="qa-ono">' + esc(t('order_no')) + ' <b>' + o.id + '</b> · ' + esc(t('table')) + '</p>' +
      '<ol class="qa-steps" style="--at:' + at + '">' + track + '</ol>' +
      '<ul class="qa-lines qa-lines-ro">' + lines + '</ul>' +
      (o.note ? '<p class="qa-onote"><i class="bi bi-chat-left-text"></i> ' + esc(o.note) + '</p>' : '') +
      pay +
      '<button type="button" class="qa-ghost" data-act="view" data-v="menu"><i class="bi bi-plus-lg"></i> ' + esc(t('order_more')) + '</button>' +
      '</div>';
  }

  function viewPay() {
    var id = (myLatest() || { id: 'A000' }).id;
    return '<div class="qa-pay">' +
      '<div class="qa-sheet-head"><button type="button" class="qa-back" data-act="view" data-v="status" aria-label="' + esc(t('close')) + '"><i class="bi bi-arrow-left"></i></button><h3>' + esc(t('pay_title')) + '</h3><span></span></div>' +
      '<div class="qa-ppcard"><p class="qa-pplogo">PromptPay</p>' + fakeQR(id + myBill()) +
      '<p class="qa-amount">' + baht(myBill()) + '</p><p class="qa-mock"><i class="bi bi-exclamation-triangle"></i> ' + esc(t('pay_mock')) + '</p></div>' +
      '<button type="button" class="qa-primary" data-act="pay"><i class="bi bi-check2-circle"></i> ' + esc(t('pay_sim')) + '</button>' +
      '</div>';
  }

  function viewQueue() {
    var waiting = S.queue.filter(function (q) { return q.status === 'waiting'; });
    var mine = S.queue.filter(function (q) { return q.no === S.myQ; })[0];
    if (!mine) {
      return '<div class="qa-q">' +
        '<p class="qa-qnow"><b>' + waiting.length + '</b> ' + esc(t('stat_waiting')) + '</p>' +
        '<p class="qa-qlabel">' + esc(t('q_party')) + '</p>' +
        '<div class="qa-party"><button type="button" data-act="party" data-v="-1" aria-label="-"><i class="bi bi-dash-lg"></i></button><b>' + S.party + '</b><button type="button" data-act="party" data-v="1" aria-label="+"><i class="bi bi-plus-lg"></i></button></div>' +
        '<button type="button" class="qa-primary" data-act="getq"><i class="bi bi-ticket-perforated"></i> ' + esc(t('q_get')) + '</button>' +
        '</div>';
    }
    var ahead = waiting.filter(function (q) { return q.no < mine.no; }).length;
    var msg, cls = '';
    if (mine.status === 'waiting') msg = t('q_ahead', { n: ahead, m: ahead * 6 + 4 });
    else if (mine.status === 'called') { msg = t('q_called'); cls = ' is-called'; }
    else { msg = t('q_seated'); cls = ' is-seated'; }
    return '<div class="qa-q">' +
      '<div class="qa-ticket' + cls + '"><p>' + esc(t('q_your')) + '</p><strong>Q-' + String(mine.no).padStart(3, '0') + '</strong>' +
      '<span>' + mine.size + ' ' + esc(t('guests')) + '</span><em>' + esc(msg) + '</em></div>' +
      (mine.status === 'seated' ? '<button type="button" class="qa-ghost" data-act="qagain"><i class="bi bi-arrow-repeat"></i> ' + esc(t('q_again')) + '</button>' : '') +
      '</div>';
  }

  function renderApp() {
    var body;
    if (S.mode === 'queue') body = viewQueue();
    else if (S.view === 'cart') body = viewCart();
    else if (S.view === 'status') body = viewStatus();
    else if (S.view === 'pay') body = viewPay();
    else body = viewMenu();
    app.innerHTML = phoneHead() + '<div class="qa-body qa-v-' + (S.mode === 'queue' ? 'queue' : S.view) + '">' + body + '</div>';
  }

  // ---------------------------------------------------------------- staff screen
  var seen = {};
  function ticketHtml(o) {
    var mine = S.mine.indexOf(o.id) !== -1;
    var next = { 'new': ['cooking', 'btn_start'], cooking: ['ready', 'btn_ready'], ready: ['served', 'btn_served'] }[o.status];
    var fresh = !seen[o.id + o.status];
    seen[o.id + o.status] = 1;
    return '<li class="qc-ticket' + (mine ? ' is-mine' : '') + (fresh ? ' is-fresh' : '') + '">' +
      '<div class="qc-thead"><b>' + esc(t('table_n', { n: o.table })) + '</b><span>' + o.id + '</span><time>' + esc(ago(o.t)) + '</time></div>' +
      (mine ? '<span class="qc-you">' + esc(t('you')) + '</span>' : '') +
      '<ul>' + o.items.map(function (it) { return '<li><em>' + it[1] + '×</em> ' + esc(name(it[0])) + '</li>'; }).join('') + '</ul>' +
      (o.note ? '<p class="qc-note"><i class="bi bi-chat-left-text"></i> ' + esc(o.note) + '</p>' : '') +
      (next ? '<button type="button" data-act="adv" data-v="' + o.id + '" data-to="' + next[0] + '">' + esc(t(next[1])) + ' <i class="bi bi-arrow-right"></i></button>' : '') +
      '</li>';
  }

  function renderConsole() {
    var waiting = S.queue.filter(function (q) { return q.status === 'waiting'; }).length;
    var stats = '<div class="qc-stats">' +
      '<div><span>' + esc(t('stat_orders')) + '</span><b data-count="' + S.stats.orders + '">' + S.stats.orders + '</b></div>' +
      '<div><span>' + esc(t('stat_sales')) + '</span><b>' + baht(S.stats.sales) + '</b></div>' +
      '<div><span>' + esc(t('stat_waiting')) + '</span><b>' + waiting + '</b></div></div>';
    var tabs = '<div class="qc-tabs" role="tablist">' +
      '<button type="button" role="tab" data-act="tab" data-v="kitchen" aria-selected="' + (S.tab === 'kitchen') + '"><i class="bi bi-fire"></i> ' + esc(t('kitchen')) +
      ' <small>' + S.orders.filter(function (o) { return o.status !== 'served'; }).length + '</small></button>' +
      '<button type="button" role="tab" data-act="tab" data-v="queue" aria-selected="' + (S.tab === 'queue') + '"><i class="bi bi-people"></i> ' + esc(t('queue')) +
      ' <small>' + waiting + '</small></button></div>';
    var body;
    if (S.tab === 'kitchen') {
      body = '<div class="qc-cols">' + ['new', 'cooking', 'ready'].map(function (st) {
        var list = S.orders.filter(function (o) { return o.status === st; });
        return '<section class="qc-col qc-col-' + st + '"><h4>' + esc(t('col_' + st)) + ' <span>' + list.length + '</span></h4><ul>' +
          list.map(ticketHtml).join('') + '</ul></section>';
      }).join('') + '</div>';
    } else {
      var rows = S.queue.filter(function (q) { return q.status !== 'seated'; }).map(function (q) {
        var mine = q.no === S.myQ;
        var fresh = !seen['q' + q.no + q.status]; seen['q' + q.no + q.status] = 1;
        return '<li class="qc-q qc-q-' + q.status + (mine ? ' is-mine' : '') + (fresh ? ' is-fresh' : '') + '">' +
          '<b>Q-' + String(q.no).padStart(3, '0') + '</b><span><i class="bi bi-person"></i> ' + q.size + ' ' + esc(t('guests')) + '</span>' +
          (mine ? '<span class="qc-you">' + esc(t('you')) + '</span>' : '') +
          '<time>' + esc(ago(q.t)) + '</time>' +
          (q.status === 'called' ? '<button type="button" data-act="seat" data-v="' + q.no + '">' + esc(t('seat')) + '</button>' : '<em>' + esc(t('waiting')) + '</em>') +
          '</li>';
      }).join('');
      body = '<div class="qc-queue"><button type="button" class="qc-call" data-act="call"' + (waiting ? '' : ' disabled') + '><i class="bi bi-megaphone"></i> ' + esc(t('call_next')) + '</button>' +
        '<ul>' + (rows || '<li class="qc-empty">' + esc(t('no_queue')) + '</li>') + '</ul></div>';
    }
    con.innerHTML = stats + tabs + body;
  }

  function renderMissions(justDone) {
    document.querySelectorAll('[data-qr-missions] li').forEach(function (li) {
      var n = li.getAttribute('data-m');
      li.classList.toggle('is-done', !!S.done[n]);
      if (String(justDone) === n && !reduce) { li.classList.remove('pop'); void li.offsetWidth; li.classList.add('pop'); }
    });
    var all = [1, 2, 3, 4].every(function (n) { return S.done[n]; });
    var done = document.querySelector('[data-qr-done]');
    if (done) {
      if (all && done.hidden) { done.hidden = false; requestAnimationFrame(function () { done.classList.add('is-in'); }); }
      if (!all) { done.hidden = true; done.classList.remove('is-in'); }
    }
  }

  function render() { renderApp(); renderConsole(); renderMissions(); }

  // ---------------------------------------------------------------- actions
  function nextId() { S.seq += 1; return 'A' + String(S.seq).padStart(3, '0'); }

  function bump(sel) {
    if (reduce) return;
    var el = app.querySelector(sel) || con.querySelector(sel);
    if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  }

  function act(a, v, el) {
    switch (a) {
      case 'mode': S.mode = v; if (v === 'order' && S.view === 'pay') S.view = 'status'; break;
      case 'cat': S.cat = v; break;
      case 'view': S.view = v; break;
      case 'inc': S.cart[v] = (S.cart[v] || 0) + 1; renderApp(); bump('.qa-cartbar'); save(); return;
      case 'dec': S.cart[v] = (S.cart[v] || 0) - 1; if (S.cart[v] <= 0) delete S.cart[v]; break;
      case 'send':
        if (!cartCount()) return;
        var o = { id: nextId(), table: '7', items: Object.keys(S.cart).map(function (k) { return [k, S.cart[k]]; }), status: 'new', t: now(), note: S.note.trim() };
        S.orders.push(o); S.mine.push(o.id); S.cart = {}; S.note = ''; S.view = 'status'; S.paid = false;
        S.stats.orders += 1; S.tab = 'kitchen';
        tick(1);
        break;
      case 'adv':
        S.orders.forEach(function (o) { if (o.id === v) o.status = el.getAttribute('data-to'); });
        S.orders = S.orders.filter(function (o) { return o.status !== 'served' || S.mine.indexOf(o.id) !== -1; });
        tick(2);
        break;
      case 'pay':
        S.paid = true; S.stats.sales += myBill(); S.view = 'status';
        tick(3);
        break;
      case 'tab': S.tab = v; break;
      case 'party': S.party = Math.min(12, Math.max(1, S.party + Number(v))); break;
      case 'getq':
        S.qseq += 1; S.queue.push({ no: S.qseq, size: S.party, status: 'waiting', t: now() }); S.myQ = S.qseq; S.tab = 'queue';
        break;
      case 'call':
        var first = S.queue.filter(function (q) { return q.status === 'waiting'; })[0];
        if (first) { first.status = 'called'; if (first.no === S.myQ) tick(4); }
        break;
      case 'seat':
        S.queue.forEach(function (q) { if (String(q.no) === v) q.status = 'seated'; });
        if (String(S.myQ) === v) tick(4);
        break;
      case 'qagain': S.myQ = null; break;
      default: return;
    }
    save(); render();
    if (a === 'send' || a === 'getq') nudge('staff');
    if (a === 'adv' || a === 'call') nudge('phone');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b || !(app.contains(b) || con.contains(b))) return;
    act(b.getAttribute('data-act'), b.getAttribute('data-v'), b);
  });
  app.addEventListener('input', function (e) { if (e.target.matches('[data-note]')) { S.note = e.target.value; save(); } });

  // small screens show one side at a time
  var stage = document.querySelector('.qd-stage');
  var sw = document.querySelector('[data-qr-switch]');
  function side(v) {
    stage.setAttribute('data-side', v);
    sw.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-selected', x.getAttribute('data-side') === v ? 'true' : 'false'); });
  }
  function nudge(v) {
    var b = sw && sw.querySelector('[data-side="' + v + '"]');
    if (!b || reduce || getComputedStyle(sw).display === 'none') return;
    b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
  }
  if (sw) sw.addEventListener('click', function (e) {
    var b = e.target.closest('[data-side]');
    if (!b) return;
    side(b.getAttribute('data-side'));
    var top = sw.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  });

  var reset = document.querySelector('[data-qr-reset]');
  if (reset) reset.addEventListener('click', function () { S = seed(); seen = {}; save(); render(); });

  // the restaurant keeps going: other tables order and walk-ins join the queue now and then
  setInterval(function () {
    if (document.hidden) return;
    var changed = false;
    var fresh = S.orders.filter(function (o) { return o.status === 'new' && S.mine.indexOf(o.id) === -1; }).length;
    if (fresh < 2 && Math.random() < 0.5) {
      var tables = ['2', '4', '5', '9', '11', '14'];
      var picks = MENU.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 1 + (Math.random() * 3 | 0));
      S.orders.push({ id: nextId(), table: tables[Math.random() * tables.length | 0], items: picks.map(function (m) { return [m[0], 1 + (Math.random() * 2 | 0)]; }), status: 'new', t: now() });
      S.stats.orders += 1; changed = true;
    }
    var waiting = S.queue.filter(function (q) { return q.status === 'waiting'; }).length;
    if (waiting < 3 && Math.random() < 0.35) {
      S.qseq += 1; S.queue.push({ no: S.qseq, size: 1 + (Math.random() * 5 | 0), status: 'waiting', t: now() });
      if (S.myQ && S.myQ < S.qseq) { /* walk-ins join behind the guest */ }
      changed = true;
    }
    // keep the board tidy
    if (S.orders.length > 9) S.orders = S.orders.filter(function (o, i) { return i > 2 || o.status !== 'ready' || S.mine.indexOf(o.id) !== -1; });
    S.queue = S.queue.filter(function (q) { return q.status !== 'seated' || q.no === S.myQ; });
    if (changed) save();
    renderConsole();
    if (S.mode === 'queue') renderApp();
  }, 20000);

  var started = false;
  function start() { started = true; render(); }
  document.addEventListener('kc:langchange', start);
  setTimeout(function () { if (!started) start(); }, 2500);
})();
