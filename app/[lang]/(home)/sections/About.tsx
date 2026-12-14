'use client';
// Home page: #about section.
import { useEffect, useRef } from 'react';
import { reduceMotion } from '../../../_site/dom';
import { useI18n } from '../../../_site/i18n';
import Image from 'next/image';
import imgAbout from '../../../../assets/img/about.jpg';
import imgAbout2 from '../../../../assets/img/about-2.jpg';

export default function About() {
  const { tx, s, lang } = useI18n();
  const local = !!lang && lang !== "en"; // English pages already show the English title
  const media = useRef<HTMLDivElement>(null);
  // the photos drift at different speeds as the section scrolls past
  useEffect(() => {
    const el = media.current;
    if (!el || reduceMotion()) return;
    let tick = false;
    const drift = () => {
      const r = el.getBoundingClientRect();
      const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; // about -1 … 1
      el.style.setProperty('--ap', Math.max(-1, Math.min(1, p)).toFixed(3));
      tick = false;
    };
    const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(drift); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    drift();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <section id="about" className="about section">
      <div className="container">
        <div className="row gy-5 align-items-center">
          <div className="col-lg-6" data-aos="fade-up" data-aos-delay="100">
            <h2 data-i18n="about.heading">{tx("about.heading", "About us")}</h2>
            <p className="about-lead" data-i18n="about.description">{tx("about.description", "Since 2019, our team of experts has been at the forefront of digital development, delivering precision solutions for our clients. In 2026, we officially evolved into a registered Full-stack Tech Partner to further amplify our capabilities. Our expertise now spans from high-performance web and mobile application development to professional multimedia production. Furthermore, we empower organizations through specialized AI keynotes and consultancy, ensuring our partners stay ahead of the curve. We don't just build platforms; we bring your boldest ideas to life using world-class technology.")}</p>
            <dl className="about-facts">
              <div style={{ "--i": "0" }}>
                <dt>2019</dt>
                <dd data-i18n="about.fact1">{tx("about.fact1", "Our first projects")}</dd>
              </div>
              <div style={{ "--i": "1" }}>
                <dt>2026</dt>
                <dd data-i18n="about.fact2">{tx("about.fact2", "Registered as a company")}</dd>
              </div>
              <div style={{ "--i": "2" }}>
                <dt data-i18n="about.fact3_value">{tx("about.fact3_value", "Phitsanulok")}</dt>
                <dd data-i18n="about.fact3">{tx("about.fact3", "Based in Thailand")}</dd>
              </div>
            </dl>
          </div>
          <div className="col-lg-6">
            <div className="about-media" ref={media}>
              <figure className="about-img about-img-main">
                <Image src={imgAbout} alt={s("images.about_thumb1", "KITTEN CODE office at night, with cats beside a laptop, books and a KITTEN CODE mug")} data-i18n-alt="images.about_thumb1" sizes="(max-width: 991px) 90vw, 560px" />
              </figure>
              <figure className="about-img about-img-sub">
                <Image src={imgAbout2} alt={s("images.about_thumb2", "KITTEN CODE intro video: cats in KITTEN CODE hoodies at work in the office")} data-i18n-alt="images.about_thumb2" sizes="(max-width: 991px) 45vw, 280px" />
                {" "}
                <a aria-label="Play video" href="https://www.youtube.com/watch?v=rfzCMvRz_64" className="glightbox pulsating-play-btn"></a>
              </figure>
            </div>
          </div>
        </div>
        <div className="about-mission">
          <h3 data-i18n="about.mission_heading">{tx("about.mission_heading", "Our Mission")}</h3>
          <ol className="mission-list">
            <li style={{ "--i": "0" }}>
              <span className="mission-num">01</span>
              <div>
                <strong>Innovate with Purpose</strong>
                {local && <em className="kc-local" data-i18n="mission.t1">{tx("mission.t1", "")}</em>}
                <span data-i18n="mission.m1">{tx("mission.m1", "Building technology and innovation that truly answers people's problems and needs.")}</span>
              </div>
            </li>
            <li style={{ "--i": "1" }}>
              <span className="mission-num">02</span>
              <div>
                <strong>Connect Diverse Expertise</strong>
                {local && <em className="kc-local" data-i18n="mission.t2">{tx("mission.t2", "")}</em>}
                <span data-i18n="mission.m2">{tx("mission.m2", "Bringing technology, business, creativity and other disciplines together to find better solutions.")}</span>
              </div>
            </li>
            <li style={{ "--i": "2" }}>
              <span className="mission-num">03</span>
              <div>
                <strong>Transform Ideas into Reality</strong>
                {local && <em className="kc-local" data-i18n="mission.t3">{tx("mission.t3", "")}</em>}
                <span data-i18n="mission.m3">{tx("mission.m3", "Turning ideas and business opportunities into products, services and solutions that work in practice.")}</span>
              </div>
            </li>
            <li style={{ "--i": "3" }}>
              <span className="mission-num">04</span>
              <div>
                <strong>Create Sustainable Value</strong>
                {local && <em className="kc-local" data-i18n="mission.t4">{tx("mission.t4", "")}</em>}
                <span data-i18n="mission.m4">{tx("mission.m4", "Creating lasting value and opportunity while improving the lives of people and society.")}</span>
              </div>
            </li>
            <li style={{ "--i": "4" }}>
              <span className="mission-num">05</span>
              <div>
                <strong>Explore the Future</strong>
                {local && <em className="kc-local" data-i18n="mission.t5">{tx("mission.t5", "")}</em>}
                <span data-i18n="mission.m5">{tx("mission.m5", "Learning, experimenting and applying new technology to open up new possibilities.")}</span>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
