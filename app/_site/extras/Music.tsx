'use client';
// The theme song: a pill at the bottom-left that plays the Kitten Code song (the Thai version for Thai, the
// international one otherwise). With the visitor's consent to preferences it stays on across pages.
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { allowed } from './kit';

const KEY = 'kc-music', TIME = 'kc-music-time';
const src = (lang: string | null) => '/assets/audio/kitten-code-theme-' + (lang === 'th' ? 'th' : 'en') + '.mp3';
function store(k: string, v: string) { if (!allowed('pref')) return; try { localStorage.setItem(k, v); } catch (e) { } }
function read(k: string) { try { return localStorage.getItem(k); } catch (e) { return null; } }

export default function Music() {
  const { tx, s, lang } = useI18n();
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const fadeTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const langRef = useRef(lang);
  langRef.current = lang;

  const player = () => {
    if (!audio.current) { audio.current = new Audio(); audio.current.loop = true; audio.current.preload = 'none'; }
    return audio.current;
  };
  const fade = (to: number, then?: () => void) => {
    const a = player();
    clearInterval(fadeTimer.current);
    fadeTimer.current = setInterval(() => {
      const v = a.volume + (to > a.volume ? 0.05 : -0.05);
      if ((to > a.volume && v >= to) || (to <= a.volume && v <= to)) { a.volume = to; clearInterval(fadeTimer.current); if (then) then(); }
      else a.volume = Math.max(0, Math.min(1, v));
    }, 40);
  };
  const play = (fromTime?: number) => {
    const a = player(), want = new URL(src(langRef.current), location.href).href;
    if (a.src !== want) { a.src = want; if (fromTime) a.currentTime = fromTime; }
    a.volume = 0;
    return a.play().then(() => { setPlaying(true); fade(0.45); store(KEY, 'on'); });
  };
  const pause = () => {
    setPlaying(false); store(KEY, 'off');
    fade(0, () => player().pause());
  };

  // keep the song going across pages if the visitor switched it on
  useEffect(() => {
    const keep = () => { if (audio.current && !audio.current.paused && allowed('pref')) { try { sessionStorage.setItem(TIME, String(audio.current.currentTime)); } catch (e) { } } };
    window.addEventListener('pagehide', keep);
    let once: (() => void) | null = null;
    if (read(KEY) === 'on') {
      let at = 0;
      try { at = parseFloat(sessionStorage.getItem(TIME) || '0') || 0; } catch (e) { }
      play(at).catch(() => {
        // browsers block sound until the visitor interacts: start on the first tap or key press
        once = () => {
          document.removeEventListener('pointerdown', once!, true);
          document.removeEventListener('keydown', once!, true);
          if (audio.current?.paused !== false && read(KEY) === 'on') play(at).catch(() => { });
        };
        document.addEventListener('pointerdown', once, true);
        document.addEventListener('keydown', once, true);
      });
    }
    return () => {
      window.removeEventListener('pagehide', keep);
      if (once) { document.removeEventListener('pointerdown', once, true); document.removeEventListener('keydown', once, true); }
      clearInterval(fadeTimer.current);
      audio.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // switch to the Thai / international version when the language changes
  useEffect(() => {
    const a = audio.current;
    if (!a || a.paused) return;
    const want = new URL(src(lang), location.href).href;
    if (a.src !== want) { a.src = want; a.play().catch(() => { }); }
  }, [lang]);

  const label = playing ? s('music.pause', 'Pause music') : s('music.play', 'Play music');
  return (
    <button type="button" className={'kc-music' + (playing ? ' is-on' : '')} aria-pressed={playing} aria-label={label} title={label}
      onClick={() => { if (playing) pause(); else play().catch(() => { }); }}>
      <i className={'bi ' + (playing ? 'bi-volume-up' : 'bi-volume-mute')} aria-hidden="true"></i>
      <span className="kc-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span className="kc-music-name">{tx('music.title', 'Kitten Code Theme Song')}</span>
    </button>
  );
}
