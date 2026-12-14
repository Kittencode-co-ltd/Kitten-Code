'use client';
// Reads the card from Firestore (cards/<slug>) and lets the back office's card renderer
// (assets/js/card/card-lib.js, also used for the preview there, bundled here) draw it.
import { useEffect, useRef, useState } from 'react';
import { mountCard, SLUG_RE } from '../../../assets/js/card/card-lib.js';
import { readDoc } from '../../_site/firebase';
import { withBreaks } from '../../_site/i18n';

const NOT_FOUND = 'ไม่พบนามบัตรนี้<br>This card was not found.';
const NOT_PUBLIC = 'ไม่พบนามบัตรนี้ หรือเจ้าของยังไม่เผยแพร่<br>This card was not found or is not public.';

export default function CardApp() {
  const card = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ icon: string; msg: string } | null>({ icon: 'bi-hourglass-split', msg: 'กำลังโหลดนามบัตร…' });
  const [shown, setShown] = useState(false);
  const [toast, setToast] = useState({ msg: '', on: false });

  // the card tilts a little with the mouse
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const move = (e: PointerEvent) => {
      const c = card.current;
      if (!c) return;
      c.style.setProperty('--ry', ((e.clientX / innerWidth - 0.5) * 9).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((0.5 - e.clientY / innerHeight) * 7).toFixed(2) + 'deg');
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, []);

  useEffect(() => {
    let live = true, timer: ReturnType<typeof setTimeout> | undefined;
    const say = (m: string) => { setToast({ msg: m, on: true }); clearTimeout(timer); timer = setTimeout(() => setToast((t) => ({ ...t, on: false })), 2400); };
    (async () => {
      const slug = (new URLSearchParams(location.search).get('u') || '').trim().toLowerCase();
      if (!SLUG_RE.test(slug)) return live && setState({ icon: 'bi-credit-card-2-front', msg: NOT_FOUND });
      const d = await readDoc('cards', slug);
      if (!live) return;
      if (!d || !d.published) return setState({ icon: 'bi-eye-slash', msg: NOT_PUBLIC });
      const url = new URL(location.href); url.search = '?u=' + slug; url.hash = '';
      let saved = null; try { saved = localStorage.getItem('kc_card_lang'); } catch (e) { }
      const lang = saved || ((navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en');
      setState(null);
      setShown(true);
      document.title = (d.name || 'นามบัตร') + ' — KITTEN CODE';
      mountCard(card.current, d, { url: url.href, lang, onToast: say, onLang: (l: string) => { try { localStorage.setItem('kc_card_lang', l); } catch (e) { } document.documentElement.lang = l; } });
    })();
    return () => { live = false; clearTimeout(timer); };
  }, []);

  return (
    <>
      <div id="card" className="kc-auto" hidden={!shown} ref={card}></div>
      <div id="state" className="kc-state" hidden={!state}>{state ? <><i className={"bi " + state.icon}></i>{withBreaks(state.msg)}</> : null}</div>
      <p className="kc-foot">KITTEN CODE Co.,Ltd</p>
      <div className={'kc-toast' + (toast.on ? ' show' : '')} id="toast" role="status">{toast.msg}</div>
    </>
  );
}
