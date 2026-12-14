import type { ReactNode } from 'react';
import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine } from '../types';

/**
 * KITTEN CODE demo — e-Tax invoice & PromptPay billing (demo/e-tax.html).
 * One wide screen: build a document, take it from quotation to invoice to paid,
 * then a simulated e-Tax send. Sample data only; nothing goes to the Revenue Department.
 */

var CAT = table({
  web: 25000,
  care: 3500,
  host: 4800,
  train: 8000
});
var CUST = table({
  c1: {
    n: 'Siam Fresh Co., Ltd.',
    tax: '0105559012345',
    hq: 1
  },
  c2: {
    n: 'Nara Clinic Co., Ltd.',
    tax: '0505561004321',
    hq: 1
  },
  c3: {
    n: 'Lanna Craft Studio',
    tax: '3509900123456',
    hq: 0
  }
});
type Item = { k: string; q: number };
type Doc = { no: string; cust: string; total: number; st: string };

var STEPS = ['sign', 'xml', 'rd', 'mail'];
var timer: ReturnType<typeof setTimeout> | null = null;
/** stage: how far the invoice has gone (0 quote … 4 e-Tax sent); send: the delivery step shown (-1 none) */
type State = { cust: string; items: Item[]; wht: boolean; stage: number; qr: boolean; send: number; seq: number; docs: Doc[] };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    cust: 'c1',
    items: [{
      k: 'web',
      q: 1
    }, {
      k: 'care',
      q: 3
    }],
    wht: true,
    stage: 0,
    qr: false,
    send: -1,
    seq: 12,
    docs: [{
      no: '0011',
      cust: 'c2',
      total: 14980,
      st: 'etax'
    }, {
      no: '0010',
      cust: 'c3',
      total: 8560,
      st: 'paid'
    }, {
      no: '0009',
      cust: 'c1',
      total: 30495,
      st: 'iv'
    }]
  };
}
function sums(S: State) {
  var sub = S.items.reduce(function (a: number, it: Item) {
    return a + CAT[it.k] * it.q;
  }, 0);
  var vat = Math.round(sub * 7) / 100;
  var wht = S.wht ? Math.round(sub * 3) / 100 : 0;
  return {
    sub: sub,
    vat: vat,
    grand: sub + vat,
    wht: wht,
    net: sub + vat - wht
  };
}
function year() {
  return new Date().getFullYear();
}
function docNo(S: State, pre: string) {
  return pre + '-' + year() + '-' + String(S.seq).padStart(4, '0');
}
function today() {
  var d = new Date();
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}
function due() {
  var d = new Date(Date.now() + 15 * 864e5);
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}
function render(c: Ctx) {
  var S = c.S,
    t = sums(S),
    cu = CUST[S.cust],
    b2 = function (n: number) {
      return c.baht(n, 2);
    };
  var locked = S.stage > 0;

  // progress
  var stepKeys = ['qt', 'iv', 'paid', 'etax'];
  var prog = <ol className="et-steps">{kids(stepKeys.map(function (k, i) {
      var st = S.stage > i ? 'is-done' : S.stage === i ? 'is-now' : '';
      return <li className={st}><span>{S.stage > i ? <i className="bi bi-check-lg" /> : i + 1}</span>{c.t('step_' + k)}</li>;
    }))}</ol>;

  // builder
  var builder = <div className="dk-card et-build"><h4>{c.t('builder')}{locked ? <small><i className="bi bi-lock" /></small> : ""}</h4><label className="dk-field">{c.t('customer')}<select className="dk-select" data-act-change="cust" defaultValue={S.cust} disabled={locked}>{kids(Object.keys(CUST).map(function (k) {
          return <option value={k}>{CUST[k].n}</option>;
        }))}</select></label><p className="dk-muted">{c.t('add_item')}</p><div className="et-cat">{kids(Object.keys(CAT).map(function (k) {
        return <button type="button" className="et-chip" data-act="add" data-v={k} disabled={locked}><b>{c.t('it_' + k)}</b><small>{c.baht(CAT[k])}</small></button>;
      }))}</div>{S.items.length ? <table className="dk-table et-lines"><tbody>{kids(S.items.map(function (it: Item, i: number) {
          return <tr className={c.fresh('ln' + it.k).trim()}><td>{c.t('it_' + it.k)}</td><td className="r"><div className="qa-party sm"><button type="button" data-act="qty" data-v={`${i}:-1`} aria-label="-" disabled={locked}><i className="bi bi-dash" /></button><b>{it.q}</b><button type="button" data-act="qty" data-v={`${i}:1`} aria-label="+" disabled={locked}><i className="bi bi-plus" /></button></div></td><td className="r">{c.baht(CAT[it.k] * it.q)}</td></tr>;
        }))}</tbody></table> : <p className="dk-empty">{c.t('empty_items')}</p>}<label className="et-toggle"><input type="checkbox" data-act="wht" defaultChecked={S.wht} disabled={locked} /><span />{c.t('wht_toggle')}</label>{locked && S.stage < 4 ? <p className="dk-muted et-lock"><i className="bi bi-lock" />{" "}{c.t('locked')}</p> : ""}<div className="et-actions">{action(c, S)}</div></div>;

  // paper
  var title = S.stage >= 3 ? 'doc_re' : S.stage === 2 ? 'doc_iv' : 'doc_qt';
  var pre = S.stage >= 3 ? 'RE' : S.stage === 2 ? 'IV' : 'QT';
  var paper = <div className={`et-paper${S.stage >= 3 ? " is-paid" : ""}`} data-stage={S.stage}><div className="et-ph"><div><b className="et-seller">{c.t('seller')}</b><small>{c.t('seller_addr')}<br />{c.t('tax_id')}{" 0105500000000 · "}{c.t('branch_hq')}</small></div><div className="et-dt"><h3 className={c.fresh('t' + title).trim()}>{c.t(title)}</h3><small>{c.t('doc_no')}{" "}<b>{docNo(S, pre)}</b><br />{c.t('date')}{" "}{today()}{S.stage === 2 ? <><br />{c.t('due')}{" "}{due()}</> : ""}</small></div></div><div className="et-buyer"><small>{c.t('buyer')}</small><b>{cu.n}</b><small>{c.t('tax_id')}{" "}{cu.tax}{" · "}{cu.hq ? c.t('branch_hq') : c.t('person')}</small></div><table className="et-items"><thead><tr><th>#</th><th>{c.t('items')}</th><th className="r">{c.t('qty')}</th><th className="r">{c.t('unit_price')}</th><th className="r">{c.t('amount')}</th></tr></thead><tbody>{S.items.length ? kids(S.items.map(function (it: Item, i: number) {
          return <tr><td>{i + 1}</td><td>{c.t('it_' + it.k)}</td><td className="r">{it.q}</td><td className="r">{b2(CAT[it.k])}</td><td className="r">{b2(CAT[it.k] * it.q)}</td></tr>;
        })) : <tr><td colSpan={5} className="dk-muted">—</td></tr>}</tbody></table><div className="et-foot"><div className="et-pay">{payBox(c, S, t)}</div><dl className="et-sum"><div><dt>{c.t('subtotal')}</dt><dd>{b2(t.sub)}</dd></div><div><dt>{c.t('vat')}</dt><dd>{b2(t.vat)}</dd></div><div className="is-grand"><dt>{c.t('grand')}</dt><dd>{b2(t.grand)}</dd></div>{S.wht ? <><div><dt>{c.t('wht')}</dt><dd>−{b2(t.wht)}</dd></div><div className="is-net"><dt>{c.t('net')}</dt><dd>{b2(t.net)}</dd></div></> : ""}</dl></div>{S.stage >= 3 ? <span className={`et-stamp${c.fresh('stamp' + S.seq)}`} aria-hidden="true">{c.t('paid_stamp')}</span> : ""}{S.stage >= 4 ? <span className={`et-etag${c.fresh('etag' + S.seq)}`}><i className="bi bi-patch-check-fill" />{" e-Tax Invoice"}</span> : ""}</div>;

  // send pipeline
  var pipe: ReactNode = '';
  if (S.send >= 0 || S.stage >= 4) {
    var at = S.stage >= 4 ? STEPS.length : S.send;
    pipe = <div className="dk-card et-pipe"><h4>{c.t(S.stage >= 4 ? 'step_etax' : 'sending')}</h4><ol>{kids(STEPS.map(function (k, i) {
          var st = at > i ? 'is-done' : at === i ? 'is-now' : '';
          return <li className={st}><span>{at > i ? <i className="bi bi-check-lg" /> : at === i ? <i className="bi bi-arrow-repeat" /> : ""}</span>{c.t('s_' + k)}</li>;
        }))}</ol><p className="dk-muted"><i className="bi bi-info-circle" />{" "}{c.t('sim_note')}</p></div>;
  }

  // register
  var reg = <div className="dk-card"><h4>{c.t('register')}</h4><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('doc_no')}</th><th>{c.t('customer')}</th><th className="r">{c.t('net')}</th><th>{c.t('status')}</th></tr></thead><tbody>{kids(S.docs.map(function (d: Doc) {
            var cls = table({
              qt: 'info',
              iv: 'warn',
              paid: 'ok',
              etax: 'acc'
            })[d.st];
            return <tr className={c.fresh('dg' + d.no + d.st).trim()}><td>{d.no}</td><td>{CUST[d.cust].n}</td><td className="r">{c.baht(d.total, 2)}</td><td><span className={`dk-st ${cls}`}>{c.t('ds_' + d.st)}</span></td></tr>;
          }))}</tbody></table></div></div>;
  c.out.console = <>{prog}<div className="et-grid"><div className="et-left">{builder}{pipe}</div><div className="et-right">{paper}{reg}</div></div></>;
}
function payBox(c: Ctx, S: State, t: { net: number }) {
  if (S.stage === 2 && S.qr) return <div className={`et-qr${c.fresh('qr' + S.seq)}`}>{<c.FakeQR seed={'pp' + S.seq + t.net} label={"PromptPay"} />}<div><b>PromptPay</b><small>{c.t('pay_title')}</small><b className="et-amt">{c.baht(t.net, 2)}</b><small className="dk-muted">{c.t('pay_note')}</small></div></div>;
  if (S.stage >= 3) return <p className={`et-paid-note${c.fresh('pn' + S.seq)}`}><i className="bi bi-check-circle-fill" />{" "}{c.t('paid_on', {
      d: today()
    })}</p>;
  return '';
}
function action(c: Ctx, S: State) {
  var none = !S.items.length;
  if (S.stage === 0) return <button type="button" className="dk-btn" data-act="saveqt" disabled={none}><i className="bi bi-file-earmark-text" />{" "}{c.t('save_qt')}</button>;
  if (S.stage === 1) return <button type="button" className="dk-btn" data-act="toinv"><i className="bi bi-arrow-right-circle" />{" "}{c.t('to_invoice')}</button>;
  if (S.stage === 2) return <>{S.qr ? "" : <button type="button" className="dk-btn ghost" data-act="qr"><i className="bi bi-qr-code" />{" "}{c.t('show_qr')}</button>}<button type="button" className="dk-btn ok" data-act="paid"><i className="bi bi-cash-coin" />{" "}{c.t('mark_paid')}</button></>;
  if (S.stage === 3) return <button type="button" className="dk-btn" data-act="send" disabled={S.send >= 0}><i className="bi bi-send-check" />{" "}{c.t('send_etax')}</button>;
  return <button type="button" className="dk-btn ghost" data-act="newdoc"><i className="bi bi-plus-lg" />{" "}{c.t('new_doc')}</button>;
}
function setDoc(S: State, st: string) {
  var t = sums(S),
    no = String(S.seq).padStart(4, '0');
  var d = S.docs.filter(function (x: Doc) {
    return x.no === no;
  })[0];
  if (!d) {
    d = {
      no: no,
      cust: S.cust,
      total: 0,
      st: st
    };
    S.docs.unshift(d);
  }
  d.total = t.net;
  d.st = st;
  d.cust = S.cust;
}
function stopTimer() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}
function runSend(c: Ctx) {
  stopTimer();
  var step = function () {
    c.S.send += 1;
    if (c.S.send >= STEPS.length) {
      c.S.send = -1;
      c.S.stage = 4;
      setDoc(c.S, 'etax');
      c.tick(4);
      c.save();
      c.render();
      timer = null;
      return;
    }
    c.save();
    c.render();
    timer = setTimeout(step, c.reduce ? 200 : 900);
  };
  timer = setTimeout(step, c.reduce ? 200 : 900);
}
const engine: DemoEngine<State> = {
  key: 'etax',
  hints: {
    1: ['[data-act="saveqt"]', '[data-act="newdoc"]'],
    2: ['[data-act="toinv"]', '[data-act="saveqt"]', '[data-act="newdoc"]'],
    3: ['[data-act="paid"]', '[data-act="toinv"]', '[data-act="saveqt"]', '[data-act="newdoc"]'],
    4: ['[data-act="send"]', '[data-act="paid"]', '[data-act="toinv"]', '[data-act="saveqt"]', '[data-act="newdoc"]']
  },
  seed: seed,
  render: render,
  // timers stop when the page leaves the demo, and on Reset
  stop: function () {
    stopTimer();
  },
  onReset: function () {
    stopTimer();
  },
  actions: {
    cust: function (c, v: string) {
      c.S.cust = v;
    },
    add: function (c, v: string) {
      var it = c.S.items.filter(function (x: Item) {
        return x.k === v;
      })[0];
      if (it) it.q = Math.min(24, it.q + 1);else c.S.items.push({
        k: v,
        q: 1
      });
    },
    qty: function (c, v: string) {
      var p = v.split(':'),
        i = Number(p[0]),
        it = c.S.items[i];
      if (!it) return;
      it.q += Number(p[1]);
      if (it.q <= 0) c.S.items.splice(i, 1);
    },
    wht: function (c, v: string, el) {
      c.S.wht = el.checked;
    },
    saveqt: function (c) {
      if (!c.S.items.length) return false;
      c.S.stage = 1;
      setDoc(c.S, 'qt');
      c.tick(1);
    },
    toinv: function (c) {
      c.S.stage = 2;
      c.S.qr = true;
      setDoc(c.S, 'iv');
      c.tick(2);
    },
    qr: function (c) {
      c.S.qr = true;
    },
    paid: function (c) {
      c.S.stage = 3;
      c.S.qr = false;
      setDoc(c.S, 'paid');
      c.tick(3);
    },
    send: function (c) {
      if (c.S.send >= 0) return false;
      c.S.send = 0;
      runSend(c);
    },
    newdoc: function (c) {
      stopTimer();
      c.S.seq += 1;
      c.S.stage = 0;
      c.S.send = -1;
      c.S.qr = false;
      c.S.items = [{
        k: 'host',
        q: 1
      }];
      c.S.cust = ['c1', 'c2', 'c3'][c.S.seq % 3];
    }
  },
  start(ctx) {
    // a send that was cut off by a page reload carries on
    if (ctx && ctx.S.send >= 0) runSend(ctx);
  }
};
export default engine;
