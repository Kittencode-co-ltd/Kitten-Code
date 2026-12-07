/**
 * KITTEN CODE demo — e-Tax invoice & PromptPay billing (demo/e-tax.html).
 * One wide screen: build a document, take it from quotation to invoice to paid,
 * then a simulated e-Tax send. Sample data only; nothing goes to the Revenue Department.
 */
(function () {
  'use strict';

  var CAT = { web: 25000, care: 3500, host: 4800, train: 8000 };
  var CUST = {
    c1: { n: 'Siam Fresh Co., Ltd.', tax: '0105559012345', hq: 1 },
    c2: { n: 'Nara Clinic Co., Ltd.', tax: '0505561004321', hq: 1 },
    c3: { n: 'Lanna Craft Studio', tax: '3509900123456', hq: 0 }
  };
  var STEPS = ['sign', 'xml', 'rd', 'mail'];
  var timer = null;

  function seed() {
    return {
      cust: 'c1', items: [{ k: 'web', q: 1 }, { k: 'care', q: 3 }], wht: true,
      stage: 0, qr: false, send: -1, seq: 12,
      docs: [
        { no: '0011', cust: 'c2', total: 14980, st: 'etax' },
        { no: '0010', cust: 'c3', total: 8560, st: 'paid' },
        { no: '0009', cust: 'c1', total: 30495, st: 'iv' }
      ]
    };
  }

  function sums(S) {
    var sub = S.items.reduce(function (a, it) { return a + CAT[it.k] * it.q; }, 0);
    var vat = Math.round(sub * 7) / 100;
    var wht = S.wht ? Math.round(sub * 3) / 100 : 0;
    return { sub: sub, vat: vat, grand: sub + vat, wht: wht, net: sub + vat - wht };
  }
  function year() { return new Date().getFullYear(); }
  function docNo(S, pre) { return pre + '-' + year() + '-' + String(S.seq).padStart(4, '0'); }
  function today() { var d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }
  function due() { var d = new Date(Date.now() + 15 * 864e5); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }

  function render(c) {
    var S = c.S, t = sums(S), cu = CUST[S.cust], b2 = function (n) { return c.baht(n, 2); };
    var locked = S.stage > 0;

    // progress
    var stepKeys = ['qt', 'iv', 'paid', 'etax'];
    var prog = '<ol class="et-steps">' + stepKeys.map(function (k, i) {
      var st = S.stage > i ? 'is-done' : (S.stage === i ? 'is-now' : '');
      return '<li class="' + st + '"><span>' + (S.stage > i ? '<i class="bi bi-check-lg"></i>' : i + 1) + '</span>' + c.tx('step_' + k) + '</li>';
    }).join('') + '</ol>';

    // builder
    var builder = '<div class="dk-card et-build"><h4>' + c.tx('builder') + (locked ? '<small><i class="bi bi-lock"></i></small>' : '') + '</h4>' +
      '<label class="dk-field">' + c.tx('customer') + '<select class="dk-select" data-act-change="cust"' + (locked ? ' disabled' : '') + '>' +
      Object.keys(CUST).map(function (k) { return '<option value="' + k + '"' + (S.cust === k ? ' selected' : '') + '>' + c.esc(CUST[k].n) + '</option>'; }).join('') + '</select></label>' +
      '<p class="dk-muted">' + c.tx('add_item') + '</p><div class="et-cat">' + Object.keys(CAT).map(function (k) {
        return '<button type="button" class="et-chip" data-act="add" data-v="' + k + '"' + (locked ? ' disabled' : '') + '><b>' + c.tx('it_' + k) + '</b><small>' + c.baht(CAT[k]) + '</small></button>';
      }).join('') + '</div>' +
      (S.items.length ? '<table class="dk-table et-lines"><tbody>' + S.items.map(function (it, i) {
        return '<tr class="' + c.fresh('ln' + it.k).trim() + '"><td>' + c.tx('it_' + it.k) + '</td><td class="r"><div class="qa-party sm">' +
          '<button type="button" data-act="qty" data-v="' + i + ':-1" aria-label="-"' + (locked ? ' disabled' : '') + '><i class="bi bi-dash"></i></button><b>' + it.q + '</b>' +
          '<button type="button" data-act="qty" data-v="' + i + ':1" aria-label="+"' + (locked ? ' disabled' : '') + '><i class="bi bi-plus"></i></button></div></td><td class="r">' + c.baht(CAT[it.k] * it.q) + '</td></tr>';
      }).join('') + '</tbody></table>' : '<p class="dk-empty">' + c.tx('empty_items') + '</p>') +
      '<label class="et-toggle"><input type="checkbox" data-act="wht"' + (S.wht ? ' checked' : '') + (locked ? ' disabled' : '') + '><span></span>' + c.tx('wht_toggle') + '</label>' +
      (locked && S.stage < 4 ? '<p class="dk-muted et-lock"><i class="bi bi-lock"></i> ' + c.tx('locked') + '</p>' : '') +
      '<div class="et-actions">' + action(c, S) + '</div></div>';

    // paper
    var title = S.stage >= 3 ? 'doc_re' : S.stage === 2 ? 'doc_iv' : 'doc_qt';
    var pre = S.stage >= 3 ? 'RE' : S.stage === 2 ? 'IV' : 'QT';
    var paper = '<div class="et-paper' + (S.stage >= 3 ? ' is-paid' : '') + '" data-stage="' + S.stage + '">' +
      '<div class="et-ph"><div><b class="et-seller">' + c.tx('seller') + '</b><small>' + c.tx('seller_addr') + '<br>' + c.tx('tax_id') + ' 0105500000000 · ' + c.tx('branch_hq') + '</small></div>' +
      '<div class="et-dt"><h3 class="' + c.fresh('t' + title).trim() + '">' + c.tx(title) + '</h3><small>' + c.tx('doc_no') + ' <b>' + docNo(S, pre) + '</b><br>' + c.tx('date') + ' ' + today() + (S.stage === 2 ? '<br>' + c.tx('due') + ' ' + due() : '') + '</small></div></div>' +
      '<div class="et-buyer"><small>' + c.tx('buyer') + '</small><b>' + c.esc(cu.n) + '</b><small>' + c.tx('tax_id') + ' ' + cu.tax + ' · ' + (cu.hq ? c.tx('branch_hq') : c.tx('person')) + '</small></div>' +
      '<table class="et-items"><thead><tr><th>#</th><th>' + c.tx('items') + '</th><th class="r">' + c.tx('qty') + '</th><th class="r">' + c.tx('unit_price') + '</th><th class="r">' + c.tx('amount') + '</th></tr></thead><tbody>' +
      (S.items.length ? S.items.map(function (it, i) { return '<tr><td>' + (i + 1) + '</td><td>' + c.tx('it_' + it.k) + '</td><td class="r">' + it.q + '</td><td class="r">' + b2(CAT[it.k]) + '</td><td class="r">' + b2(CAT[it.k] * it.q) + '</td></tr>'; }).join('') : '<tr><td colspan="5" class="dk-muted">—</td></tr>') +
      '</tbody></table>' +
      '<div class="et-foot"><div class="et-pay">' + payBox(c, S, t) + '</div><dl class="et-sum">' +
      '<div><dt>' + c.tx('subtotal') + '</dt><dd>' + b2(t.sub) + '</dd></div>' +
      '<div><dt>' + c.tx('vat') + '</dt><dd>' + b2(t.vat) + '</dd></div>' +
      '<div class="is-grand"><dt>' + c.tx('grand') + '</dt><dd>' + b2(t.grand) + '</dd></div>' +
      (S.wht ? '<div><dt>' + c.tx('wht') + '</dt><dd>−' + b2(t.wht) + '</dd></div><div class="is-net"><dt>' + c.tx('net') + '</dt><dd>' + b2(t.net) + '</dd></div>' : '') +
      '</dl></div>' +
      (S.stage >= 3 ? '<span class="et-stamp' + c.fresh('stamp' + S.seq) + '" aria-hidden="true">' + c.tx('paid_stamp') + '</span>' : '') +
      (S.stage >= 4 ? '<span class="et-etag' + c.fresh('etag' + S.seq) + '"><i class="bi bi-patch-check-fill"></i> e-Tax Invoice</span>' : '') +
      '</div>';

    // send pipeline
    var pipe = '';
    if (S.send >= 0 || S.stage >= 4) {
      var at = S.stage >= 4 ? STEPS.length : S.send;
      pipe = '<div class="dk-card et-pipe"><h4>' + c.tx(S.stage >= 4 ? 'step_etax' : 'sending') + '</h4><ol>' + STEPS.map(function (k, i) {
        var st = at > i ? 'is-done' : at === i ? 'is-now' : '';
        return '<li class="' + st + '"><span>' + (at > i ? '<i class="bi bi-check-lg"></i>' : at === i ? '<i class="bi bi-arrow-repeat"></i>' : '') + '</span>' + c.tx('s_' + k) + '</li>';
      }).join('') + '</ol><p class="dk-muted"><i class="bi bi-info-circle"></i> ' + c.tx('sim_note') + '</p></div>';
    }

    // register
    var reg = '<div class="dk-card"><h4>' + c.tx('register') + '</h4><div class="dk-scroll"><table class="dk-table"><thead><tr><th>' + c.tx('doc_no') + '</th><th>' + c.tx('customer') + '</th><th class="r">' + c.tx('net') + '</th><th>' + c.tx('status') + '</th></tr></thead><tbody>' +
      S.docs.map(function (d) {
        var cls = { qt: 'info', iv: 'warn', paid: 'ok', etax: 'acc' }[d.st];
        return '<tr class="' + c.fresh('dg' + d.no + d.st).trim() + '"><td>' + d.no + '</td><td>' + c.esc(CUST[d.cust].n) + '</td><td class="r">' + c.baht(d.total, 2) + '</td><td><span class="dk-st ' + cls + '">' + c.tx('ds_' + d.st) + '</span></td></tr>';
      }).join('') + '</tbody></table></div></div>';

    c.console.innerHTML = prog + '<div class="et-grid"><div class="et-left">' + builder + pipe + '</div><div class="et-right">' + paper + reg + '</div></div>';
  }

  function payBox(c, S, t) {
    if (S.stage === 2 && S.qr) return '<div class="et-qr' + c.fresh('qr' + S.seq) + '">' + c.fakeQR('pp' + S.seq + t.net, 'PromptPay') + '<div><b>PromptPay</b><small>' + c.tx('pay_title') + '</small><b class="et-amt">' + c.baht(t.net, 2) + '</b><small class="dk-muted">' + c.tx('pay_note') + '</small></div></div>';
    if (S.stage >= 3) return '<p class="et-paid-note' + c.fresh('pn' + S.seq) + '"><i class="bi bi-check-circle-fill"></i> ' + c.tx('paid_on', { d: today() }) + '</p>';
    return '';
  }

  function action(c, S) {
    var none = !S.items.length;
    if (S.stage === 0) return '<button type="button" class="dk-btn" data-act="saveqt"' + (none ? ' disabled' : '') + '><i class="bi bi-file-earmark-text"></i> ' + c.tx('save_qt') + '</button>';
    if (S.stage === 1) return '<button type="button" class="dk-btn" data-act="toinv"><i class="bi bi-arrow-right-circle"></i> ' + c.tx('to_invoice') + '</button>';
    if (S.stage === 2) return (S.qr ? '' : '<button type="button" class="dk-btn ghost" data-act="qr"><i class="bi bi-qr-code"></i> ' + c.tx('show_qr') + '</button>') +
      '<button type="button" class="dk-btn ok" data-act="paid"><i class="bi bi-cash-coin"></i> ' + c.tx('mark_paid') + '</button>';
    if (S.stage === 3) return '<button type="button" class="dk-btn" data-act="send"' + (S.send >= 0 ? ' disabled' : '') + '><i class="bi bi-send-check"></i> ' + c.tx('send_etax') + '</button>';
    return '<button type="button" class="dk-btn ghost" data-act="newdoc"><i class="bi bi-plus-lg"></i> ' + c.tx('new_doc') + '</button>';
  }

  function setDoc(S, st) {
    var t = sums(S), no = String(S.seq).padStart(4, '0');
    var d = S.docs.filter(function (x) { return x.no === no; })[0];
    if (!d) { d = { no: no, cust: S.cust, total: 0, st: st }; S.docs.unshift(d); }
    d.total = t.net; d.st = st; d.cust = S.cust;
  }

  function stopTimer() { if (timer) { clearTimeout(timer); timer = null; } }
  function runSend(c) {
    stopTimer();
    var step = function () {
      c.S.send += 1;
      if (c.S.send >= STEPS.length) {
        c.S.send = -1; c.S.stage = 4; setDoc(c.S, 'etax'); c.tick(4);
        c.save(); c.render(); timer = null; return;
      }
      c.save(); c.render();
      timer = setTimeout(step, c.reduce ? 200 : 900);
    };
    timer = setTimeout(step, c.reduce ? 200 : 900);
  }

  var ctx = KCDemo.create({
    key: 'etax',
    hints: {
      1: ['[data-act="saveqt"]', '[data-act="newdoc"]'],
      2: ['[data-act="toinv"]', '[data-act="saveqt"]', '[data-act="newdoc"]'],
      3: ['[data-act="paid"]', '[data-act="toinv"]', '[data-act="saveqt"]', '[data-act="newdoc"]'],
      4: ['[data-act="send"]', '[data-act="paid"]', '[data-act="toinv"]', '[data-act="saveqt"]', '[data-act="newdoc"]']
    },
    seed: seed,
    render: render,
    onReset: function () { stopTimer(); },
    actions: {
      cust: function (c, v) { c.S.cust = v; },
      add: function (c, v) {
        var it = c.S.items.filter(function (x) { return x.k === v; })[0];
        if (it) it.q = Math.min(24, it.q + 1); else c.S.items.push({ k: v, q: 1 });
      },
      qty: function (c, v) {
        var p = v.split(':'), i = Number(p[0]), it = c.S.items[i];
        if (!it) return;
        it.q += Number(p[1]);
        if (it.q <= 0) c.S.items.splice(i, 1);
      },
      wht: function (c, v, el) { c.S.wht = el.checked; },
      saveqt: function (c) { if (!c.S.items.length) return false; c.S.stage = 1; setDoc(c.S, 'qt'); c.tick(1); },
      toinv: function (c) { c.S.stage = 2; c.S.qr = true; setDoc(c.S, 'iv'); c.tick(2); },
      qr: function (c) { c.S.qr = true; },
      paid: function (c) { c.S.stage = 3; c.S.qr = false; setDoc(c.S, 'paid'); c.tick(3); },
      send: function (c) { if (c.S.send >= 0) return false; c.S.send = 0; runSend(c); },
      newdoc: function (c) {
        stopTimer();
        c.S.seq += 1; c.S.stage = 0; c.S.send = -1; c.S.qr = false;
        c.S.items = [{ k: 'host', q: 1 }];
        c.S.cust = ['c1', 'c2', 'c3'][c.S.seq % 3];
      }
    }
  });

  // a send that was cut off by a page reload carries on
  if (ctx && ctx.S.send >= 0) runSend(ctx);
})();
