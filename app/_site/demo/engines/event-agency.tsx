import type { ReactNode } from 'react';
import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine } from '../types';

/**
 * Live demo: event agency assistant (demo/event-agency.html).
 * Phone: a guest's e-invitation, RSVP and QR pass.
 * Staff screen: the agency's board for one event: timeline tasks, suppliers, budget, guest list and check-in.
 */

type Task = { id: string; ph: string; done?: number };
type Supplier = { id: string; cat: string; amt: number; st: string };
type Extra = { cat: string; item: string; amt: number };
type Guest = { n: string; co: string; r: string; in?: number; me?: number; plus?: number };

var CATS = ['venue', 'food', 'av', 'decor', 'marketing'];
var BUDGET = table({
  venue: 120000,
  food: 95000,
  av: 60000,
  decor: 40000,
  marketing: 25000
});
/** me: the visitor's own RSVP (sent / checked are 0 or 1); notif: the text key of the phone notification */
type State = { tab: string; tasks: Task[]; sup: Supplier[]; extra: Extra[]; guests: Guest[]; me: { name: string; plus: number; attend: string; sent: number; checked: number }; notif: string | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    tab: 'plan',
    tasks: [{
      id: 't1',
      ph: 'plan',
      done: 1
    }, {
      id: 't2',
      ph: 'plan',
      done: 1
    }, {
      id: 't3',
      ph: 'plan',
      done: 0
    }, {
      id: 't4',
      ph: 'prep',
      done: 0
    }, {
      id: 't5',
      ph: 'prep',
      done: 0
    }, {
      id: 't6',
      ph: 'prep',
      done: 0
    }, {
      id: 't7',
      ph: 'day',
      done: 0
    }, {
      id: 't8',
      ph: 'day',
      done: 0
    }],
    sup: [{
      id: 's1',
      cat: 'venue',
      amt: 110000,
      st: 'paid'
    }, {
      id: 's2',
      cat: 'food',
      amt: 88000,
      st: 'confirmed'
    }, {
      id: 's3',
      cat: 'av',
      amt: 54000,
      st: 'quote'
    }, {
      id: 's4',
      cat: 'decor',
      amt: 36000,
      st: 'quote'
    }, {
      id: 's5',
      cat: 'marketing',
      amt: 12500,
      st: 'confirmed'
    }],
    extra: [{
      cat: 'marketing',
      item: 'Facebook ads',
      amt: 8000
    }],
    guests: [{
      n: 'Somchai P.',
      co: 'Siam Retail',
      r: 'yes',
      in: 1
    }, {
      n: 'Napat K.',
      co: 'Blue Ocean Media',
      r: 'yes',
      in: 0
    }, {
      n: 'Kanya S.',
      co: 'Northern Foods',
      r: 'yes',
      in: 0
    }, {
      n: 'Lisa M.',
      co: 'Hotel Partners',
      r: 'no',
      in: 0
    }, {
      n: 'Tanawat R.',
      co: 'Café Chain TH',
      r: 'pending',
      in: 0
    }, {
      n: 'Pim A.',
      co: 'Lifestyle Mag',
      r: 'yes',
      in: 0
    }],
    me: {
      name: '',
      plus: 0,
      attend: 'yes',
      sent: 0,
      checked: 0
    },
    notif: null
  };
}
function spent(S: State, cat: string) {
  var a = 0;
  S.sup.forEach(function (s: Supplier) {
    if (s.cat === cat && s.st !== 'quote') a += s.amt;
  });
  S.extra.forEach(function (e: Extra) {
    if (e.cat === cat) a += e.amt;
  });
  return a;
}
function guestsAll(S: State): Guest[] {
  var g: Guest[] = S.guests.slice();
  if (S.me.sent) g.unshift({
    n: S.me.name || 'Guest',
    co: '',
    r: S.me.attend,
    in: S.me.checked,
    me: 1,
    plus: S.me.plus
  });
  return g;
}
function phone(c: Ctx) {
  var S = c.S,
    me = S.me,
    body;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo"><i className="bi bi-calendar2-event" /></span><div><b>{c.t('ev_name')}</b>{c.t(S.notif)}</div></div> : "";
  var card = <div className="ev-inv"><p className="ev-kick">{c.t('invited')}</p><h3>{c.t('ev_name')}</h3><p><i className="bi bi-calendar3" />{" "}{c.t('ev_date')}</p><p><i className="bi bi-geo-alt" />{" "}{c.t('ev_venue')}</p></div>;
  if (!me.sent) {
    body = <>{card}<form className="qa-card ev-rsvp" data-act-submit="rsvp"><label className="dk-field">{c.t('your_name')}<input className="dk-input" name="name" data-bind="me.name" required maxLength={40} defaultValue={me.name} placeholder={c.t('name_ph')} /></label><div className="qa-pills" role="radiogroup"><button type="button" className={`qa-pill${me.attend === 'yes' ? " is-on" : ""}`} data-act="attend" data-v="yes">{c.t('going')}</button><button type="button" className={`qa-pill${me.attend === 'no' ? " is-on" : ""}`} data-act="attend" data-v="no">{c.t('not_going')}</button></div><label className="dk-field">{c.t('plus')}<div className="qa-party sm"><button type="button" data-act="plus" data-v="-1" aria-label="-"><i className="bi bi-dash" /></button><b>{me.plus}</b><button type="button" data-act="plus" data-v="1" aria-label="+"><i className="bi bi-plus" /></button></div></label><button type="submit" className="qa-primary"><i className="bi bi-send" />{" "}{c.t('send_rsvp')}</button></form></>;
  } else if (me.attend === 'no') {
    body = <>{card}<div className="qa-card"><p className="qa-h">{c.t('thanks_no')}</p></div><button type="button" className="qa-ghost" data-act="undo">{c.t('change')}</button></>;
  } else {
    body = <>{card}<div className={`ev-pass${me.checked ? " is-in" : ""}`}><p>{c.t('your_pass')}</p>{<c.FakeQR seed={'ev' + me.name} label={c.t('your_pass')} />}<b>{me.name}{me.plus ? " +" + me.plus : ""}</b><span>{me.checked ? c.t('welcome') : c.t('show_pass')}</span></div>{me.checked ? <div className="qa-card"><p className="qa-sub">{c.t('agenda')}</p><ul className="ev-agenda"><li><b>18:00</b>{c.t('ag1')}</li><li><b>18:45</b>{c.t('ag2')}</li><li><b>19:30</b>{c.t('ag3')}</li></ul></div> : ""}<button type="button" className="qa-ghost" data-act="undo">{c.t('change')}</button></>;
  }
  c.out.phone = <><header className="qa-head"><div className="qa-shop"><span className="qa-logo"><i className="bi bi-stars" /></span><div><strong>{c.t('agency')}</strong><small>{c.t('e_invite')}</small></div></div></header>{notif}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S;
  var done = S.tasks.filter(function (t: Task) {
    return t.done;
  }).length;
  var tb = CATS.reduce(function (a, k) {
    return a + BUDGET[k];
  }, 0);
  var ts = CATS.reduce(function (a, k) {
    return a + spent(S, k);
  }, 0);
  var g = guestsAll(S),
    yes = g.filter(function (x) {
      return x.r === 'yes';
    }).length,
    inn = g.filter(function (x) {
      return x.in;
    }).length;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('days_left')}</span><b>12</b></div><div><span>{c.t('progress')}</span><b>{Math.round(done / S.tasks.length * 100)}%</b></div><div><span>{c.t('budget_used')}</span><b>{Math.round(ts / tb * 100)}%</b></div><div><span>{c.t('rsvp')}</span><b>{yes}{" / "}{g.length}</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['plan', 'bi-list-check'], ['sup', 'bi-truck'], ['budget', 'bi-cash-coin'], ['guests', 'bi-people']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}{t[0] === 'guests' ? <>{" "}<small>{inn}</small></> : ""}</button>;
    }))}</div>;
  var body: ReactNode = '';
  if (S.tab === 'plan') {
    body = <><div className="dk-bar ok ev-prog"><i style={{
          "--w": `${done / S.tasks.length * 100}%`
        }} /></div><div className="dk-grid3">{kids(['plan', 'prep', 'day'].map(function (ph) {
          return <div className="dk-card"><h4>{c.t('ph_' + ph)}</h4><ul className="ev-tasks">{kids(S.tasks.filter(function (t: Task) {
                return t.ph === ph;
              }).map(function (t: Task) {
                return <li><button type="button" className={`ev-check${t.done ? " is-done" : ""}`} data-act="task" data-v={t.id} aria-pressed={!!t.done}><span><i className="bi bi-check-lg" /></span>{c.t('tasks.' + t.id)}</button></li>;
              }))}</ul></div>;
        }))}</div></>;
  } else if (S.tab === 'sup') {
    body = <div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('supplier')}</th><th>{c.t('category')}</th><th className="r">{c.t('amount')}</th><th>{c.t('status')}</th><th /></tr></thead><tbody>{kids(S.sup.map(function (s: Supplier) {
            var next = table({
              quote: ['confirmed', 'confirm'],
              confirmed: ['paid', 'mark_paid']
            })[s.st];
            var cls = table({
              quote: 'warn',
              confirmed: 'info',
              paid: 'ok'
            })[s.st];
            return <tr className={c.fresh(s.id + s.st).trim()}><td><b>{c.t('sups.' + s.id)}</b></td><td>{c.t('cat_' + s.cat)}</td><td className="r">{c.baht(s.amt)}</td><td><span className={`dk-st ${cls}`}>{c.t('st_' + s.st)}</span></td><td className="r">{next ? <button type="button" className={`dk-btn sm${s.st === 'quote' ? "" : " ghost"}`} data-act="sup" data-v={s.id}>{c.t(next[1])}</button> : <i className="bi bi-check2-all" style={{
                  color: "#1e9e5a"
                }} />}</td></tr>;
          }))}</tbody></table></div>;
  } else if (S.tab === 'budget') {
    body = <div className="dk-grid2"><div className="dk-card"><h4>{c.t('by_cat')}<small>{c.baht(ts)}{" / "}{c.baht(tb)}</small></h4>{kids(CATS.map(function (k) {
          var sp = spent(S, k),
            pct = sp / BUDGET[k] * 100;
          return <div className="ev-bud"><div className="dk-row"><span>{c.t('cat_' + k)}</span><span className="dk-sp" /><small>{c.baht(sp)}{" / "}{c.baht(BUDGET[k])}</small></div><div className={`dk-bar ${pct > 100 ? "bad" : pct > 85 ? "warn" : "ok"}`}><i style={{
                "--w": `${Math.min(100, pct)}%`
              }} /></div></div>;
        }))}</div><form className="dk-card ev-exp" data-act-submit="expense"><h4>{c.t('add_exp')}</h4><label className="dk-field">{c.t('category')}<select className="dk-select" name="cat">{kids(CATS.map(function (k) {
              return <option value={k}>{c.t('cat_' + k)}</option>;
            }))}</select></label><label className="dk-field">{c.t('item')}<input className="dk-input" name="item" required maxLength={40} placeholder={c.t('item_ph')} /></label><label className="dk-field">{c.t('amount')}<input className="dk-input" name="amt" type="number" min="1" max="1000000" required placeholder="5000" /></label><button type="submit" className="dk-btn"><i className="bi bi-plus-lg" />{" "}{c.t('add')}</button><ul className="dk-log">{kids(S.extra.slice().reverse().map(function (e: Extra, i: number) {
            return <li className={i === 0 ? c.fresh('ex' + S.extra.length).trim() : ""}><code>{c.t('cat_' + e.cat)}</code>{e.item}<span className="dk-sp" />{c.baht(e.amt)}</li>;
          }))}</ul></form></div>;
  } else {
    body = <><div className="dk-row ev-door"><button type="button" className="dk-btn" data-act="scanme" disabled={!(S.me.sent && S.me.attend === 'yes' && !S.me.checked)}><i className="bi bi-qr-code-scan" />{" "}{c.t('scan_pass')}</button><span className="dk-muted">{c.t('checked_in')}{": "}<b>{inn}</b>{" / "}{yes}</span></div><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('guest')}</th><th>{c.t('company')}</th><th>RSVP</th><th>{c.t('door')}</th></tr></thead><tbody>{kids(g.map(function (x, i) {
              var rc = table({
                yes: 'ok',
                no: 'bad',
                pending: 'warn'
              })[x.r];
              return <tr className={x.me ? "ev-me " + c.fresh('me' + x.r + x.in).trim() : ""}><td><b>{x.n}{x.plus ? " +" + x.plus : ""}</b>{x.me ? <>{" "}<span className="qc-you">{c.t('you')}</span></> : ""}</td><td>{x.co || '—'}</td><td><span className={`dk-st ${rc}`}>{c.t('r_' + x.r)}</span></td><td>{x.in ? <span className="dk-st ok">{c.t('in')}</span> : x.r === 'yes' ? <button type="button" className="dk-btn sm ghost" data-act="checkin" data-v={x.me ? "me" : i - (S.me.sent ? 1 : 0)}>{c.t('check_in')}</button> : "—"}</td></tr>;
            }))}</tbody></table></div></>;
  }
  c.out.console = <>{stats}{tabs}<div className="ev-body">{body}</div></>;
}
function checkMe(c: Ctx) {
  c.S.me.checked = 1;
  c.S.notif = 'n_in';
  c.tick(4);
  c.nudge('phone');
}
const engine: DemoEngine<State> = {
  key: 'event',
  hints: {
    1: ['.ev-rsvp input', '.ev-rsvp [type="submit"]'],
    2: ['[data-act="task"]', '[data-act="tab"][data-v="plan"]'],
    3: ['[data-act="sup"]', '[data-act="tab"][data-v="sup"]'],
    4: ['[data-act="scanme"]', '[data-act="checkin"][data-v="me"]', '[data-act="tab"][data-v="guests"]', '.ev-rsvp input']
  },
  seed: seed,
  render: function (c) {
    phone(c);
    konsole(c);
  },
  actions: {
    attend: function (c, v: string) {
      c.S.me.attend = v;
    },
    plus: function (c, v: string) {
      c.S.me.plus = Math.max(0, Math.min(4, c.S.me.plus + Number(v)));
    },
    rsvp: function (c, fd: FormData) {
      var n = String(fd.get('name') || '').trim();
      if (!n) return false;
      c.S.me.name = n;
      c.S.me.sent = 1;
      c.S.tab = 'guests';
      c.S.notif = null;
      c.tick(1);
      c.nudge('staff');
    },
    undo: function (c) {
      c.S.me.sent = 0;
      c.S.me.checked = 0;
      c.S.notif = null;
    },
    notif: function (c) {
      c.S.notif = null;
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    task: function (c, v: string) {
      c.S.tasks.forEach(function (t: Task) {
        if (t.id === v) t.done = t.done ? 0 : 1;
      });
      c.tick(2);
    },
    sup: function (c, v: string) {
      c.S.sup.forEach(function (s: Supplier) {
        if (s.id === v) s.st = s.st === 'quote' ? 'confirmed' : 'paid';
      });
      c.tick(3);
    },
    expense: function (c, fd: FormData, form) {
      var amt = Number(fd.get('amt')),
        item = String(fd.get('item') || '').trim();
      if (!item || !(amt > 0)) return false;
      c.S.extra.push({
        cat: String(fd.get('cat')),
        item: item.slice(0, 40),
        amt: Math.min(amt, 1000000)
      });
      (form as unknown as HTMLFormElement).reset();
    },
    scanme: function (c) {
      checkMe(c);
    },
    checkin: function (c, v: string) {
      if (v === 'me') return checkMe(c);
      var g = c.S.guests[Number(v)];
      if (g) g.in = 1;
    }
  }
};
export default engine;
