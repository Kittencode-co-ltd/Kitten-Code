'use client';
// Home page: #vision section.
import { useEffect, useRef } from 'react';
import { reduceMotion } from '../../../_site/dom';
import { useI18n } from '../../../_site/i18n';

const GLYPHS = '01<>/{}[]#=+*';

export default function Vision() {
  const { tx, lang } = useI18n();
  const local = !!lang && lang !== "en"; // English pages already show the English title
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const scope = el.closest('section') || document;
    const letters = Array.from(el.querySelectorAll('span[data-v]'));
    const pair = (i: string | null, on: boolean) => {
      const l = el.querySelector('[data-v="' + i + '"]');
      const c = scope.querySelector('.value-card[data-v="' + i + '"]');
      if (l) l.classList.toggle('hot', on);
      if (c) c.classList.toggle('hot', on);
    };
    const offs: (() => void)[] = [];
    const bind = (node: Element) => {
      const i = node.getAttribute('data-v');
      const on = () => pair(i, true), off = () => pair(i, false);
      node.addEventListener('mouseenter', on);
      node.addEventListener('mouseleave', off);
      offs.push(() => { node.removeEventListener('mouseenter', on); node.removeEventListener('mouseleave', off); });
    };
    letters.forEach(bind);
    scope.querySelectorAll('.value-card[data-v]').forEach(bind);
    const cleanup = () => offs.forEach((f) => f());
    if (reduceMotion() || !('IntersectionObserver' in window)) { letters.forEach((l) => l.classList.add('lit')); return cleanup; }
    const timers: ReturnType<typeof setTimeout>[] = [];
    const decode = (l: Element, delay: number) => {
      const final = l.textContent;
      let n = 0;
      timers.push(setTimeout(() => {
        const t = setInterval(() => {
          if (++n > 8) { clearInterval(t); l.textContent = final; l.classList.add('lit'); return; }
          l.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }, 45);
        timers.push(t);
      }, delay));
    };
    const seen = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      seen.disconnect();
      letters.forEach((l, i) => decode(l, i * 140));
    }, { threshold: 0.6 });
    seen.observe(el);
    return () => { cleanup(); seen.disconnect(); timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); };
  }, []);
  return (
    <section id="vision" className="vision section light-background">
      <div className="container">
        <div className="vision-statement text-center">
          <span className="vision-label" data-i18n="vision.label">{tx("vision.label", "Our Vision")}</span>
          <p className="vision-en">
            <span className="vw" style={{ "--w": "0" }}>Beyond</span>
            {" "}
            <span className="vw" style={{ "--w": "1" }}>Technology,</span>
            {" "}
            <span className="vw vision-grad" style={{ "--w": "2" }}>Creating</span>
            {" "}
            <span className="vw vision-grad" style={{ "--w": "3" }}>Possibilities.</span>
          </p>
          <p className="vision-local" data-i18n="vision.statement">{tx("vision.statement", "Beyond Technology, Creating Possibilities.")}</p>
          <p className="vision-philosophy">
            <span data-i18n="vision.philosophy_label">{tx("vision.philosophy_label", "Our philosophy")}</span>
            {" "}
            <strong>Different Minds. One Innovation.</strong>
            {local && <span className="kc-local-inline" data-i18n="vision.philosophy_local">{tx("vision.philosophy_local", "")}</span>}
          </p>
        </div>
        <div className="section-title pb-4" data-aos="fade-up">
          <h2>KITTEN VALUES</h2>
          <p data-i18n="values.subheading">{tx("values.subheading", "The values that drive our innovation")}</p>
        </div>
        <div className="kitten-acronym" aria-hidden="true" ref={row}>
          <span data-v="0">K</span>
          <span data-v="1">I</span>
          <span data-v="2">T</span>
          <span data-v="3">T</span>
          <span data-v="4">E</span>
          <span data-v="5">N</span>
        </div>
        <div className="row g-4 values-grid">
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="100">
            <article className="value-card" data-v="0">
              <span className="value-corners" aria-hidden="true"></span>
              {" "}
              <span className="value-letter" aria-hidden="true">K</span>
              <h3>Keep Exploring</h3>
              <p className="value-tag">{"Curiosity & Continuous Learning"}</p>
              {local && <p className="value-local" data-i18n="values.local_k">{tx("values.local_k", "")}</p>}
              <p className="value-desc" data-i18n="values.k">{tx("values.k", "Stay open to learning, ask bold questions and keep looking for new possibilities.")}</p>
            </article>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="150">
            <article className="value-card" data-v="1">
              <span className="value-corners" aria-hidden="true"></span>
              {" "}
              <span className="value-letter" aria-hidden="true">I</span>
              <h3>Innovate with Purpose</h3>
              <p className="value-tag">Purposeful Innovation</p>
              {local && <p className="value-local" data-i18n="values.local_i">{tx("values.local_i", "")}</p>}
              <p className="value-desc" data-i18n="values.i">{tx("values.i", "Innovate with a clear goal: solve real problems and create real value.")}</p>
            </article>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="200">
            <article className="value-card" data-v="2">
              <span className="value-corners" aria-hidden="true"></span>
              {" "}
              <span className="value-letter" aria-hidden="true">T</span>
              <h3>Think Beyond Boundaries</h3>
              <p className="value-tag">{"Creative & Critical Thinking"}</p>
              {local && <p className="value-local" data-i18n="values.local_t1">{tx("values.local_t1", "")}</p>}
              <p className="value-desc" data-i18n="values.t1">{tx("values.t1", "Think differently, challenge old frames and connect knowledge across disciplines.")}</p>
            </article>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="250">
            <article className="value-card" data-v="3">
              <span className="value-corners" aria-hidden="true"></span>
              {" "}
              <span className="value-letter" aria-hidden="true">T</span>
              <h3>Together We Create</h3>
              <p className="value-tag">{"Collaboration & Diversity"}</p>
              {local && <p className="value-local" data-i18n="values.local_t2">{tx("values.local_t2", "")}</p>}
              <p className="value-desc" data-i18n="values.t2">{tx("values.t2", "Believe in collaboration, respect differences and grow together.")}</p>
            </article>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="300">
            <article className="value-card" data-v="4">
              <span className="value-corners" aria-hidden="true"></span>
              {" "}
              <span className="value-letter" aria-hidden="true">E</span>
              <h3>Execute with Excellence</h3>
              <p className="value-tag">{"Ownership & Excellence"}</p>
              {local && <p className="value-local" data-i18n="values.local_e">{tx("values.local_e", "")}</p>}
              <p className="value-desc" data-i18n="values.e">{tx("values.e", "Turn ideas into real work with responsibility, quality and commitment.")}</p>
            </article>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="350">
            <article className="value-card" data-v="5">
              <span className="value-corners" aria-hidden="true"></span>
              {" "}
              <span className="value-letter" aria-hidden="true">N</span>
              <h3>Nurture Lasting Impact</h3>
              <p className="value-tag">{"Sustainability & Social Impact"}</p>
              {local && <p className="value-local" data-i18n="values.local_n">{tx("values.local_n", "")}</p>}
              <p className="value-desc" data-i18n="values.n">{tx("values.n", "Create lasting value for clients, businesses, people and society.")}</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
