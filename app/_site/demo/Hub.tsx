'use client';
// The live demo hub (demo/index.html, was assets/js/demo/hub.js): the industry filter (a row of chips, a
// dropdown on phones), the result count, "n min to try" on each card, and the hero numbers, all counted from
// the cards themselves so they stay right when demos are added or removed. A pick goes into the address
// (?ind=…) so it can be shared.
import { Fragment, createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type AnchorHTMLAttributes, type Dispatch, type HTMLAttributes, type ReactNode, type SetStateAction } from 'react';
import { useI18n } from '../i18n';

const IND_ORDER = ['food', 'retail', 'event', 'factory', 'health', 'office', 'home', 'stay', 'edu'];
type HubCardInfo = { id: number; ind?: string; cats?: string; min?: string };
type Pick = { cats: string; ind: string };
type HubState = {
  cards: HubCardInfo[];
  register(card: HubCardInfo): () => void;
  pick: Pick;
  setPick: Dispatch<SetStateAction<Pick>>;
  anim: number;
  setAnim: Dispatch<SetStateAction<number>>;
  visible: HubCardInfo[];
};
/** data-* attributes the hub reads from the page's markup */
type DataAttrs = { 'data-ind'?: string; 'data-cats'?: string; 'data-min'?: string; 'data-stat'?: string; 'data-i18n'?: string };

const NO_HUB: HubState = { cards: [], register: () => () => {}, pick: { cats: 'all', ind: 'all' }, setPick: () => {}, anim: 0, setAnim: () => {}, visible: [] };
const Hub = createContext<HubState>(NO_HUB);
const Card = createContext<string | undefined>(undefined); // the card's minutes, for its footer
const words = (v: string | undefined) => (v || '').split(/\s+/).filter(Boolean);
const has = (card: { ind?: string; cats?: string }, group: 'ind' | 'cats', v: string) => v === 'all' || words(card[group]).includes(v);

export function HubProvider({ children }: { children: ReactNode }) {
  const [cards, setCards] = useState<HubCardInfo[]>([]); // in page order
  const [pick, setPick] = useState<Pick>({ cats: 'all', ind: 'all' });
  const [anim, setAnim] = useState(0); // bumps when a pick should replay the card entrance
  const register = useCallback((card: HubCardInfo) => {
    setCards((list) => [...list.filter((c) => c.id !== card.id), card].sort((a, b) => a.id - b.id));
    return () => setCards((list) => list.filter((c) => c.id !== card.id));
  }, []);
  // ?ind=… from a shared link, once the chips exist
  const fromUrl = useRef(false);
  useEffect(() => {
    if (fromUrl.current || !cards.length) return;
    fromUrl.current = true;
    try {
      const v = new URLSearchParams(location.search).get('ind');
      if (v && v !== 'all' && cards.some((c) => has(c, 'ind', v))) setPick((p) => ({ ...p, ind: v }));
    } catch (e) { }
  }, [cards]);
  const visible = cards.filter((c) => has(c, 'cats', pick.cats) && has(c, 'ind', pick.ind));
  return <Hub.Provider value={{ cards, register, pick, setPick, anim, setAnim, visible }}>{children}</Hub.Provider>;
}

// One card. Hidden when the filter leaves it out; shown cards replay their entrance in order after a pick.
let nextId = 0;
export function HubCard({ children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & DataAttrs) {
  const hub = useContext(Hub);
  const ref = useRef<HTMLAnchorElement>(null);
  const [id] = useState(() => nextId++);
  const ind = rest['data-ind'], cats = rest['data-cats'], min = rest['data-min'];
  useLayoutEffect(() => hub.register({ id, ind, cats, min }), [hub.register, id, ind, cats, min]);
  const me = { ind, cats };
  const show = has(me, 'cats', hub.pick.cats) && has(me, 'ind', hub.pick.ind);
  const n = hub.visible.findIndex((c) => c.id === id);
  useLayoutEffect(() => {
    if (!hub.anim || !show) return;
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--i', String(n));
    el.classList.remove('is-shown'); void el.offsetWidth; el.classList.add('is-shown');
  }, [hub.anim]);
  return <a {...rest} ref={ref} hidden={hub.cards.length ? !show : undefined}><Card.Provider value={min}>{children}</Card.Provider></a>;
}

// The card's footer, with "n min" after the "Try it" link.
export function HubFoot({ children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const { s } = useI18n();
  const min = useContext(Card);
  return (
    <div {...rest}>
      {children}
      {min ? <span className="demo-time"><i className="bi bi-stopwatch" aria-hidden="true"></i><span>{s('demo.common.min', '{n} min').replace('{n}', min)}</span></span> : null}
    </div>
  );
}

// Hero numbers.
export function HubStat({ children, ...rest }: HTMLAttributes<HTMLElement> & DataAttrs) {
  const { cards } = useContext(Hub);
  const k = rest['data-stat'];
  let v: ReactNode = children;
  if (cards.length) {
    if (k === 'demos') v = cards.length;
    else {
      const seen = new Set<string>();
      cards.forEach((c) => words(k === 'ind' ? c.ind : c.cats).forEach((x) => seen.add(x)));
      v = seen.size;
    }
  }
  return <dd {...rest}>{v}</dd>;
}

// Thai has no spaces between words, so the browser may break the headline mid-phrase. Keep each
// space-separated phrase on one line (very narrow phones keep the normal break).
export function HubTitle({ children, ...rest }: HTMLAttributes<HTMLHeadingElement> & DataAttrs) {
  const { lang, s } = useI18n();
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 360);
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  if ((lang || '').indexOf('th') !== 0 || narrow) return <h1 {...rest}>{children}</h1>;
  const txt = s(rest['data-i18n'] || '', '');
  return <h1 {...rest}>{txt.split(' ').map((w, i) => <Fragment key={i}>{i ? ' ' : null}<span style={{ whiteSpace: 'nowrap' }}>{w}</span></Fragment>)}</h1>;
}

export function HubFilters({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const { tx, s, lang } = useI18n();
  const { cards, pick, setPick, setAnim, visible } = useContext(Hub);
  const wrap = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null);
  const t = (k: string, fb: string) => { const v = s(k, ''); return v && v !== k ? v : fb; };
  const label = (v: string) => (v === 'all' ? t('demo.common.all', 'All') : t('demo.ind.' + v, v));
  const seen = new Set<string>();
  cards.forEach((c) => words(c.ind).forEach((v) => seen.add(v)));
  const values = cards.length ? ['all', ...IND_ORDER.filter((v) => seen.has(v))] : [];
  const count = (v: string) => cards.filter((c) => has(c, 'ind', v) && has(c, 'cats', pick.cats)).length;
  const scrolledFromUrl = useRef(false);

  const fade = () => { if (row.current) row.current.classList.toggle('at-end', row.current.scrollLeft + row.current.clientWidth >= row.current.scrollWidth - 4); };
  // after a pick: keep the chosen chip in view, put the choice in the address, bring the cards into view
  const afterPick = (b: Element | null) => {
    const rw = row.current;
    if (!rw) return;
    const r = rw.getBoundingClientRect(), br = b ? b.getBoundingClientRect() : null;
    if (br && (br.left < r.left || br.right > r.right)) rw.scrollLeft += br.left - r.left - (r.width - br.width) / 2;
    try {
      const u = new URL(location.href);
      ['ind', 'cats'].forEach((g) => { const v = g === 'ind' ? pendingPick.current.ind : pendingPick.current.cats; if (v === 'all') u.searchParams.delete(g); else u.searchParams.set(g, v); });
      u.hash = '';
      history.replaceState(history.state, '', u.pathname + u.search);
    } catch (e) { }
    const grid = document.querySelector('.demo-grid');
    if (grid && grid.getBoundingClientRect().top > window.innerHeight * 0.55) {
      window.scrollTo({ top: grid.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
    }
    fade();
  };
  const pendingPick = useRef(pick);
  const choose = (next: Pick, chip?: () => Element | null) => {
    pendingPick.current = next;
    setPick(next);
    setAnim((n) => n + 1);
    requestAnimationFrame(() => afterPick(chip ? chip() : null));
  };

  // the bar sticks under the header; mark it while it is stuck
  useEffect(() => {
    let ticking = false;
    const stuck = () => {
      const w = wrap.current; if (!w) return;
      const top = parseFloat(getComputedStyle(w).top) || 0;
      w.classList.toggle('is-stuck', w.getBoundingClientRect().top <= top + 1 && window.scrollY > 0);
    };
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; stuck(); }); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', fade);
    stuck(); fade();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', fade); };
  }, []);
  // opened with ?ind=…: show that chip even when the row scrolls sideways (phones)
  useLayoutEffect(() => {
    if (scrolledFromUrl.current || !values.length) return;
    if (pick.ind === 'all') { if (cards.length) fade(); return; }
    scrolledFromUrl.current = true;
    const rw = row.current;
    const b = rw && rw.querySelector<HTMLElement>('button.is-on');
    if (rw && b) rw.scrollLeft = b.offsetLeft - rw.offsetLeft - 12;
    fade();
  }, [values.length, pick.ind]);
  const n = visible.length;
  const clear = pick.cats === 'all' && pick.ind === 'all';

  return (
    <div className={className} {...rest} ref={wrap}>
      <span className="demo-filter-l" data-i18n="demo.common.by_ind">{tx('demo.common.by_ind', "Industry")}</span>
      <div className="demo-filter" role="group" data-group="ind" aria-label={cards.length ? t('demo.common.by_ind', 'Industry') : 'Industry'} ref={row} onScroll={fade}>
        {values.map((v) => {
          const c = count(v), on = pick.ind === v;
          return (
            <button key={v} type="button" data-v={v} className={on ? 'is-on' : undefined} aria-pressed={on ? 'true' : 'false'} disabled={!c && !on}
              onClick={(e) => { const el = e.currentTarget; choose({ ...pick, ind: v }, () => el); }}>
              <span>{label(v)}</span><small>{c}</small>
            </button>
          );
        })}
      </div>
      <select className="demo-select form-select" aria-label={cards.length ? t('demo.common.by_ind', 'Industry') : undefined} value={pick.ind} onChange={(e) => {
        const v = e.target.value;
        choose({ ...pick, ind: v }, () => row.current && row.current.querySelector('button[data-v="' + v + '"]'));
      }}>
        {values.map((v) => <option key={v} value={v}>{label(v) + ' (' + count(v) + ')'}</option>)}
      </select>
      <div className="demo-result" aria-live="polite">
        <p><b>{cards.length ? n : null}</b>{' '}<span>{cards.length ? t('demo.hub.count', 'systems') : null}</span></p>
        <button type="button" hidden={clear} onClick={() => {
          choose({ cats: 'all', ind: 'all' }, () => { const rw = row.current; if (!rw) return null; rw.scrollLeft = 0; return rw.querySelector('button'); });
        }}>{cards.length ? t('demo.common.clear', 'Clear filters') : null}</button>
      </div>
    </div>
  );
}
