import { kids } from '../kit';
import type { DemoCtx, DemoEngine, Notif } from '../types';

/**
 * KITTEN CODE demo — online course, quiz & learner progress (demo/online-course.html).
 * Phone: a learner watches lessons, unlocks the quiz, passes it and gets a certificate.
 * Console: the trainer sees every learner's progress and scores, the hardest question,
 * and reminds learners who have fallen behind. Sample data only.
 */

var ME = '@me',
  LEARNER = 'Mint';
var LESSONS: [id: string, minutes: number][] = [['l1', 8], ['l2', 12], ['l3', 10]];
var ANSWER = [1, 2, 0];
var PASS = 2;
var PEOPLE: [name: string, lessons: number, score: number | null, last: string][] = [['Arm K.', 3, 3, 'today'], ['Fern T.', 3, 2, 'today'], ['Bank P.', 1, null, 'd6'], ['Nan W.', 2, null, 'yday'], ['Golf J.', 3, 1, 'd2']];
var RATES = [92, 64, 81];
/** ans: the chosen option per quiz question; cert: the date on the certificate once earned */
type State = { view: string; watched: string[]; ans: (number | null)[]; score: number | null; tries: number; reminded: boolean; cert: string | null; notif: Notif | null };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    view: 'lessons',
    watched: [],
    ans: [null, null, null],
    score: null,
    tries: 0,
    reminded: false,
    cert: null,
    notif: null
  };
}
function nDone(S: State) {
  return S.watched.length;
}
function pct(n: number) {
  return Math.round(n / LESSONS.length * 100);
}
function today() {
  var d = new Date(),
    l = document.documentElement.lang || 'en';
  try {
    return d.toLocaleDateString(l === 'zh' ? 'zh-CN' : l, {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch (e) {
    return d.toDateString();
  }
}
function phone(c: Ctx) {
  var S = c.S,
    body,
    all = nDone(S) === LESSONS.length;
  var notif = S.notif ? <div className="qa-notif" data-act="notif"><span className="qa-logo nx-logo"><i className="bi bi-mortarboard" /></span><div><b>Kitten AI Class</b>{c.t(S.notif.k, S.notif.v)}</div></div> : "";
  var nav = <nav className="nx-nav" style={{
    "--n": "2"
  }}>{kids([['lessons', 'bi-play-btn'], ['quiz', 'bi-patch-question']].map(function (v) {
      return <button type="button" data-act="view" data-v={v[0]} aria-current={S.view === v[0] ? "page" : undefined}><i className={`bi ${v[1]}`} />{" "}{c.t('nav_' + v[0])}</button>;
    }))}</nav>;
  if (S.view === 'lessons') {
    body = <><div className="qa-card nx-card"><b>{c.t('course')}</b><span className="nx-bar"><i style={{
            "--w": `${pct(nDone(S))}%`
          }} /></span><small>{c.t('progress', {
            n: nDone(S),
            t: LESSONS.length
          })}</small></div>{kids(LESSONS.map(function (l, i) {
        var done = S.watched.indexOf(l[0]) > -1;
        return <div className={`qa-card nx-row${c.fresh('l' + l[0] + done)}`}><i className={`bi ${done ? "bi-check-circle-fill" : "bi-play-circle"}`} /><span><b>{i + 1}{". "}{c.t('ls_' + l[0])}</b><small>{c.t('mins', {
                n: l[1]
              })}</small></span>{done ? <small>{c.t('watched')}</small> : <button type="button" className="nx-btn" data-act="watch" data-v={l[0]}>{c.t('watch')}</button>}</div>;
      }))}{all ? <button type="button" className="qa-primary" data-act="view" data-v="quiz"><i className="bi bi-patch-question" />{" "}{c.t('go_quiz')}</button> : <p className="nx-note">{c.t('quiz_lock')}</p>}</>;
  } else if (S.cert) {
    body = <><div className={`qa-card nx-card nx-big${c.fresh('cert')}`}><i className="bi bi-award" /><small>Kitten AI Class</small><b>{c.t('cert_h')}</b><b style={{
          fontSize: "18px"
        }}>{LEARNER}</b><small>{c.t('course')}</small><small>{c.t('cert_d', {
            s: S.score,
            t: ANSWER.length,
            d: S.cert
          })}</small></div><p className="nx-note">{c.t('cert_note')}</p></>;
  } else if (!all) {
    body = <div className="qa-card nx-card nx-big"><i className="bi bi-lock" /><small>{c.t('quiz_lock')}</small><button type="button" className="nx-btn ghost" data-act="view" data-v="lessons">{c.t('nav_lessons')}</button></div>;
  } else {
    var checked = S.score != null;
    body = <>{checked ? <div className={`qa-card nx-card nx-big${c.fresh('sc' + S.tries)}`}><b>{c.t('score', {
            s: S.score,
            t: ANSWER.length
          })}</b><small>{c.t((S.score || 0) >= PASS ? 'passed' : 'failed', {
            p: PASS
          })}</small></div> : <p className="qa-sub">{c.t('quiz_d', {
          p: PASS,
          t: ANSWER.length
        })}</p>}{kids(ANSWER.map(function (a, q) {
        return <div className="qa-card nx-qz"><p>{q + 1}{". "}{c.t('q' + (q + 1))}</p>{kids([0, 1, 2].map(function (o) {
            var cls = S.ans[q] === o ? ' is-on' : '';
            if (checked && S.ans[q] === o) cls = o === a ? ' is-ok' : ' is-bad';
            return <button type="button" className={`nx-opt${cls}`} data-act="ans" data-v={`${q}|${o}`} disabled={checked}>{c.t('q' + (q + 1) + '_' + o)}</button>;
          }))}</div>;
      }))}{checked ? <button type="button" className="qa-primary" data-act="retry"><i className="bi bi-arrow-repeat" />{" "}{c.t('retry')}</button> : <button type="button" className="qa-primary" data-act="submit" disabled={S.ans.indexOf(null) > -1}><i className="bi bi-send-check" />{" "}{c.t('submit')}</button>}</>;
  }
  c.out.phone = <><header className="qa-head nx-head"><div className="qa-shop"><span className="qa-logo nx-logo"><i className="bi bi-mortarboard" /></span><div><strong>Kitten AI Class</strong><small>{c.t('app')}</small></div></div></header>{notif}{nav}<div className="qa-body"><div className="qa-pad">{body}</div></div></>;
}
function konsole(c: Ctx) {
  var S = c.S;
  var rows = PEOPLE.map(function (p) {
    return {
      n: p[0],
      l: p[1],
      s: p[2],
      last: p[3]
    };
  });
  rows.unshift({
    n: ME,
    l: nDone(S),
    s: S.cert ? S.score : S.score != null ? S.score : null,
    last: S.watched.length ? 'today' : 'never'
  });
  var done = rows.filter(function (r) {
    return r.s != null;
  });
  var passed = done.filter(function (r) {
    return r.s != null && r.s >= PASS;
  }).length;
  var avgP = Math.round(rows.reduce(function (a, r) {
    return a + pct(r.l);
  }, 0) / rows.length);
  var stats = <div className="qc-stats qc-stats-4"><div><span>{c.t('k_learners')}</span><b>{rows.length}</b></div><div><span>{c.t('k_progress')}</span><b>{avgP}%</b></div><div><span>{c.t('k_pass')}</span><b>{passed}/{done.length}</b></div><div><span>{c.t('k_certs')}</span><b>{passed}</b></div></div>;
  var behind = rows.filter(function (r) {
    return r.last === 'd6';
  })[0];
  var table = <div className="dk-card"><h4>{c.t('learners_h')}<small>{c.t('course')}</small></h4><div className="dk-scroll"><table className="dk-table"><thead><tr><th>{c.t('learner')}</th><th>{c.t('lessons')}</th><th>{c.t('quiz')}</th><th>{c.t('last')}</th><th /></tr></thead><tbody>{kids(rows.map(function (r) {
            var me = r.n === ME;
            var st = r.s == null ? <span className="dk-muted">—</span> : <span className={`dk-st ${r.s >= PASS ? "ok" : "bad"}`}>{r.s}/{ANSWER.length}</span>;
            var act = r.last === 'd6' ? S.reminded ? <span className="dk-st info">{c.t('reminded')}</span> : <button type="button" className="dk-btn sm" data-act="remind"><i className="bi bi-bell" />{" "}{c.t('remind')}</button> : "";
            return <tr className={me ? "ev-me" + c.fresh('me' + r.l + r.s) : ""}><td><b>{me ? c.t('you', {
                    n: LEARNER
                  }) : r.n}</b></td><td style={{
                minWidth: "110px"
              }}><span className={`dk-bar${r.last === 'd6' ? " warn" : ""}`}><i style={{
                    "--w": `${pct(r.l)}%`
                  }} /></span><small className="dk-muted">{r.l}/{LESSONS.length}</small></td><td>{st}</td><td>{c.t('lv_' + r.last)}</td><td>{act}</td></tr>;
          }))}</tbody></table></div><p className="dk-muted nx-tip">{c.t('remind_tip', {
        n: behind.n
      })}</p></div>;
  var hard = <div className="dk-card"><h4>{c.t('qa_h')}</h4>{kids(RATES.map(function (r, i) {
      return <div style={{
        marginBottom: "10px"
      }}><div className="dk-row"><b style={{
            fontSize: ".82rem"
          }}>{i + 1}{". "}{c.t('q' + (i + 1))}</b></div><div className="dk-row"><span className={`dk-bar${r < 70 ? " warn" : " ok"}`} style={{
            flex: "1"
          }}><i style={{
              "--w": `${r}%`
            }} /></span><small className="dk-muted">{c.t('correct', {
              n: r
            })}</small></div></div>;
    }))}<p className="dk-muted nx-tip">{c.t('qa_tip')}</p></div>;
  c.out.console = <>{stats}<div className="nx-wrap" style={{
      marginTop: "14px"
    }}>{table}{hard}</div></>;
}
const engine: DemoEngine<State> = {
  key: 'course',
  hints: {
    1: ['[data-act="watch"]', '[data-act="view"][data-v="lessons"]'],
    2: ['[data-act="watch"]', '[data-act="view"][data-v="lessons"]'],
    3: ['[data-act="submit"]:not([disabled])', '[data-act="retry"]', '.nx-opt', '[data-act="view"][data-v="quiz"]'],
    4: ['[data-act="remind"]']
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
    watch: function (c, v: string) {
      if (c.S.watched.indexOf(v) > -1) return false;
      c.S.watched.push(v);
      c.tick(1);
      c.nudge('staff');
      if (nDone(c.S) === LESSONS.length) {
        c.tick(2);
        c.S.notif = {
          k: 'n_unlock'
        };
      }
    },
    ans: function (c, v: string) {
      var p = String(v).split('|');
      if (c.S.score != null) return false;
      c.S.ans[Number(p[0])] = Number(p[1]);
    },
    submit: function (c) {
      var S = c.S;
      if (S.ans.indexOf(null) > -1) return false;
      S.score = ANSWER.filter(function (a, i) {
        return S.ans[i] === a;
      }).length;
      S.tries++;
      if (S.score >= PASS) {
        S.cert = today();
        S.notif = {
          k: 'n_cert'
        };
        c.tick(3);
      }
      c.nudge('staff');
    },
    retry: function (c) {
      c.S.score = null;
      c.S.ans = [null, null, null];
    },
    remind: function (c) {
      if (c.S.reminded) return false;
      c.S.reminded = true;
      c.tick(4);
      c.toast(c.t('t_remind', {
        n: 'Bank P.'
      }), 'bi-bell');
    }
  }
};
export default engine;
