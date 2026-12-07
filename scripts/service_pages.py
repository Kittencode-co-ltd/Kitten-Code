#!/usr/bin/env python3
"""
KITTEN CODE — rebuild the <main> of every service page from one template.

Each services/service-*.html keeps its own <head> (scripts/seo.py writes it), header and
footer placeholders, and noscript links; only the part between <main class="main ..."> and
</main> is replaced. Text comes from assets/i18n/<lang>.json (services.list.<key>.*,
services.detail.*, process.s1..s5), so the English here is only the no-JS fallback.

Usage:  python3 scripts/service_pages.py      (then run scripts/seo.py as usual)
"""
import html
import json
import re
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EN = json.loads((ROOT / "assets/i18n/en.json").read_text(encoding="utf-8"))
MAIL = "kittencode.co.ltd@gmail.com"

# slug, i18n key, icon (same set as the home page and the chat), photo, photo alt key
SERVICES = [
    ("web-app", "web_app", "bi-display", "services/web-app.webp", "images.svc.web_app"),
    ("mobile-app", "mobile_app", "bi-phone", "services/mobile-app.webp", "images.svc.mobile_app"),
    ("chatbot", "chatbot", "bi-robot", "services/chatbot.webp", "images.svc.chatbot"),
    ("ai-training", "ai_training", "bi-mortarboard", "services/ai-training.webp", "images.svc.ai_training"),
    ("erp", "erp", "bi-cpu", "services/erp.webp", "images.svc.erp"),
    ("system-analysis", "system_analysis", "bi-diagram-3", "services/system-analysis.webp", "images.svc.system_analysis"),
    ("data-analysis", "data_analysis", "bi-graph-up-arrow", "services/data-analysis.webp", "images.svc.data_analysis"),
    ("multimedia-production", "multimedia_production", "bi-film", "services/multimedia-production.webp", "images.svc.multimedia_production"),
    ("consult", "consult", "bi-people", "services/consult.webp", "images.svc.consult"),
    ("workshops", "workshops", "bi-easel", "services/workshops.webp", "images.svc.workshops"),
    ("rnd", "rnd", "bi-lightbulb", "services/rnd.webp", "images.svc.rnd"),
    ("pc-build", "pc_build", "bi-pc-display", "services/pc-build.webp", "images.svc.pc_build"),
    ("phone-repair", "phone_repair", "bi-phone-vibrate", "services/phone-repair.webp", "images.svc.phone_repair"),
    ("pc-repair", "pc_repair", "bi-tools", "services/pc-repair.webp", "images.svc.pc_repair"),
]


# Live demos (demo/*.html) shown on each service page, by demo key; order = order on the page
SERVICE_DEMOS = {
    "web-app": ["shop", "hotel", "school", "ticket", "clinic", "event", "dorm", "est"],
    "mobile-app": ["qr", "deliv", "fit", "shop", "ticket"],
    "chatbot": ["agent"],
    "ai-training": ["course", "train", "agent"],
    "erp": ["crm", "hr", "factory", "etax", "wms", "qr", "bi"],
    "system-analysis": ["req", "est", "factory"],
    "data-analysis": ["bi", "iot", "crm"],
    "multimedia-production": [],
    "consult": [],
    "workshops": ["course", "train"],
    "rnd": ["iot"],
    "pc-build": ["pc"],
    "phone-repair": ["repair"],
    "pc-repair": ["repair"],
}


# photo sizes: most are 1448x1086 (4:3); these are 1672x941 (16:9)
WIDE = {"pc-repair", "multimedia-production", "workshops", "phone-repair", "rnd"}
WIDE_W, WIDE_H = 1672, 941


def demo_index():
    """key -> (slug, icon) from the site search list in assets/js/core/extras.js."""
    src = (ROOT / "assets/js/core/extras.js").read_text(encoding="utf-8")
    return {k: (slug, icon) for k, slug, icon in re.findall(r"\['([a-z]+)', '([a-z-]+)', '(bi-[a-z0-9-]+)'", src)}


def demos_html(slug):
    keys = SERVICE_DEMOS.get(slug) or []
    if not keys:
        return ""
    idx = demo_index()
    cards = "\n".join(
        f'''                <a class="svc-demo" href="../demo/{idx[k][0]}.html">
                  <span class="svc-demo-ic"><i class="bi {idx[k][1]}" aria-hidden="true"></i></span>
                  <span class="svc-demo-txt"><b data-i18n="demo.items.{k}.title">{esc(t(f"demo.items.{k}.title"))}</b><small data-i18n="demo.items.{k}.desc">{esc(t(f"demo.items.{k}.desc"))}</small></span>
                  <span class="svc-demo-go"><span data-i18n="demo.common.try">{esc(t("demo.common.try"))}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
                </a>''' for k in keys)
    return f'''
            <div class="svc-block svc-demos" id="svc-demos">
              <p class="svc-kicker" data-i18n="services.detail.demos">{esc(t("services.detail.demos"))}</p>
              <p class="svc-demos-desc" data-i18n="services.detail.demos_desc">{esc(t("services.detail.demos_desc"))}</p>
              <div class="svc-demo-grid">
{cards}
              </div>
            </div>
'''


def t(path):
    v = EN
    for k in path.split("."):
        v = v[k]
    return v


def esc(s):
    return html.escape(s, quote=True)


def main_html(slug, key, icon, img, alt_key):
    L = f"services.list.{key}"
    title = t(f"{L}.title")
    ACTIVE = ' class="active" aria-current="page"'
    nav_rows = []
    for s_, k_, ic_, _i, _a in SERVICES:
        cur = ACTIVE if s_ == slug else ""
        name = esc(t(f"services.list.{k_}.title"))
        nav_rows.append(f'              <a href="service-{s_}.html"{cur}><i class="bi {ic_}" aria-hidden="true"></i>'
                        f'<span data-i18n="services.list.{k_}.title">{name}</span></a>')
    nav = "\n".join(nav_rows)
    feats = "\n".join(f'              <li><i class="bi bi-check2" aria-hidden="true"></i> {esc(f)}</li>' for f in t(f"{L}.features"))
    steps = "\n".join(
        f'''              <li style="--i:{n - 1}">
                <span class="svc-step-dot" aria-hidden="true"></span>
                <h3 data-i18n="process.s{n}.title">{esc(t(f"process.s{n}.title"))}</h3>
                <p data-i18n="process.s{n}.desc">{esc(t(f"process.s{n}.desc"))}</p>
              </li>''' for n in range(1, 6))
    subject = urllib.parse.quote(f"Project inquiry: {title}")
    return f'''  <main class="main svc-page">

    <!-- Service hero (generated by scripts/service_pages.py) -->
    <section class="svc-hero">
      <div class="container">
        <nav class="breadcrumbs svc-crumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="../index.html" data-i18n="nav.home">Home</a></li>
            <li><a href="index.html" data-i18n="nav.services">Services</a></li>
            <li class="current" data-i18n="{L}.title">{esc(title)}</li>
          </ol>
        </nav>
        <div class="row align-items-center gy-5">
          <div class="col-lg-6 svc-hero-text">
            <span class="svc-badge"><i class="bi {icon}" aria-hidden="true"></i></span>
            <h1 data-i18n="{L}.title">{esc(title)}</h1>
            <p class="svc-lead" data-i18n="{L}.description">{esc(t(f"{L}.description"))}</p>
            <p class="svc-price" data-i18n="{L}.price">{esc(t(f"{L}.price"))}</p>
            <div class="svc-ctas">
              <a class="btn-kc svc-cta-main" href="mailto:{MAIL}?subject={subject}"><i class="bi bi-envelope" aria-hidden="true"></i> <span data-i18n="services.detail.contact_cta">{esc(t("services.detail.contact_cta"))}</span></a>
              <a class="svc-cta-link" href="#svc-offer"><span data-i18n="services.detail.what_we_offer">{esc(t("services.detail.what_we_offer"))}</span> <i class="bi bi-arrow-down" aria-hidden="true"></i></a>
            </div>
          </div>
          <div class="col-lg-6">
            <figure class="svc-hero-img">
              <img src="../assets/img/{img}" alt="{esc(t(alt_key))}" data-i18n-alt="{alt_key}" width="{WIDE_W if slug in WIDE else 1448}" height="{WIDE_H if slug in WIDE else 1086}">
            </figure>
          </div>
        </div>
      </div>
    </section>

    <!-- What we offer, how we work, all services -->
    <section id="svc-offer" class="svc-body section">
      <div class="container">
        <div class="row gy-5">

          <div class="col-lg-8 order-lg-2">
            <div class="svc-block">
              <p class="svc-kicker" data-i18n="services.detail.what_we_offer">{esc(t("services.detail.what_we_offer"))}</p>
              <ul class="svc-features" data-i18n-list="{L}.features" data-i18n-icon="bi-check2">
{feats}
              </ul>
            </div>
{demos_html(slug)}
            <div class="svc-block">
              <p class="svc-kicker" data-i18n="process.heading">{esc(t("process.heading"))}</p>
              <ol class="svc-steps">
{steps}
              </ol>
            </div>

            <div class="svc-cta-card">
              <div>
                <h2 data-i18n="services.detail.ready">{esc(t("services.detail.ready"))}</h2>
                <p data-i18n="services.detail.contact_cta_desc">{esc(t("services.detail.contact_cta_desc"))}</p>
              </div>
              <a class="btn-kc" href="mailto:{MAIL}?subject={subject}"><i class="bi bi-envelope" aria-hidden="true"></i> <span data-i18n="services.detail.contact_cta">{esc(t("services.detail.contact_cta"))}</span></a>
            </div>
          </div>

          <aside class="col-lg-4 order-lg-1">
            <nav class="svc-nav" aria-label="Services">
              <p class="svc-kicker" data-i18n="services.detail.nav_label">{esc(t("services.detail.nav_label"))}</p>
              <div class="svc-nav-list">
{nav}
              </div>
            </nav>
          </aside>

        </div>
      </div>
    </section>

  </main>'''


def overview_html():
    """services/index.html: every service on one page, each row linking to its detail page."""
    rows = []
    for slug, key, icon, img, alt_key in SERVICES:
        L = f"services.list.{key}"
        feats = "".join(f'<li>{esc(f)}</li>' for f in t(f"{L}.features"))
        n = len(SERVICE_DEMOS.get(slug) or [])
        demo = ""
        if n:
            k = "demo_one" if n == 1 else "demo_n"
            demo = (f'<span class="svc-row-demo"><i class="bi bi-play-circle" aria-hidden="true"></i> <b>{n}</b> '
                    f'<span data-i18n="services.detail.{k}">{esc(t("services.detail." + k))}</span></span>')
        rows.append(f'''          <li class="svc-row" id="{slug}">
            <a class="svc-row-img" href="service-{slug}.html" tabindex="-1" aria-hidden="true"><img src="../assets/img/{img}" alt="" loading="lazy" width="{WIDE_W if slug in WIDE else 1448}" height="{WIDE_H if slug in WIDE else 1086}"></a>
            <div class="svc-row-body">
              <h2><a href="service-{slug}.html" data-i18n="{L}.title">{esc(t(f"{L}.title"))}</a></h2>
              <p class="svc-row-desc" data-i18n="{L}.description">{esc(t(f"{L}.description"))}</p>
              <ul class="svc-row-feats" data-i18n-list="{L}.features">{feats}</ul>
            </div>
            <div class="svc-row-side">
              <p class="svc-row-price" data-i18n="{L}.price">{esc(t(f"{L}.price"))}</p>
              {demo}
              <a class="svc-row-go" href="service-{slug}.html"><span data-i18n="services.all.view">{esc(t("services.all.view"))}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
            </div>
          </li>''')
    subject = urllib.parse.quote("Project inquiry")
    return f'''  <main class="main svc-all-page">

    <!-- All services (generated by scripts/service_pages.py) -->
    <section class="svc-all-hero">
      <div class="container">
        <nav class="breadcrumbs svc-crumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="../index.html" data-i18n="nav.home">Home</a></li>
            <li class="current" data-i18n="services.all.title">{esc(t("services.all.title"))}</li>
          </ol>
        </nav>
        <div class="row align-items-center gy-4">
          <div class="col-lg-6">
            <h1 data-i18n="services.all.title">{esc(t("services.all.title"))}</h1>
            <p class="svc-lead" data-i18n="services.all.lead">{esc(t("services.all.lead"))}</p>
          </div>
          <div class="col-lg-6">
            <a class="svc-all-demo" href="../demo/index.html">
              <img src="../assets/img/demo/demo-hero.jpg" width="1200" height="800" alt="{esc(t("demo.hub.hero_alt"))}" data-i18n-alt="demo.hub.hero_alt">
              <span class="svc-all-demo-go"><span data-i18n="demo.hub.see_all">{esc(t("demo.hub.see_all"))}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="svc-all section">
      <div class="container">
        <ol class="svc-rows">
{chr(10).join(rows)}
        </ol>

        <div class="svc-cta-card">
          <div>
            <h2 data-i18n="services.cta.title">{esc(t("services.cta.title"))}</h2>
            <p data-i18n="services.cta.text">{esc(t("services.cta.text"))}</p>
          </div>
          <a class="btn-kc" href="mailto:{MAIL}?subject={subject}"><i class="bi bi-envelope" aria-hidden="true"></i> <span data-i18n="hero.cta_email">{esc(t("hero.cta_email"))}</span></a>
        </div>
      </div>
    </section>

  </main>'''


def run():
    for slug, key, icon, img, alt_key in SERVICES:
        p = ROOT / "services" / f"service-{slug}.html"
        s = p.read_text(encoding="utf-8")
        new, n = re.subn(r"  <main class=\"main[^\"]*\">.*?</main>", lambda m: main_html(slug, key, icon, img, alt_key), s, count=1, flags=re.S)
        if n != 1:
            raise SystemExit(f"no <main> found in {p}")
        p.write_text(new, encoding="utf-8")
    p = ROOT / "services" / "index.html"
    s = p.read_text(encoding="utf-8")
    s, n = re.subn(r"  <main class=\"main[^\"]*\">.*?</main>", lambda m: overview_html(), s, count=1, flags=re.S)
    if n != 1:
        raise SystemExit(f"no <main> found in {p}")
    p.write_text(s, encoding="utf-8")
    print(f"rebuilt {len(SERVICES)} service pages and services/index.html")
    home_demo_counts()


def home_demo_counts():
    """On the home page service cards, show how many live demos each service has."""
    p = ROOT / "index.html"
    s = re.sub(r"\s*<span class=\"svc-demo-n\">.*?</span></span>", "", p.read_text(encoding="utf-8"))
    # the home cards lead to the service page and to a conversation; prices live on the service pages only
    cta = esc(t("services.detail.card_cta"))
    s = re.sub(r'<span class="svc-price" data-i18n="services\.list\.[a-z_]+\.price">[^<]*</span>',
               f'<span class="svc-ask" data-i18n="services.detail.card_cta">{cta}</span>', s)
    for slug, keys in SERVICE_DEMOS.items():
        if not keys:
            continue
        k = "demo_one" if len(keys) == 1 else "demo_n"
        tag = (f'\n              <span class="svc-demo-n"><i class="bi bi-play-circle" aria-hidden="true"></i> <b>{len(keys)}</b> '
               f'<span data-i18n="services.detail.{k}">{esc(t("services.detail." + k))}</span></span>')
        s, n = re.subn(rf'(<a href="services/service-{slug}\.html" class="svc-card[^"]*">.*?</p>)(\s*<span class="svc-foot">)',
                       lambda m: m.group(1) + tag + m.group(2), s, count=1, flags=re.S)
        if n != 1:
            raise SystemExit(f"home card for {slug} not found")
    p.write_text(s, encoding="utf-8")


if __name__ == "__main__":
    run()
