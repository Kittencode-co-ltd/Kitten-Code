import type { ReactNode } from 'react';
import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine } from '../types';

/**
 * Live demo: cinema / concert ticketing (demo/ticketing.html).
 * Phone: pick a showtime and seats, hold them with a countdown, pay, get a QR e-ticket.
 * Staff screen: live seat map with sales, and a door scanner that refuses a ticket used twice.
 */

type Ticket = { id: string; show: number; seats: string[]; used: boolean; usedAt?: string };
type Scan = { id: string; seats: string; t: number; ok?: boolean; first?: string };

var ROWS = 'ABCDEFGH'.split('');
var COLS = 10;
var PRICE = table({
  std: 180,
  pre: 260
});
var SHOWS = ['13:30', '16:10', '19:00', '21:40'];
var HOLD_MS = 5 * 60000;
function tier(seat: string) {
  return seat[0] >= 'G' ? 'pre' : 'std';
}
function price(seat: string) {
  return PRICE[tier(seat)];
}
function allSeats() {
  var a: string[] = [];
  ROWS.forEach(function (r) {
    for (var c = 1; c <= COLS; c++) a.push(r + c);
  });
  return a;
}
function seedSold(i: number) {
  var fill = [0.3, 0.45, 0.68, 0.38][i],
    h = 7 + i * 13,
    out: string[] = [];
  allSeats().forEach(function (s) {
    h = (h * 9301 + 49297) % 233280;
    if (h / 233280 < fill) out.push(s);
  });
  return out;
}
/** sel: seats being picked; held: seats on hold until a time; sold: taken seats per show; live: the seat another buyer just took */
type State = { show: number; sel: string[]; sold: string[][]; held: { show: number; seats: string[]; until: number } | null; tickets: Ticket[]; view: string; tab: string; scans: Scan[]; seq: number; live: { show: number; seat: string } | null; expired?: boolean; flash?: string | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    show: 2,
    sel: [],
    sold: [0, 1, 2, 3].map(seedSold),
    held: null,
    tickets: [],
    view: 'pick',
    tab: 'map',
    scans: [],
    seq: 1200,
    live: null
  };
}
function sum(seats: string[]) {
  return seats.reduce(function (a, s) {
    return a + price(s);
  }, 0);
}
function clock(ms: number) {
  var s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function hhmm(ts: number) {
  var d = new Date(ts);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function seatMap(c: Ctx, show: number, opts: { pick?: boolean; big?: boolean }) {
  var S = c.S,
    sold = S.sold[show],
    mine: string[] = [];
  S.tickets.forEach(function (tk: Ticket) {
    if (tk.show === show) mine = mine.concat(tk.seats);
  });
  var held = S.held && S.held.show === show ? S.held.seats : [];
  var rows = kids(ROWS.map(function (r) {
    var cells: ReactNode = '';
    for (var n = 1; n <= COLS; n++) {
      var id = r + n,
        cls = 'tk-seat ' + tier(id),
        dis = '';
      if (mine.indexOf(id) !== -1) cls += ' is-mine', dis = ' disabled';else if (held.indexOf(id) !== -1) cls += ' is-held', dis = ' disabled';else if (sold.indexOf(id) !== -1) cls += ' is-sold' + (S.live && S.live.seat === id && S.live.show === show ? ' is-new' : ''), dis = ' disabled';else if (opts.pick && S.sel.indexOf(id) !== -1) cls += ' is-sel';
      if (n === 6) cells = <>{cells}{<span className="tk-aisle" />}</>;
      cells = <>{cells}{opts.pick ? <button type="button" className={cls} data-act="seat" data-v={id} aria-label={id} disabled={!!dis} /> : <span className={cls} title={id} />}</>;
    }
    return <div className="tk-row"><em>{r}</em>{cells}<em>{r}</em></div>;
  }));
  return <div className={`tk-map${opts.big ? " big" : ""}`}><div className="tk-screen">{c.t('screen')}</div>{rows}</div>;
}
function legend(c: Ctx) {
  return <div className="tk-legend"><span><i className="tk-seat std" />{c.t('normal')}{" "}{c.baht(PRICE.std)}</span><span><i className="tk-seat pre" />{c.t('premium')}{" "}{c.baht(PRICE.pre)}</span><span><i className="tk-seat is-sold" />{c.t('taken')}</span><span><i className="tk-seat is-sel" />{c.t('yours')}</span></div>;
}
function phoneHtml(c: Ctx) {
  var S = c.S,
    body;
  var head = <header className="qa-head tk-head"><div className="tk-poster" aria-hidden="true"><i className="bi bi-film" /></div><div><strong>{c.t('movie')}</strong><small>{c.t('meta')}</small></div></header>;
  if (S.view === 'hold' && S.held) {
    var left = S.held.until - c.now();
    body = <div className="qa-pad"><div className="qa-sheet-head"><button type="button" className="qa-back" data-act="cancel" aria-label={c.t('back')}><i className="bi bi-arrow-left" /></button><h3>{c.t('hold_title')}</h3><span /></div><div className="qa-card tk-hold"><span>{c.t('hold_left')}</span><b className="tk-count" data-countdown="">{clock(left)}</b><div className="dk-bar"><i style={{
            "--w": `${Math.max(0, left / HOLD_MS * 100)}%`
          }} data-countbar="" /></div></div><div className="qa-card"><p className="qa-sub">{SHOWS[S.held.show]}{" · "}{c.t('seats')}</p><p className="tk-seats">{S.held.seats.join(', ')}</p></div><div className="qa-ppcard"><p className="qa-pplogo">PromptPay</p>{<c.FakeQR seed={'tk' + S.held.seats.join('')} label={c.t('pay_mock')} />}<p className="qa-amount">{c.baht(sum(S.held.seats))}</p><p className="qa-mock"><i className="bi bi-exclamation-triangle" />{" "}{c.t('pay_mock')}</p></div><button type="button" className="qa-primary" data-act="pay"><i className="bi bi-check2-circle" />{" "}{c.t('pay_sim')}</button></div>;
  } else if (S.view === 'ticket' && S.tickets.length) {
    var tk = S.tickets[S.tickets.length - 1];
    body = <div className="qa-pad"><p className="qa-h">{c.t('ticket_title')}</p><div className="tk-ticket"><div className="tk-tt"><b>{c.t('movie')}</b><span>{SHOWS[tk.show]}{" · Hall 3"}</span></div><div className="tk-tseats">{kids(tk.seats.map(function (s: string) {
            return <span>{s}</span>;
          }))}</div><div className="tk-tqr">{<c.FakeQR seed={tk.id} label={tk.id} />}<small>{tk.id}</small></div><p className={`tk-tstate ${tk.used ? "used" : ""}`}>{tk.used ? c.t('ok') : c.t('ticket_hint')}</p></div><button type="button" className="qa-ghost" data-act="more"><i className="bi bi-plus-lg" />{" "}{c.t('book_more')}</button></div>;
  } else {
    var shows = kids(SHOWS.map(function (s, i) {
      return <button type="button" className={`qa-pill${S.show === i ? " is-on" : ""}`} data-act="show" data-v={i}>{s}</button>;
    }));
    var bar = S.sel.length ? <button type="button" className="qa-cartbar" data-act="hold"><span className="qa-count">{S.sel.length}</span><span>{S.sel.join(', ')}</span><b>{c.baht(sum(S.sel))}</b></button> : <p className="tk-hint">{c.t('pick_hint')}</p>;
    body = <><div className="qa-pad tk-pick">{S.expired ? <p className="tk-expired"><i className="bi bi-hourglass-bottom" />{" "}{c.t('expired')}</p> : ""}<p className="qa-sub">{c.t('showtimes')}</p><div className="qa-pills">{shows}</div>{seatMap(c, S.show, {
          pick: true
        })}{legend(c)}</div>{bar}</>;
  }
  c.out.phone = <>{head}<div className={`qa-body qa-v-${S.view}`}>{body}</div></>;
}
function consoleHtml(c: Ctx) {
  var S = c.S,
    show = S.show;
  var total = ROWS.length * COLS,
    sold = S.sold[show].length;
  S.tickets.forEach(function (tk: Ticket) {
    if (tk.show === show) sold += tk.seats.length;
  });
  var rev = S.sold[show].reduce(function (a: number, s: string) {
    return a + price(s);
  }, 0);
  S.tickets.forEach(function (tk: Ticket) {
    if (tk.show === show) rev += sum(tk.seats);
  });
  var stats = <div className="qc-stats"><div><span>{c.t('sold_pct')}{" · "}{SHOWS[show]}</span><b>{Math.round(sold / total * 100)}%</b></div><div><span>{c.t('revenue')}</span><b>{c.baht(rev)}</b></div><div><span>{c.t('left')}</span><b>{total - sold - (S.held && S.held.show === show ? S.held.seats.length : 0)}</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist"><button type="button" role="tab" data-act="tab" data-v="map" aria-selected={S.tab === 'map'}><i className="bi bi-grid-3x3-gap" />{" "}{c.t('tab_map')}</button><button type="button" role="tab" data-act="tab" data-v="door" aria-selected={S.tab === 'door'}><i className="bi bi-upc-scan" />{" "}{c.t('tab_door')}{" "}<small>{S.tickets.length}</small></button></div>;
  var body;
  if (S.tab === 'map') {
    body = <>{S.live && S.live.show === show ? <p className={`tk-live${c.fresh('live' + S.live.seat)}`}><i className="bi bi-lightning-charge" />{" "}{c.t('live', {
          seats: S.live.seat
        })}</p> : ""}{seatMap(c, show, {
        big: true
      })}<div className="tk-legend"><span><i className="tk-seat std" />{c.t('free')}</span><span><i className="tk-seat is-sold" />{c.t('taken')}</span><span><i className="tk-seat is-held" />{c.t('held')}</span><span><i className="tk-seat is-mine" />{c.t('yours')}</span></div></>;
  } else {
    var last = S.tickets[S.tickets.length - 1];
    var log = kids(S.scans.slice().reverse().map(function (s: Scan) {
      return <li className={`tk-scan ${s.ok ? "ok" : "bad"}${c.fresh('scan' + s.t)}`}><i className={`bi ${s.ok ? "bi-check-circle-fill" : "bi-x-octagon-fill"}`} /><div><b>{s.id}</b>{" · "}{s.seats}<small>{s.ok ? c.t('ok') : c.t('dup', {
              time: s.first
            })}</small></div><time>{hhmm(s.t)}</time></li>;
    }));
    body = <div className="tk-door"><div className={`tk-scanner${S.flash ? " " + S.flash : ""}`} aria-hidden="true"><i className="bi bi-upc-scan" /><span className="tk-beam" /></div><div className="dk-row"><button type="button" className="dk-btn" data-act="scan" disabled={!last}><i className="bi bi-qr-code-scan" />{" "}{c.t('scan_yours')}</button><button type="button" className="dk-btn ghost" data-act="scanother"><i className="bi bi-people" />{" "}{c.t('scan_other')}</button></div><p className="dk-muted">{c.t('scan_log')}</p><ul className="tk-log">{log || <li className="dk-empty">{c.t('none')}</li>}</ul></div>;
  }
  c.out.console = <>{stats}{tabs}{body}</>;
  S.flash = null;
}
const engine: DemoEngine<State> = {
  key: 'ticket',
  hints: {
    1: ['[data-act="hold"]', '[data-act="seat"]'],
    2: ['[data-act="pay"]', '[data-act="hold"]', '[data-act="seat"]'],
    3: ['[data-act="scan"]', '[data-act="tab"][data-v="door"]'],
    4: ['[data-act="scan"]', '[data-act="tab"][data-v="door"]']
  },
  seed: seed,
  render: function (c) {
    phoneHtml(c);
    consoleHtml(c);
  },
  actions: {
    show: function (c, v: string) {
      c.S.show = Number(v);
      c.S.sel = [];
      c.S.expired = false;
    },
    seat: function (c, v: string) {
      var i = c.S.sel.indexOf(v);
      if (i !== -1) c.S.sel.splice(i, 1);else if (c.S.sel.length < 6) c.S.sel.push(v);
      c.S.expired = false;
      phoneHtml(c);
      c.bump('.qa-cartbar');
      return false;
    },
    hold: function (c) {
      if (!c.S.sel.length) return;
      c.S.held = {
        show: c.S.show,
        seats: c.S.sel.slice().sort(),
        until: c.now() + HOLD_MS
      };
      c.S.sel = [];
      c.S.view = 'hold';
      c.S.tab = 'map';
      c.tick(1);
      c.nudge('staff');
    },
    cancel: function (c) {
      c.S.sel = c.S.held ? c.S.held.seats : [];
      c.S.held = null;
      c.S.view = 'pick';
    },
    pay: function (c) {
      if (!c.S.held) return;
      c.S.seq += 1;
      c.S.tickets.push({
        id: 'TK-' + c.S.seq,
        show: c.S.held.show,
        seats: c.S.held.seats,
        used: false
      });
      c.S.held = null;
      c.S.view = 'ticket';
      c.tick(2);
    },
    more: function (c) {
      c.S.view = 'pick';
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    scan: function (c) {
      var tk = c.S.tickets[c.S.tickets.length - 1];
      if (!tk) return;
      var entry: Scan = {
        id: tk.id,
        seats: tk.seats.join(', '),
        t: c.now()
      };
      if (tk.used) {
        entry.ok = false;
        entry.first = tk.usedAt;
        c.tick(4);
        c.S.flash = 'bad';
      } else {
        tk.used = true;
        tk.usedAt = hhmm(c.now());
        entry.ok = true;
        c.tick(3);
        c.S.flash = 'ok';
      }
      c.S.scans.push(entry);
      c.nudge('phone');
    },
    scanother: function (c) {
      var s = c.S.sold[c.S.show];
      c.S.scans.push({
        id: 'TK-' + (900 + (Math.random() * 99 | 0)),
        seats: s[Math.random() * s.length | 0] || 'A1',
        t: c.now(),
        ok: true
      });
      c.S.flash = 'ok';
    }
  },
  every: function (c) {
    // other people keep booking the show you are looking at
    var S = c.S,
      show = S.show,
      taken = S.sold[show].concat(S.sel, S.held ? S.held.seats : []);
    S.tickets.forEach(function (tk: Ticket) {
      taken = taken.concat(tk.seats);
    });
    var free = allSeats().filter(function (s) {
      return taken.indexOf(s) === -1;
    });
    if (free.length > 8 && Math.random() < 0.6) {
      var seat = free[Math.random() * free.length | 0];
      S.sold[show].push(seat);
      S.live = {
        show: show,
        seat: seat
      };
      c.save();
      c.render();
    }
  },
  start(ctx) {
    // hold countdown, once a second while seats are held
    var id = setInterval(function () {
      var S = ctx.S;
      if (!S.held) return;
      var left = S.held.until - Date.now();
      if (left <= 0) {
        S.held = null;
        S.view = 'pick';
        S.expired = true;
        ctx.save();
        ctx.render();
        return;
      }
      var ph = ctx.phone,
        el = ph && ph.querySelector('[data-countdown]'),
        bar = ph && ph.querySelector<HTMLElement>('[data-countbar]');
      if (el) el.textContent = clock(left);
      if (bar) bar.style.setProperty('--w', left / HOLD_MS * 100 + '%');
    }, 1000);
    return function () {
      clearInterval(id);
    };
  }
};
export default engine;
