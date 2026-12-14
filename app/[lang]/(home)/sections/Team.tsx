'use client';
// Home page: #team section.
import { Fragment, useEffect, useRef } from 'react';
import { onLoad, reduceMotion } from '../../../_site/dom';
import { swiper } from '../../../_site/vendor';
import { useHref, useI18n } from '../../../_site/i18n';
import Image from 'next/image';
import { TEAM, type Member } from '../../../_site/team';

export default function Team() {
  const { tx } = useI18n();
  const h = useHref();
  const tm = useRef<HTMLDivElement>(null);
  useEffect(() => onLoad(() => {
    const el = tm.current;
    if (!el || el.classList.contains('swiper-initialized')) return;
    const bar = el.closest('section')?.querySelector<HTMLElement>('.tm-timer span');
    void swiper(el, {
      loop: true,
      centeredSlides: true,
      speed: 750,
      grabCursor: true,
      slidesPerView: 1.25,
      spaceBetween: 14,
      autoplay: reduceMotion() ? false : { delay: 3400, disableOnInteraction: false, pauseOnMouseEnter: true },
      keyboard: { enabled: true, onlyInViewport: true },
      navigation: { prevEl: '.tm-prev', nextEl: '.tm-next' },
      breakpoints: {
        576: { slidesPerView: 2.1, spaceBetween: 18 },
        992: { slidesPerView: 3, spaceBetween: 24 },
        1200: { slidesPerView: 3.4, spaceBetween: 28 }
      },
      on: {
        autoplayTimeLeft(sw, time, progress) { if (bar) bar.style.transform = 'scaleX(' + (1 - progress).toFixed(3) + ')'; },
        slideChangeTransitionStart(sw) {
          // replay the small "arrive" motion on the newly centred card
          const card = sw.slides[sw.activeIndex] && sw.slides[sw.activeIndex].querySelector<HTMLElement>('.tm-card');
          if (!card) return;
          card.classList.remove('tm-arrive');
          void card.offsetWidth;
          card.classList.add('tm-arrive');
        }
      }
    });
  }), []);
  const card = (m: Member, i?: number) => {
    const href = h('/team-profile/' + m.slug);
    return (
      <article className="tm-card" style={i == null ? undefined : { "--i": String(i) }}>
        <a href={href} className="tm-photo" tabIndex={-1} aria-hidden="true">
          <Image src={'/' + m.photo[0]} width={m.photo[1]} height={m.photo[2]} alt={m.fullName} sizes="(max-width: 575px) 80vw, 320px" />
        </a>
        <div className="tm-info">
          <h3><a href={href}>{m.nick ? <>{m.fullName + " "}<span className="tm-nick">({m.nick})</span></> : m.fullName}</a></h3>
          <p className="tm-role" data-i18n={'team.roles.' + m.roleKey}>{tx('team.roles.' + m.roleKey, m.role)}</p>
          <div className="tm-foot">
            <a className="tm-link" href={href}>
              <span data-i18n="team.view_profile">{tx("team.view_profile", "View Profile")}</span>
              {" "}
              <i className="bi bi-arrow-up-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </article>
    );
  };
  const founders = TEAM.filter((m) => m.group === 'founders');
  const advisors = TEAM.filter((m) => m.group === 'advisors');
  const crew = TEAM.filter((m) => m.group === 'team');
  return (
    <section id="team" className="team section ">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="team.heading">{tx("team.heading", "Team")}</h2>
        <p className="mb-0" data-i18n="team.subheading">{tx("team.subheading", "CHECK OUR TEAM")}</p>
      </div>
      <div className="container tm-wrap">
        <div className="tm-row">
          <div className="tm-group tm-half">
            <p className="tm-label" data-i18n="team.founder_category">{tx("team.founder_category", "Founder & Co-Founder")}</p>
            <div className="tm-grid">{founders.map((m, i) => <Fragment key={m.slug}>{card(m, i)}</Fragment>)}</div>
          </div>
          <div className="tm-group tm-half">
            <p className="tm-label" data-i18n="team.advisory_category">{tx("team.advisory_category", "Advisory Board")}</p>
            <div className="tm-grid">{advisors.map((m, i) => <Fragment key={m.slug}>{card(m, founders.length + i)}</Fragment>)}</div>
          </div>
        </div>
        <div className="tm-group tm-full">
          <div className="tm-label-row">
            <p className="tm-label" data-i18n="team.full_team_category">{tx("team.full_team_category", "Our Full Team")}</p>
            <div className="tm-nav">
              <button type="button" className="tm-prev" aria-label="Previous"><i className="bi bi-arrow-left"></i></button>
              {" "}
              <button type="button" className="tm-next" aria-label="Next"><i className="bi bi-arrow-right"></i></button>
            </div>
          </div>
          <div className="tm-timer" aria-hidden="true"><span></span></div>
          <div className="swiper tm-swiper" ref={tm}>
            <div className="swiper-wrapper">
              {crew.map((m) => <div className="swiper-slide" key={m.slug}>{card(m)}</div>)}
              {/* the same cards again, so the looping slider always has enough slides */}
              {crew.map((m) => <div className="swiper-slide" aria-hidden="true" data-dup="" key={'dup-' + m.slug}>{card(m)}</div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
