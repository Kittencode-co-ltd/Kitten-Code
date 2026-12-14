'use client';
// Live demo: restaurant queue & scan-to-order (demo/qr-ordering.html, was assets/js/demo/qr-ordering.js).
// Two screens share one state: the guest's phone (menu, cart, order tracker, PromptPay QR, queue ticket)
// and the staff screen (kitchen columns, front queue, today's numbers). Everything is sample data kept in
// this browser's localStorage; nothing leaves the page. Text comes from assets/i18n/<lang>.json (demo.qr.*).
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ElementType, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useI18n } from '../i18n';
import { kids } from './kit';
import type { Translate } from '../i18n';

type Dish = 'plate' | 'bowl' | 'glass';
/** id, category, price, dish style, two colours */
type MenuRow = [id: string, cat: string, price: number, dish: Dish, c1: string, c2: string];
type Order = { id: string; table: string; items: [id: string, qty: number][]; status: string; t: number; note?: string };
type QueueTicket = { no: number; size: number; status: string; t: number };
type QrState = {
  mode: string; view: string; cat: string; tab: string;
  cart: Record<string, number>; note: string; party: number; seq: number; qseq: number;
  orders: Order[]; mine: string[]; queue: QueueTicket[]; myQ: number | null;
  stats: { orders: number; sales: number }; paid: boolean; done: Record<string, number>;
};
type Which = 'app' | 'con' | 'all';
type QrUi = { draw(which: Which): void; missions(n: number): void; nudge(side: string): void; bump(sel: string): void };
type QrModel = {
  readonly S: QrState;
  app(): ReactNode;
  con(): ReactNode;
  act(a: string | null, v: string | null, el: Element): void;
  world(): void;
  note(v: string): void;
  reset(): void;
};

var KEY = 'kc-demo-qr-v1';
var reduce = function () { return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
function replay(el: Element | null, cls: string) { if (!el) return; el.classList.remove(cls); void (el as HTMLElement).offsetWidth; el.classList.add(cls); }

// the demo's data and screens; ui = { draw(which), missions(justDone), nudge(side), bump(sel) }
function makeQr(tr: Translate, ui: QrUi): QrModel {
  // menu: id, category, price, dish style (plate | bowl | glass), two colours
  var MENU: MenuRow[] = [['kaprao', 'main', 80, 'plate', '#5e7d2a', '#f5c13d'], ['padthai', 'main', 90, 'plate', '#d98a3a', '#e8604c'], ['crab', 'main', 120, 'plate', '#e9b949', '#f08a5d'], ['tomyum', 'soup', 150, 'bowl', '#e0582c', '#f6a04d'], ['somtam', 'soup', 60, 'plate', '#9cc24a', '#d94b3d'], ['tea', 'drink', 45, 'glass', '#e8893a', '#f4e3c9'], ['coffee', 'drink', 50, 'glass', '#6b4430', '#e9dccb'], ['mango', 'dessert', 90, 'plate', '#f6c343', '#f7f1e3']];
  var BY_ID: Record<string, MenuRow> = {};
  MENU.forEach(function (m) {
    BY_ID[m[0]] = m;
  });
  var CATS = ['all', 'main', 'soup', 'drink', 'dessert'];
  function now() {
    return Date.now();
  }
  function seed(): QrState {
    var t = now();
    return {
      mode: 'order',
      view: 'menu',
      cat: 'all',
      tab: 'kitchen',
      cart: {},
      note: '',
      party: 2,
      seq: 41,
      qseq: 24,
      orders: [{
        id: 'A039',
        table: '3',
        items: [['tomyum', 1], ['crab', 1], ['tea', 2]],
        status: 'cooking',
        t: t - 6 * 60000
      }, {
        id: 'A040',
        table: '12',
        items: [['padthai', 2], ['coffee', 1]],
        status: 'new',
        t: t - 2 * 60000
      }],
      mine: [],
      queue: [{
        no: 21,
        size: 4,
        status: 'waiting',
        t: t - 14 * 60000
      }, {
        no: 22,
        size: 2,
        status: 'waiting',
        t: t - 9 * 60000
      }, {
        no: 23,
        size: 3,
        status: 'waiting',
        t: t - 3 * 60000
      }],
      myQ: null,
      stats: {
        orders: 38,
        sales: 9640
      },
      paid: false,
      done: {}
    };
  }
  var S: QrState;
  try {
    S = JSON.parse(localStorage.getItem(KEY) || 'null') || seed();
  } catch (e) {
    S = seed();
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  // ---- text
  function t(k: string, vars?: Record<string, string | number>): string {
    var v: unknown = tr('demo.qr.' + k);
    if (typeof v !== 'string') v = k;
    var out = v as string;
    if (vars) Object.keys(vars).forEach(function (n) {
      out = out.replace('{' + n + '}', String(vars[n]));
    });
    return out;
  }
  function baht(n: number) {
    return '฿' + Number(n).toLocaleString('en-US');
  }
  function dish(id: string, size?: string) {
    var m = BY_ID[id];
    return <span className={`qd-dish qd-dish-${m[3]}${size ? " " + size : ""}`} style={{
      "--c1": `${m[4]}`,
      "--c2": `${m[5]}`
    }} aria-hidden="true" />;
  }
  function name(id: string) {
    return t('menu.' + id);
  }
  function ago(ts: number) {
    var m = Math.floor((now() - ts) / 60000);
    return m < 1 ? t('just_now') : t('min_ago', {
      m: m
    });
  }
  function cartCount() {
    var n = 0;
    for (var k in S.cart) n += S.cart[k];
    return n;
  }
  function cartTotal() {
    var n = 0;
    for (var k in S.cart) n += S.cart[k] * BY_ID[k][2];
    return n;
  }
  function orderTotal(o: Order) {
    return o.items.reduce(function (a: number, it) {
      return a + BY_ID[it[0]][2] * it[1];
    }, 0);
  }
  function myOrders() {
    return S.orders.filter(function (o) {
      return S.mine.indexOf(o.id) !== -1;
    });
  }
  function myLatest() {
    var m = myOrders();
    return m[m.length - 1];
  }
  function myBill() {
    return myOrders().reduce(function (a: number, o) {
      return a + orderTotal(o);
    }, 0);
  }

  // ---- missions
  function tick(n: number) {
    if (S.done[n]) return;
    S.done[n] = 1;
    ui.missions(n);
  }

  // ---- PromptPay-style sample QR (random pattern, not a payable code)
  function fakeQR(seedStr: string) {
    var N = 29,
      cell = 4,
      h = 0;
    for (var i = 0; i < seedStr.length; i++) h = h * 31 + seedStr.charCodeAt(i) >>> 0;
    function rnd() {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      return (h >>> 0) % 1000 / 1000;
    }
    function finder(x: number, y: number) {
      return <><rect x={x * cell} y={y * cell} width={7 * cell} height={7 * cell} fill="#111" /><rect x={(x + 1) * cell} y={(y + 1) * cell} width={5 * cell} height={5 * cell} fill="#fff" /><rect x={(x + 2) * cell} y={(y + 2) * cell} width={3 * cell} height={3 * cell} fill="#111" /></>;
    }
    var out: ReactNode[] = [];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var inF = x < 8 && y < 8 || x > N - 9 && y < 8 || x < 8 && y > N - 9;
      if (!inF && rnd() > 0.52) out.push(<rect key={x + '-' + y} x={x * cell} y={y * cell} width={cell} height={cell} fill="#111" />);
    }
    return <svg viewBox={`0 0 ${N * cell} ${N * cell}`} className="qd-qr" role="img" aria-label={t('pay_mock')}><rect width="100%" height="100%" fill="#fff" />{out}{finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}</svg>;
  }

  // ---------------------------------------------------------------- phone
  function phoneHead() {
    return <header className="qa-head"><div className="qa-shop"><span className="qa-logo" aria-hidden="true"><i className="bi bi-shop" /></span><div><strong>{t('shop')}</strong><small>{S.mode === 'order' ? t('table') : t('queue')}</small></div></div><div className="qa-seg" role="tablist"><button type="button" role="tab" data-act="mode" data-v="order" aria-selected={S.mode === 'order'}>{t('mode_order')}</button><button type="button" role="tab" data-act="mode" data-v="queue" aria-selected={S.mode === 'queue'}>{t('mode_queue')}</button></div></header>;
  }
  function viewMenu() {
    var chips = kids(CATS.map(function (c) {
      return <button type="button" className={`qa-chip${S.cat === c ? " is-on" : ""}`} data-act="cat" data-v={c}>{t('cat_' + c)}</button>;
    }));
    var list = kids(MENU.filter(function (m) {
      return S.cat === 'all' || m[1] === S.cat;
    }).map(function (m, i) {
      var q = S.cart[m[0]] || 0;
      var ctl = q ? <div className="qa-step"><button type="button" data-act="dec" data-v={m[0]} aria-label="-"><i className="bi bi-dash" /></button><b>{q}</b><button type="button" data-act="inc" data-v={m[0]} aria-label="+"><i className="bi bi-plus" /></button></div> : <button type="button" className="qa-add" data-act="inc" data-v={m[0]} aria-label={name(m[0])}><i className="bi bi-plus-lg" /></button>;
      return <li className="qa-item" style={{
        "--i": `${i}`
      }}>{dish(m[0])}<div className="qa-item-txt"><span>{name(m[0])}</span><b>{baht(m[2])}</b></div>{ctl}</li>;
    }));
    var n = cartCount();
    var bar = n ? <button type="button" className="qa-cartbar" data-act="view" data-v="cart"><span className="qa-count">{n}</span><span>{t('view_cart')}</span><b>{baht(cartTotal())}</b></button> : "";
    var track = myLatest() ? <button type="button" className="qa-track" data-act="view" data-v="status"><i className="bi bi-receipt" />{" "}{t('order_no')}{" "}{myLatest().id}{" · "}{t('st_' + statusKey(myLatest().status))}{" "}<i className="bi bi-chevron-right" /></button> : "";
    return <><div className="qa-chips">{chips}</div>{track}<ul className="qa-menu">{list}</ul>{bar}</>;
  }
  function viewCart() {
    var ids = Object.keys(S.cart);
    var rows = ids.length ? kids(ids.map(function (id) {
      return <li>{dish(id, 'sm')}<span>{name(id)}</span><div className="qa-step"><button type="button" data-act="dec" data-v={id} aria-label="-"><i className="bi bi-dash" /></button><b>{S.cart[id]}</b><button type="button" data-act="inc" data-v={id} aria-label="+"><i className="bi bi-plus" /></button></div><em>{baht(S.cart[id] * BY_ID[id][2])}</em></li>;
    })) : <li className="qa-empty">{t('empty')}</li>;
    return <div className="qa-sheet"><div className="qa-sheet-head"><button type="button" className="qa-back" data-act="view" data-v="menu" aria-label={t('close')}><i className="bi bi-arrow-left" /></button><h3>{t('cart_title')}</h3><span>{t('table')}</span></div><ul className="qa-lines">{rows}</ul><textarea className="qa-note" rows={2} data-note="" placeholder={t('note_ph')} defaultValue={S.note} /><div className="qa-total"><span>{t('total')}</span><b>{baht(cartTotal())}</b></div><button type="button" className="qa-primary" data-act="send" disabled={!ids.length}><i className="bi bi-send" />{" "}{t('send')}</button></div>;
  }
  function statusKey(s: string) {
    return s === 'new' ? 'sent' : s;
  }
  function viewStatus() {
    var o = myLatest();
    if (!o) {
      S.view = 'menu';
      return viewMenu();
    }
    var steps = ['new', 'cooking', 'ready', 'served'];
    var at = steps.indexOf(o.status);
    var track = kids(steps.map(function (s, i) {
      return <li className={i < at ? "is-done" : i === at ? "is-now" : ""}><span className="qa-dot"><i className="bi bi-check" /></span>{t('st_' + statusKey(s))}</li>;
    }));
    var lines = kids(o.items.map(function (it) {
      return <li>{dish(it[0], 'sm')}<span>{name(it[0])}</span><em>×{it[1]}</em></li>;
    }));
    var pay = S.paid ? <p className="qa-paid"><i className="bi bi-check-circle-fill" />{" "}{t('paid')}</p> : <button type="button" className="qa-primary qa-pp" data-act="view" data-v="pay"><i className="bi bi-qr-code" />{" "}{t('pay')}{" · "}{baht(myBill())}</button>;
    return <div className="qa-status"><p className="qa-ono">{t('order_no')}{" "}<b>{o.id}</b>{" · "}{t('table')}</p><ol className="qa-steps" style={{
        "--at": `${at}`
      }}>{track}</ol><ul className="qa-lines qa-lines-ro">{lines}</ul>{o.note ? <p className="qa-onote"><i className="bi bi-chat-left-text" />{" "}{o.note}</p> : ""}{pay}<button type="button" className="qa-ghost" data-act="view" data-v="menu"><i className="bi bi-plus-lg" />{" "}{t('order_more')}</button></div>;
  }
  function viewPay() {
    var id = (myLatest() || {
      id: 'A000'
    }).id;
    return <div className="qa-pay"><div className="qa-sheet-head"><button type="button" className="qa-back" data-act="view" data-v="status" aria-label={t('close')}><i className="bi bi-arrow-left" /></button><h3>{t('pay_title')}</h3><span /></div><div className="qa-ppcard"><p className="qa-pplogo">PromptPay</p>{fakeQR(id + myBill())}<p className="qa-amount">{baht(myBill())}</p><p className="qa-mock"><i className="bi bi-exclamation-triangle" />{" "}{t('pay_mock')}</p></div><button type="button" className="qa-primary" data-act="pay"><i className="bi bi-check2-circle" />{" "}{t('pay_sim')}</button></div>;
  }
  function viewQueue() {
    var waiting = S.queue.filter(function (q) {
      return q.status === 'waiting';
    });
    var mine = S.queue.filter(function (q) {
      return q.no === S.myQ;
    })[0];
    if (!mine) {
      return <div className="qa-q"><p className="qa-qnow"><b>{waiting.length}</b>{" "}{t('stat_waiting')}</p><p className="qa-qlabel">{t('q_party')}</p><div className="qa-party"><button type="button" data-act="party" data-v="-1" aria-label="-"><i className="bi bi-dash-lg" /></button><b>{S.party}</b><button type="button" data-act="party" data-v="1" aria-label="+"><i className="bi bi-plus-lg" /></button></div><button type="button" className="qa-primary" data-act="getq"><i className="bi bi-ticket-perforated" />{" "}{t('q_get')}</button></div>;
    }
    var ahead = waiting.filter(function (q) {
      return q.no < mine.no;
    }).length;
    var msg,
      cls = '';
    if (mine.status === 'waiting') msg = t('q_ahead', {
      n: ahead,
      m: ahead * 6 + 4
    });else if (mine.status === 'called') {
      msg = t('q_called');
      cls = ' is-called';
    } else {
      msg = t('q_seated');
      cls = ' is-seated';
    }
    return <div className="qa-q"><div className={`qa-ticket${cls}`}><p>{t('q_your')}</p><strong>Q-{String(mine.no).padStart(3, '0')}</strong><span>{mine.size}{" "}{t('guests')}</span><em>{msg}</em></div>{mine.status === 'seated' ? <button type="button" className="qa-ghost" data-act="qagain"><i className="bi bi-arrow-repeat" />{" "}{t('q_again')}</button> : ""}</div>;
  }
  function renderApp() {
    var body;
    if (S.mode === 'queue') body = viewQueue();else if (S.view === 'cart') body = viewCart();else if (S.view === 'status') body = viewStatus();else if (S.view === 'pay') body = viewPay();else body = viewMenu();
    return <>{phoneHead()}<div className={'qa-body qa-v-' + (S.mode === 'queue' ? 'queue' : S.view)}>{body}</div></>;
  }

  // ---------------------------------------------------------------- staff screen
  var seen: Record<string, 1> = {};
  function ticketHtml(o: Order) {
    var mine = S.mine.indexOf(o.id) !== -1;
    var next = ({
      'new': ['cooking', 'btn_start'],
      cooking: ['ready', 'btn_ready'],
      ready: ['served', 'btn_served']
    } as Record<string, [string, string]>)[o.status];
    var fresh = !seen[o.id + o.status];
    seen[o.id + o.status] = 1;
    return <li className={`qc-ticket${mine ? " is-mine" : ""}${fresh ? " is-fresh" : ""}`}><div className="qc-thead"><b>{t('table_n', {
            n: o.table
          })}</b><span>{o.id}</span><time>{ago(o.t)}</time></div>{mine ? <span className="qc-you">{t('you')}</span> : ""}<ul>{kids(o.items.map(function (it) {
          return <li><em>{it[1]}×</em>{" "}{name(it[0])}</li>;
        }))}</ul>{o.note ? <p className="qc-note"><i className="bi bi-chat-left-text" />{" "}{o.note}</p> : ""}{next ? <button type="button" data-act="adv" data-v={o.id} data-to={next[0]}>{t(next[1])}{" "}<i className="bi bi-arrow-right" /></button> : ""}</li>;
  }
  function renderConsole() {
    var waiting = S.queue.filter(function (q) {
      return q.status === 'waiting';
    }).length;
    var stats = <div className="qc-stats"><div><span>{t('stat_orders')}</span><b data-count={S.stats.orders}>{S.stats.orders}</b></div><div><span>{t('stat_sales')}</span><b>{baht(S.stats.sales)}</b></div><div><span>{t('stat_waiting')}</span><b>{waiting}</b></div></div>;
    var tabs = <div className="qc-tabs" role="tablist"><button type="button" role="tab" data-act="tab" data-v="kitchen" aria-selected={S.tab === 'kitchen'}><i className="bi bi-fire" />{" "}{t('kitchen')}{" "}<small>{S.orders.filter(function (o) {
            return o.status !== 'served';
          }).length}</small></button><button type="button" role="tab" data-act="tab" data-v="queue" aria-selected={S.tab === 'queue'}><i className="bi bi-people" />{" "}{t('queue')}{" "}<small>{waiting}</small></button></div>;
    var body;
    if (S.tab === 'kitchen') {
      body = <div className="qc-cols">{kids(['new', 'cooking', 'ready'].map(function (st) {
          var list = S.orders.filter(function (o) {
            return o.status === st;
          });
          return <section className={`qc-col qc-col-${st}`}><h4>{t('col_' + st)}{" "}<span>{list.length}</span></h4><ul>{kids(list.map(ticketHtml))}</ul></section>;
        }))}</div>;
    } else {
      var rows = kids(S.queue.filter(function (q) {
        return q.status !== 'seated';
      }).map(function (q) {
        var mine = q.no === S.myQ;
        var fresh = !seen['q' + q.no + q.status];
        seen['q' + q.no + q.status] = 1;
        return <li className={`qc-q qc-q-${q.status}${mine ? " is-mine" : ""}${fresh ? " is-fresh" : ""}`}><b>Q-{String(q.no).padStart(3, '0')}</b><span><i className="bi bi-person" />{" "}{q.size}{" "}{t('guests')}</span>{mine ? <span className="qc-you">{t('you')}</span> : ""}<time>{ago(q.t)}</time>{q.status === 'called' ? <button type="button" data-act="seat" data-v={q.no}>{t('seat')}</button> : <em>{t('waiting')}</em>}</li>;
      }));
      body = <div className="qc-queue"><button type="button" className="qc-call" data-act="call" disabled={!waiting}><i className="bi bi-megaphone" />{" "}{t('call_next')}</button><ul>{rows || <li className="qc-empty">{t('no_queue')}</li>}</ul></div>;
    }
    return <>{stats}{tabs}{body}</>;
  }

  // ---------------------------------------------------------------- actions
  function nextId() {
    S.seq += 1;
    return 'A' + String(S.seq).padStart(3, '0');
  }
  function act(a: string | null, v: string | null, el: Element) {
    switch (a) {
      case 'mode': S.mode = v || 'order'; if (v === 'order' && S.view === 'pay') S.view = 'status'; break;
      case 'cat': S.cat = v || 'all'; break;
      case 'view': S.view = v || 'menu'; break;
      case 'inc': if (!v) return; S.cart[v] = (S.cart[v] || 0) + 1; ui.draw('app'); ui.bump('.qa-cartbar'); save(); return;
      case 'dec': if (!v) return; S.cart[v] = (S.cart[v] || 0) - 1; if (S.cart[v] <= 0) delete S.cart[v]; break;
      case 'send':
        if (!cartCount()) return;
        var o: Order = { id: nextId(), table: '7', items: Object.keys(S.cart).map(function (k): [string, number] { return [k, S.cart[k]]; }), status: 'new', t: now(), note: S.note.trim() };
        S.orders.push(o); S.mine.push(o.id); S.cart = {}; S.note = ''; S.view = 'status'; S.paid = false;
        S.stats.orders += 1; S.tab = 'kitchen';
        tick(1);
        break;
      case 'adv':
        S.orders.forEach(function (o) { if (o.id === v) o.status = el.getAttribute('data-to') || o.status; });
        S.orders = S.orders.filter(function (o) { return o.status !== 'served' || S.mine.indexOf(o.id) !== -1; });
        tick(2);
        break;
      case 'pay':
        S.paid = true; S.stats.sales += myBill(); S.view = 'status';
        tick(3);
        break;
      case 'tab': S.tab = v || 'kitchen'; break;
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
    save(); ui.draw('all');
    if (a === 'send' || a === 'getq') ui.nudge('staff');
    if (a === 'adv' || a === 'call') ui.nudge('phone');
  }

  // the restaurant keeps going: other tables order and walk-ins join the queue now and then
  function world() {
    var changed = false;
    var fresh = S.orders.filter(function (o) { return o.status === 'new' && S.mine.indexOf(o.id) === -1; }).length;
    if (fresh < 2 && Math.random() < 0.5) {
      var tables = ['2', '4', '5', '9', '11', '14'];
      var picks = MENU.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 1 + (Math.random() * 3 | 0));
      S.orders.push({ id: nextId(), table: tables[Math.random() * tables.length | 0], items: picks.map(function (m): [string, number] { return [m[0], 1 + (Math.random() * 2 | 0)]; }), status: 'new', t: now() });
      S.stats.orders += 1; changed = true;
    }
    var waiting = S.queue.filter(function (q) { return q.status === 'waiting'; }).length;
    if (waiting < 3 && Math.random() < 0.35) {
      S.qseq += 1; S.queue.push({ no: S.qseq, size: 1 + (Math.random() * 5 | 0), status: 'waiting', t: now() });
      changed = true;
    }
    // keep the board tidy
    if (S.orders.length > 9) S.orders = S.orders.filter(function (o, i) { return i > 2 || o.status !== 'ready' || S.mine.indexOf(o.id) !== -1; });
    S.queue = S.queue.filter(function (q) { return q.status !== 'seated' || q.no === S.myQ; });
    if (changed) save();
    ui.draw(S.mode === 'queue' ? 'all' : 'con');
  }

  return {
    get S() { return S; },
    app: renderApp,
    con: renderConsole,
    act: act,
    world: world,
    note: function (v: string) { S.note = v; save(); },
    reset: function () { S = seed(); seen = {}; save(); ui.draw('all'); }
  };
}

export default function QrDemo({ mailto, fb }: { mailto: string; fb: Record<string, string> }) {
  const { tx, t, lang } = useI18n();
  const tRef = useRef(t);
  tRef.current = t;
  const appRef = useRef<HTMLDivElement>(null), conRef = useRef<HTMLDivElement>(null), swRef = useRef<HTMLDivElement>(null), stageRef = useRef<HTMLDivElement>(null), doneRef = useRef<HTMLDivElement>(null);
  const model = useRef<QrModel | null>(null);
  const [screens, setScreens] = useState<{ app: ReactNode; con: ReactNode; va: number; vc: number }>({ app: null, con: null, va: 0, vc: 0 });
  const [done, setDone] = useState<Record<string, number>>({});
  const [side, setSide] = useState('phone');
  const [doneIn, setDoneIn] = useState(false);
  const just = useRef<string | null>(null);
  const started = useRef(false);

  if (!model.current && typeof window !== 'undefined') {
    const ui: QrUi = {
      // draw again, straight away (the old innerHTML did), so code right after finds the new elements
      draw(which) {
        const m = model.current;
        if (!m) return;
        // build the screens here, not inside the state updater (React may call that twice)
        const app = which === 'con' ? null : m.app(), con = which === 'app' ? null : m.con();
        flushSync(() => {
          setScreens((s) => ({
            app: which === 'con' ? s.app : app, va: which === 'con' ? s.va : s.va + 1,
            con: which === 'app' ? s.con : con, vc: which === 'app' ? s.vc : s.vc + 1
          }));
          setDone({ ...m.S.done });
        });
      },
      missions(n) { just.current = String(n); if (model.current) setDone({ ...model.current.S.done }); },
      nudge(v) {
        const sw = swRef.current;
        const b = sw && sw.querySelector('[data-side="' + v + '"]');
        if (!sw || !b || reduce() || getComputedStyle(sw).display === 'none') return;
        replay(b, 'nudge');
      },
      bump(sel) {
        if (reduce()) return;
        replay(appRef.current?.querySelector(sel) || conRef.current?.querySelector(sel) || null, 'bump');
      }
    };
    model.current = makeQr((k) => tRef.current(k), ui);
  }

  // first drawing once the language has loaded (or after 2.5 s), and again on every language change
  const drawnLang = useRef<string | null>(null);
  useEffect(() => {
    if (!lang || drawnLang.current === lang) return;
    drawnLang.current = lang;
    started.current = true;
    queueMicrotask(drawAll);
  }, [lang]);
  const drawAll = () => {
    const m = model.current;
    if (!m) return;
    const app = m.app(), con = m.con();
    flushSync(() => {
      setScreens((s) => ({ app, con, va: s.va + 1, vc: s.vc + 1 }));
      setDone({ ...m.S.done });
    });
  };
  useEffect(() => {
    const t0 = setTimeout(() => { if (!started.current) { started.current = true; drawAll(); } }, 2500);
    const iv = setInterval(() => { if (!document.hidden) model.current?.world(); }, 20000);
    return () => { clearTimeout(t0); clearInterval(iv); };
  }, []);

  // a mission just done: pop it
  useLayoutEffect(() => {
    const n = just.current;
    just.current = null;
    if (n == null || reduce()) return;
    replay(document.querySelector('[data-qr-missions] li[data-m="' + n + '"]'), 'pop');
  }, [done]);
  const all = [1, 2, 3, 4].every((n) => done[n]);
  useEffect(() => {
    if (!all) { setDoneIn(false); return; }
    const r = requestAnimationFrame(() => setDoneIn(true));
    return () => cancelAnimationFrame(r);
  }, [all]);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const b = (e.target as Element).closest('[data-act]');
    if (!b || !model.current || !(appRef.current?.contains(b) || conRef.current?.contains(b))) return;
    model.current.act(b.getAttribute('data-act'), b.getAttribute('data-v'), b);
  };
  const onInput = (e: FormEvent<HTMLDivElement>) => { const f = e.target as HTMLTextAreaElement; if (f.matches('[data-note]')) model.current?.note(f.value); };
  const pick = (v: string) => {
    setSide(v);
    const sw = swRef.current;
    if (!sw) return;
    const top = sw.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top, behavior: reduce() ? 'auto' : 'smooth' });
  };

  const T = ({ k, as: Tag = 'span', ...rest }: { k: string; as?: ElementType; className?: string }) => <Tag data-i18n={k} {...rest}>{tx(k, fb[k] || '')}</Tag>;
  return (
    <section id="try" className="qd section">
      <div className="container">
        <div className="qd-bar">
          <p className="qd-note"><i className="bi bi-info-circle" aria-hidden="true"></i>{' '}<T k="demo.common.sample_note" /></p>
          <button type="button" className="qd-reset" data-qr-reset="" onClick={() => model.current?.reset()}><i className="bi bi-arrow-counterclockwise" aria-hidden="true"></i>{' '}<T k="demo.common.reset" /></button>
        </div>

        <div className="qd-missions-wrap">
          <T as="p" className="demo-kicker" k="demo.common.missions" />
          <ol className="qd-missions" data-qr-missions="">
            {[1, 2, 3, 4].map((n) => (
              <li key={n} data-m={n} className={done[n] ? 'is-done' : undefined}>
                <span className="qd-tick" aria-hidden="true"><i className="bi bi-check-lg"></i></span><T k={'demo.qr.m' + n} />
              </li>
            ))}
          </ol>
        </div>

        <div className="qd-switch" role="tablist" data-qr-switch="" ref={swRef}>
          <button type="button" role="tab" aria-selected={side === 'phone' ? 'true' : 'false'} data-side="phone" onClick={() => pick('phone')}><i className="bi bi-phone" aria-hidden="true"></i>{' '}<T k="demo.qr.phone_label" /></button>
          <button type="button" role="tab" aria-selected={side === 'staff' ? 'true' : 'false'} data-side="staff" onClick={() => pick('staff')}><i className="bi bi-display" aria-hidden="true"></i>{' '}<T k="demo.qr.console" /></button>
        </div>

        <div className="qd-stage" data-side={side} ref={stageRef} onClick={onClick} onInput={onInput}>
          <div className="qd-side">
            <p className="qd-label"><i className="bi bi-phone" aria-hidden="true"></i>{' '}<T k="demo.qr.phone_label" /></p>
            <div className="qd-phone">
              <div className="qd-app" data-qr-app="" aria-live="polite" ref={appRef}><Fragment key={screens.va}>{screens.app}</Fragment></div>
            </div>
          </div>
          <div className="qd-side qd-side-wide">
            <p className="qd-label"><i className="bi bi-display" aria-hidden="true"></i>{' '}<T k="demo.qr.console" /></p>
            <div className="qd-console" data-qr-console="" ref={conRef}><Fragment key={screens.vc}>{screens.con}</Fragment></div>
          </div>
        </div>

        <div className={'qd-done' + (doneIn ? ' is-in' : '')} data-qr-done="" hidden={!all} ref={doneRef}>
          <div>
            <T as="h2" k="demo.common.done_title" />
            <T as="p" k="demo.common.done_text" />
          </div>
          <a className="btn-kc" href={mailto}><i className="bi bi-envelope" aria-hidden="true"></i>{' '}<T k="demo.common.want" /></a>
        </div>
      </div>
    </section>
  );
}
