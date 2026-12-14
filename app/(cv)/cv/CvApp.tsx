'use client';
// Reads cv_shares/<token> until it expires and draws it with the back office's CV template
// (assets/js/bo/documents/resume-template.js, window.KCResume), redrawn when fonts load or the window resizes.
import { useEffect, useRef, useState } from 'react';
import { readDoc } from '../../_site/firebase';
import type { SharedDoc } from '../../_site/share/modules';

const FAIL = 'ลิงก์นี้ใช้ไม่ได้ หมดอายุ หรือเจ้าของปิดแล้ว · This link is no longer available';
// a Firestore Timestamp, { seconds } from JSON, or anything Date understands
const when = (v: unknown): Date => {
  const o = v as { toDate?: () => Date; seconds?: number } | null;
  return o && typeof o.toDate === 'function' ? o.toDate() : o && o.seconds ? new Date(o.seconds * 1000) : new Date(v as string | number);
};

export default function CvApp() {
  const sheet = useRef<HTMLElement>(null);
  const [state, setState] = useState<string | null>('กำลังเปิดเอกสาร…');
  const [cv, setCv] = useState<{ d: SharedDoc; en: boolean; until: string } | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      const key = new URLSearchParams(location.search).get('k') || '';
      if (!/^[A-Za-z0-9]{24}$/.test(key)) return setState(FAIL);
      const d = await readDoc('cv_shares', key);
      if (!live) return;
      if (!d || !(when(d.expiresAt) > new Date()) || !d.name) return setState(FAIL);
      const en = d.lang === 'en';
      document.documentElement.lang = en ? 'en' : 'th';
      document.title = `CV ${d.name}`;
      setState(null);
      setCv({ d, en, until: (en ? 'Available until ' : 'เปิดได้ถึง ') + when(d.expiresAt).toLocaleDateString(en ? 'en-GB' : 'th-TH', { day: 'numeric', month: 'short', year: 'numeric' }) });
    })();
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!cv) return;
    const paint = () => window.KCResume?.render(cv.d, sheet.current);
    paint();
    if (document.fonts) document.fonts.ready.then(paint);
    addEventListener('resize', paint);
    return () => removeEventListener('resize', paint);
  }, [cv]);

  return (
    <>
      <header className="sv-bar" id="bar" hidden={!cv}>
        <span className="sv-brand"><img src="/assets/img/LOGO-KittenCode.png" alt="" />KITTEN CODE</span>
        <span className="sv-until" id="until">{cv ? cv.until : ''}</span>
        <button type="button" id="b-print" onClick={() => print()}>{cv && cv.en ? 'Print / Save PDF' : 'พิมพ์ / บันทึก PDF'}</button>
      </header>
      <main id="sheet" ref={sheet}></main>
      <div id="state" className="sv-state" hidden={!state}>{state}</div>
    </>
  );
}
