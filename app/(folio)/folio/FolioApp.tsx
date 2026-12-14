'use client';
// Reads portfolios/<slug> and draws it with the back office's renderer (assets/js/card/folio-lib.js, bundled here),
// the same one its preview uses. Work cards fade in as you reach them; a picture opens large on click.
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { SLUG_RE } from '../../../assets/js/card/card-lib.js';
import { folioHtml, labels, type FolioLabels } from '../../../assets/js/card/folio-lib.js';
import { readDoc } from '../../_site/firebase';
import type { SharedDoc } from '../../_site/share/modules';

export default function FolioApp() {
  const root = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<string | null>('กำลังโหลดพอร์ตโฟลิโอ…');
  const [data, setData] = useState<{ d: SharedDoc; L: FolioLabels; url: string; html: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [zoom, setZoom] = useState<{ src: string; cap: string } | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      const slug = (new URLSearchParams(location.search).get('u') || '').trim().toLowerCase();
      if (!SLUG_RE.test(slug)) return live && setState('ไม่พบพอร์ตโฟลิโอนี้ · Portfolio not found');
      const d = await readDoc('portfolios', slug);
      if (!live) return;
      if (!d || !d.published) return setState('ไม่พบพอร์ตโฟลิโอนี้ หรือเจ้าของยังไม่เผยแพร่ · Not found or not public');
      document.documentElement.lang = d.lang === 'en' ? 'en' : 'th';
      document.title = `${d.name || 'Portfolio'} — Portfolio`;
      setState(null);
      setData({ d, L: labels(d.lang), url: location.origin + location.pathname + '?u=' + slug, html: folioHtml(d) });
    })();
    return () => { live = false; };
  }, []);

  // once drawn: the first block gets its entrance, work cards wait until they scroll into view
  useEffect(() => {
    const box = root.current;
    if (!data || !box) return;
    box.firstElementChild?.classList.add('fo-auto');
    const cards = [...box.querySelectorAll('.fo-item')];
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver((es) => es.forEach((en, i) => {
      if (!en.isIntersecting) return;
      setTimeout(() => { en.target.classList.remove('fo-wait'); en.target.classList.add('fo-seen'); }, i * 70);
      seen.unobserve(en.target);
    }), { threshold: 0.12 });
    cards.forEach((c) => { c.classList.add('fo-wait'); seen.observe(c); });
    const show = () => cards.forEach((c) => c.classList.remove('fo-wait'));
    addEventListener('beforeprint', show);
    return () => { seen.disconnect(); removeEventListener('beforeprint', show); };
  }, [data]);

  useEffect(() => {
    if (!zoom) return;
    const key = (k: KeyboardEvent) => { if (k.key === 'Escape') setZoom(null); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [zoom]);

  const open = (e: MouseEvent<HTMLDivElement>) => {
    const img = (e.target as Element).closest<HTMLImageElement>('.fo-item img');
    if (!img) return;
    setZoom({ src: img.src, cap: img.closest('.fo-item')?.querySelector('h3')?.textContent || '' });
  };
  const copy = async () => {
    if (!data) return;
    try { await navigator.clipboard.writeText(data.url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch (e) { prompt('Link', data.url); }
  };
  const share = async () => {
    if (!data) return;
    try { if (navigator.share) { await navigator.share({ title: data.d.name, url: data.url }); return; } } catch (e) { if (e instanceof Error && e.name === 'AbortError') return; }
    copy();
  };

  const L: Partial<FolioLabels> = data ? data.L : {};
  return (
    <>
      <div className="fo-bar" id="bar" hidden={!data}>
        <button type="button" className="ghost" id="b-copy" onClick={copy}>{data ? (copied ? L.copied : L.copy) : ''}</button>
        <button type="button" className="ghost" id="b-share" onClick={share}>{L.share || ''}</button>
        <button type="button" id="b-print" onClick={() => window.print()}>{L.print || ''}</button>
      </div>
      <div id="root" ref={root} onClick={open} dangerouslySetInnerHTML={{ __html: data ? data.html : '' }} />
      <div id="state" className="fo-state" hidden={!state}>{state}</div>
      <p className="fo-foot" id="foot" hidden={!data}>KITTEN CODE Co.,Ltd</p>
      {zoom ? (
        <div className="fo-zoom" onClick={() => setZoom(null)}>
          <div><img src={zoom.src} alt="" /><p>{zoom.cap}</p></div>
        </div>
      ) : null}
    </>
  );
}
