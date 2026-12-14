import { kids } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — fitness membership & class booking (demo/fitness-membership.html).
 * Phone: a member buys a plan, books classes (seat limits, waitlist) and shows a QR at the door.
 * Console: the front desk sees class rosters, frees seats (the waitlist moves up), scans QR check-ins
 * and reads the member list. Sample data and sample prices only.
 */

var ME = '@me',
  MEMBER = {
    name: 'Mint',
    id: 'M-0427'
  };
type Pkg = { id: string; days?: number; visits?: number; price: number };
type GymClass = { id: string; t: string; coach: string; cap: number; n: number; len: number };
type LogRow = { n: string; t: string; ok: boolean; c?: string };

var PKGS: Pkg[] = [{
  id: 'm1',
  days: 30,
  price: 1290
}, {
  id: 'v10',
  visits: 10,
  price: 1500
}, {
  id: 'm3',
  days: 90,
  price: 3290
}];
var CLASSES: GymClass[] = [{
  id: 'yoga',
  t: '07:00',
  coach: 'Nok',
  cap: 12,
  n: 9,
  len: 60
}, {
  id: 'hiit',
  t: '12:15',
  coach: 'Arm',
  cap: 10,
  n: 10,
  len: 45
}, {
  id: 'spin',
  t: '18:00',
  coach: 'Bee',
  cap: 16,
  n: 13,
  len: 45
}, {
  id: 'box',
  t: '19:30',
  coach: 'Kong',
  cap: 8,
  n: 5,
  len: 60
}];
var NAMES = ['Arm K.', 'Fern T.', 'Bank P.', 'Nan W.', 'Tong R.', 'Mai C.', 'Golf J.', 'Praew N.', 'Beam L.', 'Earth S.', 'Jane P.', 'Oat M.', 'Pim D.', 'Ton V.', 'Mew A.', 'Kao B.', 'Ice R.', 'Fon H.'];
var MEMBERS: [name: string, pkg: string, left: number, last: string][] = [['Ploy S.', 'm3', 41, 'today'], ['Arm K.', 'm1', 12, 'today'], ['Fern T.', 'v10', 4, 'yday'], ['Bank P.', 'm3', 77, 'week'], ['Nan W.', 'm1', 3, 'today'], ['Tong R.', 'v10', 7, 'week']];
var LOG = [['Arm K.', '06:48'], ['Nan W.', '06:55'], ['Fern T.', '07:02'], ['Ploy S.', '11:58']];
/** pick: the package chosen, pkg: the one paid for; left: days or visits left; rosters / wait: names booked and waiting per class */
type State = { view: string; tab: string; sel: string; pick: string | null; pkg: string | null; left: number; until: string | null; inAt: string | null; notif: Notif | null; rosters: Record<string, string[]>; wait: Record<string, string[]>; log: LogRow[] };
type Ctx = DemoCtx<State>;

function seed(): State {
  var rosters: Record<string, string[]> = {},
    off = 0;
  CLASSES.forEach(function (k) {
    rosters[k.id] = NAMES.slice(off % 8, off % 8 + k.n);
    off += 3;
  });
  return {
    view: 'home',
    tab: 'classes',
    sel: 'hiit',
    pick: null,
    pkg: null,
    left: 0,
    until: null,
    inAt: null,
    notif: null,
    rosters: rosters,
    wait: {
      yoga: [],
      hiit: ['Ploy S.'],
      spin: [],
      box: []
    },
    log: LOG.map(function (l) {
      return {
        n: l[0],
        t: l[1],
        ok: true
      };
    })
  };
}
// ids come from CLASSES and PKGS
function cls(id: string) {
  return CLASSES.find(function (k) { return k.id === id; })!;
}
function pkg(id: string) {
  return PKGS.find(function (p) { return p.id === id; })!;
}
function full(S: State, id: string) {
  return S.rosters[id].length >= cls(id).cap;
}
function mine(S: State, id: string) {
  return S.rosters[id].indexOf(ME) > -1;
}
function waitPos(S: State, id: string) {
  return S.wait[id].indexOf(ME) + 1;
}
function active(S: State) {
  return !!S.pkg && S.left > 0;
}
function lang() {
  var l = document.documentElement.lang || 'en';
  return l === 'zh' ? 'zh-CN' : l;
}
function dateIn(n: number) {
  var d = new Date();
  d.setDate(d.getDate() + n);
  try {
    return d.toLocaleDateString(lang(), {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch (e) {
    return d.toDateString();
  }
}
function now() {
  var d = new Date();
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
}
function who(c: Ctx, n: string) {
  return n === ME ? c.t('you', {
    n: MEMBER.name
  }) : n;
}
function leftText(c: Ctx, S: State) {
  return S.pkg === 'v10' ? c.t('visits_left', {
    n: S.left
  }) : c.t('valid_until', {
    d: S.until
  });
}
function bar(S: State, id: string) {
  var k = cls(id),
    n = S.rosters[id].length;
  return <span className={`ft-bar${n >= k.cap ? " is-full" : n / k.cap > .75 ? " is-near" : ""}`}><i style={{
      width: `${Math.round(n / k.cap * 100)}%`
    }} /></span>;
}
function promote(c: Ctx, id: string) {
  var S = c.S,
    r = S.rosters[id],
    w = S.wait[id],
    moved = 0;
  while (r.length < cls(id).cap && w.length) {
    var p = w.shift()!; // the loop checks w.length
    r.push(p);
    moved++;
    if (p === ME) {
      S.notif = {
        k: 'n_promo',
        v: {
          c: c.t('cl_' + id)
        }
      };
      c.nudge('phone');
    }
    c.toast(c.t('promo_toast', {
      n: p === ME ? MEMBER.name : p,
      c: c.t('cl_' + id)
    }), 'bi-arrow-up-circle');
  }
  if (moved) c.tick(4);
  return moved;
}
function phone(c: Ctx) {
  var S = c.S,
    body;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo ft-logo"><i className="bi bi-activity" /></span><div><b>Kitten Gym</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  var nav = S.view === 'pay' ? "" : <nav className="ft-nav">{kids([['home', 'bi-person-badge'], ['classes', 'bi-calendar-week'], ['pkgs', 'bi-tags']].map(function (v) {
      return <button type="button" data-act="view" data-v={v[0]} aria-current={S.view === v[0] ? "page" : undefined}><i className={`bi ${v[1]}`} />{" "}{c.t('nav_' + v[0])}</button>;
    }))}</nav>;
  if (S.view === 'pay' && S.pick) {
    var p = pkg(S.pick);
    body = <><div className="qa-sheet-head"><button type="button" className="qa-back" data-act="view" data-v="pkgs" aria-label={c.t('back')}><i className="bi bi-arrow-left" /></button><h3>PromptPay</h3><span /></div><div className="qa-card ft-pp"><small>{c.t('pk_' + p.id)}</small><b className="ft-amt">{c.baht(p.price)}</b><div className="ft-qr">{<c.FakeQR seed={'gym' + p.id} label={"PromptPay"} />}</div><small>{c.t('price_note')}</small></div><button type="button" className="qa-primary" data-act="buy"><i className="bi bi-check2-circle" />{" "}{c.t('paid_btn')}</button></>;
  } else if (S.view === 'pkgs') {
    body = <>{S.pkg ? <div className="qa-card ft-cur"><i className="bi bi-patch-check" /><div><b>{c.t('current', {
              p: c.t('pk_' + S.pkg)
            })}</b><small>{leftText(c, S)}</small></div></div> : ""}<p className="qa-sub">{c.t('pick_plan')}{" "}<span className="ft-note">{c.t('price_note')}</span></p>{kids(PKGS.map(function (p) {
        return <button type="button" className={`qa-card ft-pkg${S.pick === p.id ? " is-sel" : ""}`} data-act="pkg" data-v={p.id}><span><b>{c.t('pk_' + p.id)}</b><small>{c.t('pkd_' + p.id)}</small></span><strong>{c.baht(p.price)}</strong></button>;
      }))}<button type="button" className="qa-primary" data-act="view" data-v="pay" disabled={!S.pick}><i className="bi bi-qr-code" />{" "}{c.t('buy_btn')}</button></>;
  } else if (S.view === 'classes') {
    body = <><p className="qa-sub">{c.t('today_classes')}</p>{kids(CLASSES.map(function (k) {
        var n = S.rosters[k.id].length,
          act;
        if (mine(S, k.id)) act = <><span className="dk-st ok">{c.t('booked')}</span><button type="button" className="ft-link" data-act="cancel" data-v={k.id}>{c.t('cancel')}</button></>;else if (waitPos(S, k.id)) act = <span className="dk-st warn">{c.t('on_wait', {
            n: waitPos(S, k.id)
          })}</span>;else if (!active(S)) act = <button type="button" className="ft-btn ghost" data-act="view" data-v="pkgs">{c.t('need_plan')}</button>;else if (n >= k.cap) act = <button type="button" className="ft-btn ghost" data-act="wait" data-v={k.id}>{c.t('join_wait')}</button>;else act = <button type="button" className="ft-btn" data-act="book" data-v={k.id}>{c.t('book')}</button>;
        return <div className={`qa-card ft-cls${mine(S, k.id) ? " is-mine" : ""}${c.fresh('c' + k.id + n + mine(S, k.id))}`}><div className="ft-time"><b>{k.t}</b><small>{c.t('mins', {
                n: k.len
              })}</small></div><div className="ft-ci"><b>{c.t('cl_' + k.id)}</b><small>{c.t('coach', {
                n: k.coach
              })}</small>{bar(S, k.id)}<small>{c.t(n >= k.cap ? 'full' : 'seats', {
                n: n,
                c: k.cap
              })}</small></div><div className="ft-ca">{act}</div></div>;
      }))}</>;
  } else {
    var mineL = CLASSES.filter(function (k) {
      return mine(S, k.id);
    });
    var card = active(S) ? <div className={`qa-card ft-card${c.fresh('card' + S.pkg)}`}><div className="ft-ch"><span><small>Kitten Gym</small><b>{MEMBER.name}</b><small>{MEMBER.id}</small></span><span className="ft-plan">{c.t('pk_' + S.pkg)}</span></div><div className="ft-mqr">{<c.FakeQR seed={'member' + MEMBER.id} label={"Member"} />}</div><small className="ft-show">{S.inAt ? <><i className="bi bi-check2-circle" />{" "}{c.t('in_at', {
            t: S.inAt
          })}</> : c.t('show_qr')}</small><small className="ft-left">{leftText(c, S)}</small></div> : <div className="qa-card ft-none"><i className="bi bi-person-badge" /><b>{c.t('no_plan')}</b><small>{c.t('no_plan_d')}</small><button type="button" className="qa-primary" data-act="view" data-v="pkgs">{c.t('see_plans')}</button></div>;
    body = <><p className="qa-sub">{c.t('hi', {
          n: MEMBER.name
        })}</p>{card}<p className="qa-sub">{c.t('my_bookings')}</p>{mineL.length ? kids(mineL.map(function (k) {
        return <div className="qa-card ft-bk"><b>{k.t}</b><span>{c.t('cl_' + k.id)}<small>{c.t('coach', {
                n: k.coach
              })}</small></span></div>;
      })) : <p className="qa-sub ft-empty">{c.t('no_bookings')}{" "}<button type="button" className="ft-link" data-act="view" data-v="classes">{c.t('see_classes')}</button></p>}</>;
  }
  c.out.phone = <><header className="qa-head ft-head"><div className="qa-shop"><span className="qa-logo ft-logo"><i className="bi bi-activity" /></span><div><strong>Kitten Gym</strong><small>{c.t('app')}</small></div></div></header>{notif}{nav}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S;
  var booked = CLASSES.reduce(function (a, k) {
      return a + S.rosters[k.id].length;
    }, 0),
    cap = CLASSES.reduce(function (a, k) {
      return a + k.cap;
    }, 0);
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_members')}</span><b>{248 + (S.pkg ? 1 : 0)}</b></div><div><span>{c.t('k_in')}</span><b>{S.log.filter(function (l: LogRow) {
          return l.ok;
        }).length}</b></div><div><span>{c.t('k_classes')}</span><b>{CLASSES.length}</b></div><div><span>{c.t('k_fill')}</span><b>{Math.round(booked / cap * 100)}%</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['classes', 'bi-calendar-week'], ['door', 'bi-qr-code-scan'], ['members', 'bi-people']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}</button>;
    }))}</div>;
  var body;
  if (S.tab === 'classes') {
    var k = cls(S.sel),
      r = S.rosters[k.id],
      w = S.wait[k.id];
    body = <div className="ft-wrap"><div className="dk-card"><h4>{c.t('schedule')}</h4><div className="ft-sched">{kids(CLASSES.map(function (x) {
            var n = S.rosters[x.id].length;
            return <button type="button" className={`ft-row${S.sel === x.id ? " is-sel" : ""}`} data-act="sel" data-v={x.id}><b>{x.t}</b><span>{c.t('cl_' + x.id)}<small>{c.t('coach', {
                    n: x.coach
                  })}</small></span>{bar(S, x.id)}<em>{n}/{x.cap}{S.wait[x.id].length ? " · +" + S.wait[x.id].length : ""}</em></button>;
          }))}</div></div><div className="dk-card ft-roster"><h4>{c.t('cl_' + k.id)}{" · "}{k.t}<small>{c.t(r.length >= k.cap ? 'full' : 'seats', {
              n: r.length,
              c: k.cap
            })}</small></h4><ol>{kids(r.map(function (n: string, i: number) {
            return <li className={`${n === ME ? "is-me" : ""}${c.fresh('r' + k.id + n)}`}><span>{who(c, n)}</span><button type="button" className="ft-x" data-act="drop" data-v={`${k.id}|${i}`} aria-label={c.t('remove')} title={c.t('remove')}><i className="bi bi-x-lg" /></button></li>;
          }))}</ol><p className="ft-wl"><b>{c.t('waitlist')}</b>{" "}{w.length ? kids(w.map(function (n: string, i: number) {
            return <span>{i + 1}{". "}{who(c, n)}</span>;
          })) : <span className="dk-muted">{c.t('wait_none')}</span>}</p><p className="dk-muted ft-tip">{c.t('drop_tip')}</p></div></div>;
  } else if (S.tab === 'door') {
    body = <div className="ft-wrap"><div className="dk-card ft-door"><h4>{c.t('door_h')}</h4><div className="ft-cam"><span /><i className="bi bi-qr-code" /></div><p className="dk-muted">{c.t('door_tip', {
            n: MEMBER.name
          })}</p><button type="button" className="dk-btn" data-act="scan"><i className="bi bi-qr-code-scan" />{" "}{c.t('scan', {
            n: MEMBER.name
          })}</button></div><div className="dk-card"><h4>{c.t('log_h')}</h4><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('time')}</th><th>{c.t('member')}</th><th>{c.t('result')}</th></tr></thead><tbody>{kids(S.log.slice().reverse().map(function (l: LogRow, i: number) {
                return <tr className={`${l.n === ME ? "ev-me" : ""}${i === 0 ? c.fresh('lg' + S.log.length) : ""}`}><td>{l.t}</td><td>{who(c, l.n)}{l.c ? <small className="ft-for">{" · "}{c.t('cl_' + l.c)}</small> : ""}</td><td><span className={`dk-st ${l.ok ? "ok" : "bad"}`}>{c.t(l.ok ? 'r_ok' : 'r_no')}</span></td></tr>;
              }))}</tbody></table></div></div></div>;
  } else {
    var rows = MEMBERS.map(function (m) {
      return {
        n: m[0],
        p: m[1],
        left: m[1] === 'v10' ? c.t('visits_left', {
          n: m[2]
        }) : c.t('days_left', {
          n: m[2]
        }),
        last: c.t('lv_' + m[3])
      };
    });
    if (S.pkg) rows.unshift({
      n: ME,
      p: S.pkg,
      left: S.pkg === 'v10' ? c.t('visits_left', {
        n: S.left
      }) : c.t('days_left', {
        n: pkg(S.pkg).days
      }),
      last: S.inAt ? c.t('lv_today') : '—'
    });
    body = <div className="dk-card"><h4>{c.t('members_h')}<small>{c.t('members_n', {
            n: 248 + (S.pkg ? 1 : 0)
          })}</small></h4><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('member')}</th><th>{c.t('plan')}</th><th>{c.t('left')}</th><th>{c.t('last')}</th></tr></thead><tbody>{kids(rows.map(function (m) {
              return <tr className={m.n === ME ? "ev-me" + c.fresh('mrow') : ""}><td><b>{who(c, m.n)}</b></td><td>{c.t('pk_' + m.p)}</td><td>{m.left}</td><td>{m.last}</td></tr>;
            }))}</tbody></table></div></div>;
  }
  c.out.console = <>{stats}{tabs}{body}</>;
}
const engine: DemoEngine<State> = {
  key: 'fit',
  hints: {
    1: ['[data-act="buy"]', '.ft-pkg', '[data-act="view"][data-v="pkgs"]'],
    2: ['[data-act="book"]', '[data-act="view"][data-v="classes"]'],
    3: ['[data-act="scan"]', '[data-act="tab"][data-v="door"]'],
    4: ['.ft-roster [data-act="drop"]', '[data-act="sel"][data-v="hiit"]', '[data-act="tab"][data-v="classes"]']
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
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    sel: function (c, v: string) {
      c.S.sel = v;
    },
    view: function (c, v: string) {
      if (v === 'pay' && !c.S.pick) return false;
      c.S.view = v;
    },
    pkg: function (c, v: string) {
      c.S.pick = v;
    },
    buy: function (c) {
      var p = c.S.pick ? pkg(c.S.pick) : null;
      if (!p) return false;
      c.S.pkg = p.id;
      c.S.left = p.visits || p.days || 0;
      c.S.until = dateIn(p.days || 180);
      c.S.view = 'home';
      c.S.notif = {
        k: 'n_paid',
        v: {
          p: c.t('pk_' + p.id)
        }
      };
      c.tick(1);
      c.nudge('staff');
    },
    book: function (c, v: string) {
      if (!active(c.S)) {
        c.S.view = 'pkgs';
        return;
      }
      if (full(c.S, v) || mine(c.S, v)) return false;
      c.S.rosters[v].push(ME);
      c.S.sel = v;
      c.S.notif = {
        k: 'n_booked',
        v: {
          c: c.t('cl_' + v),
          t: cls(v).t
        }
      };
      c.tick(2);
      c.nudge('staff');
    },
    cancel: function (c, v: string) {
      var r = c.S.rosters[v],
        i = r.indexOf(ME);
      if (i < 0) return false;
      r.splice(i, 1);
      c.toast(c.t('cancelled'), 'bi-calendar-x');
      promote(c, v);
    },
    wait: function (c, v: string) {
      if (!active(c.S) || waitPos(c.S, v) || mine(c.S, v)) return false;
      c.S.wait[v].push(ME);
      c.S.sel = v;
      c.toast(c.t('wait_toast', {
        n: waitPos(c.S, v)
      }), 'bi-hourglass-split');
    },
    drop: function (c, v: string) {
      var p = String(v).split('|'),
        r = c.S.rosters[p[0]],
        i = Number(p[1]);
      if (!r || i >= r.length) return false;
      var n = r.splice(i, 1)[0];
      if (n === ME) c.S.notif = {
        k: 'n_dropped',
        v: {
          c: c.t('cl_' + p[0])
        }
      };
      if (!promote(c, p[0])) c.toast(c.t('seat_freed'), 'bi-person-dash');
    },
    scan: function (c) {
      var S = c.S;
      if (S.inAt) {
        c.toast(c.t('already', {
          t: S.inAt
        }), 'bi-info-circle');
        return false;
      }
      if (!active(S)) {
        S.log.push({
          n: ME,
          t: now(),
          ok: false
        });
        c.toast(c.t('denied'), 'bi-x-octagon');
        return;
      }
      var next = CLASSES.filter(function (k) {
        return mine(S, k.id);
      })[0];
      if (S.pkg === 'v10') S.left--;
      S.inAt = now();
      S.log.push({
        n: ME,
        t: S.inAt,
        ok: true,
        c: next ? next.id : undefined
      });
      S.notif = {
        k: 'n_in',
        v: {
          t: S.inAt
        }
      };
      c.tick(3);
      c.nudge('phone');
    }
  }
};
export default engine;
