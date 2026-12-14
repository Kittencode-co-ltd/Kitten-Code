import { kids } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — HR: time clock, leave & payroll (demo/hr-payroll.html).
 * Phone: an employee clocks in with location, asks for leave and reads the payslip.
 * Console: HR sees today's attendance, approves leave and runs payroll with sample deductions.
 * Sample people, salaries and rates only.
 */

var ME = '@me',
  EMP = 'Nan';
var STAFF: [name: string, base: number, extra: number][] = [[ME, 18000, 1200], ['Arm K.', 22000, 0], ['Fern T.', 16500, 800], ['Bank P.', 25000, 2400], ['Ploy S.', 19500, 0]];
var ATT: [name: string, time: string | null, status: string][] = [['Arm K.', '08:41', 'ok'], ['Fern T.', '08:56', 'ok'], ['Bank P.', '09:12', 'late'], ['Ploy S.', null, 'leave']];
var LEAVES: [name: string, type: string, day: number, status: string][] = [['Ploy S.', 'sick', 0, 'ok'], ['Arm K.', 'annual', 2, 'wait']];
var DAYS = [3, 4, 8];
var SSO_RATE = .05,
  SSO_CAP = 875;
type Leave = { t: string; d: number; st: string };
/** inAt: today's clock-in time; ltype / lday: the leave form; decided: the manager's answer per sample leave */
type State = { view: string; tab: string; inAt: string | null; ltype: string; lday: number | null; leave: Leave | null; decided: Record<string, string>; paid: boolean; notif: Notif | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    view: 'home',
    tab: 'time',
    inAt: null,
    ltype: 'annual',
    lday: null,
    leave: null,
    decided: {},
    paid: false,
    notif: null
  };
}
function now() {
  var d = new Date();
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
}
function day(n: number) {
  var d = new Date(),
    l = document.documentElement.lang || 'en';
  d.setDate(d.getDate() + n);
  try {
    return d.toLocaleDateString(l === 'zh' ? 'zh-CN' : l, {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  } catch (e) {
    return d.toDateString();
  }
}
function sso(b: number) {
  return Math.min(Math.round(b * SSO_RATE), SSO_CAP);
}
function who(c: Ctx, n: string) {
  return n === ME ? c.t('you', {
    n: EMP
  }) : n;
}
function phone(c: Ctx) {
  var S = c.S,
    body,
    me = STAFF[0];
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo nx-logo"><i className="bi bi-person-workspace" /></span><div><b>Kitten Works HR</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  var nav = <nav className="nx-nav">{kids([['home', 'bi-clock'], ['leave', 'bi-calendar2-minus'], ['pay', 'bi-receipt']].map(function (v) {
      return <button type="button" data-act="view" data-v={v[0]} aria-current={S.view === v[0] ? "page" : undefined}><i className={`bi ${v[1]}`} />{" "}{c.t('nav_' + v[0])}</button>;
    }))}</nav>;
  if (S.view === 'leave') {
    body = <><div className="qa-card nx-card"><div className="nx-row"><span>{c.t('lt_annual')}</span><b>{c.t('days_left', {
              n: S.leave && S.leave.st === 'ok' && S.leave.t === 'annual' ? 5 : 6
            })}</b></div><div className="nx-row"><span>{c.t('lt_sick')}</span><b>{c.t('days_left', {
              n: 30
            })}</b></div></div>{S.leave ? <div className={`qa-card nx-row${c.fresh('lv' + S.leave.st)}`}><i className="bi bi-calendar2-minus" /><span><b>{c.t('lt_' + S.leave.t)}</b><small>{day(DAYS[S.leave.d])}</small></span><span className={`dk-st ${S.leave.st === 'ok' ? "ok" : "warn"}`}>{c.t('ls_' + S.leave.st)}</span></div> : <><p className="qa-sub">{c.t('l_type')}</p><div className="nx-chips">{kids(['annual', 'sick', 'personal'].map(function (t) {
            return <button type="button" className={`nx-chip${S.ltype === t ? " is-on" : ""}`} data-act="ltype" data-v={t}>{c.t('lt_' + t)}</button>;
          }))}</div><p className="qa-sub">{c.t('l_day')}</p><div className="nx-chips">{kids(DAYS.map(function (d, i) {
            return <button type="button" className={`nx-chip${S.lday === i ? " is-on" : ""}`} data-act="lday" data-v={i}>{day(d)}</button>;
          }))}</div><button type="button" className="qa-primary" data-act="ask" disabled={S.lday == null}><i className="bi bi-send" />{" "}{c.t('ask')}</button></>}</>;
  } else if (S.view === 'pay') {
    body = S.paid ? <div className={`qa-card nx-card${c.fresh('slip')}`}><b>{c.t('slip_h')}</b><small>{c.t('period')}</small>{kids(([['base', me[1]], ['ot', me[2]], ['sso', -sso(me[1])]] as [string, number][]).map(function (r) {
        return <div className="nx-row" style={{
          marginTop: "6px"
        }}><span>{c.t('p_' + r[0])}</span><b>{r[1] < 0 ? "−" : ""}{c.baht(Math.abs(r[1]))}</b></div>;
      }))}<div className="nx-row" style={{
        marginTop: "8px",
        borderTop: "1px solid var(--qa-line)",
        paddingTop: "8px"
      }}><span><b>{c.t('p_net')}</b></span><b>{c.baht(me[1] + me[2] - sso(me[1]))}</b></div><p className="nx-note">{c.t('sample')}</p></div> : <div className="qa-card nx-card nx-big"><i className="bi bi-receipt" /><small>{c.t('slip_wait')}</small></div>;
  } else {
    body = <><div className={`qa-card nx-card nx-big${c.fresh('in' + !!S.inAt)}`}><small>{day(0)}</small><span className="nx-amt">{S.inAt || "--:--"}</span><small><i className="bi bi-geo-alt" />{" "}{c.t('geo')}</small>{S.inAt ? <span className="dk-st ok">{c.t('clocked', {
            t: S.inAt
          })}</span> : <button type="button" className="qa-primary" data-act="clock"><i className="bi bi-fingerprint" />{" "}{c.t('clock')}</button>}</div><p className="qa-sub">{c.t('hi', {
          n: EMP
        })}</p><div className="qa-card nx-row"><i className="bi bi-calendar2-check" /><span><b>{c.t('shift')}</b><small>08:30–17:30</small></span></div></>;
  }
  c.out.phone = <><header className="qa-head nx-head"><div className="qa-shop"><span className="qa-logo nx-logo"><i className="bi bi-person-workspace" /></span><div><strong>Kitten Works HR</strong><small>{c.t('app')}</small></div></div></header>{notif}{nav}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S;
  var att = ATT.map(function (a) {
    return {
      n: a[0],
      t: a[1],
      st: a[2]
    };
  });
  att.unshift({
    n: ME,
    t: S.inAt,
    st: S.inAt ? S.inAt > '09:00' ? 'late' : 'ok' : 'none'
  });
  var leaves = LEAVES.map(function (l, i) {
    return {
      id: 'l' + i,
      n: l[0],
      t: l[1],
      d: l[2],
      st: S.decided['l' + i] || l[3]
    };
  });
  if (S.leave) leaves.unshift({
    id: 'me',
    n: ME,
    t: S.leave.t,
    d: S.leave.d,
    st: S.leave.st
  });
  var waiting = leaves.filter(function (l) {
    return l.st === 'wait';
  }).length;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_staff')}</span><b>{STAFF.length}</b></div><div><span>{c.t('k_in')}</span><b>{att.filter(function (a) {
          return a.t;
        }).length}/{STAFF.length}</b></div><div><span>{c.t('k_leave')}</span><b>{waiting}</b></div><div><span>{c.t('k_payroll')}</span><b>{c.baht(STAFF.reduce(function (a, s) {
          return a + s[1] + s[2] - sso(s[1]);
        }, 0))}</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['time', 'bi-clock-history'], ['leave', 'bi-calendar2-minus'], ['payroll', 'bi-cash-stack']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}{t[0] === 'leave' && waiting ? <small>{waiting}</small> : ""}</button>;
    }))}</div>;
  var body,
    STC: Record<string, string> = {
      ok: 'ok',
      late: 'warn',
      leave: 'info',
      none: ''
    };
  if (S.tab === 'time') {
    body = <div className="dk-card"><h4>{c.t('att_h')}<small>{day(0)}</small></h4><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('emp')}</th><th>{c.t('in')}</th><th>{c.t('where')}</th><th>{c.t('status')}</th></tr></thead><tbody>{kids(att.map(function (a) {
              return <tr className={a.n === ME ? "ev-me" + c.fresh('att' + a.t) : ""}><td><b>{who(c, a.n)}</b></td><td>{a.t || "—"}</td><td>{a.t ? c.t('geo_short') : "—"}</td><td><span className={`dk-st ${STC[a.st]}`}>{c.t('a_' + a.st)}</span></td></tr>;
            }))}</tbody></table></div><p className="dk-muted nx-tip">{c.t('att_tip')}</p></div>;
  } else if (S.tab === 'leave') {
    body = <div className="dk-card"><h4>{c.t('leave_h')}</h4><div className="nx-list">{kids(leaves.map(function (l) {
          return <div className={`nx-li${l.n === ME ? " is-me" + c.fresh('lq' + l.st) : ""}`}><span className="nx-ic"><i className="bi bi-calendar2-minus" /></span><span><b>{who(c, l.n)}</b><small>{c.t('lt_' + l.t)}{" · "}{day(DAYS[l.d])}</small></span>{l.st === 'wait' ? <span className="dk-row"><button type="button" className="dk-btn sm ghost" data-act="decide" data-v={`${l.id}|no`}>{c.t('reject')}</button><button type="button" className="dk-btn sm ok" data-act="decide" data-v={`${l.id}|ok`}>{c.t('approve')}</button></span> : <span className={`dk-st ${l.st === 'ok' ? "ok" : "bad"}`}>{c.t('ls_' + l.st)}</span>}</div>;
        }))}</div>{S.leave ? "" : <p className="dk-muted nx-tip">{c.t('leave_tip')}</p>}</div>;
  } else {
    body = <div className="dk-card"><h4>{c.t('pay_h')}<small>{c.t('period')}</small></h4><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('emp')}</th><th className="r">{c.t('p_base')}</th><th className="r">{c.t('p_ot')}</th><th className="r">{c.t('p_sso')}</th><th className="r">{c.t('p_net')}</th></tr></thead><tbody>{kids(STAFF.map(function (s) {
              return <tr className={s[0] === ME ? "ev-me" : ""}><td><b>{who(c, s[0])}</b></td><td className="r">{c.num(s[1])}</td><td className="r">{c.num(s[2])}</td><td className="r">−{c.num(sso(s[1]))}</td><td className="r"><b>{c.num(s[1] + s[2] - sso(s[1]))}</b></td></tr>;
            }))}</tbody></table></div><div className="nx-acts">{S.paid ? <span className="dk-st ok">{c.t('sent', {
            n: STAFF.length
          })}</span> : <button type="button" className="dk-btn" data-act="run"><i className="bi bi-send-check" />{" "}{c.t('run')}</button>}</div><p className="dk-muted nx-tip">{c.t('pay_tip')}</p></div>;
  }
  c.out.console = <>{stats}{tabs}{body}</>;
}
const engine: DemoEngine<State> = {
  key: 'hr',
  hints: {
    1: ['[data-act="clock"]', '[data-act="view"][data-v="home"]'],
    2: ['[data-act="ask"]:not([disabled])', '[data-act="lday"]', '[data-act="view"][data-v="leave"]'],
    3: ['[data-act="decide"][data-v="me|ok"]', '[data-act="tab"][data-v="leave"]'],
    4: ['[data-act="run"]', '[data-act="tab"][data-v="payroll"]']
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
      c.S.view = v;
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    clock: function (c) {
      if (c.S.inAt) return false;
      c.S.inAt = now();
      c.S.tab = 'time';
      c.tick(1);
      c.nudge('staff');
    },
    ltype: function (c, v: string) {
      c.S.ltype = v;
    },
    lday: function (c, v: string) {
      c.S.lday = Number(v);
    },
    ask: function (c) {
      if (c.S.lday == null || c.S.leave) return false;
      c.S.leave = {
        t: c.S.ltype,
        d: c.S.lday,
        st: 'wait'
      };
      c.S.tab = 'leave';
      c.tick(2);
      c.nudge('staff');
      c.toast(c.t('t_ask', {
        n: EMP
      }), 'bi-calendar2-minus');
    },
    decide: function (c, v: string) {
      var p = String(v).split('|'),
        st = p[1];
      if (p[0] === 'me') {
        if (!c.S.leave || c.S.leave.st !== 'wait') return false;
        c.S.leave.st = st;
        c.S.notif = {
          k: st === 'ok' ? 'n_ok' : 'n_no',
          v: {
            d: day(DAYS[c.S.leave.d])
          }
        };
        c.nudge('phone');
        if (st === 'ok') c.tick(3);else c.S.leave = null;
      } else c.S.decided[p[0]] = st;
    },
    run: function (c) {
      if (c.S.paid) return false;
      c.S.paid = true;
      c.S.notif = {
        k: 'n_slip'
      };
      c.tick(4);
      c.nudge('phone');
    }
  }
};
export default engine;
