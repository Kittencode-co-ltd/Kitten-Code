import type { ReactNode } from 'react';
import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — repair tracking (demo/repair-tracking.html).
 * Console: the front desk books in a device, the technician diagnoses, quotes, repairs and hands over.
 * Phone: the customer follows the job by number, approves the quote and gets a pickup QR. Sample data only.
 */

var FLOW = ['recv', 'diag', 'quote', 'repair', 'ready', 'done'];
var PARTS = table<Record<string, number>>({
  phone: {
    screen: 2900,
    battery: 1200,
    port: 700
  },
  laptop: {
    screen: 4500,
    battery: 2500,
    keyboard: 1800,
    ssd: 2200
  },
  pc: {
    psu: 1900,
    ssd: 2200,
    clean: 500
  }
});
var LABOUR = table({
  phone: 300,
  laptop: 500,
  pc: 400
});
var DEV_ICON = table({
  phone: 'bi-phone',
  laptop: 'bi-laptop',
  pc: 'bi-pc-display'
});
var BOARD = [['RP-2311', 'Ploy', 'phone', 'repair'], ['RP-2312', 'Tee', 'laptop', 'quote'], ['RP-2313', 'Nok', 'pc', 'diag'], ['RP-2314', 'Bank', 'phone', 'ready'], ['RP-2315', 'Fon', 'laptop', 'recv'], ['RP-2316', 'Art', 'phone', 'repair']];
type Job = { no: string; name: string; dev: string; prob: string; st: string; parts: string[]; log: Record<string, string>; declined?: boolean };
/** form: the drop-off form; pick: parts ticked for the quote; look / found / miss: the status lookup */
type State = { job: Job | null; form: { dev: string; prob: string }; pick: string[]; notif: Notif | null; seq: number; look: string; found?: boolean; miss?: boolean };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    job: null,
    form: {
      dev: 'phone',
      prob: 'p_screen'
    },
    pick: [],
    notif: null,
    seq: 0,
    look: ''
  };
}
function total(j: { dev: string; parts: string[] }) {
  return j.parts.reduce(function (a, k) {
    return a + PARTS[j.dev][k];
  }, 0) + LABOUR[j.dev];
}
function idx(st: string) {
  return FLOW.indexOf(st);
}
function warranty() {
  var d = new Date();
  d.setDate(d.getDate() + 90);
  return d;
}
function lang() {
  var l = document.documentElement.lang || 'en';
  return l === 'zh' ? 'zh-CN' : l;
}
function phone(c: Ctx) {
  var S = c.S,
    body;
  const j = S.job;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo rp-logo"><i className="bi bi-tools" /></span><div><b>Kitten Fix</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  if (!j || !S.found) {
    body = <><h3 className="rp-h">{c.t('track_h')}</h3><p className="qa-sub">{c.t('track_sub')}</p><form className="rp-find" data-act-submit="find"><input className="dk-input" name="no" placeholder="RP-0000" defaultValue={S.look} autoComplete="off" /><button type="submit" className="qa-primary">{c.t('track_btn')}</button></form>{j ? <button type="button" className="rp-recent" data-act="find" data-v={j.no}><i className="bi bi-clock-history" />{" "}{c.t('recent')}{" "}<b>{j.no}</b></button> : <p className="qa-sub rp-tip"><i className="bi bi-info-circle" />{" "}{c.t('track_tip')}</p>}{S.miss ? <p className="rp-miss">{c.t('not_found')}</p> : ""}</>;
  } else {
    var at = idx(j.st);
    body = <div className="qa-card rp-dev"><i className={`bi ${DEV_ICON[j.dev]}`} /><div><b>{c.t('dv_' + j.dev)}</b><small>{c.t(j.prob)}</small></div><span className="rp-no">{j.no}</span></div>;
    if (j.st === 'quote') {
      body = <>{body}{<div className={`qa-card rp-quote${c.fresh('q' + j.no)}`}><p className="qa-sub">{c.t('quote_h')}</p>{kids(j.parts.map(function (k: string) {
            return <div className="dk-row"><span>{c.t('pt_' + k)}</span><span className="dk-sp" /><b>{c.baht(PARTS[j.dev][k])}</b></div>;
          }))}<div className="dk-row"><span>{c.t('labour')}</span><span className="dk-sp" /><b>{c.baht(LABOUR[j.dev])}</b></div><div className="dk-row rp-sum"><span>{c.t('total')}</span><span className="dk-sp" /><b>{c.baht(total(j))}</b></div><div className="rp-ok"><button type="button" className="qa-primary" data-act="approve"><i className="bi bi-check2" />{" "}{c.t('approve')}</button><button type="button" className="rp-dec" data-act="decline">{c.t('decline')}</button></div></div>}</>;
    }
    if (j.st === 'ready' || j.st === 'done') {
      body = <>{body}{<div className={`qa-card rp-pick${c.fresh('p' + j.no + j.st)}`}>{j.st === 'ready' ? <><p className="qa-sub">{c.t('pick_h')}</p><div className="rp-qr">{<c.FakeQR seed={j.no + 'pick'} label={j.no} />}</div><div className="dk-row rp-sum"><span>{c.t('to_pay')}</span><span className="dk-sp" /><b>{c.baht(j.declined ? 200 : total(j))}</b></div></> : <div className="rp-war"><i className="bi bi-shield-check" /><div><b>{c.t('war_h')}</b><small>{c.t('war_until', {
                  d: warranty().toLocaleDateString(lang(), {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })
                })}</small></div></div>}</div>}</>;
    }
    body = <>{body}{<><ol className="rp-tl">{kids(FLOW.map(function (st, i) {
            var cls = i < at ? 'is-done' : i === at ? 'is-now' : '';
            var lab = st === 'quote' && j.declined ? c.t('s_declined') : c.t('s_' + st);
            return <li className={cls}><span className="rp-pt">{i < at ? <i className="bi bi-check" /> : ""}</span><div><b>{lab}</b>{j.log[st] ? <small>{j.log[st]}</small> : ""}</div></li>;
          }))}</ol><button type="button" className="rp-recent" data-act="back"><i className="bi bi-search" />{" "}{c.t('other_job')}</button></>}</>;
  }
  c.out.phone = <><header className="qa-head"><div className="qa-shop"><span className="qa-logo rp-logo"><i className="bi bi-tools" /></span><div><strong>Kitten Fix</strong><small>{c.t('shop_sub')}</small></div></div></header>{notif}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S;
  const j = S.job;
  var cols = ['recv', 'diag', 'quote', 'repair', 'ready'];
  var rows: { no: string; name: string; dev: string; st: string; me?: number }[] = BOARD.map(function (b) {
    return {
      no: b[0],
      name: b[1],
      dev: b[2],
      st: b[3]
    };
  });
  if (j && j.st !== 'done') rows.push({
    no: j.no,
    name: j.name,
    dev: j.dev,
    st: j.st,
    me: 1
  });
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_open')}</span><b>{rows.length}</b></div><div><span>{c.t('k_wait')}</span><b>{rows.filter(function (r) {
          return r.st === 'quote';
        }).length}</b></div><div><span>{c.t('k_ready')}</span><b>{rows.filter(function (r) {
          return r.st === 'ready';
        }).length}</b></div><div><span>{c.t('k_avg')}</span><b>{c.t('days', {
          n: '2.4'
        })}</b></div></div>;
  var board = <div className="dk-scroll"><div className="rp-board">{kids(cols.map(function (st) {
        var list = rows.filter(function (r) {
          return r.st === st;
        });
        return <div className="rp-col"><h5>{c.t('s_' + st)}{" "}<small>{list.length}</small></h5>{kids(list.map(function (r) {
            return <div className={`rp-card${r.me ? " is-me" + c.fresh('c' + r.no + r.st) : ""}`}><i className={`bi ${DEV_ICON[r.dev]}`} /><div><b>{r.no}</b><small>{r.me ? c.t('you') : r.name}{" · "}{c.t('dv_' + r.dev)}</small></div></div>;
          }))}</div>;
      }))}</div></div>;
  var desk;
  if (!j || j.st === 'done') {
    desk = <><h4>{c.t('new_job')}{j ? <small>{c.t('last', {
            no: j.no
          })}</small> : ""}</h4><p className="dk-muted">{c.t('device')}</p><div className="rp-seg">{kids(Object.keys(PARTS).map(function (d) {
          return <button type="button" className={`rp-opt${S.form.dev === d ? " is-on" : ""}`} data-act="dev" data-v={d}><i className={`bi ${DEV_ICON[d]}`} />{" "}{c.t('dv_' + d)}</button>;
        }))}</div><label className="dk-field">{c.t('problem')}<select className="dk-select" data-act-change="prob" defaultValue={S.form.prob}>{kids(['p_screen', 'p_power', 'p_slow', 'p_water'].map(function (p) {
            return <option value={p}>{c.t(p)}</option>;
          }))}</select></label><button type="button" className="dk-btn" data-act="bookin"><i className="bi bi-box-arrow-in-down" />{" "}{c.t('bookin')}</button></>;
  } else {
    var acts: ReactNode = '';
    if (j.st === 'recv') acts = <button type="button" className="dk-btn" data-act="diag"><i className="bi bi-search" />{" "}{c.t('a_diag')}</button>;else if (j.st === 'diag') acts = <><p className="dk-muted">{c.t('pick_parts')}</p><div className="rp-parts">{kids(Object.keys(PARTS[j.dev]).map(function (k) {
          var on = S.pick.indexOf(k) >= 0;
          return <button type="button" className={`rp-opt${on ? " is-on" : ""}`} data-act="part" data-v={k} aria-pressed={on}>{c.t('pt_' + k)}{" "}<small>{c.baht(PARTS[j.dev][k])}</small></button>;
        }))}</div><button type="button" className="dk-btn" data-act="sendq" disabled={!S.pick.length}><i className="bi bi-send" />{" "}{c.t('a_quote')}</button></>;else if (j.st === 'quote') acts = <p className="dk-muted"><i className="bi bi-hourglass-split" />{" "}{c.t('waiting')}</p>;else if (j.st === 'repair') acts = <button type="button" className="dk-btn ok" data-act="readyup"><i className="bi bi-patch-check" />{" "}{c.t(j.declined ? 'a_return' : 'a_ready')}</button>;else if (j.st === 'ready') acts = <button type="button" className="dk-btn ok" data-act="handover"><i className="bi bi-qr-code-scan" />{" "}{c.t('a_hand')}</button>;
    desk = <><h4>{c.t('your_job')}<small>{j.no}</small></h4><div className="rp-job"><i className={`bi ${DEV_ICON[j.dev]}`} /><div><b>{c.t('dv_' + j.dev)}</b><small>{c.t(j.prob)}</small></div><span className={`dk-st ${j.st === 'ready' ? "ok" : j.st === 'quote' ? "warn" : "info"}`}>{c.t('s_' + j.st)}</span></div>{acts}</>;
  }
  c.out.console = <>{stats}<div className="rp-wrap"><div className="dk-card rp-desk">{desk}</div><div className="dk-card"><h4>{c.t('board')}</h4>{board}</div></div></>;
}
function stamp() {
  var d = new Date();
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
}
function move(c: Ctx, st: string) {
  var j = c.S.job;
  if (!j) return;
  j.st = st;
  j.log[st] = stamp();
}
const engine: DemoEngine<State> = {
  key: 'repair',
  hints: {
    1: ['[data-act="bookin"]'],
    2: ['[data-act="approve"]', '[data-act="sendq"]', '[data-act="part"]', '[data-act="diag"]', '[data-act="bookin"]'],
    3: ['[data-act="readyup"]', '[data-act="approve"]', '[data-act="sendq"]', '[data-act="part"]', '[data-act="diag"]', '[data-act="bookin"]'],
    4: ['[data-act="handover"]', '[data-act="readyup"]', '[data-act="approve"]', '[data-act="sendq"]', '[data-act="part"]', '[data-act="diag"]', '[data-act="bookin"]']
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
    dev: function (c, v: string) {
      c.S.form.dev = v;
    },
    prob: function (c, v: string, el) {
      c.S.form.prob = el.value;
    },
    bookin: function (c) {
      var S = c.S;
      S.seq += 1;
      S.job = {
        no: 'RP-' + (2400 + S.seq),
        name: 'you',
        dev: S.form.dev,
        prob: S.form.prob,
        st: 'recv',
        parts: [],
        log: {
          recv: stamp()
        }
      };
      S.pick = [];
      S.found = true;
      S.look = S.job.no;
      S.miss = false;
      S.notif = {
        k: 'n_recv',
        v: {
          no: S.job.no
        }
      };
      c.tick(1);
      c.nudge('phone');
    },
    find: function (c, v: FormData | string, form) {
      var S = c.S,
        no = String(typeof v === 'string' ? v : v.get('no') || '').trim().toUpperCase();
      S.look = no;
      S.found = !!(S.job && S.job.no === no);
      S.miss = !S.found;
    },
    back: function (c) {
      c.S.found = false;
      c.S.miss = false;
    },
    diag: function (c) {
      move(c, 'diag');
    },
    part: function (c, v: string) {
      var P = c.S.pick,
        i = P.indexOf(v);
      if (i >= 0) P.splice(i, 1);else P.push(v);
    },
    sendq: function (c) {
      var S = c.S;
      if (!S.pick.length || !S.job) return false;
      S.job.parts = S.pick.slice();
      move(c, 'quote');
      S.found = true;
      S.notif = {
        k: 'n_quote',
        v: {
          t: c.baht(total(S.job))
        }
      };
      c.nudge('phone');
    },
    approve: function (c) {
      move(c, 'repair');
      c.S.notif = null;
      c.tick(2);
      c.nudge('staff');
    },
    decline: function (c) {
      var j = c.S.job;
      if (!j) return false;
      j.declined = true;
      j.parts = [];
      move(c, 'repair');
      c.S.notif = null;
      c.nudge('staff');
    },
    readyup: function (c) {
      move(c, 'ready');
      c.S.notif = {
        k: 'n_ready',
        v: {
          no: c.S.job ? c.S.job.no : ''
        }
      };
      c.S.found = true;
      c.tick(3);
      c.nudge('phone');
    },
    handover: function (c) {
      move(c, 'done');
      c.S.notif = {
        k: 'n_done'
      };
      c.tick(4);
      c.nudge('phone');
    }
  }
};
export default engine;
