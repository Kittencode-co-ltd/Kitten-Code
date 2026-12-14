'use client';
// A team member's profile page body: personal information, vision and the photo slider.
import { Fragment } from 'react';
import { I18nList, useI18n } from '../../../../_site/i18n';
import PortfolioWrapper from '../../../../_site/PortfolioWrapper';
import { member, VALUES } from '../../../../_site/team';

const slider = (delay: number) => JSON.stringify({
  loop: true, speed: 600, autoplay: { delay }, slidesPerView: 'auto',
  pagination: { el: '.swiper-pagination', type: 'bullets', clickable: true }
});

export default function Profile({ slug }: { slug: string }) {
  const { tx } = useI18n();
  const m = member(slug)!;
  const k = 'profiles.' + m.key;
  const label = (key: string, fb: string) => <strong data-i18n={'profile.' + key}>{tx('profile.' + key, fb)}</strong>;
  const value = m.value ? VALUES[m.value] : null;
  return (
    <main className="main">
      <div className="page-title dark-background" data-aos="fade" style={{ backgroundImage: "url(/assets/img/page-title-bg.webp)" }}>
        <div className="container position-relative">
          <h1><span data-i18n="profile.page_title">{tx("profile.page_title", "Personal Profile")}</span><span className="visually-hidden">{": " + m.fullName}</span></h1>
        </div>
      </div>
      <section id="portfolio-details" className="portfolio-details section">
        <div className="container" data-aos="fade-up" data-aos-delay="100">
          <div className="row gy-4">
            <div className="col-lg-4">
              <div className="portfolio-info" data-aos="fade-up" data-aos-delay="200">
                <h2 data-i18n="profile.personal_info">{tx("profile.personal_info", "Personal information")}</h2>
                {m.placeholder ? (
                  <ul>
                    <li>{label('name', 'Name')}{" : -"}</li>
                    <li>{label('degree', 'Degree')}{" : - "}</li>
                    <li>{label('tel', 'Tel')}{" : +66 00 000 0000"}</li>
                    <li>{label('email', 'E-mail')}{" : - "}</li>
                    <li>{label('skill', 'Skill')}{" : - "}</li>
                  </ul>
                ) : (
                  <ul>
                    <li>{label('name', 'Name')}{" : " + m.name}</li>
                    <li>
                      {label('degree', 'Degree')}
                      {m.degrees ? (
                        <I18nList as="ul" className="profile-sublist" k={k + '.degrees'}>{m.degrees.map((d) => <li key={d}>{d}</li>)}</I18nList>
                      ) : <>{" : "}<span data-i18n={k + '.degree'}>{tx(k + '.degree', m.degree || '')}</span></>}
                    </li>
                    <li>{label('tel', 'Tel')}{" : " + m.tel}</li>
                    <li>{label('email', 'E-mail')}{" : "}<a href={'mailto:' + m.email}>{m.email}</a></li>
                    {m.social ? (
                      <li>
                        {label('social', 'Social')}{" : "}
                        {m.social.map(([icon, href], i) => (
                          <Fragment key={href}>{i ? " " : null}<a href={href} className={icon === 'facebook' ? 'mx-2' : 'me-2'}><i className={'bi bi-' + icon}></i></a></Fragment>
                        ))}
                      </li>
                    ) : null}
                    {m.skills ? (
                      <li>{label('skill', 'Skill')}<I18nList as="ul" className="profile-sublist" k={k + '.skills'}>{m.skills.map((s) => <li key={s}>{s}</li>)}</I18nList></li>
                    ) : null}
                    {m.experience ? (
                      <li>{label('experience', 'Experience')}<I18nList as="ul" className="profile-sublist" k={k + '.experience'}>{m.experience.map((s) => <li key={s}>{s}</li>)}</I18nList></li>
                    ) : null}
                    {m.expert ? (
                      <li>
                        {label('registered_expert', 'Registered expert')}{" : "}<code>{m.expert.code}</code>{" "}
                        <span data-i18n={k + '.' + m.expert.key}>{tx(k + '.' + m.expert.key, m.expert.text)}</span>{" "}
                        <a href={m.expert.href} target="_blank" rel="noopener" aria-label={m.expert.label}><i className="bi bi-box-arrow-up-right" aria-hidden="true"></i></a>
                      </li>
                    ) : null}
                    {value ? (
                      <li className="profile-value">
                        {label('my_value', 'Value I live by')}{" : "}
                        <span className="profile-value-name"><b>{value[0]}</b>{value[1]}</span>{" "}
                        <small data-i18n={'values.' + m.value}>{tx('values.' + m.value, '')}</small>
                      </li>
                    ) : null}
                  </ul>
                )}
              </div>
              <div className="portfolio-description" data-aos="fade-up" data-aos-delay="300">
                <h2 data-i18n="profile.vision">{tx("profile.vision", "Vision")}</h2>
                {m.placeholder
                  ? <p className="text-justify">{" tell about your vision 50 word "}</p>
                  : <p className="text-justify" data-i18n={k + '.vision'}>{tx(k + '.vision', m.vision || '')}</p>}
              </div>
            </div>
            <div className="col-lg-8">
              <div className="portfolio-details-slider swiper init-swiper">
                <script type="application/json" className="swiper-config" dangerouslySetInnerHTML={{ __html: slider(m.sliderDelay || 5000) }} />
                <PortfolioWrapper className="swiper-wrapper align-items-center" data-portfolio-folder={m.placeholder ? '' : m.folder}>
                  {m.placeholder ? [0, 1, 2].map((i) => <div key={i} className="swiper-slide"><img src="https://placehold.co/1024x768" alt="" /></div>) : null}
                  {m.emptySlide ? <div className="swiper-slide"></div> : null}
                </PortfolioWrapper>
                <div className="swiper-pagination"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
