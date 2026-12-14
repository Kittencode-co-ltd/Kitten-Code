'use client';
// The "Try it" part of every live demo page (was assets/js/demo/kit.js). It wires up what every demo has:
//   - state saved in this browser only (localStorage), with a Reset button
//   - text from assets/i18n/<lang>.json under demo.<key>.*, drawn again after a language change
//   - [data-act] clicks, [data-bind] inputs written into state, form submits and select changes
//   - the "Try these" missions with "Show me", the closing "I want a system like this" panel
//   - the phone / staff switch on small screens, a full-screen button, and a toast line
// Each demo (./engines/<slug>.tsx) supplies seed(), render(c) → { phone, console } and actions.
// Nothing is sent anywhere.
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type ElementType, type FormEvent, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { useI18n } from '../i18n';
import { baht, esc, FakeQR, num } from './kit';
import ENGINES from './engines';
import type { DemoCtx, DemoEngine, Vars } from './types';

const reduce = () => !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const replay = (el: Element | null | undefined, cls: string) => { if (!el) return; el.classList.remove(cls); void (el as HTMLElement).offsetWidth; el.classList.add(cls); };

type Num = { pre: string; n: number; dec: number; post: string };
function parseNum(t: string | null): Num | null {
  const m = /^(.*?)(-?[\d,]+(?:\.\d+)?)(.*)$/.exec(t || '');
  return m ? { pre: m[1], n: Number(m[2].replace(/,/g, '')), dec: (m[2].split('.')[1] || '').length, post: m[3] } : null;
}
function countUp(el: Element, from: Num, to: Num) {
  const t0 = performance.now(), dur = 520;
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    const v = from.n + (to.n - from.n) * e;
    el.textContent = to.pre + v.toLocaleString('en-US', { minimumFractionDigits: to.dec, maximumFractionDigits: to.dec }) + to.post;
    if (p < 1 && el.isConnected) requestAnimationFrame(step);
  };
  step(t0);
}

type Props = {
  /** the demo's key under demo.* in assets/i18n */
  k: string;
  /** which engine to load (./engines/index.ts) */
  slug: string;
  layout: 'pair' | 'wide';
  phoneIcon: string | null;
  consoleIcon: string;
  /** how many "Try these" missions the demo has */
  missions: number;
  mailto: string;
  /** English text for the parts drawn in the browser, by i18n key */
  fb: Record<string, string>;
};
type View = { v: number; vp: number; vc: number; phone: ReactNode; console: ReactNode; done: Record<string, number> };

export default function DemoApp({ k, slug, layout, phoneIcon, consoleIcon, missions, mailto, fb }: Props) {
  const i18n = useI18n();
  const tRef = useRef(i18n.t);
  tRef.current = i18n.t;
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const swRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<DemoCtx | null>(null);
  const [engine, setEngine] = useState<DemoEngine | null>(null);
  const [view, setView] = useState<View>({ v: 0, vp: 0, vc: 0, phone: null, console: null, done: {} });
  const [side, setSide] = useState('phone');
  const [toast, setToast] = useState<{ text: string; icon: string; n: number } | null>(null);
  const [doneIn, setDoneIn] = useState(false);
  const [fs, setFs] = useState<boolean | null>(null); // null: no full-screen support
  const started = useRef(false);
  const before = useRef<(string | null)[] | null>(null);
  const just = useRef<string | null>(null);

  // load this page's demo
  useEffect(() => {
    let alive = true;
    ENGINES[slug]().then((m) => { if (alive) setEngine(m.default); });
    return () => { alive = false; };
  }, [slug]);

  // the shared context every demo's seed/render/actions receive
  useEffect(() => {
    if (!engine) return;
    const cfg = engine;
    const KEY = 'kc-demo-' + cfg.key + '-v' + (cfg.version || 1);
    let seen: Record<string, 1> = {};
    const c = {
      reduce: reduce(), esc, baht, num, FakeQR,
      get root() { return root.current; },
      get phone() { return root.current && root.current.querySelector('[data-demo-phone]'); },
      get console() { return root.current && root.current.querySelector('[data-demo-console]'); },
      now: () => Date.now()
    } as DemoCtx;
    c.t = (key: string, vars?: Vars) => {
      const full = key.indexOf('@') === 0 ? key.slice(1) : 'demo.' + cfg.key + '.' + key;
      let v: unknown = tRef.current(full);
      if (v == null) v = key;
      if (typeof v === 'string' && vars) { let s: string = v; Object.keys(vars).forEach((n) => { s = s.split('{' + n + '}').join(String(vars[n])); }); v = s; }
      return v as string;
    };
    c.tx = c.t; // React escapes text itself
    try { c.S = JSON.parse(localStorage.getItem(KEY) || 'null') || cfg.seed(c); } catch (e) { c.S = cfg.seed(c); }
    c.save = () => { try { localStorage.setItem(KEY, JSON.stringify(c.S)); } catch (e) { } };
    // ' is-fresh' the first time an id is drawn, so new rows can animate in once
    c.fresh = (id: string | number) => { if (seen[id]) return ''; seen[id] = 1; return ' is-fresh'; };
    c.resetSeen = () => { seen = {}; };
    c.bump = (sel: string) => {
      if (c.reduce) return;
      requestAnimationFrame(() => replay(root.current && root.current.querySelector(sel), 'bump'));
    };
    c.tick = (n: number | string) => {
      c.S._done = c.S._done || {};
      if (c.S._done[n]) return;
      c.S._done[n] = 1;
      just.current = String(n);
      setView((v) => ({ ...v, done: { ...c.S._done } }));
      const li = root.current && root.current.querySelector('[data-demo-missions] li[data-m="' + n + '"] span[data-i18n]');
      if (li) c.toast(c.t('@demo.common.done_toast', { m: li.textContent }), 'bi-check-circle-fill');
    };
    // toast: one quiet line at the bottom that confirms what just happened
    c.toast = (text: string, icon?: string) => setToast((t) => ({ text, icon: icon || 'bi-info-circle', n: (t ? t.n : 0) + 1 }));
    c.nudge = (to: string) => {
      const sw = swRef.current;
      const b = sw && sw.querySelector('[data-side="' + to + '"]');
      if (!sw || !b || c.reduce || getComputedStyle(sw).display === 'none' || stageRef.current?.getAttribute('data-side') === to) return;
      replay(b, 'nudge');
    };
    // A demo draws a screen by setting c.out.phone / c.out.console, as the old code set innerHTML.
    // Outside render() (an action that redraws only the phone, a timer) the screen is put on the page at once,
    // so code right after it finds the new elements. Inside render() both are drawn together at the end.
    // c.after(fn) runs fn once the new screens are on the page.
    let pending: { phone?: ReactNode; console?: ReactNode } = {}, buffering = false, afterQ: (() => void)[] = [];
    c.after = (fn: () => void) => { if (buffering) afterQ.push(fn); else queueMicrotask(fn); };
    const flush = () => {
      const out = pending;
      pending = {};
      const p = out.phone !== undefined, k = out.console !== undefined;
      flushSync(() => setView((v) => ({
        v: v.v + 1, vp: v.vp + (p ? 1 : 0), vc: v.vc + (k ? 1 : 0),
        phone: p ? out.phone : v.phone, console: k ? out.console : v.console, done: { ...(c.S._done || {}) }
      })));
      const q = afterQ;
      afterQ = [];
      q.forEach((fn) => fn());
    };
    c.out = {};
    for (const part of ['phone', 'console'] as const) {
      Object.defineProperty(c.out, part, {
        get: () => pending[part],
        set: (val: ReactNode) => { pending[part] = val; if (!buffering) flush(); }
      });
    }
    c.render = () => {
      before.current = root.current ? Array.from(root.current.querySelectorAll('.qc-stats b'), (b) => b.textContent) : null;
      pending = {};
      buffering = true;
      try { cfg.render(c); } finally { buffering = false; }
      flush();
    };
    ctxRef.current = c;
    // first drawing: once the language has loaded, or after 2.5 s at the latest
    const t = setTimeout(() => { if (!started.current) { started.current = true; c.render(); } }, 2500);
    let every: ReturnType<typeof setInterval> | null = null;
    const tickEvery = cfg.every;
    if (tickEvery) every = setInterval(() => { if (!document.hidden) tickEvery(c); }, cfg.everyMs || 20000);
    // code a demo runs once it is set up (resume a timer cut off by a reload, a countdown); may return a cleanup
    const end = cfg.start ? cfg.start(c) : null;
    return () => {
      clearTimeout(t);
      if (every) clearInterval(every);
      if (typeof end === 'function') end();
      if (cfg.stop) cfg.stop(c);
    };
  }, [engine]);

  // every language change draws the demo again in the new language
  useEffect(() => {
    if (!i18n.lang || !ctxRef.current) return;
    started.current = true;
    const c = ctxRef.current;
    queueMicrotask(() => c.render());
  }, [i18n.lang, engine]);

  // after each drawing: numbers in the stat tiles count from their old value to the new one
  useLayoutEffect(() => {
    const prev = before.current;
    before.current = null;
    if (!prev || reduce() || !root.current) return;
    root.current.querySelectorAll('.qc-stats b').forEach((b, i) => {
      if (prev[i] == null || prev[i] === b.textContent) return;
      const a = parseNum(prev[i]), z = parseNum(b.textContent);
      if (a && z && a.pre === z.pre && a.post === z.post) countUp(b, a, z);
    });
  }, [view.v]);

  // a mission just ticked: pop it
  useLayoutEffect(() => {
    const n = just.current;
    just.current = null;
    if (n == null || reduce()) return;
    replay(root.current?.querySelector('[data-demo-missions] li[data-m="' + n + '"]'), 'pop');
  }, [view.done]);

  // closing panel slides in once every mission is done
  const allDone = missions > 0 && Array.from({ length: missions }, (_, i) => !!view.done[i + 1]).every(Boolean);
  useEffect(() => {
    if (!allDone) { setDoneIn(false); return; }
    const r = requestAnimationFrame(() => setDoneIn(true));
    return () => cancelAnimationFrame(r);
  }, [allDone]);

  // full-screen button for showing the demo in a meeting
  useEffect(() => {
    if (!document.documentElement.requestFullscreen) return;
    const sync = () => setFs(!!document.fullscreenElement);
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  // emails sent from the page say which steps were tried, so the first reply can be specific
  useEffect(() => {
    const onClick = (e: Event) => {
      const c = ctxRef.current;
      const t = e.target as Element | null;
      const a = t && t.closest && t.closest('a[href^="mailto:"]');
      const ticked = c && c.S._done;
      if (!a || !ticked || a.hasAttribute('data-keep') || !root.current) return;
      const done: string[] = [];
      root.current.querySelectorAll('[data-demo-missions] li').forEach((li) => {
        if (ticked[li.getAttribute('data-m') || '']) { const sp = li.querySelector('span[data-i18n]'); if (sp) done.push(sp.textContent || ''); }
      });
      if (!done.length) return;
      const href = (a.getAttribute('href') || '').replace(/&body=.*$/, '');
      a.setAttribute('href', href + '&body=' + encodeURIComponent(c.t('@demo.common.mail_tried', { list: done.join('; ') }) + '\n\n'));
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // swipe between the phone and the staff screen on small screens
  useEffect(() => {
    const stage = stageRef.current, sw = swRef.current;
    if (!stage || !sw) return;
    let x0: number | null = null, y0 = 0;
    const startT = (e: TouchEvent) => {
      if ((e.target as Element).closest('.dk-scroll, .ag-cards, .qa-chips, .cl-days, input, select, textarea, svg')) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    };
    const endT = (e: TouchEvent) => {
      if (x0 == null || getComputedStyle(sw).display === 'none') return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
      const to = dx < 0 ? 'staff' : 'phone';
      if (stage.getAttribute('data-side') === to) return;
      const b = sw.querySelector<HTMLElement>('[data-side="' + to + '"]'); if (b) b.click();
    };
    stage.addEventListener('touchstart', startT, { passive: true });
    stage.addEventListener('touchend', endT, { passive: true });
    return () => { stage.removeEventListener('touchstart', startT); stage.removeEventListener('touchend', endT); };
  }, []);

  const pickSide = (v: string) => {
    setSide(v);
    const sw = swRef.current;
    if (!sw) return;
    const top = sw.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top, behavior: reduce() ? 'auto' : 'smooth' });
  };

  // "Show me": find where the next step happens and point at it once
  const spot = (n: string) => {
    const c = ctxRef.current, hints = (engine && engine.hints) || {};
    const box = root.current;
    if (!c || !box) return;
    const h = hints[n];
    const sels = typeof h === 'function' ? h(c) : (h || []);
    let el: HTMLElement | null = null;
    for (let i = 0; i < sels.length && !el; i++) {
      const list = box.querySelectorAll<HTMLElement & { disabled?: boolean }>(sels[i]);
      for (let j = 0; j < list.length; j++) if (!list[j].disabled && !list[j].closest('[hidden]')) { el = list[j]; break; }
    }
    if (!el) return;
    const found: HTMLElement = el;
    const ph = c.phone;
    const to = ph && ph.contains(found) ? 'phone' : 'staff';
    const sw = swRef.current;
    if (sw && getComputedStyle(sw).display !== 'none' && stageRef.current?.getAttribute('data-side') !== to) {
      const b = sw.querySelector<HTMLElement>('[data-side="' + to + '"]'); if (b) b.click();
    }
    requestAnimationFrame(() => {
      found.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
      replay(found, 'dk-spot');
      setTimeout(() => found.classList.remove('dk-spot'), 2600);
      if (found.focus) try { found.focus({ preventScroll: true }); } catch (e) { }
    });
  };

  // [data-act] clicks, [data-bind] inputs, select changes and form submits inside the demo
  const onClick = (e: MouseEvent<HTMLElement>) => {
    const c = ctxRef.current;
    if (!c || !engine) return;
    const b = (e.target as Element).closest<HTMLInputElement>('[data-act]');
    if (!b || !root.current || !root.current.contains(b)) return;
    const fn = engine.actions[b.getAttribute('data-act') || ''];
    if (!fn) return;
    if (b.tagName === 'A') e.preventDefault();
    const keep = fn(c, b.getAttribute('data-v'), b);
    c.save();
    if (keep !== false) c.render();
  };
  const onInput = (e: FormEvent<HTMLElement>) => {
    const c = ctxRef.current;
    const f = (e.target as Element).closest<HTMLInputElement>('[data-bind]');
    if (!f || !c || !engine) return;
    const path = (f.getAttribute('data-bind') || '').split('.');
    // data-bind="form.name" writes c.S.form.name: walk the saved state by that path
    let o = c.S as Record<string, unknown>;
    for (let i = 0; i < path.length - 1; i++) o = o[path[i]] as Record<string, unknown>;
    o[path[path.length - 1]] = f.type === 'number' ? Number(f.value) : f.type === 'checkbox' ? f.checked : f.value;
    c.save();
    if (engine.onInput) engine.onInput(c, f);
  };
  const onChange = (e: FormEvent<HTMLElement>) => {
    const c = ctxRef.current;
    const f = (e.target as Element).closest<HTMLInputElement>('select[data-act-change]');
    if (!f || !c || !engine) return;
    const fn = engine.actions[f.getAttribute('data-act-change') || ''];
    if (fn) { fn(c, f.value, f); c.save(); c.render(); }
  };
  const onSubmit = (e: SyntheticEvent<HTMLElement>) => {
    const c = ctxRef.current;
    const f = (e.target as Element).closest<HTMLFormElement & HTMLInputElement>('form[data-act-submit]');
    if (!f || !c || !engine) return;
    e.preventDefault();
    const fn = engine.actions[f.getAttribute('data-act-submit') || ''];
    if (fn) { const keep = fn(c, new FormData(f), f); c.save(); if (keep !== false) c.render(); }
  };
  const reset = () => {
    const c = ctxRef.current;
    if (!c || !engine) return;
    c.S = engine.seed(c); c.resetSeen(); c.save();
    if (engine.onReset) engine.onReset(c);
    c.render();
  };

  const T = useCallback(({ k: key, as: Tag = 'span', ...rest }: { k: string; as?: ElementType; className?: string }) => (
    <Tag data-i18n={key} {...rest}>{i18n.tx(key, fb[key] || '')}</Tag>
  ), [i18n, fb]);

  const hints = (engine && engine.hints) || {};
  let nextSet = false;
  const missionItems = Array.from({ length: missions }, (_, i) => {
    const n = String(i + 1);
    const ok = !!view.done[n];
    const next = !ok && !nextSet;
    if (next) nextSet = true;
    const drawn = view.v > 0 || Object.keys(view.done).length > 0;
    return (
      <li key={n} data-m={n} className={drawn ? ((ok ? 'is-done' : '') + (next ? ' is-next' : '')).trim() || undefined : undefined}>
        <span className="qd-tick" aria-hidden="true"><i className="bi bi-check-lg"></i></span>
        <T k={`demo.${k}.m${n}`} />
        {drawn && hints[n] ? (
          <button type="button" className="qd-show" data-show={n} hidden={ok} onClick={() => spot(n)}>
            <i className="bi bi-cursor" aria-hidden="true"></i>{' ' + (ctxRef.current ? ctxRef.current.t('@demo.common.show_me') : '')}
          </button>
        ) : null}
      </li>
    );
  });

  const box = (part: ReactNode, n: number) => <Fragment key={n}>{part}</Fragment>;

  return (
    <section id="try" className="qd section" data-demo={k} ref={root} onClick={onClick} onInput={onInput} onChange={onChange} onSubmit={onSubmit}>
      <div className="container">
        <div className="qd-bar">
          <p className="qd-note"><i className="bi bi-info-circle" aria-hidden="true"></i>{' '}<T k="demo.common.sample_note" /></p>
          {fs !== null ? (
            <button type="button" className="qd-reset qd-fs" onClick={() => { if (document.fullscreenElement) document.exitFullscreen(); else root.current?.requestFullscreen().catch(() => { }); }}>
              <i className={'bi bi-' + (fs ? 'fullscreen-exit' : 'arrows-fullscreen')} aria-hidden="true"></i>
              {' ' + (ctxRef.current ? ctxRef.current.t(fs ? '@demo.common.exit_fs' : '@demo.common.fullscreen') : i18n.s(fs ? 'demo.common.exit_fs' : 'demo.common.fullscreen', ''))}
            </button>
          ) : null}
          <button type="button" className="qd-reset" data-demo-reset="" onClick={reset}><i className="bi bi-arrow-counterclockwise" aria-hidden="true"></i>{' '}<T k="demo.common.reset" /></button>
        </div>

        <div className="qd-missions-wrap">
          <T as="p" className="demo-kicker" k="demo.common.missions" />
          <ol className="qd-missions" data-demo-missions="" style={{ '--n': missions }}>{missionItems}</ol>
        </div>

        {layout === 'pair' ? <>
          <div className="qd-switch" role="tablist" data-demo-switch="" ref={swRef}>
            <button type="button" role="tab" aria-selected={side === 'phone' ? 'true' : 'false'} data-side="phone" onClick={() => pickSide('phone')}><i className={'bi ' + phoneIcon} aria-hidden="true"></i>{' '}<T k={`demo.${k}.phone_label`} /></button>
            <button type="button" role="tab" aria-selected={side === 'staff' ? 'true' : 'false'} data-side="staff" onClick={() => pickSide('staff')}><i className={'bi ' + consoleIcon} aria-hidden="true"></i>{' '}<T k={`demo.${k}.console`} /></button>
          </div>
          <div className="qd-stage" data-side={side} ref={stageRef}>
            <div className="qd-side">
              <p className="qd-label"><i className={'bi ' + phoneIcon} aria-hidden="true"></i>{' '}<T k={`demo.${k}.phone_label`} /></p>
              <div className="qd-phone">
                <div className="qd-app" data-demo-phone="" aria-live="polite">{box(view.phone, view.vp)}</div>
              </div>
            </div>
            <div className="qd-side qd-side-wide">
              <p className="qd-label"><i className={'bi ' + consoleIcon} aria-hidden="true"></i>{' '}<T k={`demo.${k}.console`} /></p>
              <div className="qd-console" data-demo-console="">{box(view.console, view.vc)}</div>
            </div>
          </div>
        </> : (
          <div className="qd-stage is-wide" ref={stageRef}>
            <div className="qd-side qd-side-wide">
              <p className="qd-label"><i className={'bi ' + consoleIcon} aria-hidden="true"></i>{' '}<T k={`demo.${k}.console`} /></p>
              <div className="qd-console dk-wide" data-demo-console="">{box(view.console, view.vc)}</div>
            </div>
          </div>
        )}

        <div className={'qd-done' + (doneIn ? ' is-in' : '')} data-demo-done="" hidden={!allDone}>
          <div>
            <T as="h2" k="demo.common.done_title" />
            <T as="p" k="demo.common.done_text" />
          </div>
          <a className="btn-kc" href={mailto}><i className="bi bi-envelope" aria-hidden="true"></i>{' '}<T k="demo.common.want" /></a>
        </div>
      </div>
      {toast ? <Toast {...toast} /> : null}
    </section>
  );
}

function Toast({ text, icon, n }: { text: string; icon: string; n: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    replay(ref.current, 'is-on');
    const t = setTimeout(() => ref.current && ref.current.classList.remove('is-on'), 2800);
    return () => clearTimeout(t);
  }, [n]);
  return createPortal(<div className="dk-toast" role="status" ref={ref}><i className={'bi ' + icon} aria-hidden="true"></i>{' ' + text}</div>, document.body);
}
