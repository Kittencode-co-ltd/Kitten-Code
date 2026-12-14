import { useEffect, useState, type ReactNode } from 'react';
import type { DemoCtx, DemoEngine } from '../types';
import { kids, table } from '../kit';

/**
 * KITTEN CODE demo — video review & approval (demo/video-review.html).
 * A 30-second sample "video" drawn in HTML: play it, leave time-coded comments, request changes,
 * let the editor upload version 2 and approve the final cut. No real video is uploaded.
 */

var LEN = 30;
type Note = { id: number; t: number; k?: string; txt?: string; by: string; ver: number; done: boolean; fixed?: boolean };
/** the demo context plus the setter the playing picture registers (see Stage) */
type VrCtx = Ctx & { setSeg?: ((s: string) => void) | null };

var SEG: [scene: string, from: number][] = [['intro', 0], ['product', 8], ['offer', 18], ['end', 26]];
var timer: ReturnType<typeof setInterval> | null = null,
  ctxRef: Ctx | null = null;
/** ver: the newest version uploaded, view: the one on screen; t: the playhead in seconds */
type State = { ver: number; view: number; t: number; st: string; seq: number; notes: Note[] };
type Ctx = DemoCtx<State>;

function seed(): State {
  return {
    ver: 1,
    view: 1,
    t: 0,
    st: 'review',
    seq: 2,
    notes: [{
      id: 1,
      t: 3.2,
      k: 'seed1',
      by: 'editor',
      ver: 1,
      done: false
    }, {
      id: 2,
      t: 21.5,
      k: 'seed2',
      by: 'editor',
      ver: 1,
      done: false
    }]
  };
}
function seg(t: number) {
  var s = SEG[0][0];
  SEG.forEach(function (x) {
    if (t >= x[1]) s = x[0];
  });
  return s;
}
function tc(t: number) {
  var s = Math.floor(t);
  return '0:' + ('0' + s).slice(-2) + '.' + Math.floor((t - s) * 10);
}
function scene(c: Ctx, t: number, v: number) {
  var s = seg(t);
  return <div className={`vr-scene is-${s} v${v}`}><div className="vr-sky" /><div className="vr-logo"><i className="bi bi-cake2" /><b>Kitten Bakery</b></div><div className="vr-prod"><span /><span /><span /></div><div className="vr-cap">{c.t('sc_' + s + (v === 2 && s === 'offer' ? '_v2' : ''))}</div><div className="vr-wm">{c.t('draft_wm', {
        v: v
      })}</div></div>;
}
function stop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
function play(c: Ctx) {
  stop();
  if (c.S.t >= LEN - .05) c.S.t = 0;
  timer = setInterval(function () {
    c.S.t = Math.min(LEN, c.S.t + .1);
    paint(c);
    if (c.S.t >= LEN) {
      stop();
      c.save();
      c.render();
    }
  }, 100);
}
// the picture: while playing, only this part changes when the scene does
function Stage({ c }: { c: VrCtx }) {
  var [s, setS] = useState(seg(c.S.t));
  useEffect(function () {
    c.setSeg = setS;
    return function () { if (c.setSeg === setS) c.setSeg = null; };
  }, [c]);
  return <div className="vr-stage" data-seg={s}>{scene(c, c.S.t, c.S.view)}</div>;
}
// cheap update while playing: playhead, time and the scene only
function paint(c: VrCtx) {
  var root = c.console,
    S = c.S;
  if (!root) return;
  var ph = root.querySelector<HTMLElement>('.vr-ph');
  if (ph) ph.style.left = S.t / LEN * 100 + '%';
  var tm = root.querySelector('.vr-time');
  if (tm) tm.textContent = tc(S.t) + ' / 0:30';
  if (c.setSeg) c.setSeg(seg(S.t));
  var at = root.querySelector('.vr-at');
  if (at) at.textContent = tc(S.t);
}
function render(c: Ctx) {
  ctxRef = c;
  var S = c.S,
    v = S.view;
  var notes = S.notes.filter(function (n: Note) {
    return n.ver === v || v === 2 && n.ver === 1 && n.by === 'client';
  });
  var marks = kids(S.notes.filter(function (n: Note) {
    return n.ver === v;
  }).map(function (n: Note) {
    return <button type="button" className={`vr-mk${n.by === 'client' ? " is-client" : ""}${n.done ? " is-done" : ""}`} style={{
      left: `${n.t / LEN * 100}%`
    }} data-act="jump" data-v={n.id} aria-label={tc(n.t)} />;
  }));
  var ticks: ReactNode = '';
  for (var i = 0; i < LEN; i++) ticks = <>{ticks}{<button type="button" className="vr-sec" data-act="seek" data-v={i} aria-label={`0:${('0' + i).slice(-2)}`} />}</>;
  var player = <div className="dk-card vr-player"><Stage c={c} /><div className="vr-ctl"><button type="button" className="vr-play" data-act="play" aria-label={c.t(timer ? 'pause' : 'play')}><i className={`bi ${timer ? "bi-pause-fill" : "bi-play-fill"}`} /></button><div className="vr-track"><div className="vr-secs">{ticks}</div>{marks}<span className="vr-ph" style={{
          left: `${S.t / LEN * 100}%`
        }} /></div><span className="vr-time">{tc(S.t)}{" / 0:30"}</span></div>{S.ver === 2 ? <div className="vr-vers">{kids([1, 2].map(function (n) {
        return <button type="button" className={v === n ? "is-on" : ""} data-act="ver" data-v={n}>{c.t('version', {
            n: n
          })}{n === 2 ? " · " + c.t('latest') : ""}</button>;
      }))}</div> : ""}</div>;
  var stBadge = table({
    review: ['info', 'st_review'],
    changes: ['warn', 'st_changes'],
    approved: ['ok', 'st_approved']
  })[S.st];
  var side = <div className="dk-card vr-side"><h4>{c.t('comments')}<small>{c.t('version', {
          n: v
        })}</small></h4><form className="vr-add" data-act-submit="comment"><span className="vr-at">{tc(S.t)}</span><input className="dk-input" name="txt" maxLength={120} placeholder={c.t('add_ph')} autoComplete="off" disabled={S.st === 'approved'} /><button type="submit" className="dk-btn sm" disabled={S.st === 'approved'}>{c.t('add')}</button></form><div className="vr-quick">{kids(['q1', 'q2', 'q3'].map(function (k) {
        return <button type="button" data-act="quick" data-v={k} disabled={S.st === 'approved'}>{c.t(k)}</button>;
      }))}</div><ul className="vr-list">{kids(notes.slice().sort(function (a: Note, b: Note) {
        return a.t - b.t;
      }).map(function (n: Note) {
        return <li className={`${n.done ? "is-done" : ""}${c.fresh('n' + n.id + n.done)}`}><button type="button" className="vr-tc" data-act="jump" data-v={n.id}>{tc(n.t)}</button><div><b>{c.t(n.by === 'client' ? 'you' : 'editor')}{n.ver !== v ? " · " + c.t('version', {
                n: n.ver
              }) : ""}</b><p>{n.k ? c.t(n.k) : n.txt}</p>{n.done ? <small><i className="bi bi-check2" />{" "}{c.t(n.fixed ? 'fixed_v2' : 'resolved')}</small> : ""}</div>{!n.done && S.st !== 'approved' ? <button type="button" className="vr-res" data-act="resolve" data-v={n.id} aria-label={c.t('resolve')}><i className="bi bi-check2-circle" /></button> : ""}</li>;
      }))}</ul></div>;
  var open = S.notes.filter(function (n: Note) {
    return n.by === 'client' && !n.done;
  }).length;
  var appr = <div className="dk-card vr-appr"><div className="dk-row"><h4>{c.t('approval')}</h4><span className="dk-sp" /><span className={`dk-st ${stBadge[0]}${c.fresh('st' + S.st)}`}>{c.t(stBadge[1])}</span></div>{S.st === 'approved' ? <><p className="dk-muted">{c.t('approved_note', {
          v: S.ver
        })}</p><button type="button" className="dk-btn ghost sm" data-act="dl"><i className="bi bi-download" />{" "}{c.t('download')}</button></> : S.st === 'changes' ? <><p className="dk-muted">{c.t('changes_note', {
          n: open
        })}</p><button type="button" className="dk-btn" data-act="upload"><i className="bi bi-cloud-arrow-up" />{" "}{c.t('upload_v2')}</button></> : <><div className="vr-btns"><button type="button" className="dk-btn ghost" data-act="changes" disabled={!open}><i className="bi bi-arrow-counterclockwise" />{" "}{c.t('req_changes', {
            n: open
          })}</button><button type="button" className="dk-btn ok" data-act="approve"><i className="bi bi-check2-all" />{" "}{c.t('approve')}</button></div>{open ? "" : <p className="dk-muted">{c.t('need_note')}</p>}</>}</div>;
  c.out.console = <><div className="vr-head"><div><b>{c.t('project')}</b><small>{c.t('project_sub')}</small></div></div><div className="vr-wrap"><div className="vr-left">{player}{appr}</div>{side}</div></>;
}
const engine: DemoEngine<State> = {
  key: 'video',
  hints: {
    1: ['.vr-quick button', '.vr-add input'],
    2: ['[data-act="changes"]:not([disabled])', '.vr-quick button'],
    3: ['[data-act="upload"]', '[data-act="changes"]', '.vr-quick button'],
    4: ['[data-act="approve"]', '[data-act="upload"]', '[data-act="changes"]']
  },
  seed: seed,
  render: render,
  // timers stop when the page leaves the demo, and on Reset
  stop: function () {
    stop();
  },
  onReset: function () {
    stop();
  },
  actions: {
    play: function (c) {
      if (timer) {
        stop();
      } else play(c);
    },
    seek: function (c, v: string) {
      c.S.t = Number(v) + .5;
      if (!timer) return;
    },
    jump: function (c, v: string) {
      var n = c.S.notes.filter(function (x: Note) {
        return String(x.id) === v;
      })[0];
      if (n) {
        stop();
        c.S.t = n.t;
      }
    },
    ver: function (c, v: string) {
      stop();
      c.S.view = Number(v);
      c.S.t = 0;
    },
    comment: function (c, fd: FormData, form) {
      var txt = String(fd.get('txt') || '').trim().slice(0, 120);
      if (!txt || c.S.st === 'approved') return false;
      stop();
      c.S.seq += 1;
      c.S.notes.push({
        id: c.S.seq,
        t: Math.round(c.S.t * 10) / 10,
        txt: txt,
        by: 'client',
        ver: c.S.view,
        done: false
      });
      c.tick(1);
    },
    quick: function (c, v: string) {
      if (c.S.st === 'approved') return false;
      stop();
      c.S.seq += 1;
      c.S.notes.push({
        id: c.S.seq,
        t: Math.round(c.S.t * 10) / 10,
        k: v,
        by: 'client',
        ver: c.S.view,
        done: false
      });
      c.tick(1);
    },
    resolve: function (c, v: string) {
      c.S.notes.forEach(function (n: Note) {
        if (String(n.id) === v) n.done = true;
      });
    },
    changes: function (c) {
      if (!c.S.notes.some(function (n: Note) {
        return n.by === 'client' && !n.done;
      })) return false;
      stop();
      c.S.st = 'changes';
      c.toast(c.t('sent_editor'), 'bi-send');
      c.tick(2);
    },
    upload: function (c) {
      stop();
      c.S.notes.forEach(function (n: Note) {
        if (n.by === 'client' && !n.done) {
          n.done = true;
          n.fixed = true;
        }
        if (n.by === 'editor') n.done = true;
      });
      c.S.ver = 2;
      c.S.view = 2;
      c.S.t = 0;
      c.S.st = 'review';
      c.S.seq += 1;
      c.S.notes.push({
        id: c.S.seq,
        t: 19,
        k: 'v2_note',
        by: 'editor',
        ver: 2,
        done: false
      });
      c.tick(3);
    },
    approve: function (c) {
      stop();
      c.S.st = 'approved';
      c.tick(4);
    },
    dl: function (c) {
      c.toast(c.t('dl_toast'), 'bi-download');
      return false;
    }
  }
};
export default engine;
