import type { ReactNode } from 'react';
import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — delivery app with live rider tracking (demo/delivery-tracking.html).
 * Phone: the customer orders and follows the rider on a map. Console: the kitchen accepts the order,
 * the dispatcher assigns a rider and watches the trip. The map and the rider's movement are simulated.
 */

var MENU = table({
    kmg: 60,
    kpw: 70,
    tea: 35
  }),
  FEE = 15;
type Pt = number[];
type Cart = Record<string, number>;
type Order = { no: string; items: Cart; total: number; st: string; rider: string | null; p: number };

var SHOP: Pt = [70, 150],
  HOME: Pt = [250, 44];
var ROUTE: Pt[] = [SHOP, [70, 100], [170, 100], [170, 44], HOME];
var RIDERS: Record<string, { n: string; at: Pt; v: string }> = {
  r1: {
    n: 'Somchai',
    at: [40, 176],
    v: 'bi-scooter'
  },
  r2: {
    n: 'Nid',
    at: [214, 172],
    v: 'bi-scooter'
  },
  r3: {
    n: 'Lek',
    at: [262, 120],
    v: 'bi-bicycle'
  }
};
var FLOW = ['new', 'cooking', 'ready', 'assigned', 'onway', 'done'];
var timer: ReturnType<typeof setInterval> | null = null;
function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
type State = { cart: Cart; order: Order | null; seq: number; notif: Notif | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    cart: {},
    order: null,
    seq: 0,
    notif: null
  };
}
function sub(cart: Cart) {
  return Object.keys(cart).reduce(function (a, k) {
    return a + MENU[k] * cart[k];
  }, 0);
}
function count(cart: Cart) {
  return Object.keys(cart).reduce(function (a, k) {
    return a + cart[k];
  }, 0);
}
function dist(a: Pt, b: Pt) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}
function km(r: string) {
  return (dist(RIDERS[r].at, SHOP) / 80).toFixed(1);
}
function path(r: string): Pt[] {
  var a = RIDERS[r].at;
  return [a, [a[0], SHOP[1]]].concat(ROUTE);
}
function lens(pts: Pt[]) {
  var out = [0];
  for (var i = 1; i < pts.length; i++) out.push(out[i - 1] + dist(pts[i - 1], pts[i]));
  return out;
}
function at(pts: Pt[], p: number) {
  var L = lens(pts),
    d = p * L[L.length - 1];
  for (var i = 1; i < pts.length; i++) if (d <= L[i]) {
    var f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  }
  return pts[pts.length - 1];
}
function shopP(r: string) {
  var pts = path(r),
    L = lens(pts);
  return L[2] / L[L.length - 1];
}
function riderName(o: Order) {
  return o.rider ? RIDERS[o.rider].n : '';
}
function eta(o: Order) {
  if (!o.rider) return 25;
  return Math.max(1, Math.round((1 - o.p) * 18));
}
function map(c: Ctx, o: Order | null, all?: boolean) {
  var streets = <><path className="dl-st" d="M0 100H300M0 44H300M0 150H300M70 0V200M170 0V200M250 0V200" /><rect className="dl-park" x="190" y="112" width="44" height="26" rx="4" /><rect className="dl-park" x="92" y="56" width="58" height="30" rx="4" /></>;
  var route: ReactNode = '';
  if (o && o.rider) {
    var pts = path(o.rider);
    route = <polyline className="dl-route" points={pts.map(function (p) {
      return p.join(',');
    }).join(' ')} />;
  } else if (o) route = <polyline className="dl-route is-plan" points={ROUTE.map(function (p) {
    return p.join(',');
  }).join(' ')} />;
  var pins = <><g className="dl-pin dl-shop" transform={`translate(${SHOP})`}><circle r="9" /><text y="4">♨</text></g><g className="dl-pin dl-home" transform={`translate(${HOME})`}><circle r="9" /><text y="4">⌂</text></g></>;
  var riders = kids(Object.keys(RIDERS).filter(function (r) {
    return all || o && o.rider === r;
  }).map(function (r) {
    var pos = o && o.rider === r ? at(path(r), o.p) : RIDERS[r].at;
    return <g className={`dl-rider${o && o.rider === r ? " is-mine" : ""}`} data-rider={r} transform={`translate(${pos[0].toFixed(1)},${pos[1].toFixed(1)})`}><circle r="7" /><text y="3">{RIDERS[r].n.charAt(0)}</text></g>;
  }));
  return <svg className="dl-map" viewBox="0 0 300 200" role="img" aria-label={c.t('map')}>{streets}{route}{pins}{riders}</svg>;
}
function phone(c: Ctx) {
  var S = c.S,
    o = S.order,
    body;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo dl-logo"><i className="bi bi-bag" /></span><div><b>Kitten Eats</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  if (!o) {
    var n = count(S.cart);
    body = <><p className="qa-sub">{c.t('deliver_to')}{" "}<b>{c.t('home')}</b>{" · "}{c.t('mins', {
          n: 25
        })}</p>{kids(Object.keys(MENU).map(function (k) {
        var q = S.cart[k] || 0;
        return <div className="qa-card dl-item"><span className={`dl-thumb dl-${k}`} /><div><b>{c.t('i_' + k)}</b><small>{c.baht(MENU[k])}</small></div><div className="dl-qty">{q ? <><button type="button" data-act="qty" data-v={`${k}:-1`} aria-label="-">−</button><b>{q}</b></> : ""}<button type="button" data-act="qty" data-v={`${k}:1`} aria-label="+">+</button></div></div>;
      }))}<div className="dl-foot"><div className="dk-row"><span>{c.t('fee')}</span><span className="dk-sp" /><span>{c.baht(FEE)}</span></div><button type="button" className="qa-primary" data-act="order" disabled={!n}><i className="bi bi-bag-check" />{" "}{c.t('order_btn', {
            n: n,
            t: c.baht(sub(S.cart) + (n ? FEE : 0))
          })}</button></div></>;
  } else {
    var i = FLOW.indexOf(o.st);
    body = <><div className="dl-pmap">{map(c, o, false)}</div><div className="qa-card dl-trk"><div className="dk-row"><b>{c.t('s_' + o.st)}</b><span className="dk-sp" />{o.st === 'done' ? <i className="bi bi-check-circle-fill dl-ok" /> : <span className="dl-eta">{c.t('eta', {
              n: eta(o)
            })}</span>}</div><div className="dl-bar"><i style={{
            "--w": `${i / (FLOW.length - 1) * 100}%`
          }} /></div>{o.rider ? <div className="dl-rd"><span className="dl-av"><i className={`bi ${RIDERS[o.rider].v}`} /></span><div><b>{RIDERS[o.rider].n}</b><small>{c.t('rider')}{" · 1กข 4521"}</small></div><button type="button" className="dl-call" data-act="call" aria-label={c.t('call')}><i className="bi bi-telephone" /></button></div> : <p className="qa-sub">{c.t('wait_rider')}</p>}</div>{o.st === 'done' ? <><div className="qa-card dl-proof"><i className="bi bi-image" /><div><b>{c.t('proof')}</b><small>{c.t('proof_sub')}</small></div></div><button type="button" className="qa-primary" data-act="again"><i className="bi bi-arrow-repeat" />{" "}{c.t('again')}</button></> : ""}<p className="qa-sub dl-no">{c.t('order_no', {
          n: o.no,
          t: c.baht(o.total)
        })}</p></>;
  }
  c.out.phone = <><header className="qa-head"><div className="qa-shop"><span className="qa-logo dl-logo"><i className="bi bi-bag" /></span><div><strong>Kitten Eats</strong><small>{c.t('shop_sub')}</small></div></div></header>{notif}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S,
    o = S.order;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_orders')}</span><b>{128 + S.seq}</b></div><div><span>{c.t('k_time')}</span><b>{c.t('mins', {
          n: 22
        })}</b></div><div><span>{c.t('k_riders')}</span><b>{Object.keys(RIDERS).length}</b></div><div><span>{c.t('k_ontime')}</span><b>96%</b></div></div>;
  var card;
  if (!o) card = <p className="dk-empty">{c.t('no_order')}</p>;else {
    var act: ReactNode = '';
    if (o.st === 'new') act = <button type="button" className="dk-btn" data-act="accept"><i className="bi bi-fire" />{" "}{c.t('a_accept')}</button>;else if (o.st === 'cooking') act = <button type="button" className="dk-btn ok" data-act="ready"><i className="bi bi-bag-check" />{" "}{c.t('a_ready')}</button>;else if (o.st === 'ready') act = <><p className="dk-muted">{c.t('pick_rider')}</p><div className="dl-riders">{kids(Object.keys(RIDERS).sort(function (a, b) {
          return Number(km(a)) - Number(km(b));
        }).map(function (r, idx) {
          return <button type="button" className="dl-ropt" data-act="assign" data-v={r}><span className="dl-av"><i className={`bi ${RIDERS[r].v}`} /></span><span><b>{RIDERS[r].n}</b><small>{c.t('km', {
                  n: km(r)
                })}{idx === 0 ? " · " + c.t('nearest') : ""}</small></span><i className="bi bi-chevron-right" /></button>;
        }))}</div></>;else if (o.st !== 'done') act = <p className="dk-muted"><i className="bi bi-broadcast" />{" "}{c.t('tracking', {
        n: riderName(o)
      })}</p>;else act = <p className="dk-muted"><i className="bi bi-check2-circle" />{" "}{c.t('delivered_in', {
        n: 19
      })}</p>;
    var items = o.items;
    card = <><div className="dl-ord"><div className="dk-row"><b>{o.no}</b><span className="dk-sp" /><span className={`dk-st ${o.st === 'done' ? "ok" : o.st === 'new' ? "warn" : "info"}`}>{c.t('s_' + o.st)}</span></div><ul>{kids(Object.keys(o.items).map(function (k) {
            return <li><span>{items[k]}×</span>{" "}{c.t('i_' + k)}</li>;
          }))}</ul></div>{act}</>;
  }
  var queue = <table className="dk-table"><tbody>{kids([['#KD-1291', 'onway', 'Nid'], ['#KD-1290', 'done', 'Lek'], ['#KD-1289', 'done', 'Somchai']].map(function (r) {
        return <tr><td>{r[0]}</td><td><span className={`dk-st ${r[1] === 'done' ? "ok" : "info"}`}>{c.t('s_' + r[1])}</span></td><td className="r">{r[2]}</td></tr>;
      }))}</tbody></table>;
  c.out.console = <>{stats}<div className="dl-wrap"><div className="dk-card dl-side"><h4>{c.t('your_order')}</h4>{card}<h4 className="dl-h2">{c.t('earlier')}</h4>{queue}</div><div className="dk-card"><h4>{c.t('live_map')}</h4><div className="dl-cmap">{map(c, o, true)}</div></div></div></>;
}
function paint(c: Ctx) {
  var o = c.S.order;
  if (!o || !o.rider) return;
  var pos = at(path(o.rider), o.p);
  document.querySelectorAll('[data-rider="' + o.rider + '"]').forEach(function (g) {
    g.setAttribute('transform', 'translate(' + pos[0].toFixed(1) + ',' + pos[1].toFixed(1) + ')');
  });
  var e = document.querySelector('.dl-eta');
  if (e) e.textContent = c.t('eta', {
    n: eta(o)
  });
}
function drive(c: Ctx) {
  if (timer) return;
  timer = setInterval(function () {
    var o = c.S.order;
    if (!o || !o.rider || o.st === 'done') {
      stopTimer();
      return;
    }
    o.p = Math.min(1, o.p + .016);
    if (o.st === 'assigned' && o.p >= shopP(o.rider)) {
      o.st = 'onway';
      c.S.notif = {
        k: 'n_onway',
        v: {
          n: RIDERS[o.rider].n
        }
      };
      c.save();
      c.render();
      return;
    }
    if (o.p >= 1) {
      o.st = 'done';
      c.S.notif = {
        k: 'n_done'
      };
      c.tick(4);
      c.save();
      c.render();
      return;
    }
    paint(c);
    if (Math.round(o.p * 1000) % 80 < 16) c.save();
  }, 250);
}
const engine: DemoEngine<State> = {
  key: 'deliv',
  hints: {
    1: ['[data-act="order"]:not([disabled])', '[data-act="qty"]'],
    2: ['[data-act="ready"]', '[data-act="accept"]', '[data-act="order"]', '[data-act="qty"]'],
    3: ['[data-act="assign"]', '[data-act="ready"]', '[data-act="accept"]', '[data-act="qty"]'],
    4: ['.dl-pmap', '[data-act="assign"]', '[data-act="ready"]', '[data-act="accept"]', '[data-act="qty"]']
  },
  seed: seed,
  render: function (c) {
    phone(c);
    konsole(c);
  },
  // timers stop when the page leaves the demo, and on Reset
  stop: function () {
    stopTimer();
  },
  onReset: function () {
    stopTimer();
  },
  actions: {
    notif: function (c) {
      c.S.notif = null;
    },
    qty: function (c, v: string) {
      var p = v.split(':'),
        k = p[0],
        q = (c.S.cart[k] || 0) + Number(p[1]);
      if (q <= 0) delete c.S.cart[k];else c.S.cart[k] = Math.min(9, q);
    },
    order: function (c) {
      var S = c.S;
      if (!count(S.cart)) return false;
      S.seq += 1;
      S.order = {
        no: '#KD-' + (1291 + S.seq),
        items: S.cart,
        total: sub(S.cart) + FEE,
        st: 'new',
        rider: null,
        p: 0
      };
      S.cart = {};
      S.notif = {
        k: 'n_placed'
      };
      c.tick(1);
      c.nudge('staff');
    },
    accept: function (c) {
      if (!c.S.order) return false;
      c.S.order.st = 'cooking';
      c.S.notif = {
        k: 'n_cooking'
      };
    },
    ready: function (c) {
      if (!c.S.order) return false;
      c.S.order.st = 'ready';
      c.tick(2);
    },
    assign: function (c, v: string) {
      var o = c.S.order;
      if (!o || o.st !== 'ready') return false;
      o.rider = v;
      o.st = 'assigned';
      o.p = 0;
      c.S.notif = {
        k: 'n_rider',
        v: {
          n: RIDERS[v].n
        }
      };
      c.tick(3);
      c.nudge('phone');
      drive(c);
    },
    call: function (c) {
      c.toast(c.t('calling', {
        n: c.S.order ? riderName(c.S.order) : ''
      }), 'bi-telephone');
      return false;
    },
    again: function (c) {
      c.S.order = null;
      c.S.notif = null;
    }
  },
  start(ctx) {
    if (ctx && ctx.S.order && ctx.S.order.rider && ctx.S.order.st !== 'done') drive(ctx);
  }
};
export default engine;
