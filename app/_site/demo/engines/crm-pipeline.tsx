import { kids } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — CRM sales pipeline (demo/crm-pipeline.html).
 * One screen: a sales board for a sample packaging supplier. Add a lead, move deals through the
 * stages, log follow-ups (stale deals are flagged), win or lose deals and watch the weighted forecast.
 * Sample companies and values only.
 */

type Deal = { id: string; n: string; v: number; st: string; who: string; age: number; acts: { k: string; s?: string; t: string }[]; mine?: boolean };

var STAGES: [stage: string, chance: number][] = [['lead', .1], ['contact', .3], ['proposal', .6], ['won', 1]];
var DEALS: [id: string, name: string, value: number, stage: string, owner: string, age: number][] = [['d1', 'Baan Rice Mill', 85000, 'lead', 'Nok', 2], ['d2', 'Siam Parts', 240000, 'contact', 'Arm', 9], ['d3', 'Lanna Coffee', 120000, 'proposal', 'Nok', 1], ['d4', 'Green Farm', 60000, 'contact', 'Bee', 3], ['d5', 'Chiang Mai Print', 150000, 'won', 'Arm', 0], ['d6', 'Ocean Foods', 300000, 'lead', 'Bee', 12]];
var STALE = 7;
type State = { deals: Deal[]; lost: number; sel: string | null; name: string; val: number; seq: number };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    deals: DEALS.map(function (d): Deal {
      return {
        id: d[0],
        n: d[1],
        v: d[2],
        st: d[3],
        who: d[4],
        age: d[5],
        acts: []
      };
    }),
    lost: 1,
    sel: 'd2',
    name: '',
    val: 50000,
    seq: 7
  };
}
function prob(st: string) {
  for (var i = 0; i < STAGES.length; i++) if (STAGES[i][0] === st) return STAGES[i][1];
  return 0;
}
function idx(st: string) {
  for (var i = 0; i < STAGES.length; i++) if (STAGES[i][0] === st) return i;
  return -1;
}
function find(S: State, id: string | null): Deal | undefined {
  for (var i = 0; i < S.deals.length; i++) if (S.deals[i].id === id) return S.deals[i];
}
function now() {
  var d = new Date();
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
}
function k(n: number) {
  return n >= 1000000 ? '฿' + (n / 1000000).toFixed(2) + 'M' : '฿' + Math.round(n / 1000) + 'k';
}
function render(c: Ctx) {
  var S = c.S,
    open = S.deals.filter(function (d: Deal) {
      return d.st !== 'won';
    });
  var pipe = open.reduce(function (a: number, d: Deal) {
    return a + d.v;
  }, 0);
  var fc = S.deals.reduce(function (a: number, d: Deal) {
    return a + d.v * prob(d.st);
  }, 0);
  var won = S.deals.filter(function (d: Deal) {
    return d.st === 'won';
  }).reduce(function (a: number, d: Deal) {
    return a + d.v;
  }, 0);
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_open')}</span><b>{open.length}</b></div><div><span>{c.t('k_pipe')}</span><b>{c.baht(pipe)}</b></div><div><span>{c.t('k_fc')}</span><b>{c.baht(Math.round(fc))}</b></div><div><span>{c.t('k_won')}</span><b>{c.baht(won)}</b></div></div>;
  var board = <div className="nx-kan" style={{
    "--n": "4",
    marginTop: "14px"
  }}>{kids(STAGES.map(function (s) {
      var list = S.deals.filter(function (d: Deal) {
        return d.st === s[0];
      });
      return <div className="nx-col"><h4>{c.t('s_' + s[0])}<small>{list.length}{" · "}{k(list.reduce(function (a: number, d: Deal) {
              return a + d.v;
            }, 0))}</small></h4>{kids(list.map(function (d: Deal) {
          var stale = d.st !== 'won' && d.age >= STALE;
          return <button type="button" className={`nx-deal${S.sel === d.id ? " is-sel" : ""}${d.mine ? " is-me" : ""}${c.fresh('dl' + d.id + d.st)}`} data-act="sel" data-v={d.id}><b>{d.n}</b>{c.baht(d.v)}{" · "}{d.who}{stale ? <><br /><span className="dk-st warn">{c.t('stale', {
                  n: d.age
                })}</span></> : ""}</button>;
        }))}</div>;
    }))}</div>;
  var found = find(S, S.sel),
    det;
  if (found) {
    const d = found;
    var i = idx(d.st),
      stale = d.st !== 'won' && d.age >= STALE;
    det = <div className={`dk-card${c.fresh('det' + d.id)}`}><h4><i className="bi bi-building" />{" "}{d.n}<small>{c.t('s_' + d.st)}</small></h4><dl className="nx-kv"><dt>{c.t('value')}</dt><dd>{c.baht(d.v)}</dd><dt>{c.t('chance')}</dt><dd>{Math.round(prob(d.st) * 100)}%</dd><dt>{c.t('owner')}</dt><dd>{d.who}</dd><dt>{c.t('last')}</dt><dd>{d.age ? c.t('days_ago', {
            n: d.age
          }) : c.t('today')}{stale ? <>{" "}<span className="dk-st warn">{c.t('stale_short')}</span></> : ""}</dd></dl>{d.st === 'won' ? <span className="dk-st ok">{c.t('is_won')}</span> : <div className="nx-acts">{i > 0 ? <button type="button" className="dk-btn ghost sm" data-act="move" data-v="-1"><i className="bi bi-arrow-left" />{" "}{c.t('s_' + STAGES[i - 1][0])}</button> : ""}<button type="button" className={`dk-btn sm${i === 2 ? " ok" : ""}`} data-act="move" data-v="1">{i === 2 ? <><i className="bi bi-trophy" />{" "}{c.t('win')}</> : <>{c.t('s_' + STAGES[i + 1][0])}{" "}<i className="bi bi-arrow-right" /></>}</button><button type="button" className="dk-btn ghost sm" data-act="call"><i className="bi bi-telephone" />{" "}{c.t('log_call')}</button><button type="button" className="dk-btn ghost sm" data-act="lose"><i className="bi bi-x-lg" />{" "}{c.t('lose')}</button></div>}{d.acts.length ? <ul className="dk-log" style={{
        marginTop: "12px"
      }}>{kids(d.acts.slice().reverse().map(function (a: Deal['acts'][number], j: number) {
          return <li className={j === 0 ? c.fresh('ac' + d.id + d.acts.length) : ""}><time>{a.t}</time><span>{c.t('a_' + a.k, {
                s: c.t('s_' + (a.s || d.st))
              })}</span></li>;
        }))}</ul> : ""}</div>;
  } else det = <div className="dk-card"><p className="dk-empty">{c.t('pick')}</p></div>;
  var add = <div className="dk-card"><h4><i className="bi bi-plus-circle" />{" "}{c.t('add_h')}</h4><form className="dk-row" data-act-submit="add" style={{
      alignItems: "flex-end"
    }}><label className="dk-field" style={{
        flex: "2"
      }}>{c.t('company')}<input className="dk-input" data-bind="name" defaultValue={S.name} placeholder={c.t('company_ph')} maxLength={40} /></label><label className="dk-field" style={{
        flex: "1"
      }}>{c.t('value')}<input className="dk-input" type="number" min="1000" step="1000" data-bind="val" defaultValue={S.val} /></label><button type="submit" className="dk-btn"><i className="bi bi-plus-lg" />{" "}{c.t('add')}</button></form><p className="dk-muted nx-tip">{c.t('add_tip')}</p><p className="dk-muted nx-tip">{c.t('lost_n', {
        n: S.lost
      })}{" · "}{c.t('fc_tip')}</p></div>;
  c.out.console = <>{stats}{board}<div className="dk-grid2" style={{
      marginTop: "14px"
    }}>{det}{add}</div></>;
}
const engine: DemoEngine<State> = {
  key: 'crm',
  hints: {
    1: ['form[data-act-submit="add"] input[data-bind="name"]'],
    2: ['[data-act="move"][data-v="1"]', '.nx-deal'],
    3: ['[data-act="call"]', '.nx-deal'],
    4: ['[data-act="move"][data-v="1"].ok', '[data-act="sel"][data-v="d3"]']
  },
  seed: seed,
  render: render,
  actions: {
    sel: function (c, v: string) {
      c.S.sel = v;
    },
    add: function (c) {
      var S = c.S,
        n = String(S.name || '').trim(),
        v = Math.max(1000, Number(S.val) || 0);
      if (!n) {
        c.toast(c.t('need_name'), 'bi-exclamation-circle');
        return false;
      }
      var id = 'n' + S.seq++;
      S.deals.push({
        id: id,
        n: n,
        v: v,
        st: 'lead',
        who: c.t('you'),
        age: 0,
        acts: [{
          k: 'new',
          t: now()
        }],
        mine: true
      });
      S.sel = id;
      S.name = '';
      c.tick(1);
    },
    move: function (c, v: string) {
      var S = c.S,
        d = find(S, S.sel);
      if (!d || d.st === 'won') return false;
      var i = idx(d.st) + Number(v);
      if (i < 0 || i >= STAGES.length) return false;
      d.st = STAGES[i][0];
      d.age = 0;
      d.acts.push({
        k: 'move',
        s: d.st,
        t: now()
      });
      if (d.st === 'proposal') c.tick(2);
      if (d.st === 'won') {
        c.tick(4);
        c.toast(c.t('t_won', {
          n: d.n,
          v: c.baht(d.v)
        }), 'bi-trophy');
      }
    },
    call: function (c) {
      var d = find(c.S, c.S.sel);
      if (!d || d.st === 'won') return false;
      d.age = 0;
      d.acts.push({
        k: 'call',
        t: now()
      });
      c.tick(3);
    },
    lose: function (c) {
      var S = c.S,
        d = find(S, S.sel);
      if (!d || d.st === 'won') return false;
      var gone = d.id;
      S.deals = S.deals.filter(function (x: Deal) {
        return x.id !== gone;
      });
      S.lost++;
      S.sel = null;
      c.toast(c.t('t_lost', {
        n: d.n
      }), 'bi-x-circle');
    }
  }
};
export default engine;
