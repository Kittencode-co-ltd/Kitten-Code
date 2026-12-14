'use client';
// The cookie notice: asks once; storage beyond what the site needs waits for the visitor's choice.
// "Cookie settings" links ([data-open-consent]) open it again with the choices shown.
import { useEffect, useRef, useState } from 'react';
import { useHref, useI18n } from '../i18n';
import { allowed, consent, saveConsent } from './kit';

export default function Consent() {
  const { tx, s } = useI18n();
  const h = useHref();
  const [shown, setShown] = useState(false);   // in the page (hidden is false)
  const [open, setOpen] = useState(false);     // slid in
  const [expanded, setExpanded] = useState(false);
  const [pref, setPref] = useState(false);
  const [media, setMedia] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = (withChoices: boolean) => {
    const c = consent();
    setPref(c ? !!c.pref : false);
    setMedia(c ? !!c.media : false);
    setExpanded(withChoices);
    clearTimeout(timer.current);
    setShown(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  };
  const hide = () => {
    setOpen(false);
    timer.current = setTimeout(() => setShown(false), 220);
  };
  const choose = (p: boolean, m: boolean) => { saveConsent(p, m); hide(); };

  useEffect(() => {
    // "Cookie settings" links (footer, cookie policy page)
    const onClick = (e: MouseEvent) => {
      const el = e.target as Element | null;
      if (el && el.closest && el.closest('[data-open-consent]')) { e.preventDefault(); show(true); }
    };
    // without "External media", the intro video opens on YouTube instead of playing inside the page
    const onVideo = (e: MouseEvent) => {
      const el = e.target as Element | null;
      const v = el && el.closest && el.closest<HTMLAnchorElement>('a.glightbox[href*="youtube.com"], a.glightbox[href*="youtu.be"]');
      if (!v || allowed('media')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      window.open(v.href, '_blank', 'noopener');
    };
    document.addEventListener('click', onClick);
    document.addEventListener('click', onVideo, true);
    const first = consent() ? undefined : setTimeout(() => show(false), 900);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('click', onVideo, true);
      clearTimeout(first);
      clearTimeout(timer.current);
    };
  }, []);

  const label = s('consent.title', 'Cookies');
  return (
    <div className={'kc-consent' + (open ? ' open' : '')} hidden={!shown} role="dialog" aria-live="polite" aria-label={label} title={label}>
      <p className="kc-consent-title">{tx('consent.title', 'Cookies on this site')}</p>
      <p className="kc-consent-text">
        <span>{tx('consent.text', 'We only save what the site needs.')}</span>{' '}
        <a href={h("/cookies")}>{tx('consent.policy', 'Cookie Policy')}</a>
      </p>
      <div className="kc-consent-opts" hidden={!expanded}>
        <label className="kc-opt">
          <span><strong>{tx('consent.necessary_title', 'Necessary')}</strong><small>{tx('consent.necessary_desc', 'Always on.')}</small></span>
          <input type="checkbox" checked disabled readOnly /><i aria-hidden="true"></i>
        </label>
        <label className="kc-opt">
          <span><strong>{tx('consent.pref_title', 'Preferences')}</strong><small>{tx('consent.pref_desc', 'Song and game score.')}</small></span>
          <input type="checkbox" data-kind="pref" checked={pref} onChange={(e) => setPref(e.target.checked)} /><i aria-hidden="true"></i>
        </label>
        <label className="kc-opt">
          <span><strong>{tx('consent.media_title', 'External media')}</strong><small>{tx('consent.media_desc', 'YouTube video.')}</small></span>
          <input type="checkbox" data-kind="media" checked={media} onChange={(e) => setMedia(e.target.checked)} /><i aria-hidden="true"></i>
        </label>
      </div>
      <div className="kc-consent-actions">
        <button type="button" className="kc-btn-plain" data-act="necessary" onClick={() => choose(false, false)}>{tx('consent.necessary', 'Necessary only')}</button>
        <button type="button" className="kc-btn-plain" data-act="choose" hidden={expanded} onClick={() => show(true)}>{tx('consent.settings', 'Choose')}</button>
        <button type="button" className="kc-btn-plain" data-act="save" hidden={!expanded} onClick={() => choose(pref, media)}>{tx('consent.save', 'Save choices')}</button>
        <button type="button" className="btn-kc kc-btn-main" data-act="all" onClick={() => choose(true, true)}>{tx('consent.accept', 'Allow all')}</button>
      </div>
    </div>
  );
}
