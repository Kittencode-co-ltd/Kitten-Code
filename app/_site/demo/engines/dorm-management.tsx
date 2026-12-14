import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — dorm & apartment management (demo/dorm-management.html).
 * Console: the owner reads meters, issues the month's bills, sends LINE notices and sees who has paid.
 * Phone: the tenant of room 204 gets the bill with a PromptPay QR, pays and reads notices. Sample data only.
 */

var RATE = table({
    e: 8,
    w: 18
  }),
  RENT = 4500,
  ME = '204';
var ROOMS = ['101', '102', '103', '104', '201', '202', '203', '204', '301', '302', '303', '304'];
var VACANT = table({
    '103': 1,
    '302': 1
  }),
  LATE = table({
    '301': 1
  });
var NOTICES = ['water', 'clean', 'fire'];
function prev(r: string, k: string) {
  var n = Number(r);
  return k === 'e' ? 1200 + n % 97 * 3 : 300 + n % 41;
}
function used(r: string, k: string) {
  var n = Number(r);
  return k === 'e' ? 90 + n % 7 * 14 : 5 + n % 5;
}
/** e, w: the electricity and water meter readings typed in; sent: notices sent to tenants */
type State = { tab: string; e: string; w: string; saved: boolean; billed: boolean; paid: boolean; sent: { k: string; id: number }[]; notif: Notif | null; view: string; fix: null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    tab: 'meter',
    e: '',
    w: '',
    saved: false,
    billed: false,
    paid: false,
    sent: [],
    notif: null,
    view: 'home',
    fix: null
  };
}
function myUse(S: State) {
  return {
    e: Number(S.e) - prev(ME, 'e'),
    w: Number(S.w) - prev(ME, 'w')
  };
}
function bill(S: State, r: string) {
  var u = r === ME ? myUse(S) : {
    e: used(r, 'e'),
    w: used(r, 'w')
  };
  return {
    e: u.e,
    w: u.w,
    te: u.e * RATE.e,
    tw: u.w * RATE.w,
    total: RENT + u.e * RATE.e + u.w * RATE.w
  };
}
function month() {
  try {
    return new Date().toLocaleDateString(lang(), {
      month: 'long',
      year: 'numeric'
    });
  } catch (e) {
    return '';
  }
}
function lang() {
  var l = document.documentElement.lang || 'en';
  return l === 'zh' ? 'zh-CN' : l;
}
function phone(c: Ctx) {
  var S = c.S,
    body;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo dr-logo"><i className="bi bi-house-door" /></span><div><b>Kitten Residence</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  var b = S.billed ? bill(S, ME) : null;
  var billCard = b ? <div className={`qa-card dr-bill${c.fresh('bill' + S.billed)}`}><div className="dk-row"><b>{c.t('bill_h', {
          m: month()
        })}</b><span className="dk-sp" /><span className={`dk-st ${S.paid ? "ok" : "warn"}`}>{c.t(S.paid ? 'paid' : 'unpaid')}</span></div><div className="dr-lines"><div><span>{c.t('rent')}</span><b>{c.baht(RENT)}</b></div><div><span>{c.t('elec', {
            n: b.e
          })}</span><b>{c.baht(b.te)}</b></div><div><span>{c.t('water', {
            n: b.w
          })}</span><b>{c.baht(b.tw)}</b></div><div className="dr-tot"><span>{c.t('total')}</span><b>{c.baht(b.total)}</b></div></div>{S.paid ? <p className="qa-sub dr-rc"><i className="bi bi-receipt" />{" "}{c.t('receipt_no', {
        n: 'R-' + ME + '-' + (new Date().getMonth() + 1)
      })}</p> : <button type="button" className="qa-primary" data-act="view" data-v="pay"><i className="bi bi-qr-code" />{" "}{c.t('pay_btn')}</button>}</div> : <div className="qa-card dr-wait"><i className="bi bi-hourglass" />{" "}{c.t('no_bill')}</div>;
  if (S.view === 'pay' && b && !S.paid) {
    body = <><div className="qa-sheet-head"><button type="button" className="qa-back" data-act="view" data-v="home" aria-label={c.t('back')}><i className="bi bi-arrow-left" /></button><h3>PromptPay</h3><span /></div><div className="qa-card dr-pp"><b className="dr-amt">{c.baht(b.total)}</b><div className="dr-qr">{<c.FakeQR seed={'pp' + ME + b.total} label={"PromptPay"} />}</div><small>{c.t('pp_note')}</small></div><button type="button" className="qa-primary" data-act="pay"><i className="bi bi-check2-circle" />{" "}{c.t('paid_btn')}</button></>;
  } else {
    body = <><div className="dr-room"><small>{c.t('room')}</small><b>{ME}</b></div>{billCard}<p className="qa-sub">{c.t('notices')}</p>{S.sent.length ? kids(S.sent.slice().reverse().map(function (n: { id: number; k: string }, i: number) {
        return <div className={`qa-card dr-note${c.fresh('n' + n.id)}`}><i className="bi bi-megaphone" /><div><b>{c.t('nt_' + n.k)}</b><small>{c.t('ntd_' + n.k)}</small></div></div>;
      })) : <p className="qa-sub dr-none">{c.t('no_notice')}</p>}</>;
  }
  c.out.phone = <><header className="qa-head dr-line"><div className="qa-shop"><span className="qa-logo dr-logo"><i className="bi bi-house-door" /></span><div><strong>Kitten Residence</strong><small>LINE OA</small></div></div></header>{notif}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S;
  var occ = ROOMS.filter(function (r) {
    return !VACANT[r];
  });
  var paidN = S.billed ? occ.filter(function (r) {
    return r === ME ? S.paid : !LATE[r] && Number(r) % 3 !== 0;
  }).length : 0;
  var due = S.billed ? occ.reduce(function (a, r) {
    return a + bill(S, r).total;
  }, 0) : 0;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_occ')}</span><b>{occ.length}/{ROOMS.length}</b></div><div><span>{c.t('k_billed')}</span><b>{c.baht(due)}</b></div><div><span>{c.t('k_paid')}</span><b>{paidN}/{occ.length}</b></div><div><span>{c.t('k_late')}</span><b>{S.billed ? 1 : 0}</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['meter', 'bi-speedometer'], ['bills', 'bi-receipt'], ['rooms', 'bi-grid-3x3-gap'], ['notice', 'bi-megaphone']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}</button>;
    }))}</div>;
  var body;
  if (S.tab === 'meter') {
    var okE = Number(S.e) > prev(ME, 'e'),
      okW = Number(S.w) > prev(ME, 'w');
    body = <div className="dk-card"><h4>{c.t('meter_h', {
          m: month()
        })}<small>{c.t('rates', {
            e: RATE.e,
            w: RATE.w
          })}</small></h4><div className="dk-scroll"><table className="dk-table dr-mt"><thead><tr><th>{c.t('room')}</th><th className="r">{c.t('e_prev')}</th><th>{c.t('e_now')}</th><th className="r">{c.t('w_prev')}</th><th>{c.t('w_now')}</th></tr></thead><tbody>{kids(occ.map(function (r) {
              if (r === ME) return <tr className="ev-me"><td><b>{r}</b></td><td className="r">{prev(r, 'e')}</td><td><input className={`dk-input dr-in${S.e && !okE ? " is-bad" : ""}`} type="number" inputMode="numeric" data-bind="e" defaultValue={S.e} placeholder={String(prev(r, 'e') + 120)} disabled={S.saved} /></td><td className="r">{prev(r, 'w')}</td><td><input className={`dk-input dr-in${S.w && !okW ? " is-bad" : ""}`} type="number" inputMode="numeric" data-bind="w" defaultValue={S.w} placeholder={String(prev(r, 'w') + 6)} disabled={S.saved} /></td></tr>;
              return <tr><td>{r}</td><td className="r">{prev(r, 'e')}</td><td>{prev(r, 'e') + used(r, 'e')}</td><td className="r">{prev(r, 'w')}</td><td>{prev(r, 'w') + used(r, 'w')}</td></tr>;
            }))}</tbody></table></div><div className="dk-row dr-act"><p className="dk-muted">{c.t(S.saved ? 'saved_note' : 'meter_tip')}</p><span className="dk-sp" />{S.saved ? <button type="button" className="dk-btn ghost sm" data-act="edit"><i className="bi bi-pencil" />{" "}{c.t('edit')}</button> : <><button type="button" className="dk-btn" data-act="fill"><i className="bi bi-magic" />{" "}{c.t('fill')}</button><button type="button" className="dk-btn" data-act="savem" disabled={!(okE && okW)}><i className="bi bi-check2" />{" "}{c.t('save')}</button></>}</div></div>;
  } else if (S.tab === 'bills') {
    body = <div className="dk-card"><h4>{c.t('bills_h', {
          m: month()
        })}</h4>{S.billed ? <div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('room')}</th><th className="r">{c.t('rent')}</th><th className="r">{c.t('elec_s')}</th><th className="r">{c.t('water_s')}</th><th className="r">{c.t('total')}</th><th>{c.t('status')}</th></tr></thead><tbody>{kids(occ.map(function (r) {
              var b = bill(S, r),
                st = r === ME ? S.paid ? 'paid' : 'unpaid' : LATE[r] ? 'late' : Number(r) % 3 === 0 ? 'unpaid' : 'paid';
              return <tr className={r === ME ? "ev-me" + c.fresh('bp' + S.paid) : ""}><td><b>{r}</b></td><td className="r">{c.num(RENT)}</td><td className="r">{c.num(b.te)}</td><td className="r">{c.num(b.tw)}</td><td className="r"><b>{c.num(b.total)}</b></td><td><span className={`dk-st ${{
                    paid: 'ok',
                    unpaid: 'warn',
                    late: 'bad'
                  }[st]}`}>{c.t(st)}</span></td></tr>;
            }))}</tbody></table></div> : <div className="dr-gen"><p className="dk-muted">{c.t(S.saved ? 'gen_ready' : 'gen_wait')}</p><button type="button" className="dk-btn" data-act="gen" disabled={!S.saved}><i className="bi bi-send" />{" "}{c.t('gen')}</button></div>}</div>;
  } else if (S.tab === 'rooms') {
    body = <div className="dk-card"><h4>{c.t('rooms_h')}</h4><div className="dr-grid">{kids(ROOMS.map(function (r) {
          var st = VACANT[r] ? 'vac' : LATE[r] && S.billed ? 'late' : r === ME && S.billed && !S.paid ? 'due' : 'occ';
          return <div className={`dr-cell is-${st}${r === ME ? " is-me" : ""}`}><b>{r}</b><small>{c.t('rs_' + st)}</small></div>;
        }))}</div><div className="dr-legend">{kids(['occ', 'due', 'late', 'vac'].map(function (k) {
          return <span className={`is-${k}`}>{c.t('rs_' + k)}</span>;
        }))}</div></div>;
  } else {
    body = <div className="dk-card"><h4>{c.t('notice_h')}<small>{c.t('to_all', {
            n: occ.length
          })}</small></h4><div className="dr-nts">{kids(NOTICES.map(function (k) {
          var done = S.sent.some(function (n: { k: string }) {
            return n.k === k;
          });
          return <div className="dr-nt"><i className="bi bi-megaphone" /><div><b>{c.t('nt_' + k)}</b><small>{c.t('ntd_' + k)}</small></div>{done ? <span className="dk-st ok">{c.t('sent')}</span> : <button type="button" className="dk-btn sm" data-act="notice" data-v={k}><i className="bi bi-line" />{" "}{c.t('send')}</button>}</div>;
        }))}</div></div>;
  }
  c.out.console = <>{stats}{tabs}{body}</>;
}
const engine: DemoEngine<State> = {
  key: 'dorm',
  hints: {
    1: ['[data-act="savem"]:not([disabled])', '[data-act="fill"]', '[data-act="tab"][data-v="meter"]'],
    2: ['[data-act="gen"]', '[data-act="tab"][data-v="bills"]', '[data-act="fill"]'],
    3: ['[data-act="pay"]', '[data-act="view"][data-v="pay"]', '[data-act="gen"]', '[data-act="tab"][data-v="bills"]'],
    4: ['[data-act="notice"]', '[data-act="tab"][data-v="notice"]']
  },
  seed: seed,
  render: function (c) {
    phone(c);
    konsole(c);
  },
  onInput: function (c) {
    var okE = Number(c.S.e) > prev(ME, 'e'),
      okW = Number(c.S.w) > prev(ME, 'w');
    var b = c.console && c.console.querySelector<HTMLButtonElement>('[data-act="savem"]');
    if (b) b.disabled = !(okE && okW);
  },
  actions: {
    notif: function (c) {
      c.S.notif = null;
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    view: function (c, v: string) {
      c.S.view = v;
    },
    fill: function (c) {
      c.S.e = String(prev(ME, 'e') + 126);
      c.S.w = String(prev(ME, 'w') + 7);
    },
    savem: function (c) {
      if (!(Number(c.S.e) > prev(ME, 'e') && Number(c.S.w) > prev(ME, 'w'))) return false;
      c.S.saved = true;
      c.S.tab = 'bills';
      c.tick(1);
    },
    edit: function (c) {
      if (c.S.billed) {
        c.toast(c.t('locked'), 'bi-lock');
        return false;
      }
      c.S.saved = false;
    },
    gen: function (c) {
      if (!c.S.saved) return false;
      c.S.billed = true;
      c.S.notif = {
        k: 'n_bill',
        v: {
          t: c.baht(bill(c.S, ME).total)
        }
      };
      c.tick(2);
      c.nudge('phone');
    },
    pay: function (c) {
      c.S.paid = true;
      c.S.view = 'home';
      c.S.notif = {
        k: 'n_paid'
      };
      c.tick(3);
      c.nudge('staff');
    },
    notice: function (c, v: string) {
      if (c.S.sent.some(function (n: { k: string }) {
        return n.k === v;
      })) return false;
      c.S.sent.push({
        k: v,
        id: c.S.sent.length + 1
      });
      c.S.notif = {
        k: 'n_notice',
        v: {
          t: c.t('nt_' + v)
        }
      };
      c.tick(4);
      c.nudge('phone');
    }
  }
};
export default engine;
