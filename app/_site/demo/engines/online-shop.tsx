import { kids } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — online shop with cart, payment & stock (demo/online-shop.html).
 * Phone: a customer adds items to the cart, pays by PromptPay and follows the order.
 * Console: the shop packs and ships orders, and stock drops on payment; low items can be restocked.
 * Sample products, prices and stock only.
 */

var ME = '@me',
  BUYER = 'Pim';
var ITEMS: [id: string, price: number, stock: number, icon: string][] = [['beans', 390, 24, 'bi-cup-hot'], ['mug', 290, 3, 'bi-cup'], ['tote', 250, 12, 'bi-bag'], ['tee', 450, 0, 'bi-person-standing']];
var LOW = 5,
  SHIP = 40;
var ORDERS = [['#1042', 'Nok', 2, 'shipped'], ['#1043', 'Tee', 1, 'paid'], ['#1044', 'Joy', 3, 'packed']];
type Order = { no: string; n: number; total: number; st: string; track?: string };
/** cart and stock: quantity per item id */
type State = { view: string; tab: string; cart: Record<string, number>; stock: Record<string, number>; order: Order | null; notif: Notif | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  var st: Record<string, number> = {};
  ITEMS.forEach(function (i) {
    st[i[0]] = i[2];
  });
  return {
    view: 'shop',
    tab: 'orders',
    cart: {},
    stock: st,
    order: null,
    notif: null
  };
}
function it(id: string) {
  return ITEMS.find(function (i) { return i[0] === id; })!; // ids come from ITEMS
}
function count(S: State) {
  return Object.keys(S.cart).reduce(function (a, k) {
    return a + S.cart[k];
  }, 0);
}
function sub(S: State) {
  return Object.keys(S.cart).reduce(function (a, k) {
    return a + S.cart[k] * it(k)[1];
  }, 0);
}
function phone(c: Ctx) {
  var S = c.S,
    body,
    n = count(S);
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo nx-logo"><i className="bi bi-bag-heart" /></span><div><b>Kitten Store</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  var nav = <nav className="nx-nav">{kids([['shop', 'bi-shop'], ['cart', 'bi-cart3'], ['orders', 'bi-box-seam']].map(function (v) {
      return <button type="button" data-act="view" data-v={v[0]} aria-current={S.view === v[0] ? "page" : undefined}><i className={`bi ${v[1]}`} />{" "}{c.t('nav_' + v[0])}{v[0] === 'cart' && n ? " (" + n + ")" : ""}</button>;
    }))}</nav>;
  if (S.view === 'pay') {
    body = <><div className="qa-card nx-card nx-big"><small>{c.t('pay_h')}</small><span className="nx-amt">{c.baht(sub(S) + SHIP)}</span><div className="nx-qr">{<c.FakeQR seed={'shop' + sub(S)} label={"PromptPay"} />}</div><p className="nx-note">{c.t('sample')}</p></div><button type="button" className="qa-primary" data-act="pay"><i className="bi bi-check2-circle" />{" "}{c.t('paid_btn')}</button><button type="button" className="nx-link" data-act="view" data-v="cart">{c.t('back')}</button></>;
  } else if (S.view === 'cart') {
    var keys = Object.keys(S.cart);
    body = keys.length ? <>{kids(keys.map(function (k) {
        return <div className="qa-card nx-row"><i className={`bi ${it(k)[3]}`} /><span><b>{c.t('i_' + k)}</b><small>{c.baht(it(k)[1])}</small></span><button type="button" className="nx-btn ghost" data-act="dec" data-v={k} aria-label="-">−</button><b>{S.cart[k]}</b><button type="button" className="nx-btn ghost" data-act="add" data-v={k} aria-label="+">+</button></div>;
      }))}<div className="qa-card nx-card"><div className="nx-row"><span>{c.t('subtotal')}</span><b>{c.baht(sub(S))}</b></div><div className="nx-row"><span>{c.t('ship')}</span><b>{c.baht(SHIP)}</b></div><div className="nx-row" style={{
          borderTop: "1px solid var(--qa-line)",
          marginTop: "6px",
          paddingTop: "6px"
        }}><span><b>{c.t('total')}</b></span><b>{c.baht(sub(S) + SHIP)}</b></div></div><button type="button" className="qa-primary" data-act="view" data-v="pay"><i className="bi bi-qr-code" />{" "}{c.t('checkout')}</button></> : <div className="qa-card nx-card nx-big"><i className="bi bi-cart3" /><small>{c.t('cart_empty')}</small><button type="button" className="nx-btn ghost" data-act="view" data-v="shop">{c.t('nav_shop')}</button></div>;
  } else if (S.view === 'orders') {
    const o = S.order;
    body = o ? <><div className={`qa-card nx-card${c.fresh('o' + o.st)}`}><b>{o.no}</b><small>{c.t('items_n', {
            n: o.n
          })}{" · "}{c.baht(o.total)}</small>{o.track ? <small>{c.t('track', {
            t: o.track
          })}</small> : ""}</div><div className="qa-card nx-card"><ol className="nx-steps">{kids(['paid', 'packed', 'shipped'].map(function (s, i) {
            var k = ['paid', 'packed', 'shipped'].indexOf(o.st);
            return <li className={i <= k ? "is-done" : i === k + 1 ? "is-now" : ""}>{c.t('st_' + s)}</li>;
          }))}</ol></div></> : <div className="qa-card nx-card nx-big"><i className="bi bi-box-seam" /><small>{c.t('no_orders')}</small></div>;
  } else {
    body = <><p className="qa-sub">{c.t('new_in')}{" "}<span className="nx-note">{c.t('sample')}</span></p>{kids(ITEMS.map(function (i) {
        var left = S.stock[i[0]] - (S.cart[i[0]] || 0);
        return <div className={`qa-card nx-row${S.stock[i[0]] ? "" : " is-off"}`}><i className={`bi ${i[3]}`} /><span><b>{c.t('i_' + i[0])}</b><small>{c.baht(i[1])}{" · "}{S.stock[i[0]] ? S.stock[i[0]] <= LOW ? c.t('only', {
                n: S.stock[i[0]]
              }) : c.t('in_stock') : c.t('sold_out')}</small></span>{S.stock[i[0]] ? <button type="button" className="nx-btn" data-act="add" data-v={i[0]} disabled={!(left > 0)}>{S.cart[i[0]] ? c.t('in_cart', {
              n: S.cart[i[0]]
            }) : c.t('add')}</button> : ""}</div>;
      }))}{n ? <button type="button" className="qa-primary" data-act="view" data-v="cart"><i className="bi bi-cart3" />{" "}{c.t('go_cart', {
          n: n
        })}</button> : ""}</>;
  }
  c.out.phone = <><header className="qa-head nx-head"><div className="qa-shop"><span className="qa-logo nx-logo"><i className="bi bi-bag-heart" /></span><div><strong>Kitten Store</strong><small>{c.t('app')}</small></div></div></header>{notif}{nav}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S;
  var orders = ORDERS.map(function (o) {
    return {
      no: o[0],
      n: o[1],
      q: o[2],
      st: o[3]
    };
  });
  if (S.order) orders.unshift({
    no: S.order.no,
    n: ME,
    q: S.order.n,
    st: S.order.st
  });
  var low = ITEMS.filter(function (i) {
    return S.stock[i[0]] <= LOW;
  }).length;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_orders')}</span><b>{orders.length}</b></div><div><span>{c.t('k_ship')}</span><b>{orders.filter(function (o) {
          return o.st !== 'shipped';
        }).length}</b></div><div><span>{c.t('k_sales')}</span><b>{c.baht(3870 + (S.order ? S.order.total : 0))}</b></div><div><span>{c.t('k_low')}</span><b>{low}</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['orders', 'bi-receipt'], ['stock', 'bi-boxes']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}{t[0] === 'stock' && low ? <small>{low}</small> : ""}</button>;
    }))}</div>;
  var ST: Record<string, string> = {
      paid: 'info',
      packed: 'warn',
      shipped: 'ok'
    },
    body;
  if (S.tab === 'orders') {
    body = <div className="dk-card"><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('order')}</th><th>{c.t('customer')}</th><th className="r">{c.t('qty')}</th><th>{c.t('status')}</th><th /></tr></thead><tbody>{kids(orders.map(function (o) {
              var me = o.n === ME;
              var act = me && o.st === 'paid' ? <button type="button" className="dk-btn sm" data-act="pack"><i className="bi bi-box-seam" />{" "}{c.t('pack')}</button> : me && o.st === 'packed' ? <button type="button" className="dk-btn sm" data-act="ship"><i className="bi bi-truck" />{" "}{c.t('ship_btn')}</button> : "";
              return <tr className={me ? "ev-me" + c.fresh('or' + o.st) : ""}><td><b>{o.no}</b></td><td>{me ? c.t('you', {
                    n: BUYER
                  }) : o.n}</td><td className="r">{o.q}</td><td><span className={`dk-st ${ST[o.st]}`}>{c.t('st_' + o.st)}</span></td><td>{act}</td></tr>;
            }))}</tbody></table></div>{S.order ? "" : <p className="dk-muted nx-tip">{c.t('wait_order')}</p>}</div>;
  } else {
    body = <div className="dk-card"><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('item')}</th><th className="r">{c.t('price')}</th><th style={{
                minWidth: "120px"
              }}>{c.t('stock')}</th><th /></tr></thead><tbody>{kids(ITEMS.map(function (i) {
              var s = S.stock[i[0]],
                lo = s <= LOW;
              return <tr className={c.fresh('s' + i[0] + s)}><td><b>{c.t('i_' + i[0])}</b></td><td className="r">{c.baht(i[1])}</td><td><span className={`dk-bar ${s === 0 ? "bad" : lo ? "warn" : "ok"}`}><i style={{
                      "--w": `${Math.min(100, Math.round(s / 30 * 100))}%`
                    }} /></span><small className="dk-muted">{c.t('pcs', {
                      n: s
                    })}{lo ? " · " + c.t(s ? 'low' : 'sold_out') : ""}</small></td><td>{lo ? <button type="button" className="dk-btn sm" data-act="restock" data-v={i[0]}><i className="bi bi-plus-lg" />{" "}{c.t('restock')}</button> : ""}</td></tr>;
            }))}</tbody></table></div><p className="dk-muted nx-tip">{c.t('stock_tip', {
          n: LOW
        })}</p></div>;
  }
  c.out.console = <>{stats}{tabs}{body}</>;
}
const engine: DemoEngine<State> = {
  key: 'shop',
  hints: {
    1: ['[data-act="add"]:not([disabled])', '[data-act="view"][data-v="shop"]'],
    2: ['[data-act="pay"]', '[data-act="view"][data-v="pay"]', '[data-act="view"][data-v="cart"]'],
    3: ['[data-act="pack"]', '[data-act="ship"]', '[data-act="tab"][data-v="orders"]'],
    4: ['[data-act="restock"]', '[data-act="tab"][data-v="stock"]']
  },
  seed: seed,
  render: function (c) {
    phone(c);
    konsole(c);
  },
  actions: {
    notif: function (c) {
      c.S.notif = null;
    },
    view: function (c, v: string) {
      if (v === 'pay' && !count(c.S)) return false;
      c.S.view = v;
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    add: function (c, v: string) {
      var S = c.S;
      if ((S.cart[v] || 0) >= S.stock[v]) {
        c.toast(c.t('no_more'), 'bi-exclamation-circle');
        return false;
      }
      S.cart[v] = (S.cart[v] || 0) + 1;
      if (count(S) >= 2) c.tick(1);
    },
    dec: function (c, v: string) {
      var S = c.S;
      if (!S.cart[v]) return false;
      S.cart[v]--;
      if (!S.cart[v]) delete S.cart[v];
    },
    pay: function (c) {
      var S = c.S,
        n = count(S);
      if (!n) return false;
      Object.keys(S.cart).forEach(function (k) {
        S.stock[k] -= S.cart[k];
      });
      S.order = {
        no: '#1045',
        n: n,
        total: sub(S) + SHIP,
        st: 'paid'
      };
      S.cart = {};
      S.view = 'orders';
      S.tab = 'orders';
      S.notif = {
        k: 'n_paid',
        v: {
          o: '#1045'
        }
      };
      c.tick(2);
      c.nudge('staff');
      c.toast(c.t('t_order', {
        n: BUYER
      }), 'bi-bag-check');
    },
    pack: function (c) {
      if (!c.S.order || c.S.order.st !== 'paid') return false;
      c.S.order.st = 'packed';
      c.S.notif = {
        k: 'n_packed'
      };
    },
    ship: function (c) {
      if (!c.S.order || c.S.order.st !== 'packed') return false;
      c.S.order.st = 'shipped';
      c.S.order.track = 'TH2412' + (1000 + Math.floor(Math.random() * 9000));
      c.S.notif = {
        k: 'n_shipped',
        v: {
          t: c.S.order.track
        }
      };
      c.tick(3);
      c.nudge('phone');
    },
    restock: function (c, v: string) {
      c.S.stock[v] += 20;
      c.tick(4);
      c.toast(c.t('t_restock', {
        i: c.t('i_' + v)
      }), 'bi-boxes');
    }
  }
};
export default engine;
