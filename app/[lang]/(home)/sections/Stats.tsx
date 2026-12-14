'use client';
// Home page: #stats section.
import { useEffect, useState } from 'react';
import { useI18n } from '../../../_site/i18n';

export default function Stats() {
  const { tx } = useI18n();
  // data-kc-since="2019" keeps a "years since" counter current without editing the page
  const [since, setSince] = useState('7');
  useEffect(() => { const y = new Date().getFullYear() - 2019; if (y > 0) setSince(String(y)); }, []);
  return (
    <section id="stats" className="stats section">
      <div className="container" data-aos="fade-up" data-aos-delay="100">
        <div className="row gy-4">
          <div className="col-lg-3 col-md-6">
            <div className="stats-item d-flex align-items-center w-100 h-100">
              <i className="bi bi-calendar2-check color-green flex-shrink-0"></i>
              <div>
                <span data-purecounter-start="0" data-purecounter-end={since} data-purecounter-duration="1" className="purecounter" data-kc-since="2019"></span>
                <p data-i18n="stats.years">{tx("stats.years", "Years on the digital journey (since 2019)")}</p>
              </div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="stats-item d-flex align-items-center w-100 h-100">
              <i className="bi bi-shield-check color-orange flex-shrink-0"></i>
              <div>
                <span data-purecounter-start="0" data-purecounter-end="4" data-purecounter-duration="1" className="purecounter"></span>
                <p data-i18n="stats.copyrights">{tx("stats.copyrights", "Registered software copyrights")}</p>
              </div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="stats-item d-flex align-items-center w-100 h-100">
              <i className="bi bi-award color-green flex-shrink-0"></i>
              <div>
                <span data-purecounter-start="0" data-purecounter-end="3" data-purecounter-duration="1" className="purecounter"></span>
                <p data-i18n="stats.programs">{tx("stats.programs", "National programmes & stages selected for")}</p>
              </div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="stats-item d-flex align-items-center w-100 h-100">
              <i className="bi bi-building-check color-pink flex-shrink-0"></i>
              <div>
                <span data-purecounter-start="0" data-purecounter-end="1" data-purecounter-duration="1" className="purecounter"></span>
                <p data-i18n="stats.capital">{tx("stats.capital", "Million baht registered capital")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
