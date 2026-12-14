import type { ReactNode } from 'react';
import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine } from '../types';

/**
 * Live demo: factory suite, HRM + ERP + POS (demo/factory.html).
 * Phone: an employee clocks in and asks for leave.
 * Staff screen: HR (attendance, leave approval, overtime), production (orders that use raw
 * materials by recipe), stock levels with low-stock warnings, and a sales counter for finished goods.
 */

type Emp = { id: string; n: string; dept: string; in: string | null; st: string; ot: number };
type Leave = { id: string; emp: string; type: string; day: string; st: string; me?: number };
type Order = { id: string; prod: string; qty: number; st: string; mine?: number };

var BOM = table<Record<string, number>>({
  jar: {
    chili: 0.2,
    garlic: 0.05,
    jar: 1,
    label: 1
  },
  pack: {
    chili: 0.15,
    lemongrass: 0.1,
    pouch: 1,
    label: 1
  }
});
var PRICE = table({
  jar: 89,
  pack: 45
});
var UNIT = table({
  chili: 'kg',
  garlic: 'kg',
  lemongrass: 'kg',
  jar: 'pcs',
  pouch: 'pcs',
  label: 'pcs'
});
var MIN = table({
  chili: 15,
  garlic: 5,
  lemongrass: 5,
  jar: 100,
  pouch: 80,
  label: 150
});
function hhmm(ts: number) {
  var d = new Date(ts);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
/** raw: raw stock, fg: finished goods; plan: the next production order; cart: the shop till; lastBill: the last receipt total */
type State = { tab: string; emps: Emp[]; leaves: Leave[]; raw: Record<string, number>; fg: Record<string, number>; orders: Order[]; seq: number; plan: { prod: string; qty: number }; cart: Record<string, number>; sales: number; bills: number; leaveForm: { type: string; day: string }; phoneView: string; notif: string | null; lastBill?: string | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    tab: 'hr',
    emps: [{
      id: 'me',
      n: 'Somsak K.',
      dept: 'line2',
      in: null,
      st: 'none',
      ot: 4
    }, {
      id: 'e2',
      n: 'Malee T.',
      dept: 'line1',
      in: '07:48',
      st: 'present',
      ot: 6
    }, {
      id: 'e3',
      n: 'Arthit W.',
      dept: 'line1',
      in: '08:07',
      st: 'late',
      ot: 2
    }, {
      id: 'e4',
      n: 'Nok J.',
      dept: 'qc',
      in: '07:55',
      st: 'present',
      ot: 0
    }, {
      id: 'e5',
      n: 'Preecha L.',
      dept: 'store',
      in: null,
      st: 'leave',
      ot: 3
    }, {
      id: 'e6',
      n: 'Ying C.',
      dept: 'line2',
      in: '07:59',
      st: 'present',
      ot: 5
    }],
    leaves: [{
      id: 'L1',
      emp: 'Arthit W.',
      type: 'personal',
      day: 'fri',
      st: 'pending'
    }],
    raw: {
      chili: 42,
      garlic: 9.5,
      lemongrass: 6,
      jar: 260,
      pouch: 120,
      label: 480
    },
    fg: {
      jar: 48,
      pack: 20
    },
    orders: [{
      id: 'MO-1041',
      prod: 'pack',
      qty: 40,
      st: 'running'
    }],
    seq: 1041,
    plan: {
      prod: 'jar',
      qty: 100
    },
    cart: {},
    sales: 12450,
    bills: 7,
    leaveForm: {
      type: 'sick',
      day: 'tomorrow'
    },
    phoneView: 'home',
    notif: null
  };
}
function need(prod: string, qty: number) {
  var o: Record<string, number> = {};
  Object.keys(BOM[prod]).forEach(function (k) {
    o[k] = +(BOM[prod][k] * qty).toFixed(2);
  });
  return o;
}
function short(S: State, prod: string, qty: number) {
  var n = need(prod, qty),
    out: string[] = [];
  Object.keys(n).forEach(function (k) {
    if (S.raw[k] < n[k]) out.push(k);
  });
  return out;
}
function fmt(v: number, k: string) {
  return (UNIT[k] === 'kg' ? (+v).toFixed(1) : Math.round(v)) + ' ' + UNIT[k];
}
function phone(c: Ctx) {
  var S = c.S,
    me = S.emps[0],
    body;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo"><i className="bi bi-buildings" /></span><div><b>HR</b>{c.t(S.notif)}</div></div> : "";
  if (S.phoneView === 'leave') {
    var types = ['sick', 'personal', 'vacation'],
      days = ['tomorrow', 'fri', 'mon'];
    body = <><div className="qa-sheet-head"><button type="button" className="qa-back" data-act="pview" data-v="home" aria-label={c.t('back')}><i className="bi bi-arrow-left" /></button><h3>{c.t('req_leave')}</h3><span /></div><p className="qa-sub">{c.t('leave_type')}</p><div className="qa-pills">{kids(types.map(function (x) {
          return <button type="button" className={`qa-pill${S.leaveForm.type === x ? " is-on" : ""}`} data-act="ltype" data-v={x}>{c.t('lt_' + x)}</button>;
        }))}</div><p className="qa-sub">{c.t('leave_day')}</p><div className="qa-pills">{kids(days.map(function (x) {
          return <button type="button" className={`qa-pill${S.leaveForm.day === x ? " is-on" : ""}`} data-act="lday" data-v={x}>{c.t('d_' + x)}</button>;
        }))}</div><div className="qa-card fa-quota"><span>{c.t('quota')}</span><b>{c.t('quota_val')}</b></div><button type="button" className="qa-primary" data-act="sendleave"><i className="bi bi-send" />{" "}{c.t('send_req')}</button></>;
  } else {
    var mine = S.leaves.filter(function (l: Leave) {
      return l.me;
    });
    var clock = me.in ? <div className="fa-clock is-in"><i className="bi bi-check-circle-fill" /><b>{c.t('clocked_in')}{" "}{me.in}</b><small><i className="bi bi-geo-alt-fill" />{" "}{c.t('loc_ok')}</small></div> : <button type="button" className="fa-clock" data-act="clockin"><i className="bi bi-fingerprint" /><b>{c.t('clock_in')}</b><small><i className="bi bi-geo-alt" />{" "}{c.t('loc_ok')}</small></button>;
    body = <><p className="qa-sub">{c.t('hello')}{", Somsak · "}{c.t('dept_line2')}</p>{clock}<div className="fa-tiles"><div className="qa-card"><small>{c.t('ot_week')}</small><b>{me.ot}{" "}{c.t('hrs')}</b></div><div className="qa-card"><small>{c.t('leave_left')}</small><b>{c.t('quota_val')}</b></div></div><button type="button" className="qa-opt" data-act="pview" data-v="leave"><i className="bi bi-calendar2-x" />{" "}{c.t('req_leave')}<b><i className="bi bi-chevron-right" /></b></button>{mine.length ? <div className="qa-card"><p className="qa-sub">{c.t('my_requests')}</p>{kids(mine.slice().reverse().map(function (l: Leave) {
          var cls = table({
            pending: 'warn',
            approved: 'ok',
            rejected: 'bad'
          })[l.st];
          return <div className={`fa-req${c.fresh('ph' + l.id + l.st)}`}><span>{c.t('lt_' + l.type)}{" · "}{c.t('d_' + l.day)}</span><span className={`dk-st ${cls}`}>{c.t('ls_' + l.st)}</span></div>;
        }))}</div> : ""}</>;
  }
  c.out.phone = <><header className="qa-head"><div className="qa-shop"><span className="qa-logo"><i className="bi bi-person-badge" /></span><div><strong>Kitten Foods</strong><small>{c.t('staff_app')}</small></div></div></header>{notif}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S;
  var present = S.emps.filter(function (e: Emp) {
    return e.st === 'present' || e.st === 'late';
  }).length;
  var low = Object.keys(MIN).filter(function (k) {
    return S.raw[k] < MIN[k];
  }).length;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('at_work')}</span><b>{present}{" / "}{S.emps.length}</b></div><div><span>{c.t('open_mo')}</span><b>{S.orders.filter(function (o: Order) {
          return o.st !== 'done';
        }).length}</b></div><div><span>{c.t('low_stock')}</span><b className={low ? "fa-red" : ""}>{low}</b></div><div><span>{c.t('sales_today')}</span><b>{c.baht(S.sales)}</b></div></div>;
  var pend = S.leaves.filter(function (l: Leave) {
    return l.st === 'pending';
  }).length;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['hr', 'bi-people', pend], ['prod', 'bi-gear-wide-connected', 0], ['stock', 'bi-box-seam', low], ['pos', 'bi-cart3', 0]].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}{t[2] ? <>{" "}<small>{t[2]}</small></> : ""}</button>;
    }))}</div>;
  var body: ReactNode = '';
  if (S.tab === 'hr') {
    body = <div className="dk-grid2 fa-hr"><div className="dk-card"><h4>{c.t('attendance')}<small>{c.t('today')}</small></h4><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('emp')}</th><th>{c.t('dept')}</th><th>{c.t('in')}</th><th>{c.t('status')}</th><th className="r">OT</th></tr></thead><tbody>{kids(S.emps.map(function (e: Emp) {
                var cls = table({
                  present: 'ok',
                  late: 'warn',
                  leave: 'info',
                  none: ''
                })[e.st];
                return <tr className={e.id === 'me' ? "ev-me " + c.fresh('emp' + e.st).trim() : ""}><td><b>{e.n}</b>{e.id === 'me' ? <>{" "}<span className="qc-you">{c.t('you')}</span></> : ""}</td><td>{c.t('dept_' + e.dept)}</td><td>{e.in || "—"}</td><td><span className={`dk-st ${cls}`}>{c.t('es_' + e.st)}</span></td><td className="r">{e.ot}</td></tr>;
              }))}</tbody></table></div></div><div className="dk-card"><h4>{c.t('leave_reqs')}<small>{pend}{" "}{c.t('pending')}</small></h4><ul className="fa-leaves">{kids(S.leaves.slice().reverse().map(function (l: Leave) {
            var cls = table({
              pending: 'warn',
              approved: 'ok',
              rejected: 'bad'
            })[l.st];
            return <li className={`${c.fresh('lv' + l.id + l.st).trim()}${l.me ? " is-mine" : ""}`}><div><b>{l.emp}</b>{l.me ? <>{" "}<span className="qc-you">{c.t('you')}</span></> : ""}<small>{c.t('lt_' + l.type)}{" · "}{c.t('d_' + l.day)}</small></div>{l.st === 'pending' ? <div className="dk-row"><button type="button" className="dk-btn sm ok" data-act="approve" data-v={l.id}>{c.t('approve')}</button><button type="button" className="dk-btn sm ghost" data-act="reject" data-v={l.id}>{c.t('reject')}</button></div> : <span className={`dk-st ${cls}`}>{c.t('ls_' + l.st)}</span>}</li>;
          }))}</ul></div></div>;
  } else if (S.tab === 'prod') {
    var p = S.plan,
      sh = short(S, p.prod, p.qty),
      n = need(p.prod, p.qty);
    body = <div className="dk-grid2"><div className="dk-card fa-plan"><h4>{c.t('new_mo')}</h4><div className="dk-row"><label className="dk-field">{c.t('product')}<select className="dk-select" data-act-change="pprod" defaultValue={p.prod}>{kids(['jar', 'pack'].map(function (k) {
                return <option value={k}>{c.t('p_' + k)}</option>;
              }))}</select></label><label className="dk-field">{c.t('qty')}<div className="qa-party sm"><button type="button" data-act="pqty" data-v="-50" aria-label="-"><i className="bi bi-dash" /></button><b>{p.qty}</b><button type="button" data-act="pqty" data-v="50" aria-label="+"><i className="bi bi-plus" /></button></div></label></div><p className="dk-muted">{c.t('uses')}</p><table className="dk-table"><tbody>{kids(Object.keys(n).map(function (k) {
              var bad = S.raw[k] < n[k];
              return <tr><td>{c.t('m_' + k)}</td><td className="r">{fmt(n[k], k)}</td><td className={`r ${bad ? "fa-red" : "dk-muted"}`}>{c.t('have')}{" "}{fmt(S.raw[k], k)}</td></tr>;
            }))}</tbody></table>{sh.length ? <p className="fa-warn"><i className="bi bi-exclamation-triangle" />{" "}{c.t('not_enough')}</p> : ""}<button type="button" className="dk-btn" data-act="startmo" disabled={sh.length > 0}><i className="bi bi-play-fill" />{" "}{c.t('start_mo')}</button></div><div className="dk-card"><h4>{c.t('orders')}</h4><ul className="fa-mos">{kids(S.orders.slice().reverse().map(function (o: Order) {
            var cls = table({
              running: 'acc',
              done: 'ok'
            })[o.st];
            return <li className={c.fresh('mo' + o.id + o.st).trim()}><div><b>{o.id}</b><small>{c.t('p_' + o.prod)}{" × "}{o.qty}</small></div><span className={`dk-st ${cls}`}>{c.t('ms_' + o.st)}</span>{o.st === 'running' ? <button type="button" className="dk-btn sm dark" data-act="finish" data-v={o.id}>{c.t('finish')}</button> : ""}</li>;
          }))}</ul></div></div>;
  } else if (S.tab === 'stock') {
    body = <div className="dk-grid2"><div className="dk-card"><h4>{c.t('raw')}</h4>{kids(Object.keys(MIN).map(function (k) {
          var pct = Math.min(100, S.raw[k] / (MIN[k] * 3) * 100),
            lowk = S.raw[k] < MIN[k];
          return <div className="ev-bud"><div className="dk-row"><span>{c.t('m_' + k)}</span><span className="dk-sp" />{lowk ? <span className="dk-st bad">{c.t('reorder')}</span> : ""}<small>{fmt(S.raw[k], k)}</small></div><div className={`dk-bar ${lowk ? "bad" : "ok"}`}><i style={{
                "--w": `${pct}%`
              }} /></div></div>;
        }))}<button type="button" className="dk-btn ghost sm" data-act="restock"><i className="bi bi-truck" />{" "}{c.t('restock')}</button></div><div className="dk-card"><h4>{c.t('finished')}</h4><table className="dk-table"><thead><tr><th>{c.t('product')}</th><th className="r">{c.t('in_stock')}</th><th className="r">{c.t('price')}</th></tr></thead><tbody>{kids(['jar', 'pack'].map(function (k) {
              return <tr className={c.fresh('fg' + k + S.fg[k]).trim()}><td>{c.t('p_' + k)}</td><td className="r"><b>{S.fg[k]}</b></td><td className="r">{c.baht(PRICE[k])}</td></tr>;
            }))}</tbody></table></div></div>;
  } else {
    var items = Object.keys(S.cart),
      total = items.reduce(function (a, k) {
        return a + S.cart[k] * PRICE[k];
      }, 0);
    body = <div className="dk-grid2"><div className="fa-pos">{kids(['jar', 'pack'].map(function (k) {
          return <button type="button" className="fa-prod" data-act="add" data-v={k} disabled={(S.cart[k] || 0) >= S.fg[k]}><span className={`fa-pic ${k}`} aria-hidden="true" /><b>{c.t('p_' + k)}</b><small>{c.baht(PRICE[k])}{" · "}{c.t('in_stock')}{" "}{S.fg[k]}</small></button>;
        }))}</div><div className="dk-card fa-bill"><h4>{c.t('bill')}<small>{c.t('bills_today')}{" "}{S.bills}</small></h4>{items.length ? <table className="dk-table"><tbody>{kids(items.map(function (k) {
              return <tr><td>{c.t('p_' + k)}</td><td className="r">{"× "}{S.cart[k]}</td><td className="r">{c.baht(S.cart[k] * PRICE[k])}</td><td className="r"><button type="button" className="dk-btn sm ghost" data-act="rm" data-v={k} aria-label="-"><i className="bi bi-dash" /></button></td></tr>;
            }))}</tbody></table> : <p className="dk-empty">{c.t('bill_empty')}</p>}<div className="dk-row fa-total"><span>{c.t('total')}</span><span className="dk-sp" /><b>{c.baht(total)}</b></div><button type="button" className="dk-btn" data-act="checkout" disabled={!items.length}><i className="bi bi-receipt" />{" "}{c.t('checkout')}</button>{S.lastBill ? <p className={`dk-muted fa-last${c.fresh('bill' + S.bills)}`}><i className="bi bi-check2-circle" />{" "}{c.t('paid_bill', {
            n: S.lastBill
          })}</p> : ""}</div></div>;
  }
  c.out.console = <>{stats}{tabs}<div className="ev-body">{body}</div></>;
}
const engine: DemoEngine<State> = {
  key: 'factory',
  hints: {
    1: ['[data-act="clockin"]', '[data-act="pview"][data-v="home"]'],
    2: function (c) {
      return c.S.leaves.some(function (l: Leave) {
        return l.me && l.st === 'pending';
      }) ? ['.fa-leaves li.is-mine [data-act="approve"]', '[data-act="tab"][data-v="hr"]'] : ['[data-act="sendleave"]', '[data-act="pview"][data-v="leave"]'];
    },
    3: ['[data-act="finish"]', '[data-act="startmo"]', '[data-act="tab"][data-v="prod"]'],
    4: ['[data-act="checkout"]', '[data-act="add"]', '[data-act="tab"][data-v="pos"]']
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
    pview: function (c, v: string) {
      c.S.phoneView = v;
    },
    ltype: function (c, v: string) {
      c.S.leaveForm.type = v;
    },
    lday: function (c, v: string) {
      c.S.leaveForm.day = v;
    },
    clockin: function (c) {
      var me = c.S.emps[0];
      me.in = hhmm(c.now());
      me.st = 'present';
      c.S.tab = 'hr';
      c.tick(1);
      c.nudge('staff');
    },
    sendleave: function (c) {
      c.S.leaves.push({
        id: 'L' + (c.S.leaves.length + 1) + '-' + c.now() % 1000,
        emp: 'Somsak K.',
        type: c.S.leaveForm.type,
        day: c.S.leaveForm.day,
        st: 'pending',
        me: 1
      });
      c.S.phoneView = 'home';
      c.S.tab = 'hr';
      c.nudge('staff');
    },
    approve: function (c, v: string) {
      c.S.leaves.forEach(function (l: Leave) {
        if (l.id === v) {
          l.st = 'approved';
          if (l.me) {
            c.S.notif = 'n_ok';
            c.tick(2);
            c.nudge('phone');
          }
        }
      });
    },
    reject: function (c, v: string) {
      c.S.leaves.forEach(function (l: Leave) {
        if (l.id === v) {
          l.st = 'rejected';
          if (l.me) {
            c.S.notif = 'n_no';
            c.nudge('phone');
          }
        }
      });
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    pprod: function (c, v: string) {
      c.S.plan.prod = v;
    },
    pqty: function (c, v: string) {
      c.S.plan.qty = Math.max(50, Math.min(500, c.S.plan.qty + Number(v)));
    },
    startmo: function (c) {
      var p = c.S.plan;
      if (short(c.S, p.prod, p.qty).length) return;
      var n = need(p.prod, p.qty);
      Object.keys(n).forEach(function (k) {
        c.S.raw[k] = +(c.S.raw[k] - n[k]).toFixed(2);
      });
      c.S.seq += 1;
      c.S.orders.push({
        id: 'MO-' + c.S.seq,
        prod: p.prod,
        qty: p.qty,
        st: 'running',
        mine: 1
      });
    },
    finish: function (c, v: string) {
      c.S.orders.forEach(function (o: Order) {
        if (o.id === v && o.st === 'running') {
          o.st = 'done';
          c.S.fg[o.prod] += o.qty;
          c.tick(3);
        }
      });
    },
    restock: function (c) {
      Object.keys(MIN).forEach(function (k) {
        if (c.S.raw[k] < MIN[k] * 2) c.S.raw[k] = +(MIN[k] * 3).toFixed(2);
      });
    },
    add: function (c, v: string) {
      if ((c.S.cart[v] || 0) < c.S.fg[v]) c.S.cart[v] = (c.S.cart[v] || 0) + 1;
      c.S.lastBill = null;
    },
    rm: function (c, v: string) {
      c.S.cart[v] -= 1;
      if (c.S.cart[v] <= 0) delete c.S.cart[v];
    },
    checkout: function (c) {
      var total = 0;
      Object.keys(c.S.cart).forEach(function (k) {
        c.S.fg[k] -= c.S.cart[k];
        total += c.S.cart[k] * PRICE[k];
      });
      if (!total) return;
      c.S.sales += total;
      c.S.bills += 1;
      c.S.lastBill = c.baht(total);
      c.S.cart = {};
      c.tick(4);
    }
  }
};
export default engine;
