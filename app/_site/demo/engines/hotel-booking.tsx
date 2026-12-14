import { kids } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — hotel & resort booking with front desk (demo/hotel-booking.html).
 * Phone: a guest picks dates and a room type, pays, gets a digital key after check-in and sends requests.
 * Console: the front desk sees the room board, checks the guest into a clean room, and housekeeping
 * marks rooms clean. Sample rooms and sample prices only.
 */

var ME = '@me',
  GUEST = 'Fah';
var TYPES: [id: string, price: number, icon: string][] = [['garden', 1800, 'bi-tree'], ['pool', 2900, 'bi-water'], ['villa', 4500, 'bi-house-heart']];
var ROOMS: [no: string, type: string, status: string][] = [['101', 'garden', 'free'], ['102', 'garden', 'dirty'], ['103', 'garden', 'busy'], ['201', 'pool', 'busy'], ['202', 'pool', 'dirty'], ['203', 'pool', 'free'], ['301', 'villa', 'busy'], ['302', 'villa', 'dirty']];
var STARTS = [0, 2, 5];
var REQS = ['late', 'towel', 'pickup'];
/** start: the check-in day (0 = today); rooms: each room's state (free / busy / dirty); reqs: guest requests, done: those handled */
type State = { view: string; start: number | null; nights: number; type: string | null; paid: boolean; room: string | null; rooms: Record<string, string>; sel: string; reqs: string[]; done: string[]; notif: Notif | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  var r: Record<string, string> = {};
  ROOMS.forEach(function (x) {
    r[x[0]] = x[2];
  });
  return {
    view: 'book',
    start: null,
    nights: 2,
    type: null,
    paid: false,
    room: null,
    rooms: r,
    sel: '101',
    reqs: [],
    done: [],
    notif: null
  };
}
function ty(id: string) {
  return TYPES.find(function (t) { return t[0] === id; })!; // ids come from TYPES
}
function rType(no: string) {
  for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i][0] === no) return ROOMS[i][1];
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
function total(S: State) {
  return S.type ? ty(S.type)[1] * S.nights : 0;
}
function free(S: State, t: string | null) {
  return ROOMS.filter(function (r) {
    return r[1] === t && S.rooms[r[0]] === 'free';
  }).length;
}
// only called once a start day is picked
function stay(c: Ctx, S: State) {
  var from = STARTS[S.start || 0];
  return day(from) + ' – ' + day(from + S.nights) + ' · ' + c.t('nights', {
    n: S.nights
  });
}
function phone(c: Ctx) {
  var S = c.S,
    body;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo nx-logo"><i className="bi bi-brightness-alt-high" /></span><div><b>Kitten Resort</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  if (S.view === 'pay') {
    body = <><div className="qa-card nx-card nx-big"><small>{c.t('rt_' + S.type)}</small><small>{stay(c, S)}</small><span className="nx-amt">{c.baht(total(S))}</span><div className="nx-qr">{<c.FakeQR seed={'hotel' + S.type + S.start + S.nights} label={"PromptPay"} />}</div><p className="nx-note">{c.t('sample')}</p></div><button type="button" className="qa-primary" data-act="pay"><i className="bi bi-check2-circle" />{" "}{c.t('paid_btn')}</button><button type="button" className="nx-link" data-act="view" data-v="book">{c.t('back')}</button></>;
  } else if (!S.paid) {
    body = <><p className="qa-sub">{c.t('checkin')}</p><div className="nx-chips">{kids(STARTS.map(function (d, i) {
          return <button type="button" className={`nx-chip${S.start === i ? " is-on" : ""}`} data-act="start" data-v={i}>{day(d)}</button>;
        }))}</div><div className="qa-card nx-row"><i className="bi bi-moon-stars" /><span><b>{c.t('nights', {
              n: S.nights
            })}</b></span><button type="button" className="nx-btn ghost" data-act="nights" data-v="-1" aria-label="-">−</button><button type="button" className="nx-btn ghost" data-act="nights" data-v="1" aria-label="+">+</button></div><p className="qa-sub">{c.t('room')}{" "}<span className="nx-note">{c.t('sample')}</span></p>{kids(TYPES.map(function (t) {
        return <button type="button" className={`qa-card nx-row${S.type === t[0] ? " is-sel" : ""}`} data-act="type" data-v={t[0]}><i className={`bi ${t[2]}`} /><span><b>{c.t('rt_' + t[0])}</b><small>{c.t('rd_' + t[0])}</small></span><span style={{
            flex: "none",
            textAlign: "right"
          }}><b>{c.baht(t[1])}</b><small>{c.t('per_night')}</small></span></button>;
      }))}<button type="button" className="qa-primary" data-act="view" data-v="pay" disabled={!(S.type && S.start != null)}><i className="bi bi-qr-code" />{" "}{S.type && S.start != null ? c.t('book_btn', {
          a: c.baht(total(S))
        }) : c.t('book_pick')}</button></>;
  } else {
    body = <><div className={`qa-card nx-card${c.fresh('bk' + S.room)}`}><b>{c.t('rt_' + S.type)}</b><small>{stay(c, S)}</small><small>{c.t('conf', {
            n: 'KR-2418'
          })}</small></div>{S.room ? <div className={`qa-card nx-card nx-big${c.fresh('key')}`}><i className="bi bi-key" /><b>{c.t('key_h', {
            r: S.room
          })}</b><small>{c.t('key_d')}</small></div> : <div className="qa-card nx-row"><i className="bi bi-hourglass-split" /><span><b>{c.t('wait_in')}</b><small>{c.t('wait_in_d')}</small></span></div>}<p className="qa-sub">{c.t('req_h')}</p><div className="nx-chips">{kids(REQS.map(function (r) {
          var on = S.reqs.indexOf(r) > -1,
            dn = S.done.indexOf(r) > -1;
          return <button type="button" className={`nx-chip${on ? " is-on" : ""}`} data-act="req" data-v={r} disabled={on}>{dn ? <><i className="bi bi-check2" />{" "}</> : on ? <><i className="bi bi-clock" />{" "}</> : ""}{c.t('rq_' + r)}</button>;
        }))}</div></>;
  }
  c.out.phone = <><header className="qa-head nx-head"><div className="qa-shop"><span className="qa-logo nx-logo"><i className="bi bi-brightness-alt-high" /></span><div><strong>Kitten Resort</strong><small>{c.t('app')}</small></div></div></header>{notif}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S,
    st = S.rooms;
  var cnt = function (k: string) {
    return ROOMS.filter(function (r) {
      return st[r[0]] === k;
    }).length;
  };
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_occ')}</span><b>{Math.round(cnt('busy') / ROOMS.length * 100)}%</b></div><div><span>{c.t('k_free')}</span><b>{cnt('free')}</b></div><div><span>{c.t('k_dirty')}</span><b>{cnt('dirty')}</b></div><div><span>{c.t('k_arr')}</span><b>{3 + (S.paid ? 1 : 0)}</b></div></div>;
  var board = <><h4>{c.t('board_h')}<small><span className="dk-st ok">{c.t('rs_free')}</span>{" "}<span className="dk-st info">{c.t('rs_busy')}</span>{" "}<span className="dk-st warn">{c.t('rs_dirty')}</span></small></h4><div className="nx-grid">{kids(ROOMS.map(function (r) {
        return <button type="button" className={`nx-cell is-${st[r[0]]}${S.sel === r[0] ? " is-sel" : ""}${c.fresh('c' + r[0] + st[r[0]])}`} data-act="sel" data-v={r[0]}><b>{r[0]}</b>{c.t('rt_' + r[1])}<br /><small>{S.room === r[0] ? c.t('you', {
              n: GUEST
            }) : c.t('rs_' + st[r[0]])}</small></button>;
      }))}</div></>;
  var s = S.sel,
    sst = st[s],
    want = S.paid && !S.room ? S.type : null,
    act;
  if (sst === 'dirty') act = <button type="button" className="dk-btn" data-act="clean"><i className="bi bi-stars" />{" "}{c.t('clean', {
      r: s
    })}</button>;else if (sst === 'free' && want && rType(s) === want) act = <button type="button" className="dk-btn" data-act="checkin"><i className="bi bi-key" />{" "}{c.t('check_in', {
      n: GUEST,
      r: s
    })}</button>;else if (sst === 'free' && want) act = <span className="dk-muted">{c.t('wrong_type', {
      t: c.t('rt_' + want)
    })}</span>;else act = <span className="dk-muted">{c.t('rs_' + sst)}</span>;
  board = <div className="dk-card">{board}<div className="nx-acts"><b style={{
        fontSize: ".86rem"
      }}>{c.t('room_n', {
          r: s
        })}</b>{act}</div><p className="dk-muted nx-tip">{c.t('board_tip')}</p></div>;
  var arr = <div className="dk-card"><h4>{c.t('arr_h')}</h4><div className="nx-list">{S.paid ? <div className={`nx-li is-me${c.fresh('arr')}`}><span className="nx-ic"><i className="bi bi-person" /></span><span><b>{c.t('you', {
              n: GUEST
            })}</b><small>{c.t('rt_' + S.type)}{" · "}{c.t('nights', {
              n: S.nights
            })}</small></span><span className={`dk-st ${S.room ? "ok" : "warn"}`}>{S.room ? c.t('in_room', {
            r: S.room
          }) : c.t('arriving')}</span></div> : ""}{kids([['Somchai T.', 'pool', 'in_room', '201'], ['Lisa M.', 'villa', 'arriving'], ['Ken W.', 'garden', 'arriving']].map(function (g) {
        return <div className="nx-li"><span className="nx-ic"><i className="bi bi-person" /></span><span><b>{g[0]}</b><small>{c.t('rt_' + g[1])}</small></span><span className={`dk-st ${g[3] ? "ok" : "warn"}`}>{c.t(g[2], {
              r: g[3]
            })}</span></div>;
      }))}</div>{S.paid && !S.room ? <p className="dk-muted nx-tip">{c.t('arr_tip', {
        t: c.t('rt_' + S.type)
      })}</p> : ""}{S.reqs.length ? <><h4 style={{
        marginTop: "14px"
      }}>{c.t('req_h')}</h4><div className="nx-list">{kids(S.reqs.map(function (r: string) {
          var dn = S.done.indexOf(r) > -1;
          return <div className={`nx-li${c.fresh('rq' + r + dn)}`}><span className="nx-ic"><i className="bi bi-bell" /></span><span><b>{c.t('rq_' + r)}</b><small>{c.t('you', {
                  n: GUEST
                })}{S.room ? " · " + S.room : ""}</small></span>{dn ? <span className="dk-st ok">{c.t('rq_done')}</span> : <button type="button" className="dk-btn sm" data-act="reqdone" data-v={r}>{c.t('rq_do')}</button>}</div>;
        }))}</div></> : ""}</div>;
  c.out.console = <>{stats}<div className="nx-wrap" style={{
      marginTop: "14px"
    }}>{board}{arr}</div></>;
}
const engine: DemoEngine<State> = {
  key: 'hotel',
  hints: {
    1: ['[data-act="view"][data-v="pay"]:not([disabled])', '[data-act="type"]', '[data-act="start"]'],
    2: ['[data-act="pay"]', '[data-act="view"][data-v="pay"]:not([disabled])'],
    3: ['[data-act="checkin"]', '.nx-cell.is-free'],
    4: ['[data-act="clean"]', '.nx-cell.is-dirty']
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
      if (v === 'pay' && !(c.S.type && c.S.start != null)) return false;
      c.S.view = v;
      if (v === 'pay') c.tick(1);
    },
    start: function (c, v: string) {
      c.S.start = Number(v);
    },
    nights: function (c, v: string) {
      var n = c.S.nights + Number(v);
      if (n < 1 || n > 7) return false;
      c.S.nights = n;
    },
    type: function (c, v: string) {
      c.S.type = v;
    },
    pay: function (c) {
      if (c.S.paid) return false;
      c.S.paid = true;
      c.S.view = 'stay';
      c.S.notif = {
        k: 'n_paid',
        v: {
          n: 'KR-2418'
        }
      };
      c.tick(2);
      c.nudge('staff');
      c.toast(c.t('t_new', {
        n: GUEST,
        t: c.t('rt_' + c.S.type)
      }), 'bi-calendar-check');
      if (!free(c.S, c.S.type)) c.toast(c.t('t_none', {
        t: c.t('rt_' + c.S.type)
      }), 'bi-exclamation-circle');
    },
    sel: function (c, v: string) {
      c.S.sel = v;
    },
    clean: function (c) {
      var s = c.S.sel;
      if (c.S.rooms[s] !== 'dirty') return false;
      c.S.rooms[s] = 'free';
      c.tick(4);
      c.toast(c.t('t_clean', {
        r: s
      }), 'bi-stars');
    },
    checkin: function (c) {
      var S = c.S,
        s = S.sel;
      if (!S.paid || S.room || S.rooms[s] !== 'free' || rType(s) !== S.type) return false;
      S.rooms[s] = 'busy';
      S.room = s;
      S.notif = {
        k: 'n_in',
        v: {
          r: s
        }
      };
      c.tick(3);
      c.nudge('phone');
    },
    req: function (c, v: string) {
      if (c.S.reqs.indexOf(v) > -1) return false;
      c.S.reqs.push(v);
      c.nudge('staff');
      c.toast(c.t('t_req', {
        r: c.t('rq_' + v)
      }), 'bi-bell');
    },
    reqdone: function (c, v: string) {
      if (c.S.done.indexOf(v) > -1) return false;
      c.S.done.push(v);
      c.S.notif = {
        k: 'n_req',
        v: {
          r: c.t('rq_' + v)
        }
      };
      c.nudge('phone');
    }
  }
};
export default engine;
