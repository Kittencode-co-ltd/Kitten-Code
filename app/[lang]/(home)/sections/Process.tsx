'use client';
// Home page: #process section.
import { useEffect, useRef } from 'react';
import { reduceMotion } from '../../../_site/dom';
import { useI18n } from '../../../_site/i18n';

export default function Process() {
  const { tx } = useI18n();
  const list = useRef<HTMLOListElement>(null);
  // light the steps one at a time, filling the line between them: wide screens play the whole path once
  // it is in view, narrow screens light each step as you scroll down to it
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const steps = Array.from(box.querySelectorAll('.process-step'));
    const reduce = reduceMotion();
    let lit = -1, target = -1, timer: ReturnType<typeof setTimeout> | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const light = (i: number) => { if (i > 0) steps[i - 1].classList.add('done'); steps[i].classList.add('on'); };
    const run = () => {
      if (timer || lit >= target) return;
      lit++;
      if (lit === 0) light(0);
      else {
        steps[lit - 1].classList.add('done'); // the line runs to the next node...
        timers.push(setTimeout(light.bind(null, lit), reduce ? 0 : 320)); // ...which lights when it arrives
      }
      timer = setTimeout(() => { timer = null; run(); }, reduce ? 0 : 460);
      timers.push(timer);
    };
    const goTo = (i: number) => { if (i > target) { target = i; run(); } };
    if (reduce || !('IntersectionObserver' in window)) { steps.forEach((s, i) => light(i)); return; }
    let io: IntersectionObserver;
    if (window.matchMedia('(min-width: 992px)').matches) {
      io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { goTo(steps.length - 1); io.disconnect(); }
      }, { threshold: 0.35 });
      io.observe(box);
    } else {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { goTo(steps.indexOf(en.target)); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -25% 0px' });
      steps.forEach((s) => io.observe(s));
    }
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);
  return (
    <section id="process" className="process section">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="process.heading">{tx("process.heading", "How we work")}</h2>
        <p data-i18n="process.subheading">{tx("process.subheading", "From the first idea to after launch")}</p>
      </div>
      <div className="container">
        <ol className="process-list" ref={list}>
          <li className="process-step">
            <div className="process-node" aria-hidden="true"><i className="bi bi-chat-dots"></i></div>
            <div className="process-card">
              <span className="process-num">01</span>
              <h3 data-i18n="process.s1.title">{tx("process.s1.title", "Free scoping call")}</h3>
              <p data-i18n="process.s1.desc">{tx("process.s1.desc", "Talk through the idea and get a first budget estimate, free of charge.")}</p>
            </div>
          </li>
          <li className="process-step">
            <div className="process-node" aria-hidden="true"><i className="bi bi-pencil-square"></i></div>
            <div className="process-card">
              <span className="process-num">02</span>
              <h3 data-i18n="process.s2.title">{tx("process.s2.title", "Design")}</h3>
              <p data-i18n="process.s2.desc">{tx("process.s2.desc", "Agree the scope in writing, then design the flow and screens with you.")}</p>
            </div>
          </li>
          <li className="process-step">
            <div className="process-node" aria-hidden="true"><i className="bi bi-code-slash"></i></div>
            <div className="process-card">
              <span className="process-num">03</span>
              <h3 data-i18n="process.s3.title">{tx("process.s3.title", "Build")}</h3>
              <p data-i18n="process.s3.desc">{tx("process.s3.desc", "Develop in rounds you can see and test along the way.")}</p>
            </div>
          </li>
          <li className="process-step">
            <div className="process-node" aria-hidden="true"><i className="bi bi-graph-up-arrow"></i></div>
            <div className="process-card">
              <span className="process-num">04</span>
              <h3 data-i18n="process.s4.title">{tx("process.s4.title", "Measure & hand over")}</h3>
              <p data-i18n="process.s4.desc">{tx("process.s4.desc", "Check quality before delivery, test with you and hand over.")}</p>
            </div>
          </li>
          <li className="process-step">
            <div className="process-node" aria-hidden="true"><i className="bi bi-life-preserver"></i></div>
            <div className="process-card">
              <span className="process-num">05</span>
              <h3 data-i18n="process.s5.title">{tx("process.s5.title", "Care after launch")}</h3>
              <p data-i18n="process.s5.desc">{tx("process.s5.desc", "Stay with you after launch to support and improve.")}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
