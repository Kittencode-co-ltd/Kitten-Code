#!/usr/bin/env python3
"""
KITTEN CODE — builds the live demo pages demo/<slug>.html from one template.

Each page: hero (answer-first lead), the interactive stage (guest phone + staff screen, or one
wide screen), the "Try these" missions, features, who it fits, FAQ and the email call to action.
The static text is the English from assets/i18n/en.json (demo.<key>.*); i18n.js swaps languages.
The demo itself is drawn by assets/js/demo/<script>.js on top of assets/js/demo/kit.js.

Run order after editing strings:  python3 scripts/demo_i18n.py && python3 scripts/demo_pages.py && python3 scripts/seo.py
(demo/qr-ordering.html, the first prototype, is hand-written and not touched here.)
"""
import html
import json
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent

# slug, i18n key, tags, layout (pair = phone + staff screen, wide = one screen), phone icon, console icon, related service
PAGES = [
    ("ticketing", "ticket", ["Booking", "POS"], "pair", "bi-phone", "bi-upc-scan", ("service-web-app.html", "services.list.web_app.title", "Web Application")),
    ("event-agency", "event", ["CRM", "ERP"], "pair", "bi-envelope-paper", "bi-kanban", ("service-erp.html", "services.list.erp.title", "ERP / CRM / POS System")),
    ("factory", "factory", ["ERP", "HRM", "POS"], "pair", "bi-person-badge", "bi-buildings", ("service-erp.html", "services.list.erp.title", "ERP / CRM / POS System")),
    ("e-tax", "etax", ["ERP"], "wide", None, "bi-receipt", ("service-erp.html", "services.list.erp.title", "ERP / CRM / POS System")),
    ("ai-agent", "agent", ["AI", "CRM"], "pair", "bi-chat-dots", "bi-cpu", ("service-chatbot.html", "services.list.chatbot.title", "Chatbot Development")),
    ("clinic-booking", "clinic", ["Booking", "CRM"], "pair", "bi-phone", "bi-calendar3-week", ("service-web-app.html", "services.list.web_app.title", "Web Application")),
    ("sales-dashboard", "bi", ["AI", "ERP"], "wide", None, "bi-graph-up-arrow", ("service-data-analysis.html", "services.list.data_analysis.title", "Data Analysis &amp; Prediction")),
    ("project-estimator", "est", ["CRM"], "wide", None, "bi-calculator", ("service-system-analysis.html", "services.list.system_analysis.title", "System Analysis")),
    ("repair-tracking", "repair", ["CRM", "ERP"], "pair", "bi-phone", "bi-tools", ("service-phone-repair.html", "services.list.phone_repair.title", "Phone Repair")),
    ("workshop-certificate", "train", ["Booking", "CRM"], "pair", "bi-phone", "bi-award", ("service-workshops.html", "services.list.workshops.title", "Workshops")),
    ("iot-dashboard", "iot", ["IoT"], "wide", None, "bi-broadcast", ("service-rnd.html", "services.list.rnd.title", "Research &amp; Development")),
    ("dorm-management", "dorm", ["ERP", "CRM"], "pair", "bi-line", "bi-house-door", ("service-web-app.html", "services.list.web_app.title", "Web Application")),
    ("pc-builder", "pc", ["POS"], "wide", None, "bi-pc-display", ("service-pc-build.html", "services.list.pc_build.title", "Custom PC Building")),
    ("video-review", "video", ["CRM"], "wide", None, "bi-camera-reels", ("service-multimedia-production.html", "services.list.multimedia_production.title", "Multimedia &amp; Production")),
    ("delivery-tracking", "deliv", ["POS", "CRM"], "pair", "bi-phone", "bi-scooter", ("service-mobile-app.html", "services.list.mobile_app.title", "Mobile Application")),
    ("warehouse-wms", "wms", ["ERP"], "wide", None, "bi-upc-scan", ("service-erp.html", "services.list.erp.title", "ERP / CRM / POS System")),
    ("fitness-membership", "fit", ["CRM", "Booking"], "pair", "bi-phone", "bi-person-badge", ("service-mobile-app.html", "services.list.mobile_app.title", "Mobile Application")),
    ("online-course", "course", ["AI", "Booking"], "pair", "bi-phone", "bi-mortarboard", ("service-ai-training.html", "services.list.ai_training.title", "AI Training")),
    ("requirements-workflow", "req", ["ERP"], "wide", None, "bi-diagram-3", ("service-system-analysis.html", "services.list.system_analysis.title", "System Analysis")),
    ("online-shop", "shop", ["POS", "ERP"], "pair", "bi-phone", "bi-shop", ("service-web-app.html", "services.list.web_app.title", "Web Application")),
    ("hr-payroll", "hr", ["HRM", "ERP"], "pair", "bi-phone", "bi-person-workspace", ("service-erp.html", "services.list.erp.title", "ERP / CRM / POS System")),
    ("hotel-booking", "hotel", ["Booking", "POS"], "pair", "bi-phone", "bi-door-open", ("service-web-app.html", "services.list.web_app.title", "Web Application")),
    ("school-system", "school", ["CRM", "Booking"], "pair", "bi-phone", "bi-backpack2", ("service-web-app.html", "services.list.web_app.title", "Web Application")),
    ("crm-pipeline", "crm", ["CRM"], "wide", None, "bi-kanban", ("service-erp.html", "services.list.erp.title", "ERP / CRM / POS System")),
]

MAIL = "kittencode.co.ltd@gmail.com"


def esc(s):
    return html.escape(str(s), quote=True)


def page(slug, key, tags, layout, phone_icon, console_icon, related, en, common):
    d = en[key]
    item = en["items"][key]
    subject = quote(f"Interested: {item['title']}", safe="")
    mailto = f"mailto:{MAIL}?subject={subject}"
    n_missions = len([k for k in d if k.startswith("m") and k[1:].isdigit()])
    missions = "\n".join(
        f'            <li data-m="{i}"><span class="qd-tick" aria-hidden="true"><i class="bi bi-check-lg"></i></span>'
        f'<span data-i18n="demo.{key}.m{i}">{esc(d[f"m{i}"])}</span></li>' for i in range(1, n_missions + 1))
    tags_html = "".join(f"<span>{esc(t)}</span>" for t in tags)
    features = "\n".join(f'              <li><i class="bi bi-check2" aria-hidden="true"></i> {esc(f)}</li>' for f in d["features"])
    fits = "\n".join(f"              <li>{esc(f)}</li>" for f in d["fits"])
    faq = "\n".join(
        f'            <details class="demo-qa"{" open" if i == 1 else ""}><summary data-i18n="demo.{key}.faq_q{i}">{esc(d[f"faq_q{i}"])}</summary>'
        f'<p data-i18n="demo.{key}.faq_a{i}">{esc(d[f"faq_a{i}"])}</p></details>' for i in range(1, 5))

    if layout == "pair":
        stage = f'''        <div class="qd-switch" role="tablist" data-demo-switch>
          <button type="button" role="tab" aria-selected="true" data-side="phone"><i class="bi {phone_icon}" aria-hidden="true"></i> <span data-i18n="demo.{key}.phone_label">{esc(d["phone_label"])}</span></button>
          <button type="button" role="tab" aria-selected="false" data-side="staff"><i class="bi {console_icon}" aria-hidden="true"></i> <span data-i18n="demo.{key}.console">{esc(d["console"])}</span></button>
        </div>

        <div class="qd-stage" data-side="phone">
          <div class="qd-side">
            <p class="qd-label"><i class="bi {phone_icon}" aria-hidden="true"></i> <span data-i18n="demo.{key}.phone_label">{esc(d["phone_label"])}</span></p>
            <div class="qd-phone">
              <div class="qd-app" data-demo-phone aria-live="polite"></div>
            </div>
          </div>
          <div class="qd-side qd-side-wide">
            <p class="qd-label"><i class="bi {console_icon}" aria-hidden="true"></i> <span data-i18n="demo.{key}.console">{esc(d["console"])}</span></p>
            <div class="qd-console" data-demo-console></div>
          </div>
        </div>'''
    else:
        stage = f'''        <div class="qd-stage is-wide">
          <div class="qd-side qd-side-wide">
            <p class="qd-label"><i class="bi {console_icon}" aria-hidden="true"></i> <span data-i18n="demo.{key}.console">{esc(d["console"])}</span></p>
            <div class="qd-console dk-wide" data-demo-console></div>
          </div>
        </div>'''

    rel_href, rel_key, rel_name = related
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0" name="viewport">
  <title>{esc(d["title"])} — KITTEN CODE</title>
  <link href="../assets/img/favicon.png" rel="icon">
  <link href="../assets/img/apple-touch-icon.png" rel="apple-touch-icon">
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link href="https://fonts.gstatic.com" rel="preconnect" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;700&family=Raleway:wght@400;600;700&family=Inter:wght@400;600;700&family=Prompt:wght@400;500;700&display=swap" rel="stylesheet">
  <link href="../assets/vendor/bootstrap/css/bootstrap.min.css" rel="stylesheet">
  <link href="../assets/vendor/bootstrap-icons/bootstrap-icons.css" rel="stylesheet">
  <link href="../assets/vendor/aos/aos.css" rel="stylesheet">
  <link href="../assets/css/main.css" rel="stylesheet">
  <link href="../assets/css/demo.css" rel="stylesheet">
  <script>
    (function () {{
      var t = localStorage.getItem('kittencode-theme') || 'light';
      document.documentElement.setAttribute('data-theme', t);
    }})();
  </script>
</head>

<body class="demo-page service-details-page i18n-loading" data-i18n-title="demo.{key}.title">

  <div data-kc-header data-active="services"></div>

  <main class="main">

    <section class="demo-hero demo-hero-sm">
      <div class="container">
        <nav class="breadcrumbs svc-crumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="../index.html" data-i18n="nav.home">Home</a></li>
            <li><a href="index.html" data-i18n="demo.hub.title">Live demos</a></li>
            <li class="current" data-i18n="demo.items.{key}.title">{esc(item["title"])}</li>
          </ol>
        </nav>
        <p class="demo-tags">{tags_html}</p>
        <h1 class="demo-h1" data-i18n="demo.{key}.h1">{esc(d["h1"])}</h1>
        <p class="demo-lead" data-i18n="demo.{key}.lead">{esc(d["lead"])}</p>
        <div class="svc-ctas">
          <a class="btn-kc" href="#try"><i class="bi bi-play-fill" aria-hidden="true"></i> <span data-i18n="demo.common.start">{esc(common["start"])}</span></a>
          <a class="svc-cta-link" href="{mailto}"><span data-i18n="demo.common.want">{esc(common["want"])}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
        </div>
      </div>
    </section>

    <section id="try" class="qd section" data-demo="{key}">
      <div class="container">
        <div class="qd-bar">
          <p class="qd-note"><i class="bi bi-info-circle" aria-hidden="true"></i> <span data-i18n="demo.common.sample_note">{esc(common["sample_note"])}</span></p>
          <button type="button" class="qd-reset" data-demo-reset><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> <span data-i18n="demo.common.reset">{esc(common["reset"])}</span></button>
        </div>

        <div class="qd-missions-wrap">
          <p class="demo-kicker" data-i18n="demo.common.missions">{esc(common["missions"])}</p>
          <ol class="qd-missions" data-demo-missions style="--n:{n_missions}">
{missions}
          </ol>
        </div>

{stage}

        <div class="qd-done" data-demo-done hidden>
          <div>
            <h2 data-i18n="demo.common.done_title">{esc(common["done_title"])}</h2>
            <p data-i18n="demo.common.done_text">{esc(common["done_text"])}</p>
          </div>
          <a class="btn-kc" href="{mailto}"><i class="bi bi-envelope" aria-hidden="true"></i> <span data-i18n="demo.common.want">{esc(common["want"])}</span></a>
        </div>
      </div>
    </section>

    <section class="demo-info section">
      <div class="container">
        <div class="row gy-5">
          <div class="col-lg-7">
            <p class="demo-kicker" data-i18n="demo.common.features">{esc(common["features"])}</p>
            <ul class="svc-features demo-features" data-i18n-list="demo.{key}.features" data-i18n-icon="bi-check2">
{features}
            </ul>
          </div>
          <div class="col-lg-5">
            <p class="demo-kicker" data-i18n="demo.common.fits">{esc(common["fits"])}</p>
            <ul class="demo-fits" data-i18n-list="demo.{key}.fits">
{fits}
            </ul>
            <p class="demo-related"><a href="../services/{rel_href}"><span data-i18n="{rel_key}">{rel_name}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i></a></p>
          </div>
        </div>
      </div>
    </section>

    <section class="demo-faq section">
      <div class="container">
        <div class="row gy-4">
          <div class="col-lg-4">
            <p class="demo-kicker" data-i18n="demo.common.faq">{esc(common["faq"])}</p>
          </div>
          <div class="col-lg-8">
{faq}
          </div>
        </div>

        <div class="svc-cta-card demo-cta">
          <div>
            <h2 data-i18n="demo.common.want">{esc(common["want"])}</h2>
            <p data-i18n="demo.common.want_desc">{esc(common["want_desc"])}</p>
          </div>
          <a class="btn-kc" href="{mailto}"><i class="bi bi-envelope" aria-hidden="true"></i> <span data-i18n="mail.kicker">Email us</span></a>
        </div>
        <p class="demo-back"><a href="index.html"><i class="bi bi-arrow-left" aria-hidden="true"></i> <span data-i18n="demo.common.all_demos">{esc(common["all_demos"])}</span></a></p>
      </div>
    </section>

  </main>

  <div data-kc-footer></div>

  <script src="../assets/vendor/bootstrap/js/bootstrap.bundle.min.js" defer></script>
  <script src="../assets/vendor/aos/aos.js" defer></script>
  <script src="../assets/js/core/layout.js" defer></script>
  <script src="../assets/js/core/mail.js" defer></script>
  <script src="../assets/js/core/main.js" defer></script>
  <script src="../assets/js/core/theme.js" defer></script>
  <script src="../assets/js/core/i18n.js" defer></script>
  <script src="../assets/js/demo/kit.js" defer></script>
  <script src="../assets/js/demo/{slug}.js" defer></script>
</body>
</html>
'''


def main():
    en = json.loads((ROOT / "assets/i18n/en.json").read_text(encoding="utf-8"))["demo"]
    built = []
    for slug, key, tags, layout, pi, ci, rel in PAGES:
        if key not in en:
            continue  # strings not written yet
        (ROOT / "demo" / f"{slug}.html").write_text(page(slug, key, tags, layout, pi, ci, rel, en, en["common"]), encoding="utf-8")
        built.append(slug)
    print("built demo pages:", ", ".join(built) or "none")


if __name__ == "__main__":
    main()
