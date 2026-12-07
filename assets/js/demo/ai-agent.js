/**
 * KITTEN CODE demo — AI chat agent for a shop's chat account (demo/ai-agent.html).
 * Phone: the customer's chat. Console: what the assistant understood, the tools it called,
 * the staff handoff queue and bookings. Scripted sample: keyword rules, no AI model, nothing sent.
 */
(function () {
  'use strict';

  var PROD = { choc: { p: 390, icon: 'choc' }, straw: { p: 420, icon: 'straw' }, crois: { p: 65, icon: 'crois' } };
  var SLOTS = ['10:00', '13:00', '16:00'];
  var RULES = [
    ['human', /คน|แอดมิน|พนักงาน|staff|human|agent|person|real|人工|客服|スタッフ|担当|상담원|직원/i],
    ['book', /จอง|สั่งเค้ก|สั่งทำ|book|reserve|pre-?order|pickup|预订|预约|予約|예약/i],
    ['stock', /มี.*ไหม|เหลือ|หมด|stock|available|left|have any|有货|库存|还有|在庫|ありますか|재고|있나요/i],
    ['price', /ราคา|เท่าไ|price|how much|cost|menu|เมนู|多少钱|价格|値段|いくら|メニュー|가격|얼마|메뉴/i],
    ['hours', /เปิด|ปิด|กี่โมง|hour|open|close|time|营业|几点|営業|何時|영업|몇 시/i],
    ['loc', /อยู่ไหน|ที่ไหน|แผนที่|ที่อยู่|where|location|map|address|地址|在哪|場所|どこ|住所|위치|어디|주소/i]
  ];
  var ITEMS = [['straw', /สตรอ|straw|草莓|いちご|イチゴ|딸기/i], ['crois', /ครัวซอง|croissant|可颂|牛角|クロワッサン|크루아상/i], ['choc', /ช็อก|ช๊อก|choc|巧克力|チョコ|초코/i]];
  var timer = null;

  function seed() {
    return {
      msgs: [{ who: 'bot', k: 'greet' }],
      draft: '', typing: false,
      stock: { choc: 3, straw: 0, crois: 18 },
      taken: ['13:00'], books: [{ t: '13:00', n: 'Ploy', code: 'MB-2041' }],
      last: null, tools: [],
      queue: [], staffOn: false,
      kpi: { chats: 41, ai: 37, hand: 4 }
    };
  }

  function bubble(c, m, i) {
    var S = c.S, f = c.fresh('m' + i);
    if (m.who === 'me') return '<div class="ag-msg me' + f + '"><p>' + c.esc(m.text || c.t(m.k)) + '</p></div>';
    var who = m.who === 'staff' ? '<small class="ag-from"><i class="bi bi-person-fill"></i> ' + c.tx('staff_name') + '</small>' : '';
    var body = '';
    if (m.k) body += '<p>' + c.tx(m.k, m.vars ? Object.keys(m.vars).reduce(function (o, x) { o[x] = x === 'item' ? c.t('p_' + m.vars[x]) : m.vars[x]; return o; }, {}) : null) + '</p>';
    if (m.kind === 'products') body += '<div class="ag-cards">' + Object.keys(PROD).map(function (k) {
      var left = S.stock[k];
      return '<div class="ag-card"><span class="ag-pic ' + PROD[k].icon + '" aria-hidden="true"></span><b>' + c.tx('p_' + k) + '</b><small>' + c.baht(PROD[k].p) + ' · ' + (left ? c.tx('left_n', { n: left }) : c.tx('sold_out')) + '</small></div>';
    }).join('') + '</div>';
    if (m.kind === 'slots') body += '<div class="ag-slots">' + SLOTS.map(function (t) {
      var off = S.taken.indexOf(t) >= 0;
      return '<button type="button" class="ag-slot" data-act="slot" data-v="' + t + '"' + (off || m.used ? ' disabled' : '') + '>' + c.tx('tomorrow') + ' ' + t + (off ? '<small>' + c.tx('slot_taken') + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    if (m.kind === 'booked') body += '<div class="ag-ticket"><i class="bi bi-calendar2-check"></i><div><b>' + c.tx('booked_title') + '</b><small>' + c.tx('tomorrow') + ' ' + m.vars.t + ' · ' + m.vars.code + '</small></div></div>';
    if (m.kind === 'map') body += '<div class="ag-map" aria-hidden="true"><span class="ag-pin"><i class="bi bi-geo-alt-fill"></i></span></div>';
    return '<div class="ag-msg ' + (m.who === 'staff' ? 'staff' : 'bot') + f + '">' + who + body + '</div>';
  }

  function phone(c) {
    var S = c.S;
    var chips = ['price', 'stock', 'book', 'hours', 'loc', 'human'].map(function (k) {
      return '<button type="button" class="qa-chip" data-act="quick" data-v="' + k + '">' + c.tx('qr_' + k) + '</button>';
    }).join('');
    c.phone.innerHTML =
      '<header class="qa-head ag-head"><div class="qa-shop"><span class="qa-logo ag-logo"><i class="bi bi-cup-hot"></i></span><div><strong>Kitten Bakery</strong><small>' + c.tx(S.staffOn ? 'staff_on' : 'shop_sub') + '</small></div></div></header>' +
      '<div class="qa-body ag-body" data-ag-scroll><div class="ag-day">' + c.tx('today') + '</div>' + S.msgs.map(function (m, i) { return bubble(c, m, i); }).join('') +
      (S.typing ? '<div class="ag-msg bot ag-typing" aria-label="' + c.tx('typing') + '"><span></span><span></span><span></span></div>' : '') + '</div>' +
      '<div class="qa-chips ag-chips">' + chips + '</div>' +
      '<form class="ag-input" data-act-submit="send" autocomplete="off"><input type="text" name="q" maxlength="120" data-bind="draft" value="' + c.esc(S.draft) + '" placeholder="' + c.tx('type_ph') + '" aria-label="' + c.tx('type_ph') + '"><button type="submit" aria-label="' + c.tx('send') + '"><i class="bi bi-send-fill"></i></button></form>';
    var sc = c.phone.querySelector('[data-ag-scroll]');
    if (sc) sc.scrollTop = sc.scrollHeight;
  }

  function konsole(c) {
    var S = c.S, L = S.last;
    var stats = '<div class="qc-stats qc-stats-4"><div><span>' + c.tx('kpi_chats') + '</span><b>' + S.kpi.chats + '</b></div>' +
      '<div><span>' + c.tx('kpi_ai') + '</span><b>' + Math.round(S.kpi.ai / S.kpi.chats * 100) + '%</b></div>' +
      '<div><span>' + c.tx('kpi_hand') + '</span><b>' + S.kpi.hand + '</b></div>' +
      '<div><span>' + c.tx('kpi_book') + '</span><b>' + S.books.length + '</b></div></div>';

    var brain = '<div class="dk-card ag-brain"><h4><i class="bi bi-diagram-3"></i> ' + c.tx('reasoning') + '</h4>';
    if (!L) brain += '<p class="dk-empty">' + c.tx('wait_msg') + '</p>';
    else {
      var pct = Math.round(L.conf * 100);
      brain += '<div class="ag-q' + c.fresh('q' + L.id) + '"><small>' + c.tx('last_msg') + '</small><p>“' + c.esc(L.text) + '”</p></div>' +
        '<div class="ag-row"><span>' + c.tx('intent') + '</span><b class="ag-intent ' + (L.intent === 'unknown' ? 'is-low' : '') + '">' + c.tx('i_' + L.intent) + '</b></div>' +
        '<div class="ag-row"><span>' + c.tx('confidence') + '</span><div class="dk-bar ' + (pct < 50 ? 'bad' : 'ok') + '"><i style="--w:' + pct + '%"></i></div><b>' + pct + '%</b></div>' +
        '<p class="dk-muted ag-tl">' + c.tx('tools') + '</p>' +
        (L.tools.length ? '<ol class="ag-log">' + L.tools.map(function (t, i) {
          return '<li class="' + c.fresh('tl' + L.id + i).trim() + '"><code>' + t.fn + '(' + c.esc(JSON.stringify(t.args)) + ')</code><span>→ <code>' + c.esc(JSON.stringify(t.out)) + '</code></span><small>' + t.ms + ' ms</small></li>';
        }).join('') + '</ol>' : '<p class="dk-muted">' + c.tx('no_tools') + '</p>') +
        '<p class="dk-muted ag-ms"><i class="bi bi-lightning-charge"></i> ' + c.tx('reply_ms', { n: L.ms }) + '</p>';
    }
    brain += '</div>';

    var q = '<div class="dk-card"><h4><i class="bi bi-headset"></i> ' + c.tx('queue') + '<small>' + S.queue.filter(function (x) { return x.st === 'waiting'; }).length + '</small></h4>' +
      (S.queue.length ? '<ul class="ag-queue">' + S.queue.map(function (x) {
        return '<li class="' + c.fresh('qu' + x.id + x.st).trim() + '"><div><b>' + c.tx('you') + '</b><small>' + c.esc(x.text) + '</small></div>' +
          (x.st === 'waiting' ? '<button type="button" class="dk-btn sm" data-act="take" data-v="' + x.id + '">' + c.tx('take') + '</button>' : '<span class="dk-st ok">' + c.tx('taken') + '</span>') + '</li>';
      }).join('') + '</ul>' : '<p class="dk-empty">' + c.tx('queue_empty') + '</p>') +
      (S.staffOn ? '<p class="dk-muted">' + c.tx('reply_with') + '</p><div class="ag-replies">' + ['sr1', 'sr2'].map(function (k) {
        return '<button type="button" class="dk-btn ghost sm" data-act="sreply" data-v="' + k + '">' + c.tx(k) + '</button>';
      }).join('') + '<button type="button" class="dk-btn sm dark" data-act="handback"><i class="bi bi-robot"></i> ' + c.tx('handback') + '</button></div>' : '') + '</div>';

    var b = '<div class="dk-card"><h4><i class="bi bi-calendar3"></i> ' + c.tx('bookings') + '<small>' + c.tx('tomorrow') + '</small></h4><table class="dk-table"><thead><tr><th>' + c.tx('b_time') + '</th><th>' + c.tx('b_name') + '</th><th>' + c.tx('b_code') + '</th></tr></thead><tbody>' +
      S.books.slice().sort(function (a, z) { return a.t < z.t ? -1 : 1; }).map(function (x) {
        return '<tr class="' + (x.me ? 'ev-me ' : '') + c.fresh('bk' + x.code).trim() + '"><td>' + x.t + '</td><td>' + (x.me ? c.tx('you') : c.esc(x.n)) + '</td><td><code>' + x.code + '</code></td></tr>';
      }).join('') + '</tbody></table></div>';

    c.console.innerHTML = stats + '<div class="dk-grid2 ag-grid">' + brain + '<div class="ag-col">' + q + b + '</div></div>' +
      '<p class="dk-muted ag-note"><i class="bi bi-info-circle"></i> ' + c.tx('scripted_note') + '</p>';
  }

  function render(c) { phone(c); konsole(c); }

  function classify(text) {
    for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(text)) return RULES[i][0];
    return 'unknown';
  }
  function itemOf(text) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i][1].test(text)) return ITEMS[i][0];
    return 'choc';
  }
  function rnd(a, b) { return Math.round(a + Math.random() * (b - a)); }

  function answer(c, intent, text, quick) {
    var S = c.S, tools = [], out = [];
    if (intent === 'price') {
      tools.push({ fn: 'list_products', args: { shop: 'mali' }, out: Object.keys(PROD).map(function (k) { return { id: k, price: PROD[k].p }; }), ms: rnd(40, 90) });
      out.push({ who: 'bot', k: 'r_price', kind: 'products' });
      c.tick(1);
    } else if (intent === 'stock') {
      var it = itemOf(text), n = S.stock[it];
      tools.push({ fn: 'check_stock', args: { item: it }, out: { left: n }, ms: rnd(60, 140) });
      out.push({ who: 'bot', k: n ? 'r_stock_ok' : 'r_stock_out', vars: { item: it, n: n } });
      c.tick(2);
    } else if (intent === 'book') {
      tools.push({ fn: 'get_free_slots', args: { day: 'tomorrow' }, out: SLOTS.filter(function (t) { return S.taken.indexOf(t) < 0; }), ms: rnd(50, 110) });
      out.push({ who: 'bot', k: 'r_book', kind: 'slots' });
    } else if (intent === 'hours') {
      out.push({ who: 'bot', k: 'r_hours' });
    } else if (intent === 'loc') {
      out.push({ who: 'bot', k: 'r_loc', kind: 'map' });
    } else if (intent === 'human') {
      tools.push({ fn: 'handoff_to_staff', args: { reason: 'customer_request' }, out: { queued: true }, ms: rnd(20, 60) });
      S.queue.push({ id: 'h' + S.msgs.length, text: text, st: 'waiting' });
      S.kpi.hand += 1;
      out.push({ who: 'bot', k: 'r_human' });
      c.nudge('staff');
    } else {
      out.push({ who: 'bot', k: 'r_fallback' });
    }
    var conf = intent === 'unknown' ? rnd(18, 38) / 100 : quick ? rnd(95, 99) / 100 : rnd(82, 96) / 100;
    S.last = { id: S.msgs.length, text: text, intent: intent, conf: conf, tools: tools, ms: rnd(600, 1400) };
    return out;
  }

  function ask(c, text, quick) {
    var S = c.S;
    text = String(text || '').trim();
    if (!text || S.typing) return false;
    S.msgs.push({ who: 'me', text: text });
    S.kpi.chats += 1;
    if (S.staffOn) { S.draft = ''; return; }
    S.typing = true; S.draft = '';
    clearTimeout(timer);
    timer = setTimeout(function () {
      var intent = quick || classify(text);
      var out = answer(c, intent, text, !!quick);
      if (intent !== 'human') S.kpi.ai += 1;
      S.typing = false;
      Array.prototype.push.apply(S.msgs, out);
      c.save(); c.render();
    }, c.reduce ? 150 : 900);
  }

  var ctx = KCDemo.create({
    key: 'agent',
    hints: {
      1: ['[data-act="quick"][data-v="price"]'],
      2: ['[data-act="quick"][data-v="stock"]'],
      3: ['.ag-slot', '[data-act="quick"][data-v="book"]'],
      4: ['[data-act="sreply"]', '[data-act="take"]', '[data-act="quick"][data-v="human"]']
    },
    seed: seed,
    render: render,
    onReset: function () { clearTimeout(timer); },
    actions: {
      quick: function (c, v) { return ask(c, c.t('qr_' + v), v); },
      send: function (c, fd) { return ask(c, fd.get('q'), false); },
      slot: function (c, v) {
        var S = c.S;
        if (S.taken.indexOf(v) >= 0) return false;
        S.msgs.forEach(function (m) { if (m.kind === 'slots') m.used = 1; });
        S.taken.push(v);
        var code = 'MB-' + (2042 + S.books.length);
        S.books.push({ t: v, n: '', code: code, me: 1 });
        S.msgs.push({ who: 'me', text: c.t('tomorrow') + ' ' + v });
        S.msgs.push({ who: 'bot', k: 'r_booked', kind: 'booked', vars: { t: v, code: code } });
        S.last = { id: S.msgs.length, text: c.t('tomorrow') + ' ' + v, intent: 'book', conf: 0.99, tools: [{ fn: 'create_booking', args: { day: 'tomorrow', time: v }, out: { code: code }, ms: rnd(80, 160) }], ms: rnd(500, 900) };
        c.tick(3); c.nudge('staff');
      },
      take: function (c, v) {
        c.S.queue.forEach(function (x) { if (x.id === v) x.st = 'taken'; });
        c.S.staffOn = true;
      },
      sreply: function (c, v) {
        c.S.msgs.push({ who: 'staff', k: v });
        c.tick(4); c.nudge('phone');
      },
      handback: function (c) {
        c.S.staffOn = false;
        c.S.queue = c.S.queue.filter(function (x) { return x.st === 'waiting'; });
      }
    }
  });

  // a reply cut off by a reload is dropped, not left "typing" forever
  if (ctx && ctx.S.typing) { ctx.S.typing = false; ctx.save(); }
})();
