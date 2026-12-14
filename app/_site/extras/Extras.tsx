'use client';
// The extras every public page has: Ask (site search + chat, ask.ts), the theme song (Music), the mini
// games (games.ts, loaded when first opened), the cookie notice (Consent) and the chooser that opens for
// "Email us" links (mail.ts). Ask and the mail chooser build their own panels once the page and the
// language switcher (window.KCi18n, set by the I18nProvider) are ready.
import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n';
import { setHome } from './kit';
import { askUI } from './ask';
import { initMail } from './mail';
import Music from './Music';
import Consent from './Consent';

let started = false;

// The mini game button. Its first press loads the games, which then run the button and their panel.
function GameButton() {
  const { s } = useI18n();
  const btn = useRef<HTMLButtonElement>(null);
  const loaded = useRef(false);
  const label = s('game.open', 'Mini game');
  return (
    <button ref={btn} type="button" className="kc-game-btn" aria-expanded="false" aria-label={label} title={label}
      onClick={() => {
        if (loaded.current || !btn.current) return;
        loaded.current = true;
        const el = btn.current;
        void import('./games').then((m) => m.gameUI(el).open());
      }}>
      <i className="bi bi-controller" aria-hidden="true"></i>
    </button>
  );
}

export default function Extras({ isHome = false }) {
  setHome(isHome);
  useEffect(() => {
    const t = setTimeout(() => {
      if (started) return;
      started = true;
      initMail();
      askUI();
    }, 0);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <Music />
      <GameButton />
      <Consent />
    </>
  );
}
