import { kids, table } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — school records, timetable & grades (demo/school-system.html).
 * Phone: a parent sees today's attendance and timetable, published grades and acknowledges the report.
 * Console: the teacher takes attendance, enters scores, publishes grades and reads the class timetable.
 * Sample students and scores only.
 */

var CHILD = 'Kaew',
  CLASS = 'P.4/2',
  MAX = 50;
var KIDS = [CHILD, 'Ton', 'Mai', 'Pond', 'Bow', 'Earth'];
var SCORES = table({
  Ton: 42,
  Mai: 38,
  Pond: 45,
  Bow: 29,
  Earth: 47
});
var TT = [['th', 'math', 'eng', 'sci', 'soc', 'pe'], ['math', 'th', 'sci', 'eng', 'art', 'comp'], ['eng', 'math', 'th', 'soc', 'sci', 'pe'], ['sci', 'eng', 'math', 'th', 'comp', 'art'], ['th', 'sci', 'math', 'eng', 'soc', 'club']];
var TIMES = ['08:30', '09:30', '10:30', '12:30', '13:30', '14:30'];
/** att: each pupil's mark today (p present, l late, a absent); score: the mark being typed, scoreSaved: once saved */
type State = { view: string; tab: string; att: Record<string, string>; attSent: boolean; score: string; scoreSaved: number | null; published: boolean; ack: boolean; notif: Notif | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  var a: Record<string, string> = {};
  KIDS.forEach(function (k) {
    a[k] = 'p';
  });
  return {
    view: 'today',
    tab: 'att',
    att: a,
    attSent: false,
    score: '',
    scoreSaved: null,
    published: false,
    ack: false,
    notif: null
  };
}
function wd() {
  var d = new Date().getDay();
  return d === 0 || d === 6 ? 0 : d - 1;
}
function grade(s: number) {
  var p = s / MAX * 100;
  return p >= 80 ? '4' : p >= 75 ? '3.5' : p >= 70 ? '3' : p >= 65 ? '2.5' : p >= 60 ? '2' : p >= 55 ? '1.5' : p >= 50 ? '1' : '0';
}
function allScores(S: State) {
  var o: Record<string, number> = {};
  Object.keys(SCORES).forEach(function (k) {
    o[k] = SCORES[k];
  });
  if (S.scoreSaved != null) o[CHILD] = S.scoreSaved;
  return o;
}
function phone(c: Ctx) {
  var S = c.S,
    body;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo nx-logo"><i className="bi bi-backpack2" /></span><div><b>Kitten School</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  var nav = <nav className="nx-nav" style={{
    "--n": "2"
  }}>{kids([['today', 'bi-calendar-day'], ['grades', 'bi-journal-check']].map(function (v) {
      return <button type="button" data-act="view" data-v={v[0]} aria-current={S.view === v[0] ? "page" : undefined}><i className={`bi ${v[1]}`} />{" "}{c.t('nav_' + v[0])}</button>;
    }))}</nav>;
  if (S.view === 'grades') {
    body = S.published ? <><div className={`qa-card nx-card${c.fresh('rep')}`}><b>{c.t('rep_h')}</b><small>{c.t('test')}</small><div className="nx-row" style={{
          marginTop: "8px"
        }}><span>{c.t('sub_math')}</span><b>{S.scoreSaved}/{MAX}</b><span className="dk-st ok">{c.t('grade', {
              g: grade(S.scoreSaved || 0)
            })}</span></div><div className="nx-row" style={{
          marginTop: "6px"
        }}><span>{c.t('cls_avg')}</span><b>{avg(S)}/{MAX}</b></div><p className="nx-note">{c.t('teacher_note')}</p></div>{S.ack ? <span className="dk-st ok">{c.t('acked')}</span> : <button type="button" className="qa-primary" data-act="ack"><i className="bi bi-check2-circle" />{" "}{c.t('ack')}</button>}</> : <div className="qa-card nx-card nx-big"><i className="bi bi-journal" /><small>{c.t('no_grades')}</small></div>;
  } else {
    var st = S.attSent ? S.att[CHILD] : null;
    body = <><div className={`qa-card nx-row${c.fresh('att' + st)}`}><i className={`bi ${st === 'a' ? "bi-x-circle" : st ? "bi-check-circle" : "bi-clock"}`} /><span><b>{c.t(st === 'a' ? 'kid_abs' : st === 'l' ? 'kid_late' : st ? 'kid_in' : 'kid_wait', {
              n: CHILD
            })}</b><small>{CLASS}</small></span></div><p className="qa-sub">{c.t('tt_today')}</p><div className="qa-card nx-card">{kids(TT[wd()].map(function (s, i) {
          return <div className="nx-row" style={{
            padding: "4px 0"
          }}><small style={{
              width: "44px",
              flex: "none"
            }}>{TIMES[i]}</small><span>{c.t('sub_' + s)}</span></div>;
        }))}</div></>;
  }
  c.out.phone = <><header className="qa-head nx-head"><div className="qa-shop"><span className="qa-logo nx-logo"><i className="bi bi-backpack2" /></span><div><strong>Kitten School</strong><small>{c.t('app', {
              n: CHILD
            })}</small></div></div></header>{notif}{nav}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function avg(S: State) {
  var o = allScores(S),
    k = Object.keys(o);
  return Math.round(k.reduce(function (a, x) {
    return a + o[x];
  }, 0) / k.length * 10) / 10;
}
function konsole(c: Ctx) {
  var S = c.S;
  var present = KIDS.filter(function (k) {
    return S.att[k] !== 'a';
  }).length;
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_class')}</span><b>{CLASS}</b></div><div><span>{c.t('k_present')}</span><b>{present}/{KIDS.length}</b></div><div><span>{c.t('k_avg')}</span><b>{avg(S)}</b></div><div><span>{c.t('k_ack')}</span><b>{S.published ? 3 + (S.ack ? 1 : 0) + "/" + KIDS.length : "—"}</b></div></div>;
  var tabs = <div className="qc-tabs" role="tablist">{kids([['att', 'bi-person-check'], ['grades', 'bi-journal-check'], ['tt', 'bi-table']].map(function (t) {
      return <button type="button" role="tab" data-act="tab" data-v={t[0]} aria-selected={S.tab === t[0]}><i className={`bi ${t[1]}`} />{" "}{c.t('tab_' + t[0])}</button>;
    }))}</div>;
  var body,
    MARK: Record<string, string> = {
      p: 'ok',
      l: 'warn',
      a: 'bad'
    };
  if (S.tab === 'att') {
    body = <div className="dk-card"><h4>{c.t('att_h')}<small>{CLASS}</small></h4><div className="nx-grid">{kids(KIDS.map(function (k) {
          return <button type="button" className={`nx-cell${k === CHILD ? " is-sel" : ""}${c.fresh('a' + k + S.att[k])}`} data-act="mark" data-v={k}><b>{k}</b><span className={`dk-st ${MARK[S.att[k]]}`}>{c.t('m_' + S.att[k])}</span></button>;
        }))}</div><div className="nx-acts">{S.attSent ? <span className="dk-st ok">{c.t('att_sent')}</span> : ""}<button type="button" className="dk-btn" data-act="sendatt"><i className="bi bi-send" />{" "}{c.t('att_send')}</button></div><p className="dk-muted nx-tip">{c.t('att_tip', {
          n: CHILD
        })}</p></div>;
  } else if (S.tab === 'grades') {
    var o = allScores(S);
    body = <div className="dk-card"><h4>{c.t('test')}<small>{c.t('sub_math')}{" · "}{c.t('max', {
            n: MAX
          })}</small></h4><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('student')}</th><th className="r">{c.t('score')}</th><th className="r">{c.t('grade_c')}</th></tr></thead><tbody>{kids(KIDS.map(function (k) {
              var me = k === CHILD;
              return <tr className={me ? "ev-me" : ""}><td><b>{k}</b></td><td className="r">{me && !S.published ? <><input className="dk-input nx-score" type="number" min="0" max={MAX} inputMode="numeric" data-bind="score" defaultValue={S.score} aria-label={c.t('score')} />{" "}<button type="button" className="dk-btn sm" data-act="savescore">{c.t('save')}</button></> : o[k] != null ? o[k] : "—"}</td><td className="r">{o[k] != null ? grade(o[k]) : "—"}</td></tr>;
            }))}</tbody></table></div><div className="nx-acts">{S.published ? <span className="dk-st ok">{c.t('published')}</span> : <><button type="button" className="dk-btn" data-act="publish" disabled={S.scoreSaved == null}><i className="bi bi-megaphone" />{" "}{c.t('publish')}</button>{S.scoreSaved == null ? <span className="dk-muted">{c.t('need_score', {
              n: CHILD
            })}</span> : ""}</>}</div><p className="dk-muted nx-tip">{c.t('grade_tip')}</p></div>;
  } else {
    body = <div className="dk-card"><h4>{c.t('tt_h')}<small>{CLASS}</small></h4><div className="dk-scroll"><table className="nx-tt"><thead><tr><th />{kids(TIMES.map(function (t) {
                return <th>{t}</th>;
              }))}</tr></thead><tbody>{kids(TT.map(function (row, d) {
              return <tr style={d === wd() ? { background: "var(--dm-soft)" } : undefined}><th>{c.t('d' + d)}</th>{kids(row.map(function (s) {
                  return <td>{c.t('sub_' + s)}</td>;
                }))}</tr>;
            }))}</tbody></table></div><p className="dk-muted nx-tip">{c.t('tt_tip')}</p></div>;
  }
  c.out.console = <>{stats}{tabs}{body}</>;
}
const engine: DemoEngine<State> = {
  key: 'school',
  hints: {
    1: ['[data-act="sendatt"]', '[data-act="tab"][data-v="att"]'],
    2: ['[data-act="savescore"]', '.nx-score', '[data-act="tab"][data-v="grades"]'],
    3: ['[data-act="publish"]:not([disabled])', '[data-act="tab"][data-v="grades"]'],
    4: ['[data-act="ack"]', '[data-act="view"][data-v="grades"]']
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
      c.S.view = v;
    },
    tab: function (c, v: string) {
      c.S.tab = v;
    },
    mark: function (c, v: string) {
      var n: Record<string, string> = {
        p: 'l',
        l: 'a',
        a: 'p'
      };
      c.S.att[v] = n[c.S.att[v]];
    },
    sendatt: function (c) {
      var S = c.S,
        st = S.att[CHILD];
      S.attSent = true;
      S.notif = {
        k: st === 'a' ? 'n_abs' : st === 'l' ? 'n_late' : 'n_in',
        v: {
          n: CHILD
        }
      };
      c.tick(1);
      c.nudge('phone');
    },
    savescore: function (c) {
      var v = Number(c.S.score);
      if (c.S.score === '' || isNaN(v) || v < 0 || v > MAX) {
        c.toast(c.t('bad_score', {
          n: MAX
        }), 'bi-exclamation-circle');
        return false;
      }
      c.S.scoreSaved = v;
      c.tick(2);
    },
    publish: function (c) {
      if (c.S.scoreSaved == null || c.S.published) return false;
      c.S.published = true;
      c.S.notif = {
        k: 'n_grades',
        v: {
          n: CHILD
        }
      };
      c.tick(3);
      c.nudge('phone');
    },
    ack: function (c) {
      if (!c.S.published || c.S.ack) return false;
      c.S.ack = true;
      c.tick(4);
      c.nudge('staff');
      c.toast(c.t('t_ack', {
        n: CHILD
      }), 'bi-check2-circle');
    }
  }
};
export default engine;
