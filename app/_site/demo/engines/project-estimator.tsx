import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine } from '../types';

/**
 * KITTEN CODE demo — project scope & effort estimator (demo/project-estimator.html).
 * Pick a project type, features, scale and platforms; see effort, timeline and a budget range
 * at a sample day rate the visitor sets, then turn it into a brief to email. Sample maths only.
 */

var TYPES = table<[days: number, icon: string]>({
  web: [10, 'bi-window'],
  webapp: [25, 'bi-window-stack'],
  mobile: [35, 'bi-phone'],
  erp: [40, 'bi-buildings'],
  bot: [15, 'bi-chat-dots']
});
var FEATS = table({
  login: 4,
  pay: 6,
  admin: 8,
  report: 6,
  booking: 7,
  stock: 8,
  line: 4,
  notif: 3,
  map: 5,
  etax: 6,
  ai: 10,
  lang: 3
});
var SCALE = table({
  s: 1,
  m: 1.25,
  l: 1.6
});
var PHASES: [phase: string, share: number][] = [['disc', .1], ['design', .15], ['build', .55], ['test', .15], ['launch', .05]];
var TEAM = 3;
/** what the visitor has picked so far; brief: the estimate number once sent */
type State = { type: string | null; feats: string[]; scale: string; plat: string[]; design: string; rate: number; brief: string | null; seq: number };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    type: null,
    feats: [],
    scale: 's',
    plat: ['web'],
    design: 'tpl',
    rate: 4000,
    brief: null,
    seq: 0
  };
}
function calc(S: State) {
  if (!S.type) return null;
  var base = TYPES[S.type][0];
  var feats: [string, number][] = S.feats.map(function (k: string): [string, number] {
    return [k, FEATS[k]];
  });
  var core = base + feats.reduce(function (a, f) {
    return a + f[1];
  }, 0);
  var extraPlat = S.type === 'web' ? 0 : Math.max(0, S.plat.length - 1);
  var platDays = Math.round(core * .35 * extraPlat);
  var scaled = (core + platDays) * SCALE[S.scale];
  var designDays = S.design === 'custom' ? Math.round(scaled * .12) : 0;
  var total = Math.round(scaled + designDays);
  var weeks = Math.max(3, Math.ceil(total / (TEAM * 5)) + 1);
  var mid = total * Math.max(1000, Math.min(20000, Number(S.rate) || 4000));
  return {
    base: base,
    feats: feats,
    platDays: platDays,
    scaleAdd: Math.round((core + platDays) * (SCALE[S.scale] - 1)),
    designDays: designDays,
    total: total,
    weeks: weeks,
    lo: Math.round(mid * .85 / 1000) * 1000,
    hi: Math.round(mid * 1.15 / 1000) * 1000
  };
}
function chip(c: Ctx, act: string, v: string, on: boolean, icon: string | null | undefined, label: string, sub?: string) {
  return <button type="button" className={`pe-chip${on ? " is-on" : ""}`} data-act={act} data-v={v} aria-pressed={on}>{icon ? <i className={`bi ${icon}`} /> : ""}<span>{label}{sub ? <small>{sub}</small> : ""}</span></button>;
}
function brief(c: Ctx, S: State, r: { total: number; weeks: number }) {
  var lines = [c.t('b_type') + ': ' + c.t('ty_' + S.type), c.t('b_feats') + ': ' + (S.feats.length ? S.feats.map(function (k: string) {
    return c.t('f_' + k);
  }).join(', ') : '-'), c.t('b_scale') + ': ' + c.t('sc_' + S.scale) + ' · ' + S.plat.map(function (p: string) {
    return c.t('pl_' + p);
  }).join(' + ') + ' · ' + c.t('ds_' + S.design), c.t('b_est') + ': ' + r.total + ' ' + c.t('pdays') + ', ~' + r.weeks + ' ' + c.t('weeks')];
  return lines;
}
function render(c: Ctx) {
  var S = c.S,
    r = calc(S);
  var left = <><div className="dk-card"><h4>{c.t('q_type')}</h4><div className="pe-grid">{kids(Object.keys(TYPES).map(function (k) {
          return chip(c, 'type', k, S.type === k, TYPES[k][1], c.t('ty_' + k), c.t('tyd_' + k));
        }))}</div></div><div className={`dk-card${S.type ? "" : " is-muted"}`}><h4>{c.t('q_feats')}<small>{c.t('picked', {
            n: S.feats.length
          })}</small></h4><div className="pe-feats">{kids(Object.keys(FEATS).map(function (k) {
          return chip(c, 'feat', k, S.feats.indexOf(k) >= 0, null, c.t('f_' + k), '+' + FEATS[k] + ' ' + c.t('pd_short'));
        }))}</div></div><div className={`dk-card${S.type ? "" : " is-muted"}`}><h4>{c.t('q_scale')}</h4><p className="dk-muted">{c.t('users')}</p><div className="pe-seg">{kids(['s', 'm', 'l'].map(function (k) {
          return chip(c, 'scale', k, S.scale === k, null, c.t('sc_' + k), c.t('scd_' + k));
        }))}</div><p className="dk-muted">{c.t('platforms')}</p><div className="pe-seg">{kids(['web', 'ios', 'android'].map(function (k) {
          return chip(c, 'plat', k, S.plat.indexOf(k) >= 0, {
            web: 'bi-globe2',
            ios: 'bi-apple',
            android: 'bi-android2'
          }[k], c.t('pl_' + k));
        }))}</div><p className="dk-muted">{c.t('design')}</p><div className="pe-seg">{kids(['tpl', 'custom'].map(function (k) {
          return chip(c, 'design', k, S.design === k, null, c.t('ds_' + k), c.t('dsd_' + k));
        }))}</div></div></>;
  var right;
  if (!r) {
    right = <div className="dk-card pe-empty"><i className="bi bi-calculator" /><p>{c.t('start')}</p></div>;
  } else {
    var rows = [[c.t('ty_' + S.type) + ' · ' + c.t('r_base'), r.base]].concat(r.feats.map(function (f) {
      return [c.t('f_' + f[0]), f[1]];
    }));
    if (r.platDays) rows.push([c.t('r_plat', {
      n: S.plat.length
    }), r.platDays]);
    if (r.scaleAdd) rows.push([c.t('r_scale', {
      s: c.t('sc_' + S.scale)
    }), r.scaleAdd]);
    if (r.designDays) rows.push([c.t('ds_custom'), r.designDays]);
    var wk = 0;
    var gantt = kids(PHASES.map(function (p) {
      var w = p[0] === 'design' && S.design === 'custom' ? p[1] + .08 : p[1];
      var x = wk;
      wk += w;
      return <div className="pe-ph"><span>{c.t('ph_' + p[0])}</span><div className="pe-lane"><i className={`pe-bar pe-${p[0]}`} style={{
            "--x": `${(x / 1.08 * 100).toFixed(1)}%`,
            "--w": `${(w / 1.08 * 100).toFixed(1)}%`
          }} /></div></div>;
    }));
    right = <><div className="qc-stats qc-stats-3"><div><span>{c.t('k_effort')}</span><b>{r.total}{" "}{c.t('pd_short')}</b></div><div><span>{c.t('k_time')}</span><b>{r.weeks}{" "}{c.t('weeks')}</b></div><div><span>{c.t('k_team')}</span><b>{TEAM}{" "}{c.t('people')}</b></div></div><div className="dk-card"><h4>{c.t('breakdown')}</h4><table className="dk-table pe-tbl"><tbody>{kids(rows.map(function (x, i) {
              return <tr className={c.fresh('row' + S.type + x[0]).trim()}><td>{x[0]}</td><td className="r">{x[1]}{" "}{c.t('pd_short')}</td></tr>;
            }))}</tbody><tfoot><tr><td>{c.t('total')}</td><td className="r">{r.total}{" "}{c.t('pd_short')}</td></tr></tfoot></table></div><div className="dk-card"><h4>{c.t('timeline')}<small>{c.t('weeks_n', {
              n: r.weeks
            })}</small></h4>{gantt}</div><div className="dk-card pe-budget"><h4>{c.t('budget')}</h4><label className="dk-field pe-rate"><span>{c.t('rate')}</span><input className="dk-input" type="number" min="1000" max="20000" step="500" data-bind="rate" defaultValue={S.rate} /></label><strong className="pe-range">{c.baht(r.lo)}{" – "}{c.baht(r.hi)}</strong><p className="dk-muted">{c.t('rate_note')}</p><button type="button" className="dk-btn" data-act="brief"><i className="bi bi-file-earmark-text" />{" "}{c.t('make_brief')}</button></div></>;
    if (S.brief) {
      var lines = brief(c, S, r);
      var body = encodeURIComponent(c.t('mail_intro') + '\n\n' + lines.join('\n') + '\n\n' + c.t('b_ref') + ': ' + S.brief);
      right = <>{right}{<div className={`dk-card pe-brief${c.fresh('brief' + S.brief)}`}><h4>{c.t('brief')}<small>{S.brief}</small></h4><ul>{kids(lines.map(function (l) {
              return <li>{l}</li>;
            }))}</ul><a className="dk-btn ok" data-keep="" href={`mailto:kittencode.co.ltd@gmail.com?subject=${encodeURIComponent(c.t('mail_subj') + ' ' + S.brief)}&body=${body}`}><i className="bi bi-envelope" />{" "}{c.t('send_brief')}</a></div>}</>;
    }
  }
  c.out.console = <div className="pe-wrap"><div className="pe-left">{left}</div><div className="pe-right">{right}</div></div>;
}
const engine: DemoEngine<State> = {
  key: 'est',
  hints: {
    1: ['[data-act="type"]'],
    2: ['[data-act="feat"]:not(.is-on)', '[data-act="type"]'],
    3: ['[data-act="plat"]:not(.is-on)', '[data-act="scale"]:not(.is-on)', '[data-act="type"]'],
    4: ['[data-act="brief"]', '[data-act="type"]']
  },
  seed: seed,
  render: render,
  onInput: function (c) {
    // keep focus in the field: update the range in place
    var r = calc(Object.assign({}, c.S, {
      rate: Math.max(1000, Math.min(20000, Number(c.S.rate) || 4000))
    }));
    var el = c.console && c.console.querySelector('.pe-range');
    if (r && el) el.textContent = c.baht(r.lo) + ' – ' + c.baht(r.hi);
  },
  actions: {
    type: function (c, v: string) {
      c.S.type = v;
      c.S.brief = null;
      if (v === 'web') c.S.plat = ['web'];
      c.tick(1);
    },
    feat: function (c, v: string) {
      if (!c.S.type) return false;
      var i = c.S.feats.indexOf(v);
      if (i >= 0) c.S.feats.splice(i, 1);else c.S.feats.push(v);
      c.S.brief = null;
      if (c.S.feats.length >= 3) c.tick(2);
    },
    scale: function (c, v: string) {
      if (!c.S.type) return false;
      c.S.scale = v;
      c.S.brief = null;
      c.tick(3);
    },
    plat: function (c, v: string) {
      if (!c.S.type) return false;
      var P = c.S.plat,
        i = P.indexOf(v);
      if (i >= 0) {
        if (P.length === 1) return false;
        P.splice(i, 1);
      } else P.push(v);
      if (c.S.type === 'web' && v !== 'web') c.S.type = 'webapp';
      c.S.brief = null;
      c.tick(3);
    },
    design: function (c, v: string) {
      if (!c.S.type) return false;
      c.S.design = v;
      c.S.brief = null;
      c.tick(3);
    },
    brief: function (c) {
      c.S.seq += 1;
      c.S.brief = 'EST-' + (2400 + c.S.seq);
      c.tick(4);
    }
  }
};
export default engine;
