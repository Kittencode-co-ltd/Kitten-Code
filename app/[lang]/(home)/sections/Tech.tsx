'use client';
// Home page: #tech section.
import { useI18n } from '../../../_site/i18n';

export default function Tech() {
  const { tx } = useI18n();
  return (
    <section id="tech" className="clients section">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="tech.heading">{tx("tech.heading", "Technology")}</h2>
        <p data-i18n="tech.subheading">{tx("tech.subheading", "Platforms and tools we build with")}</p>
      </div>
      <div className="container" data-aos="fade-up">
        <div className="swiper init-swiper marquee-slider">
          <script type="application/json" className="swiper-config" dangerouslySetInnerHTML={{ __html: "\n            {\"loop\": true, \"speed\": 4000, \"autoplay\": {\"delay\": 0, \"disableOnInteraction\": false}, \"slidesPerView\": \"auto\", \"spaceBetween\": 40,\n              \"breakpoints\": {\"320\": {\"slidesPerView\": 2, \"spaceBetween\": 20}, \"480\": {\"slidesPerView\": 3, \"spaceBetween\": 30}, \"640\": {\"slidesPerView\": 4, \"spaceBetween\": 40}, \"992\": {\"slidesPerView\": 6, \"spaceBetween\": 50}}}\n          " }} />
          <div className="swiper-wrapper align-items-center">
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/linedev.png" className="img-fluid" alt="LINE Developers" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/Google-Cloud-Logo.png" className="img-fluid" alt="Google Cloud" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/Meta-Logo.png" className="img-fluid" alt="Meta" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/Cloudflare-Logo.wine.png" className="img-fluid" alt="Cloudflare" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/N8n-logo-new.svg.png" className="img-fluid" alt="n8n" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/Github-logo.png" className="img-fluid" alt="GitHub" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/linedev.png" className="img-fluid" alt="LINE Developers" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/Google-Cloud-Logo.png" className="img-fluid" alt="Google Cloud" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/Meta-Logo.png" className="img-fluid" alt="Meta" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/Cloudflare-Logo.wine.png" className="img-fluid" alt="Cloudflare" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/N8n-logo-new.svg.png" className="img-fluid" alt="n8n" loading="lazy" />
            </div>
            <div className="swiper-slide client-logo">
              <img src="/assets/img/client/Github-logo.png" className="img-fluid" alt="GitHub" loading="lazy" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
