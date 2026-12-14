import { kids } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — requirements to workflow & use cases (demo/requirements-workflow.html).
 * One screen: tick the requirements for a sample laundry pickup app; the workflow diagram,
 * actors and use cases draw themselves; open a use case; add a decision; get a spec summary.
 * Sample project and sample effort figures only.
 */

/** id, who does it, step in the flow (0 = not a step), screens, days */
type Req = [id: string, actor: string, step: number, screens: number, days: number];
var REQ: Req[] = [['order', 'customer', 1, 2, 6], ['pay', 'customer', 2, 1, 5], ['assign', 'admin', 3, 1, 4], ['driver', 'driver', 4, 2, 6], ['track', 'customer', 5, 1, 3], ['price', 'admin', 0, 1, 3], ['report', 'owner', 0, 1, 4], ['notify', 'system', 0, 0, 3]];
var ACTORS = [['customer', 'bi-person'], ['admin', 'bi-person-gear'], ['driver', 'bi-truck'], ['owner', 'bi-person-badge'], ['system', 'bi-gear']];
/** on: the steps switched on; uc: the open use case; spec: how many times the spec was written */
type State = { on: string[]; check: boolean; uc: string | null; spec: number | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    on: ['order', 'pay'],
    check: false,
    uc: null,
    spec: null
  };
}
function req(id: string) {
  return REQ.find(function (r) { return r[0] === id; });
}
function picked(S: State) {
  return REQ.filter(function (r) {
    return S.on.indexOf(r[0]) > -1;
  });
}
function flow(c: Ctx, S: State) {
  var steps = picked(S).filter(function (r) {
    return r[2];
  }).sort(function (a, b) {
    return a[2] - b[2];
  });
  if (!steps.length) return <p className="dk-empty">{c.t('flow_empty')}</p>;
  var bell = S.on.indexOf('notify') > -1 ? <>{" "}<i className="bi bi-bell" title="LINE" /></> : "";
  var out = [<span className="nx-node"><small>{c.t('start')}</small></span>];
  steps.forEach(function (r) {
    out.push(<span className={`nx-node${c.fresh('n' + r[0])}`}><small>{c.t('a_' + r[1])}</small>{c.t('node_' + r[0])}{bell}</span>);
    if (r[0] === 'pay' && S.check) out.push(<span className={`nx-node is-dec${c.fresh('dec')}`}><small>{c.t('dec')}</small>{c.t('dec_q')}<small>{c.t('dec_no')}</small></span>);
  });
  out.push(<span className="nx-node"><small>{c.t('end')}</small></span>);
  // the steps with an arrow between each pair
  return <div className="nx-flow">{kids(out.flatMap(function (n, i) {
      return i ? [<i className="bi bi-arrow-right nx-arrow" />, n] : [n];
    }))}</div>;
}
function render(c: Ctx) {
  var S = c.S,
    P = picked(S);
  var screens = P.reduce(function (a, r) {
    return a + r[3];
  }, 0) + (S.check ? 1 : 0);
  var actors = ACTORS.filter(function (a) {
    return P.some(function (r) {
      return r[1] === a[0];
    });
  });
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_reqs')}</span><b>{P.length}</b></div><div><span>{c.t('k_actors')}</span><b>{actors.length}</b></div><div><span>{c.t('k_ucs')}</span><b>{P.length}</b></div><div><span>{c.t('k_screens')}</span><b>{screens}</b></div></div>;
  var reqs = <div className="dk-card"><h4><i className="bi bi-list-check" />{" "}{c.t('reqs_h')}<small>{c.t('project')}</small></h4>{kids(REQ.map(function (r) {
      return <label className="nx-pick"><input type="checkbox" data-act="req" data-v={r[0]} defaultChecked={S.on.indexOf(r[0]) > -1} /><span>{c.t('r_' + r[0])}<small>{c.t('a_' + r[1])}</small></span></label>;
    }))}</div>;
  var u = S.uc && S.on.indexOf(S.uc) > -1 ? req(S.uc) : null;
  var ucs = <div className="dk-card"><h4><i className="bi bi-diagram-2" />{" "}{c.t('uc_h')}</h4>{actors.length ? <div className="nx-uc">{kids(actors.map(function (a) {
        return <><b><i className={`bi ${a[1]}`} />{" "}{c.t('a_' + a[0])}</b><ul>{kids(P.filter(function (r) {
              return r[1] === a[0];
            }).map(function (r) {
              return <li><button type="button" className="nx-link" style={{
                  color: "inherit",
                  fontSize: "inherit",
                  fontWeight: "500",
                  textDecoration: `${S.uc === r[0] ? "underline" : "none"}`
                }} data-act="uc" data-v={r[0]}>{c.t('uc_' + r[0])}</button></li>;
            }))}</ul></>;
      }))}</div> : <p className="dk-empty">{c.t('uc_empty')}</p>}{u ? <div className={`dk-card${c.fresh('ud' + u[0])}`} style={{
      marginTop: "12px",
      background: "var(--dm-soft)",
      border: "0"
    }}><h4>{c.t('uc_' + u[0])}<small>{c.t('a_' + u[1])}</small></h4><ol style={{
        margin: "0",
        paddingLeft: "18px",
        fontSize: ".84rem"
      }}>{kids(c.t('ucs_' + u[0]).split('|').map(function (s) {
          return <li>{s}</li>;
        }))}</ol><p className="dk-muted nx-tip">{c.t('uc_screens', {
          n: u[3]
        })}</p></div> : <p className="dk-muted nx-tip">{c.t('uc_tip')}</p>}</div>;
  var wf = <div className="dk-card"><h4><i className="bi bi-bezier2" />{" "}{c.t('wf_h')}<small>{c.t('wf_sub')}</small></h4>{flow(c, S)}<div className="nx-acts"><button type="button" className={`dk-btn ${S.check ? "ghost" : ""} sm`} data-act="check" disabled={S.on.indexOf('pay') < 0}><i className="bi bi-signpost-split" />{" "}{c.t(S.check ? 'dec_off' : 'dec_on')}</button></div><p className="dk-muted nx-tip">{c.t('wf_tip')}</p></div>;
  var spec = <div className="dk-card"><h4><i className="bi bi-file-earmark-text" />{" "}{c.t('spec_h')}</h4>{S.spec ? <pre className={`nx-out${c.fresh('sp' + S.spec)}`}>{summary(c, S, P, actors, screens)}</pre> : <p className="dk-muted">{c.t('spec_d')}</p>}<div className="nx-acts"><button type="button" className="dk-btn" data-act="spec" disabled={P.length < 4}><i className="bi bi-magic" />{" "}{c.t('spec_btn')}</button>{P.length < 4 ? <span className="dk-muted">{c.t('spec_need')}</span> : ""}</div></div>;
  c.out.console = <>{stats}<div className="dk-grid2" style={{
      marginTop: "14px"
    }}>{reqs}{ucs}</div><div style={{
      marginTop: "14px"
    }}>{wf}</div><div style={{
      marginTop: "14px"
    }}>{spec}</div></>;
}
function summary(c: Ctx, S: State, P: Req[], actors: string[][], screens: number) {
  var days = P.reduce(function (a, r) {
    return a + r[4];
  }, 0) + (S.check ? 1 : 0);
  var lines = [c.t('project'), '', c.t('k_actors') + ': ' + actors.map(function (a) {
    return c.t('a_' + a[0]);
  }).join(', '), '', c.t('uc_h').replace(/^\d+\.\s*/, '') + ':'].concat(P.map(function (r, i) {
    return i + 1 + '. ' + c.t('uc_' + r[0]) + ' (' + c.t('a_' + r[1]) + ')';
  })).concat(['', c.t('k_screens') + ': ' + screens, c.t('effort', {
    a: Math.round(days * .85),
    b: Math.round(days * 1.2)
  }), c.t('sample')]);
  return lines.join('\n');
}
const engine: DemoEngine<State> = {
  key: 'req',
  hints: {
    1: ['.nx-pick input:not(:checked)'],
    2: ['[data-act="check"]:not([disabled])', '.nx-pick input[data-v="pay"]'],
    3: ['[data-act="uc"]'],
    4: ['[data-act="spec"]:not([disabled])', '.nx-pick input:not(:checked)']
  },
  seed: seed,
  render: render,
  actions: {
    req: function (c, v: string) {
      var S = c.S,
        i = S.on.indexOf(v);
      if (i > -1) S.on.splice(i, 1);else S.on.push(v);
      if (v === 'pay' && i > -1) S.check = false;
      S.spec = null;
      if (S.on.length >= 4) c.tick(1);
    },
    check: function (c) {
      if (c.S.on.indexOf('pay') < 0) return false;
      c.S.check = !c.S.check;
      c.S.spec = null;
      if (c.S.check) c.tick(2);
    },
    uc: function (c, v: string) {
      c.S.uc = v;
      c.tick(3);
    },
    spec: function (c) {
      if (c.S.on.length < 4) return false;
      c.S.spec = (c.S.spec || 0) + 1;
      c.tick(4);
    }
  }
};
export default engine;
