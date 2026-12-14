'use client';
// Home page: #services-2 section.
import { useHref, useI18n } from '../../../_site/i18n';

export default function ServicesCheck() {
  const { tx } = useI18n();
  const h = useHref();
  return (
    <section id="services-2" className="services-2 section light-background">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="services.heading">{tx("services.heading", "Services")}</h2>
        <p data-i18n="services.check_subheading">{tx("services.check_subheading", "CHECK OUR SERVICES")}</p>
      </div>
      <div className="container">
        <div className="row gy-4 svc-grid">
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="60">
            <a href={h("/services/service-web-app")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-display"></i></span>
              <h3 className="svc-title" data-i18n="services.list.web_app.title">{tx("services.list.web_app.title", "Web Application")}</h3>
              <p className="svc-desc" data-i18n="services.list.web_app.description">{tx("services.list.web_app.description", "We develop custom web applications with a strong focus on hard coded solutions to ensure high performance, stability, and flexibility, while supporting future scalability.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>8</b>
                {" "}
                <span data-i18n="services.detail.demo_n">{tx("services.detail.demo_n", "sample systems to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="140">
            <a href={h("/services/service-mobile-app")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-phone"></i></span>
              <h3 className="svc-title" data-i18n="services.list.mobile_app.title">{tx("services.list.mobile_app.title", "Mobile Application")}</h3>
              <p className="svc-desc" data-i18n="services.list.mobile_app.description">{tx("services.list.mobile_app.description", "We build iOS and Android mobile applications using hard coded development approaches to maximize performance, responsiveness, and the ability to meet specific business requirements.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>5</b>
                {" "}
                <span data-i18n="services.detail.demo_n">{tx("services.detail.demo_n", "sample systems to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="220">
            <a href={h("/services/service-chatbot")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-robot"></i></span>
              <h3 className="svc-title" data-i18n="services.list.chatbot.title">{tx("services.list.chatbot.title", "Chatbot Development")}</h3>
              <p className="svc-desc" data-i18n="services.list.chatbot.description">{tx("services.list.chatbot.description", "We design and develop intelligent chatbots for websites, social media, and various platforms to enhance customer service efficiency and automate business processes.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>1</b>
                {" "}
                <span data-i18n="services.detail.demo_one">{tx("services.detail.demo_one", "sample system to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="60">
            <a href={h("/services/service-ai-training")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-mortarboard"></i></span>
              <h3 className="svc-title" data-i18n="services.list.ai_training.title">{tx("services.list.ai_training.title", "AI Training")}</h3>
              <p className="svc-desc" data-i18n="services.list.ai_training.description">{tx("services.list.ai_training.description", "We provide AI training programs and seminars for organizations and educational institutions, covering fundamentals, industry trends, and practical applications.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>3</b>
                {" "}
                <span data-i18n="services.detail.demo_n">{tx("services.detail.demo_n", "sample systems to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="140">
            <a href={h("/services/service-erp")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-cpu"></i></span>
              <h3 className="svc-title" data-i18n="services.list.erp.title">{tx("services.list.erp.title", "ERP / CRM / POS System")}</h3>
              <p className="svc-desc" data-i18n="services.list.erp.description">{tx("services.list.erp.description", "We develop and customize ERP, CRM, and POS systems to manage organizational resources comprehensively, strengthen customer relationships, and optimize point-of-sale operations — improving efficiency, reducing redundancy, and supporting better business decision-making.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>7</b>
                {" "}
                <span data-i18n="services.detail.demo_n">{tx("services.detail.demo_n", "sample systems to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="220">
            <a href={h("/services/service-system-analysis")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-diagram-3"></i></span>
              <h3 className="svc-title" data-i18n="services.list.system_analysis.title">{tx("services.list.system_analysis.title", "System Analysis")}</h3>
              <p className="svc-desc" data-i18n="services.list.system_analysis.description">{tx("services.list.system_analysis.description", "We analyze and design systems aligned with business processes, creating clear structures that reduce complexity and improve operational efficiency.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>3</b>
                {" "}
                <span data-i18n="services.detail.demo_n">{tx("services.detail.demo_n", "sample systems to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="60">
            <a href={h("/services/service-data-analysis")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-graph-up-arrow"></i></span>
              <h3 className="svc-title" data-i18n="services.list.data_analysis.title">{tx("services.list.data_analysis.title", "Data Analysis & Prediction")}</h3>
              <p className="svc-desc" data-i18n="services.list.data_analysis.description">{tx("services.list.data_analysis.description", "We perform in depth data analysis and develop predictive models to support accurate and data-driven business decisions.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>3</b>
                {" "}
                <span data-i18n="services.detail.demo_n">{tx("services.detail.demo_n", "sample systems to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="140">
            <a href={h("/services/service-multimedia-production")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-film"></i></span>
              <h3 className="svc-title" data-i18n="services.list.multimedia_production.title">{tx("services.list.multimedia_production.title", "Multimedia & Production")}</h3>
              <p className="svc-desc" data-i18n="services.list.multimedia_production.description">{tx("services.list.multimedia_production.description", "We produce media end to end, from planning and filming to photography, editing and running online ads, to tell your brand's story through clear and engaging visual content.")}</p>
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="220">
            <a href={h("/services/service-consult")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-people"></i></span>
              <h3 className="svc-title" data-i18n="services.list.consult.title">{tx("services.list.consult.title", "Consult")}</h3>
              <p className="svc-desc" data-i18n="services.list.consult.description">{tx("services.list.consult.description", "We advise on business, technology and research, from a one-off session to an ongoing role as your company's advisor, including AI integration strategy, to strengthen your organisation's capability and competitiveness.")}</p>
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="60">
            <a href={h("/services/service-workshops")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-easel"></i></span>
              <h3 className="svc-title" data-i18n="services.list.workshops.title">{tx("services.list.workshops.title", "Workshops")}</h3>
              <p className="svc-desc" data-i18n="services.list.workshops.description">{tx("services.list.workshops.description", "We provide workshops across all our services, taking you from start to smart. Boost your digital presence through professional.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>2</b>
                {" "}
                <span data-i18n="services.detail.demo_n">{tx("services.detail.demo_n", "sample systems to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="140">
            <a href={h("/services/service-rnd")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-lightbulb"></i></span>
              <h3 className="svc-title" data-i18n="services.list.rnd.title">{tx("services.list.rnd.title", "Research & Development")}</h3>
              <p className="svc-desc" data-i18n="services.list.rnd.description">{tx("services.list.rnd.description", "We apply advanced food science and formulation expertise to craft recipes that ensure quality and stability for food, drinks, and bakery products.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>1</b>
                {" "}
                <span data-i18n="services.detail.demo_one">{tx("services.detail.demo_one", "sample system to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="60">
            <a href={h("/services/service-pc-build")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-pc-display"></i></span>
              <h3 className="svc-title" data-i18n="services.list.pc_build.title">{tx("services.list.pc_build.title", "Custom PC Building")}</h3>
              <p className="svc-desc" data-i18n="services.list.pc_build.description">{tx("services.list.pc_build.description", "We spec and assemble desktop computers to fit your work and budget, from office machines to workstations for design, video and AI, and test them before handover.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>1</b>
                {" "}
                <span data-i18n="services.detail.demo_one">{tx("services.detail.demo_one", "sample system to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="140">
            <a href={h("/services/service-phone-repair")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-phone-vibrate"></i></span>
              <h3 className="svc-title" data-i18n="services.list.phone_repair.title">{tx("services.list.phone_repair.title", "Phone Repair")}</h3>
              <p className="svc-desc" data-i18n="services.list.phone_repair.description">{tx("services.list.phone_repair.description", "We diagnose and repair smartphones, from screens and batteries to charging ports and software problems, and tell you the cost before we start.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>1</b>
                {" "}
                <span data-i18n="services.detail.demo_one">{tx("services.detail.demo_one", "sample system to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="220">
            <a href={h("/services/service-pc-repair")} className="svc-card">
              {" "}
              <span className="svc-icon"><i className="bi bi-tools"></i></span>
              <h3 className="svc-title" data-i18n="services.list.pc_repair.title">{tx("services.list.pc_repair.title", "Computer Repair")}</h3>
              <p className="svc-desc" data-i18n="services.list.pc_repair.description">{tx("services.list.pc_repair.description", "We fix desktop and laptop problems, from hardware faults and slowdowns to viruses and moving your data, and explain the fix in plain language.")}</p>
              <span className="svc-demo-n">
                <i className="bi bi-play-circle" aria-hidden="true"></i>
                {" "}
                <b>1</b>
                {" "}
                <span data-i18n="services.detail.demo_one">{tx("services.detail.demo_one", "sample system to try")}</span>
              </span>
              {" "}
              <span className="svc-foot">
                {" "}
                <span className="svc-ask" data-i18n="services.detail.card_cta">{tx("services.detail.card_cta", "Talk to us about this")}</span>
                {" "}
                <span className="svc-go" aria-hidden="true"><i className="bi bi-arrow-right"></i></span>
                {" "}
              </span>
              {" "}
            </a>
          </div>
          <div className="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="220">
            <a href={h("/services")} className="svc-card svc-cta">
              {" "}
              <span className="svc-icon"><i className="bi bi-grid-3x3-gap"></i></span>
              <h3 className="svc-title" data-i18n="services.cta_all.title">{tx("services.cta_all.title", "See all our services in detail")}</h3>
              <p className="svc-desc" data-i18n="services.cta_all.text">{tx("services.cta_all.text", "Compare every service, what's included and the starting price on one page.")}</p>
              <span className="btn-kc svc-cta-btn">
                <span data-i18n="services.cta_all.btn">{tx("services.cta_all.btn", "View all services")}</span>
                {" "}
                <i className="bi bi-arrow-right"></i>
              </span>
              {" "}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
