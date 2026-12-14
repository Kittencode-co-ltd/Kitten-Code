'use client';
// Home page: #journey section.
import { useEffect, useRef, type RefObject } from 'react';
import { useI18n } from '../../../_site/i18n';

// the orange line fills as far as you have scrolled; arrows (mouse) and drag-to-scroll; edge fades
function useTimeline(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const box = ref.current;
    const list = box && box.querySelector<HTMLElement>('.timeline');
    if (!box || !list) return;
    const foot = box.parentElement && box.parentElement.querySelector('.timeline-foot');
    const prev = foot && foot.querySelector<HTMLButtonElement>('[data-dir="-1"]');
    const next = foot && foot.querySelector<HTMLButtonElement>('[data-dir="1"]');
    const offs: (() => void)[] = [];
    const on = <E extends Event>(el: EventTarget, ev: string, fn: (e: E) => void, opt?: boolean | AddEventListenerOptions) => { el.addEventListener(ev, fn as EventListener, opt); offs.push(() => el.removeEventListener(ev, fn as EventListener, opt)); };
    const check = () => {
      const max = box.scrollWidth - box.clientWidth;
      const atEnd = box.scrollLeft >= max - 4;
      box.classList.toggle('at-end', atEnd);
      box.classList.toggle('scrolled-in', box.scrollLeft > 4);
      box.classList.toggle('no-overflow', max <= 4);
      list.style.setProperty('--tp', Math.min(1, (box.scrollLeft + box.clientWidth) / box.scrollWidth).toFixed(4));
      if (prev) prev.disabled = box.scrollLeft <= 4;
      if (next) next.disabled = atEnd;
    };
    on(box, 'scroll', check, { passive: true });
    on(window, 'resize', check);
    check();
    // once the line has drawn in, let it follow scrolling quickly
    on(list, 'transitionend', (e: Event) => { if (e.target === list && list.classList.contains('in-view')) list.classList.add('drawn'); });
    const step = () => { const item = list.querySelector('.timeline-item'); return item ? item.getBoundingClientRect().width : box.clientWidth * 0.8; };
    [prev, next].forEach((btn) => {
      if (btn) on(btn, 'click', () => box.scrollBy({ left: step() * Number(btn.getAttribute('data-dir')), behavior: 'smooth' }));
    });
    // drag with the mouse (touch already swipes natively)
    let startX = 0, startLeft = 0, moved = false, down = false;
    on(box, 'pointerdown', (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = box.scrollLeft;
    });
    on(window, 'pointermove', (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; box.classList.add('dragging'); }
      if (moved) box.scrollLeft = startLeft - dx;
    });
    on(window, 'pointerup', () => {
      if (!down) return;
      down = false;
      if (!moved) return;
      // let the snap settle on the nearest milestone
      const left = box.scrollLeft;
      box.classList.remove('dragging');
      box.scrollLeft = left;
      const w = step();
      box.scrollTo({ left: Math.round(left / w) * w, behavior: 'smooth' });
    });
    on(box, 'click', (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    return () => offs.forEach((f) => f());
  }, [ref]);
}

export default function Journey() {
  const { tx } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  useTimeline(ref);
  return (
    <section id="journey" className="journey section light-background">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="timeline.heading">{tx("timeline.heading", "Our Journey")}</h2>
        <p data-i18n="timeline.subheading">{tx("timeline.subheading", "From a small team to a registered company")}</p>
      </div>
      <div className="container" data-aos="fade-up">
        <div className="timeline-scroll" tabIndex={0} aria-label="Company timeline" ref={ref}>
          <ol className="timeline">
            <li className="timeline-item" style={{ "--i": 0 }}>
              <span className="timeline-date" data-i18n="timeline.t1.date">{tx("timeline.t1.date", "2019")}</span>
              {" "}
              <span className="timeline-dot" aria-hidden="true"></span>
              <p data-i18n="timeline.t1.text">{tx("timeline.t1.text", "Started as a small team in Phitsanulok, building websites, apps and media")}</p>
            </li>
            <li className="timeline-item" style={{ "--i": 1 }}>
              <span className="timeline-date" data-i18n="timeline.t2.date">{tx("timeline.t2.date", "Feb 2026")}</span>
              {" "}
              <span className="timeline-dot" aria-hidden="true"></span>
              <p data-i18n="timeline.t2.text">{tx("timeline.t2.text", "Registered as a commercial business, and received the DBD Registered trustmark")}</p>
            </li>
            <li className="timeline-item" style={{ "--i": 2 }}>
              <span className="timeline-date" data-i18n="timeline.t3.date">{tx("timeline.t3.date", "Mar 2026")}</span>
              {" "}
              <span className="timeline-dot" aria-hidden="true"></span>
              <p data-i18n="timeline.t3.text">{tx("timeline.t3.text", "Popular Vote award for FUFU Pet Care at TED Youth Startup - IGNITE Forum 2026, Northeast region")}</p>
            </li>
            <li className="timeline-item" style={{ "--i": 3 }}>
              <span className="timeline-date" data-i18n="timeline.t4.date">{tx("timeline.t4.date", "May 2026")}</span>
              {" "}
              <span className="timeline-dot" aria-hidden="true"></span>
              <p data-i18n="timeline.t4.text">{tx("timeline.t4.text", "Incorporated as KITTEN CODE Co.,Ltd.")}</p>
            </li>
            <li className="timeline-item" style={{ "--i": 4 }}>
              <span className="timeline-date" data-i18n="timeline.t5.date">{tx("timeline.t5.date", "Jul 2026")}</span>
              {" "}
              <span className="timeline-dot" aria-hidden="true"></span>
              <p data-i18n="timeline.t5.text">{tx("timeline.t5.text", "1 of 19 startups in the depa Digital Startup Fund")}</p>
            </li>
            <li className="timeline-item" style={{ "--i": 5 }}>
              <span className="timeline-date" data-i18n="timeline.t6.date">{tx("timeline.t6.date", "Aug 2026")}</span>
              {" "}
              <span className="timeline-dot" aria-hidden="true"></span>
              <p data-i18n="timeline.t6.text">{tx("timeline.t6.text", "Top 10 on the IP MART SHOWBIZ 2026 pitching stage")}</p>
            </li>
            <li className="timeline-item" style={{ "--i": 6 }}>
              <span className="timeline-date" data-i18n="timeline.t7.date">{tx("timeline.t7.date", "Nov 2026")}</span>
              {" "}
              <span className="timeline-dot" aria-hidden="true"></span>
              <p data-i18n="timeline.t7.text">{tx("timeline.t7.text", "4 software copyrights registered; FUFU one of 14 entries in the ASEAN Digital Awards 2027 national round")}</p>
            </li>
          </ol>
        </div>
        <div className="timeline-foot">
          <p className="timeline-hint">
            <i className="bi bi-arrow-left-right"></i>
            {" "}
            <span data-i18n="timeline.hint">{tx("timeline.hint", "Swipe to see more")}</span>
          </p>
          <div className="timeline-arrows">
            <button type="button" className="timeline-arrow" data-dir="-1" aria-label="Previous">
              <i className="bi bi-arrow-left"></i>
            </button>
            {" "}
            <button type="button" className="timeline-arrow" data-dir="1" aria-label="Next">
              <i className="bi bi-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
