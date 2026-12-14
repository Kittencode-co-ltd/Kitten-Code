'use client';
// Home page: #hero section. The title scrambles into place, the tagline types itself out, the two buttons
// decode their labels, and the background follows the mouse (was hero.js, hero-cta.js and main.js).
// Nothing moves for "reduce motion" or for crawlers, which get the finished text at once.
import { useEffect, useRef, useState, type MutableRefObject, type PointerEvent, type ReactNode } from 'react';
import { useI18n } from '../../../_site/i18n';
import { finePointer, onLoad, reduceMotion } from '../../../_site/dom';
import Image from 'next/image';
import imgHeroBg from '../../../../assets/img/hero-bg.jpg';

const isBot = () => /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|embedly/i.test(navigator.userAgent || '');
function graphemes(s: string): string[] {
  if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), (x) => x.segment);
  return Array.from(s);
}

/* ---------- Title: each word scrambles from the old text into the new ---------- */
const CHARS = '!<>-_\\/[]{}—=+*^?#________';
const COLORS = ['#ff4a17', '#ffffff'];

type Part = { t?: string; c?: string; color?: string };
type Scramble = { parts: Part[] | null; setText(from: string, to: string): void; shown: MutableRefObject<string> };

function useScramble(): Scramble {
  const [parts, setParts] = useState<Part[] | null>(null); // null: show the translation as is
  const shown = useRef('');
  const raf = useRef(0);
  function setText(from: string, to: string) {
    const length = Math.max(from.length, to.length);
    const queue: { from: string; to: string; start: number; end: number; char?: string; color?: string }[] = [];
    for (let i = 0; i < length; i++) {
      const start = Math.floor((i / length) * 60);
      queue.push({ from: from[i] || '', to: to[i] || '', start, end: start + 180 });
    }
    cancelAnimationFrame(raf.current);
    if (reduceMotion()) { shown.current = to; setParts([{ t: to }]); return; }
    let frame = 0;
    const update = () => {
      const out: Part[] = [];
      let txt = '', complete = 0;
      for (const q of queue) {
        if (frame >= q.end) { complete++; txt += q.to; }
        else if (frame >= q.start) {
          if (!q.char || Math.random() < 0.28) {
            q.char = CHARS[Math.floor(Math.random() * CHARS.length)];
            q.color = COLORS[Math.floor(Math.random() * COLORS.length)];
          }
          if (txt) { out.push({ t: txt }); txt = ''; }
          out.push({ c: q.char, color: q.color });
        } else txt += q.from;
      }
      if (txt) out.push({ t: txt });
      shown.current = out.map((p) => p.t || p.c).join('');
      setParts(out);
      if (complete < queue.length) { raf.current = requestAnimationFrame(update); frame++; }
    };
    update();
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return { parts, setText, shown };
}

function ScrambleWord({ id, className, k, fb, fx }: { id: string; className: string; k: string; fb: string; fx: Scramble }) {
  const { tx } = useI18n();
  if (!fx.parts) return <span className={className} id={id} data-i18n={k}>{tx(k, fb)}</span>;
  return (
    <span className={className} id={id} data-i18n={k}>
      {fx.parts.map((p, i) => (p.t != null ? p.t : <span key={i} className="scramble-char" style={{ '--scramble-color': p.color }}>{p.c}</span>))}
    </span>
  );
}

/* ---------- Tagline: types itself out, letter by letter (grapheme-safe for Thai/CJK) ---------- */
function Tagline() {
  const { s, lang } = useI18n();
  const [typing, setTyping] = useState<{ full: string; typed: string; done: boolean } | null>(null);
  const text = s('hero.subtitle', "Great innovation doesn't always start in a big company.");
  const first = useRef(true);

  useEffect(() => {
    if (reduceMotion() || isBot()) return;
    const full = text.replace(/\s+/g, ' ').trim();
    const chars = graphemes(full);
    let i = 0, timer: ReturnType<typeof setTimeout>;
    setTyping({ full, typed: '', done: false });
    const step = () => {
      if (i >= chars.length) { setTyping({ full, typed: full, done: true }); return; }
      i++;
      setTyping({ full, typed: chars.slice(0, i).join(''), done: false });
      timer = setTimeout(step, 28 + Math.random() * 34);
    };
    timer = setTimeout(step, first.current ? 1300 : 250);
    first.current = false;
    return () => clearTimeout(timer);
  }, [text, lang]);

  // "typed" is set on the element itself: if React rewrote className it would also wipe the classes AOS
  // adds (aos-init aos-animate), and the line would stay at opacity 0.
  const el = useRef<HTMLParagraphElement>(null);
  const done = !!(typing && typing.done);
  useEffect(() => { if (el.current) el.current.classList.toggle('typed', done); }, [done]);

  const base = { ref: el, className: 'hero-slogan', 'data-aos': 'fade-up', 'data-aos-delay': '300', 'data-i18n': 'hero.subtitle', id: 'hero-type' };
  if (!typing) return <p {...base}>{text}</p>;
  return (
    <p {...base} data-full={typing.full} aria-label={typing.full}>
      <span className="type-ghost" aria-hidden="true">{typing.full}</span>
      <span className="type-text" aria-hidden="true">{typing.typed}<span className="type-caret">{'⁠'}</span></span>
    </p>
  );
}

/* ---------- Buttons: labels decode from code glyphs; a light follows the pointer ---------- */
const GLYPHS = '<>/{}[]=+*#_01';
function CtaLabel({ k, fb, index, handle }: { k: string; fb: string; index: number; handle: MutableRefObject<(() => void) | null> }) {
  const { s } = useI18n();
  const text = s(k, fb);
  const [run, setRun] = useState<{ text: string; width: string } | null>(null);
  const ref = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const target = useRef(text);
  target.current = text;

  const decode = useRef<() => void>(() => {});
  decode.current = () => {
    if (busy.current || !ref.current) return;
    const full = ref.current.textContent || '';
    const chars = graphemes(full);
    const total = chars.length, perChar = 2.2, lead = 6;
    const startHtml = target.current;
    let frame = 0;
    busy.current = true;
    const width = ref.current.getBoundingClientRect().width + 'px';
    const tick = () => {
      // the language was switched mid-way: show the new words
      if (target.current !== startHtml) { busy.current = false; setRun(null); return; }
      const done = Math.floor(Math.max(0, frame - lead) / perChar);
      let out = '';
      for (let i = 0; i < total; i++) out += i < done || chars[i] === ' ' ? chars[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      frame++;
      if (done < total) { setRun({ text: out, width }); requestAnimationFrame(tick); }
      else { busy.current = false; setRun(null); }
    };
    tick();
  };

  handle.current = () => decode.current();
  useEffect(() => {
    if (reduceMotion() || isBot()) return;
    const t = setTimeout(() => decode.current(), 950 + index * 150);
    return () => clearTimeout(t);
  }, [index]);

  if (run) return <span data-i18n={k} ref={ref} className="is-decoding" style={{ width: run.width }}>{run.text}</span>;
  return <span data-i18n={k} ref={ref}>{text}</span>;
}

type CtaProps = { className: string; href: string; index: number; k: string; fb: string; children: ReactNode; labelFirst?: boolean };
function CtaButton({ className, href, index, k, fb, children, labelFirst }: CtaProps) {
  const a = useRef<HTMLAnchorElement>(null);
  const label = useRef<(() => void) | null>(null);
  const on = () => { if (!reduceMotion() && !isBot() && label.current) label.current(); };
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const btn = a.current;
    if (!btn || reduceMotion() || isBot() || !finePointer()) return;
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    btn.style.setProperty('--mx', x + 'px');
    btn.style.setProperty('--my', y + 'px');
    btn.style.translate = ((x / r.width - 0.5) * 8).toFixed(1) + 'px ' + ((y / r.height - 0.5) * 6).toFixed(1) + 'px';
  };
  const lab = <CtaLabel k={k} fb={fb} index={index} handle={label} />;
  return (
    <a href={href} className={className} ref={a} onMouseEnter={on} onFocus={on} onPointerMove={move}
      onPointerLeave={() => { if (finePointer() && a.current) a.current.style.translate = ''; }}>
      {' '}{labelFirst ? lab : children}{' '}{labelFirst ? children : lab}{' '}
    </a>
  );
}
export default function Hero() {
  const { s, lang } = useI18n();
  const section = useRef<HTMLElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const wordA = useScramble();
  const wordB = useScramble();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [cue, setCue] = useState(false);

  // title: scramble on load, after every language change and on hover
  const play = useRef<(delayA: number, gap: number) => void>(() => {});
  play.current = (delayA, gap) => {
    clearTimeout(timer.current);
    const A = s('hero.title_word1', 'Kitten'), B = s('hero.title_word2', 'Code');
    const elA = document.getElementById('scramble-kitten'), elB = document.getElementById('scramble-code');
    if (isBot()) return;
    timer.current = setTimeout(() => {
      wordA.setText(wordA.shown.current || (elA ? elA.textContent : A), A);
      timer.current = setTimeout(() => wordB.setText(wordB.shown.current || (elB ? elB.textContent : B), B), gap);
    }, delayA);
  };
  const started = useRef(false);
  useEffect(() => {
    if (!started.current) { started.current = true; play.current(800, 400); return; }
    // a new language: the words already show the new text, scramble them again
    wordA.shown.current = s('hero.title_word1', 'Kitten'); wordB.shown.current = s('hero.title_word2', 'Code');
    play.current(0, 200);
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), []);

  // background follows the mouse; content drifts as you scroll away; the scroll cue
  useEffect(() => {
    if (reduceMotion()) return;
    setCue(true);
    const hero = section.current;
    if (!hero) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const p = Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1);
        hero.style.setProperty('--hs', p.toFixed(3));
        ticking = false;
      });
    };
    hero.style.setProperty('--hs', Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1).toFixed(3));
    window.addEventListener('scroll', onScroll, { passive: true });
    const off = onLoad(onScroll);
    return () => { window.removeEventListener('scroll', onScroll); off(); };
  }, []);
  const pointer = (e: PointerEvent<HTMLElement>) => {
    const hero = section.current;
    if (!hero || reduceMotion() || !finePointer()) return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const leave = () => {
    const hero = section.current;
    if (!hero || reduceMotion() || !finePointer()) return;
    hero.style.setProperty('--mx', '0');
    hero.style.setProperty('--my', '0');
  };

  return (
    <section id="hero" className="hero hero-minimal section dark-background" ref={section} onPointerMove={pointer} onPointerLeave={leave}>
      <Image src={imgHeroBg} alt={s('images.hero_bg', '')} className="hero-bg" data-i18n-alt="images.hero_bg" sizes="100vw" priority />
      <div className="hero-grid" aria-hidden="true"></div>
      <div className="hero-glow" aria-hidden="true"></div>
      <div className="hero-glyphs" aria-hidden="true">
        <span style={{ '--x': '7%', '--d': '0s', '--s': '1' }}>{'</>'}</span>
        {' '}
        <span style={{ '--x': '17%', '--d': '-5s', '--s': '.75' }}>{'{ }'}</span>
        {' '}
        <span style={{ '--x': '29%', '--d': '-9s', '--s': '.9' }}>01</span>
        {' '}
        <span style={{ '--x': '41%', '--d': '-3s', '--s': '.7' }}>AI</span>
        {' '}
        <span style={{ '--x': '58%', '--d': '-11s', '--s': '.8' }}>{'=>'}</span>
        {' '}
        <span style={{ '--x': '69%', '--d': '-7s', '--s': '1' }}>{'</>'}</span>
        {' '}
        <span style={{ '--x': '81%', '--d': '-2s', '--s': '.75' }}>( )</span>
        {' '}
        <span style={{ '--x': '92%', '--d': '-13s', '--s': '.85' }}>#</span>
      </div>
      <div className="container hero-inner d-flex flex-column align-items-center justify-content-center text-center">
        <div data-aos="fade-down" data-aos-delay="100" className="hero-label-row mb-4">
          <span className="hero-rule"></span>
          {' '}
          <HeroLabel />
          {' '}
          <span className="hero-rule"></span>
        </div>
        <h1 className="hero-title" data-aos="fade-up" data-aos-delay="200" ref={h1} onMouseEnter={() => play.current(0, 200)}>
          <ScrambleWord className="hero-word-light" id="scramble-kitten" k="hero.title_word1" fb="Kitten" fx={wordA} />
          {' '}
          <ScrambleWord className="hero-word-bold" id="scramble-code" k="hero.title_word2" fb="Code" fx={wordB} />
          <span className="hero-dot">.</span>
        </h1>
        <Tagline />
        <div className="hero-ctas mt-2" data-aos="fade-up" data-aos-delay="400">
          <CtaButton className="minimal-tech-btn" href="#about" index={0} k="hero.cta_button" fb="Get Started" labelFirst>
            <span className="hc-ico" aria-hidden="true">
              <i className="bi bi-arrow-right"></i>
              <i className="bi bi-arrow-right"></i>
            </span>
          </CtaButton>
          {' '}
          <CtaButton className="hero-mail-btn" href="mailto:kittencode.co.ltd@gmail.com?subject=Project%20inquiry" index={1} k="hero.cta_email" fb="Email us">
            <span className="hc-ico" aria-hidden="true"><i className="bi bi-envelope"></i><i className="bi bi-send"></i></span>
          </CtaButton>
        </div>
      </div>
      {cue ? <a className="scroll-cue" href="#about" aria-label="Scroll down"></a> : null}
    </section>
  );
}

function HeroLabel() {
  const { tx } = useI18n();
  return <span className="hero-label" data-i18n="hero.label">{tx('hero.label', "Digital Native")}</span>;
}
