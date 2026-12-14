import type { ReactNode } from 'react';
import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine, Notif, Vars } from '../types';

/**
 * KITTEN CODE demo — clinic / salon booking with loyalty points (demo/clinic-booking.html).
 * Phone: the member app (book a treatment, points, rewards). Console: the day's schedule by
 * staff, reminders, check-in, and the customer profile. Sample data in this browser only.
 */

var SVC = table({
  facial: {
    min: 60,
    p: 1200,
    c: 'cl-a'
  },
  laser: {
    min: 45,
    p: 2500,
    c: 'cl-b'
  },
  consult: {
    min: 30,
    p: 0,
    c: 'cl-c'
  }
});
var STAFF = ['mai', 'ann'];
var SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
var REWARDS = table({
  mask: 200,
  off: 400
});
var NAMES = ['Ploy', 'Bee', 'Nina', 'Kwan', 'Joy', 'Fah', 'Mint', 'Ice', 'Pim', 'Aom'];
var GOLD = 500;
/** pick: the booking being made, step by step; bk: the booking once confirmed; hist: services done; used: rewards redeemed */
type State = { view: string; pick: { svc?: string; staff?: string; day?: number; slot?: number | null }; bk: Booking | null; pts: number; visits: number; spent: number; hist: string[]; used: string[]; notif: Notif | null; tab: string };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    view: 'home',
    pick: {},
    bk: null,
    pts: 180,
    visits: 4,
    spent: 9800,
    hist: [],
    used: [],
    notif: null,
    tab: 'cal'
  };
}
type Booking = { svc: string; day: number; slot: number; staff: string; st: string };

function h(a: number, b: number, c: number) {
  var x = a * 73856093 ^ b * 19349663 ^ c * 83492791;
  return Math.abs(x) % 97;
}
function other(day: number, s: number, i: number) {
  var v = h(day + 3, s + 1, i + 5);
  if (v % 3 !== 0) return null;
  var svcs = Object.keys(SVC);
  return {
    n: NAMES[v % NAMES.length],
    svc: svcs[Math.floor(v / 3) % svcs.length]
  };
}
function lang() {
  var l = document.documentElement.lang || 'en';
  return l === 'zh' ? 'zh-CN' : l;
}
function dayDate(i: number) {
  var d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + i);
  return d;
}
function dayLabel(i: number, long?: boolean) {
  try {
    return dayDate(i).toLocaleDateString(lang(), long ? {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    } : {
      weekday: 'short'
    });
  } catch (e) {
    return dayDate(i).toDateString();
  }
}
function tier(p: number) {
  return p >= GOLD ? 'gold' : 'silver';
}
function phone(c: Ctx) {
  var S = c.S,
    P = S.pick,
    body: ReactNode = '',
    head;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo"><i className="bi bi-flower1" /></span><div><b>Kitten Clinic</b>{c.t(S.notif.k, S.notif.v ? fill(c, S.notif.v) : undefined)}</div></div> : "";
  var back = function (to: string) {
    return <button type="button" className="qa-back" data-act="view" data-v={to} aria-label={c.t('back')}><i className="bi bi-arrow-left" /></button>;
  };
  if (S.view === 'svc') {
    body = <><div className="qa-sheet-head">{back('home')}<h3>{c.t('choose_svc')}</h3><span /></div>{kids(Object.keys(SVC).map(function (k) {
        return <button type="button" className={`qa-opt cl-svc ${SVC[k].c}`} data-act="svc" data-v={k}><span className="cl-dot" /><span>{c.t('sv_' + k)}<small>{c.t('min', {
                n: SVC[k].min
              })}</small></span><b>{SVC[k].p ? c.baht(SVC[k].p) : c.t('free')}</b></button>;
      }))}</>;
  } else if (S.view === 'staff') {
    body = <><div className="qa-sheet-head">{back('svc')}<h3>{c.t('choose_staff')}</h3><span /></div>{kids(STAFF.concat(['any']).map(function (k) {
        return <button type="button" className="qa-opt cl-opt" data-act="staff" data-v={k}><span className={`cl-av ${k}`}>{k === 'any' ? <i className="bi bi-people" /> : k.charAt(0).toUpperCase()}</span><span>{c.t('st_' + k)}<small>{c.t('role_' + k)}</small></span><b><i className="bi bi-chevron-right" /></b></button>;
      }))}</>;
  } else if (S.view === 'time') {
    // the steps before set the service and the staff
    var day = P.day || 0, svc = P.svc || '', staffPick = P.staff || 'any';
    body = <><div className="qa-sheet-head">{back('staff')}<h3>{c.t('choose_time')}</h3><span /></div><div className="cl-days">{kids([0, 1, 2, 3, 4, 5, 6].map(function (i) {
          var d = dayDate(i);
          return <button type="button" className={`cl-day${day === i ? " is-on" : ""}`} data-act="day" data-v={i}><small>{dayLabel(i)}</small><b>{d.getDate()}</b></button>;
        }))}</div><div className="cl-times">{kids(SLOTS.map(function (t, si) {
          var off = free(staffPick, day, si) === null;
          return <button type="button" className={`cl-time${P.slot === si ? " is-on" : ""}`} data-act="slot" data-v={si} disabled={off}>{t}</button>;
        }))}</div><div className="qa-card cl-sum"><span className={`cl-dot ${SVC[svc].c}`} /><div><b>{c.t('sv_' + svc)}</b><small>{c.t('st_' + P.staff)}{P.slot != null ? " · " + dayLabel(day, true) + " " + SLOTS[P.slot] : ""}</small></div><b>{SVC[svc].p ? c.baht(SVC[svc].p) : c.t('free')}</b></div><button type="button" className="qa-primary" data-act="confirm" disabled={P.slot == null}><i className="bi bi-calendar2-check" />{" "}{c.t('confirm')}</button></>;
  } else if (S.view === 'done') {
    var b = S.bk;
    body = <><div className="cl-done"><span className="cl-check"><i className="bi bi-check-lg" /></span><h3>{c.t('booked_ok')}</h3><p className="qa-sub">{c.t('booked_note')}</p></div>{b ? apptCard(c, b) : ""}<button type="button" className="qa-primary" data-act="view" data-v="home">{c.t('done_btn')}</button></>;
  } else {
    var tr = tier(S.pts),
      pct = Math.min(100, S.pts / GOLD * 100);
    body = <><div className={`cl-member ${tr}`}><div className="dk-row"><span>{c.t('member')}</span><span className="dk-sp" /><b>{c.t('tier_' + tr)}</b></div><strong className={`cl-pts${c.fresh('pts' + S.pts)}`}>{c.num(S.pts)}{" "}<small>{c.t('pts')}</small></strong><div className="cl-prog"><i style={{
            "--w": `${pct}%`
          }} /></div><small>{tr === 'gold' ? c.t('is_gold') : c.t('to_gold', {
            n: GOLD - S.pts
          })}</small></div><p className="qa-sub">{c.t('next_appt')}</p>{S.bk && S.bk.st !== 'done' ? apptCard(c, S.bk) : <button type="button" className="qa-primary" data-act="view" data-v="svc"><i className="bi bi-plus-lg" />{" "}{c.t('book_now')}</button>}<p className="qa-sub">{c.t('rewards')}</p>{kids(Object.keys(REWARDS).map(function (k) {
        var used = S.used.indexOf(k) >= 0,
          can = S.pts >= REWARDS[k];
        return <div className={`qa-card cl-rw${used ? " is-used" : ""}`}><i className="bi bi-gift" /><div><b>{c.t('rw_' + k)}</b><small>{REWARDS[k]}{" "}{c.t('pts')}</small></div>{used ? <span className="dk-st ok">{c.t('redeemed')}</span> : <button type="button" className="dk-btn sm" data-act="redeem" data-v={k} disabled={!can}>{can ? c.t('redeem') : c.t('need_pts', {
              n: REWARDS[k] - S.pts
            })}</button>}</div>;
      }))}</>;
  }
  head = <header className="qa-head"><div className="qa-shop"><span className="qa-logo cl-logo"><i className="bi bi-flower1" /></span><div><strong>Kitten Clinic</strong><small>{c.t('clinic_sub')}</small></div></div></header>;
  c.out.phone = <>{head}{notif}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function fill(c: Ctx, v: Vars) {
  var o: Vars = {};
  Object.keys(v).forEach(function (k) {
    o[k] = k === 'svc' ? c.t('sv_' + v[k]) : k === 'day' ? dayLabel(Number(v[k]), true) : v[k];
  });
  return o;
}
function apptCard(c: Ctx, b: Booking) {
  return <div className="qa-card cl-appt"><span className={`cl-dot ${SVC[b.svc].c}`} /><div><b>{c.t('sv_' + b.svc)}</b><small>{dayLabel(b.day, true)}{" · "}{SLOTS[b.slot]}{" · "}{c.t('st_' + b.staff)}</small></div><span className={`dk-st ${({
      booked: 'info',
      reminded: 'acc',
      done: 'ok'
    } as Record<string, string>)[b.st]}`}>{c.t('s_' + b.st)}</span></div>;
}

// which staff is free for this slot; 'any' picks the first one free
function free(staff: string, day: number, si: number) {
  var list = staff === 'any' ? STAFF : [staff];
  for (var i = 0; i < list.length; i++) if (!other(day, STAFF.indexOf(list[i]), si)) return list[i];
  return null;
}
function konsole(c: Ctx) {
  var S = c.S,
    b = S.bk,
    day = b ? b.day : 0;
  var count = 0,
    rev = 0;
  STAFF.forEach(function (s, x) {
    SLOTS.forEach(function (t, si) {
      var o = other(0, x, si);
      if (o) {
        count++;
        rev += SVC[o.svc].p;
      }
    });
  });
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('kpi_today')}</span><b>{count}</b></div><div><span>{c.t('kpi_rev')}</span><b>{c.baht(rev + (S.hist.length ? S.hist.reduce(function (a: number, x: string) {
          return a + SVC[x].p;
        }, 0) : 0))}</b></div><div><span>{c.t('kpi_noshow')}</span><b>{b && b.st !== 'booked' ? "3%" : "6%"}</b></div><div><span>{c.t('kpi_return')}</span><b>68%</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['cal', 'bi-calendar3-week'], ['cust', 'bi-person-vcard']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}</button>;
    }))}</div>;
  var body;
  if (S.tab === 'cal') {
    var grid = <div className="cl-cal" style={{
      "--cols": `${STAFF.length}`
    }}><div className="cl-ch" />{kids(STAFF.map(function (s) {
        return <div className="cl-ch"><span className={`cl-av sm ${s}`}>{s.charAt(0).toUpperCase()}</span>{c.t('st_' + s)}</div>;
      }))}{kids(SLOTS.map(function (t, si) {
        return <><div className="cl-tm">{t}</div>{kids(STAFF.map(function (s, x) {
            if (b && b.day === day && b.slot === si && b.staff === s) return <div className={`cl-cell is-me ${SVC[b.svc].c}${c.fresh('bk' + b.day + si + s)}`}><b>{c.t('you')}</b><small>{c.t('sv_' + b.svc)}</small>{b.st === 'done' ? <i className="bi bi-check-circle-fill" /> : ""}</div>;
            var o = other(day, x, si);
            return o ? <div className={`cl-cell ${SVC[o.svc].c}`}><b>{o.n}</b><small>{c.t('sv_' + o.svc)}</small></div> : <div className="cl-cell is-free" />;
          }))}</>;
      }))}</div>;
    var side = <div className="dk-card cl-side"><h4>{c.t('your_bk')}</h4>{b ? <>{apptCard(c, b)}<div className="cl-acts"><button type="button" className="dk-btn ghost sm" data-act="remind" disabled={b.st !== 'booked'}><i className="bi bi-bell" />{" "}{b.st === 'booked' ? c.t('remind') : c.t('reminded')}</button><button type="button" className="dk-btn ok sm" data-act="complete" disabled={b.st === 'done'}><i className="bi bi-check2-circle" />{" "}{c.t('complete')}</button></div><p className="dk-muted">{c.t('earn_note')}</p></> : <p className="dk-empty">{c.t('no_bk')}</p>}</div>;
    body = <div className="cl-wrap"><div className="dk-card"><h4>{c.t('schedule')}<small>{dayLabel(day, true)}</small></h4><div className="dk-scroll">{grid}</div></div>{side}</div>;
  } else {
    var tr = tier(S.pts);
    body = <div className="dk-grid2"><div className="dk-card cl-prof"><h4>{c.t('cust')}</h4><div className="cl-who"><span className="cl-av lg you"><i className="bi bi-person" /></span><div><b>{c.t('you')}</b><span className={`cl-tier ${tr}`}>{c.t('tier_' + tr)}</span></div></div><div className="fa-tiles"><div className="qa-card"><small>{c.t('visits')}</small><b>{S.visits}</b></div><div className="qa-card"><small>{c.t('points')}</small><b className={c.fresh('cp' + S.pts).trim()}>{c.num(S.pts)}</b></div><div className="qa-card"><small>{c.t('spent')}</small><b>{c.baht(S.spent)}</b></div></div><p className="dk-muted">{c.t('history')}</p><ul className="cl-hist">{kids(S.hist.slice().reverse().map(function (x: string, i: number) {
            return <li className={c.fresh('h' + (S.hist.length - i)).trim()}><span>{c.t('today')}</span><b>{c.t('sv_' + x)}</b><small>+{Math.floor(SVC[x].p / 10)}{" "}{c.t('pts')}</small></li>;
          }))}<li><span>{c.t('last_month')}</span><b>{c.t('sv_facial')}</b><small>{"+120 "}{c.t('pts')}</small></li></ul></div><div className="dk-card"><h4>{c.t('members')}</h4><table className="dk-table"><thead><tr><th>{c.t('cust')}</th><th>{c.t('tier')}</th><th className="r">{c.t('points')}</th><th className="r">{c.t('visits')}</th></tr></thead><tbody>{kids(([['Ploy', 820, 14], ['Nina', 455, 7], [c.t('you'), S.pts, S.visits, 1], ['Kwan', 120, 2]] as [name: string, pts: number, visits: number, me?: number][]).map(function (r) {
              return <tr className={r[3] ? "ev-me" : ""}><td><b>{r[0]}</b></td><td><span className={`cl-tier ${tier(r[1])}`}>{c.t('tier_' + tier(r[1]))}</span></td><td className="r">{c.num(r[1])}</td><td className="r">{r[2]}</td></tr>;
            }))}</tbody></table></div></div>;
  }
  c.out.console = <>{stats}{tabs}{body}</>;
}
const engine: DemoEngine<State> = {
  key: 'clinic',
  hints: {
    1: ['[data-act="confirm"]', '.cl-time', '[data-act="staff"]', '[data-act="svc"]', '[data-act="view"][data-v="svc"]'],
    2: ['[data-act="remind"]', '[data-act="tab"][data-v="cal"]', '[data-act="confirm"]', '[data-act="view"][data-v="svc"]'],
    3: ['[data-act="complete"]', '[data-act="tab"][data-v="cal"]', '[data-act="view"][data-v="svc"]'],
    4: ['[data-act="redeem"]', '[data-act="view"][data-v="home"]', '[data-act="complete"]']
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
      if (v === 'svc') c.S.pick = {};
    },
    svc: function (c, v: string) {
      c.S.pick = {
        svc: v
      };
      c.S.view = 'staff';
    },
    staff: function (c, v: string) {
      c.S.pick.staff = v;
      c.S.pick.day = 0;
      c.S.pick.slot = null;
      c.S.view = 'time';
    },
    day: function (c, v: string) {
      c.S.pick.day = Number(v);
      c.S.pick.slot = null;
    },
    slot: function (c, v: string) {
      c.S.pick.slot = Number(v);
    },
    confirm: function (c) {
      var P = c.S.pick;
      if (P.slot == null || !P.svc) return false;
      var who = free(P.staff || 'any', P.day || 0, P.slot);
      if (!who) return false;
      c.S.bk = {
        svc: P.svc,
        staff: who,
        day: P.day || 0,
        slot: P.slot,
        st: 'booked'
      };
      c.S.view = 'done';
      c.S.tab = 'cal';
      c.tick(1);
      c.nudge('staff');
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    remind: function (c) {
      var b = c.S.bk;
      if (!b || b.st !== 'booked') return false;
      b.st = 'reminded';
      c.S.notif = {
        k: 'n_rem',
        v: {
          svc: b.svc,
          day: b.day,
          t: SLOTS[b.slot]
        }
      };
      c.tick(2);
      c.nudge('phone');
    },
    complete: function (c) {
      var b = c.S.bk;
      if (!b || b.st === 'done') return false;
      var earn = Math.floor(SVC[b.svc].p / 10) || 20;
      b.st = 'done';
      c.S.pts += earn;
      c.S.visits += 1;
      c.S.spent += SVC[b.svc].p;
      c.S.hist.push(b.svc);
      c.S.notif = {
        k: 'n_pts',
        v: {
          n: earn
        }
      };
      if (c.S.view === 'done') c.S.view = 'home';
      c.tick(3);
      c.nudge('phone');
    },
    redeem: function (c, v: string) {
      if (c.S.used.indexOf(v) >= 0 || c.S.pts < REWARDS[v]) return false;
      c.S.pts -= REWARDS[v];
      c.S.used.push(v);
      c.S.notif = {
        k: 'n_rw'
      };
      c.tick(4);
    }
  }
};
export default engine;
