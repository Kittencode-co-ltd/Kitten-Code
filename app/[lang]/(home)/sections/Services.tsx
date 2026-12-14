'use client';
// Home page: #services section.
import { Children, isValidElement, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { useHref, useI18n } from '../../../_site/i18n';
import { reduceMotion } from '../../../_site/dom';
import Image from 'next/image';
import imgServices1 from '../../../../assets/img/services-1.jpg';
import imgServices2 from '../../../../assets/img/services-2.jpg';
import imgServices3 from '../../../../assets/img/services-3.jpg';

// "Read more" opens the card's full description
function FeatMore({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className="feat-more" aria-expanded={open ? 'true' : 'false'}
      onClick={(e) => setOpen(!!e.currentTarget.closest('.feat-card')?.classList.toggle('open'))}>{children}</button>
  );
}

// show the first six tags, put the rest behind a "+N" chip
const KEEP = 6;
function FeatTags({ children }: { children: ReactNode }) {
  const [all, setAll] = useState(false);
  const items = Children.toArray(children);
  const extra = items.length - KEEP;
  if (extra <= 0) return <ul className="feat-tags">{items}</ul>;
  return (
    <ul className={'feat-tags' + (all ? ' show-all' : '')}>
      {items.map((li, i) => (i >= KEEP && isValidElement(li) ? <li key={li.key} {...(li as ReactElement<object>).props} className="is-extra" /> : li))}
      {all ? null : (
        <li style={{ '--t': KEEP }}>
          <button type="button" className="feat-tag-more" aria-label={'+' + extra} onClick={() => setAll(true)}>{'+' + extra}</button>
        </li>
      )}
    </ul>
  );
}

// the photo assembles from tiles that clear in a random order
function FeatTiles() {
  const [delays, setDelays] = useState<string[] | null>(null);
  useEffect(() => {
    if (!reduceMotion()) setDelays(Array.from({ length: 40 }, () => (Math.random() * 0.7).toFixed(2) + 's'));
  }, []);
  if (!delays) return null;
  return <div className="feat-tiles" aria-hidden="true">{delays.map((d, i) => <span key={i} style={{ '--d': d }}></span>)}</div>;
}

export default function Services() {
  const { tx, s } = useI18n();
  const h = useHref();
  return (
    <section id="services" className="services section">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="services.heading">{tx("services.heading", "Services")}</h2>
        <p data-i18n="services.featured_subheading">{tx("services.featured_subheading", "Featured Services")}</p>
      </div>
      <div className="container">
        <div className="row gy-4">
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="100">
            <article className="feat-card">
              <div className="feat-media">
                <Image src={imgServices1} alt={s("images.service_dev", "A cat in glasses and a KITTEN CODE hoodie writing code on a laptop")} data-i18n-alt="images.service_dev" sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 400px" />
                <div className="feat-cap">
                  <span className="feat-icon" aria-hidden="true"><i className="bi bi-braces"></i></span>
                  <h3 data-i18n="services.featured.development.title">{tx("services.featured.development.title", "Development")}</h3>
                </div>
                <FeatTiles />
              </div>
              <div className="feat-body">
                <p className="feat-desc" data-i18n="services.featured.development.description">{tx("services.featured.development.description", "We provide end-to-end software development services with a focus on hard coded solutions to ensure high performance, security, and flexibility. Our services include web and mobile application development (iOS and Android), chatbot development, ERP system implementation, system analysis and design, as well as data analytics with predictive modeling.")}</p>
                <FeatMore>
                  <span className="when-closed" data-i18n="services.read_more">{tx("services.read_more", "Read more")}</span>
                  <span className="when-open" data-i18n="services.read_less">{tx("services.read_less", "Show less")}</span>
                  {" "}
                  <i className="bi bi-chevron-down" aria-hidden="true"></i>
                </FeatMore>
                <FeatTags>
                  <li style={{ "--t": "0" }}>
                    <a href={h("/services/service-web-app")} data-i18n="services.list.web_app.title">{tx("services.list.web_app.title", "Web Application")}</a>
                  </li>
                  <li style={{ "--t": "1" }}>
                    <a href={h("/services/service-mobile-app")} data-i18n="services.list.mobile_app.title">{tx("services.list.mobile_app.title", "Mobile Application")}</a>
                  </li>
                  <li style={{ "--t": "2" }}>
                    <a href={h("/services/service-chatbot")} data-i18n="services.list.chatbot.title">{tx("services.list.chatbot.title", "Chatbot Development")}</a>
                  </li>
                  <li style={{ "--t": "3" }}>
                    <a href={h("/services/service-erp")} data-i18n="services.list.erp.title">{tx("services.list.erp.title", "ERP / CRM / POS System")}</a>
                  </li>
                  <li style={{ "--t": "4" }}>
                    <a href={h("/services/service-system-analysis")} data-i18n="services.list.system_analysis.title">{tx("services.list.system_analysis.title", "System Analysis")}</a>
                  </li>
                  <li style={{ "--t": "5" }}>
                    <a href={h("/services/service-data-analysis")} data-i18n="services.list.data_analysis.title">{tx("services.list.data_analysis.title", "Data Analysis & Prediction")}</a>
                  </li>
                  <li style={{ "--t": "6" }}>
                    <a href={h("/services/service-workshops")} data-i18n="services.list.workshops.title">{tx("services.list.workshops.title", "Workshops")}</a>
                  </li>
                </FeatTags>
              </div>
            </article>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="220">
            <article className="feat-card">
              <div className="feat-media">
                <Image src={imgServices2} alt={s("images.service_media", "Cats in KITTEN CODE hoodies filming, flying a drone, lighting and editing video")} data-i18n-alt="images.service_media" sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 400px" />
                <div className="feat-cap">
                  <span className="feat-icon" aria-hidden="true"><i className="bi bi-play-fill"></i></span>
                  <h3 data-i18n="services.featured.multimedia.title">{tx("services.featured.multimedia.title", "Multimedia")}</h3>
                </div>
                <FeatTiles />
              </div>
              <div className="feat-body">
                <p className="feat-desc" data-i18n="services.featured.multimedia.description">{tx("services.featured.multimedia.description", "We deliver end-to-end media production to strengthen your brand and marketing: filming, photography, promotional and corporate videos, commercials, motion graphics, social media content and online ad campaigns, with an emphasis on quality, creativity and audience engagement.")}</p>
                <FeatMore>
                  <span className="when-closed" data-i18n="services.read_more">{tx("services.read_more", "Read more")}</span>
                  <span className="when-open" data-i18n="services.read_less">{tx("services.read_less", "Show less")}</span>
                  {" "}
                  <i className="bi bi-chevron-down" aria-hidden="true"></i>
                </FeatMore>
                <FeatTags>
                  <li style={{ "--t": "0" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.production">{tx("services.media_tags.production", "Media production")}</a>
                  </li>
                  <li style={{ "--t": "1" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.filming">{tx("services.media_tags.filming", "Filming")}</a>
                  </li>
                  <li style={{ "--t": "2" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.photo">{tx("services.media_tags.photo", "Photography")}</a>
                  </li>
                  <li style={{ "--t": "3" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.promo">{tx("services.media_tags.promo", "Promo videos")}</a>
                  </li>
                  <li style={{ "--t": "4" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.ads">{tx("services.media_tags.ads", "Online ad campaigns")}</a>
                  </li>
                  <li style={{ "--t": "5" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.corporate">{tx("services.media_tags.corporate", "Corporate videos")}</a>
                  </li>
                  <li style={{ "--t": "6" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.motion">{tx("services.media_tags.motion", "Motion graphics")}</a>
                  </li>
                  <li style={{ "--t": "7" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.social">{tx("services.media_tags.social", "Social media content")}</a>
                  </li>
                  <li style={{ "--t": "8" }}>
                    <a href={h("/services/service-multimedia-production")} data-i18n="services.media_tags.post">{tx("services.media_tags.post", "Editing & post-production")}</a>
                  </li>
                  <li style={{ "--t": "9" }}>
                    <a href={h("/services/service-workshops")} data-i18n="services.list.workshops.title">{tx("services.list.workshops.title", "Workshops")}</a>
                  </li>
                </FeatTags>
              </div>
            </article>
          </div>
          <div className="col-lg-4 col-md-12" data-aos="fade-up" data-aos-delay="340">
            <article className="feat-card feat-wide">
              <div className="feat-media">
                <Image src={imgServices3} alt={s("images.service_consult", "A cat in a KITTEN CODE hoodie presenting a consulting and training session to a room of cats")} data-i18n-alt="images.service_consult" sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 400px" />
                <div className="feat-cap">
                  <span className="feat-icon" aria-hidden="true"><i className="bi bi-people"></i></span>
                  <h3 data-i18n="services.featured.consult.title">{tx("services.featured.consult.title", "Consult")}</h3>
                </div>
                <FeatTiles />
              </div>
              <div className="feat-body">
                <p className="feat-desc" data-i18n="services.featured.consult.description">{tx("services.featured.consult.description", "We provide business, technology and research consulting to help organisations grow and adapt to the digital era, from one-off advice to an ongoing role as your company's advisor. We also run AI training and hands-on workshops for organisations and schools, and plan system development around your long-term goals.")}</p>
                <FeatMore>
                  <span className="when-closed" data-i18n="services.read_more">{tx("services.read_more", "Read more")}</span>
                  <span className="when-open" data-i18n="services.read_less">{tx("services.read_less", "Show less")}</span>
                  {" "}
                  <i className="bi bi-chevron-down" aria-hidden="true"></i>
                </FeatMore>
                <FeatTags>
                  <li style={{ "--t": "0" }}>
                    <a href={h("/services/service-consult")} data-i18n="services.consult_tags.business">{tx("services.consult_tags.business", "Business consulting")}</a>
                  </li>
                  <li style={{ "--t": "1" }}>
                    <a href={h("/services/service-consult")} data-i18n="services.consult_tags.tech">{tx("services.consult_tags.tech", "Technology consulting")}</a>
                  </li>
                  <li style={{ "--t": "2" }}>
                    <a href={h("/services/service-consult")} data-i18n="services.consult_tags.research">{tx("services.consult_tags.research", "Research consulting")}</a>
                  </li>
                  <li style={{ "--t": "3" }}>
                    <a href={h("/services/service-consult")} data-i18n="services.consult_tags.retainer">{tx("services.consult_tags.retainer", "Company advisor (retainer)")}</a>
                  </li>
                  <li style={{ "--t": "4" }}>
                    <a href={h("/services/service-ai-training")} data-i18n="services.list.ai_training.title">{tx("services.list.ai_training.title", "AI Training")}</a>
                  </li>
                  <li style={{ "--t": "5" }}>
                    <a href={h("/services/service-workshops")} data-i18n="services.list.workshops.title">{tx("services.list.workshops.title", "Workshops")}</a>
                  </li>
                </FeatTags>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
