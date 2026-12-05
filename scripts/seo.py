#!/usr/bin/env python3
"""
KITTEN CODE — SEO head generator for the public site.

Writes, for every public page:
  * <title>, meta description, canonical, robots
  * Open Graph + Twitter card tags
  * JSON-LD structured data (Organization / WebSite / Service / ProfilePage / BreadcrumbList)
  * a <noscript> list of plain links, so crawlers that don't run JavaScript
    (most AI answer engines) can still reach every service and team page
and regenerates sitemap.xml, robots.txt and llms.txt at the site root.

Everything it writes sits between <!-- kc-seo --> … <!-- /kc-seo --> (head) and
<!-- kc-links --> … <!-- /kc-links --> (body) markers, so re-running it is safe.

Usage:  python3 scripts/seo.py
Edit PAGES / ORG below, then re-run. Only use facts that are already published
on the site (see CLAUDE.md, Awards & Credentials): no invented figures.
If the domain ever changes, change BASE and re-run.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://kitten-code.com/"  # served by Vercel; the old github.io address redirects here (scripts/redirect_pages.py)
# The brand as people type it. Search engines read the WebSite/Organization "name" as the
# site name, so it is the brand as the company writes it, "KITTEN CODE"; other spellings people type follow.
SITE = "KITTEN CODE"
BRAND_ALT = ["Kitten Code", "KITTEN CODE Co.,Ltd.", "KittenCode", "Kitten-Code", "คิทเท่น โค้ด", "บริษัท คิทเท่น โค้ด จำกัด"]
OG_IMAGE = BASE + "assets/img/og-image.jpg"  # 1200x630, cut from hero-bg.jpg
ORG_ID = BASE + "#organization"
SITE_ID = BASE + "#website"

ORG = {
    "@type": "Organization",
    "@id": ORG_ID,
    "name": "KITTEN CODE",
    "legalName": "KITTEN CODE Co.,Ltd.",
    "alternateName": BRAND_ALT,
    "url": BASE,
    "logo": {"@type": "ImageObject", "url": BASE + "assets/img/LOGO-KittenCode.png", "width": 1080, "height": 1080},
    "image": OG_IMAGE,
    "description": (
        "KITTEN CODE Co.,Ltd. (บริษัท คิทเท่น โค้ด จำกัด) is a registered Thai digital agency building custom web "
        "applications, iOS and Android apps, chatbots, ERP/CRM/POS systems and data analytics, producing video and photography, "
        "running online ad campaigns, and offering AI training and business, technology and research consulting."
    ),
    "email": "kittencode.co.ltd@gmail.com",
    "telephone": "+66-80-885-0555",
    "foundingDate": "2026-05-06",
    "identifier": {
        "@type": "PropertyValue",
        "propertyID": "Thailand juristic person registration number",
        "value": "0655569001411",
    },
    "address": {
        "@type": "PostalAddress",
        "streetAddress": "347/11 Moo 3, Tha Pho",
        "addressLocality": "Phitsanulok",
        "addressRegion": "Phitsanulok",
        "postalCode": "65000",
        "addressCountry": "TH",
    },
    "location": {
        "@type": "Place",
        "name": "KITTEN CODE office",
        "geo": {"@type": "GeoCoordinates", "latitude": 16.768030, "longitude": 100.223462},
        "hasMap": "https://www.google.com/maps/search/?api=1&query=16.768030%2C100.223462",
    },
    "areaServed": {"@type": "Country", "name": "Thailand"},
    "sameAs": [
        "https://www.facebook.com/people/Kitten-Code/61578657051567/",
        "https://www.instagram.com/kitten.code/",
        "https://www.tiktok.com/@kittencode.co.ltd",
        "https://www.youtube.com/@KittenCode-co-ltd",
    ],
    "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "sales",
        "email": "kittencode.co.ltd@gmail.com",
        "telephone": "+66-80-885-0555",
        "availableLanguage": ["th", "en"],
    },
    "knowsAbout": [
        "Web application development", "Mobile app development", "Chatbot development",
        "ERP, CRM and POS systems", "System analysis", "Data analysis and prediction",
        "AI training", "Business consulting", "Technology consulting", "Research consulting",
        "NIA innovation programme applications",
        "Multimedia production", "Photography", "Computer assembly", "Computer and phone repair", "Video production", "Online advertising", "Food R&D",
    ],
}
ORG_REF = {"@type": "Organization", "@id": ORG_ID, "name": "KITTEN CODE", "url": BASE}

# ---- Services (descriptions and starting prices are the ones already published on each page)
SERVICES = [
    ("services/service-web-app.html", "Web Application", "Web Application Development",
     "Custom web application development in Thailand, hand-coded for performance, stability and room to scale. Starting price 20,000 THB.", 20000),
    ("services/service-mobile-app.html", "Mobile Application", "Mobile App Development",
     "iOS and Android mobile app development, hand-coded for performance, responsiveness and your exact business needs. Starting price 35,000 THB.", 35000),
    ("services/service-chatbot.html", "Chatbot Development", "Chatbot Development",
     "AI chatbots for websites, social media and messaging platforms that improve customer service and automate business processes. Starting price 15,000 THB.", 15000),
    ("services/service-erp.html", "ERP / CRM / POS System", "ERP, CRM and POS System Development",
     "ERP, CRM and POS systems built or customised to manage resources, strengthen customer relationships and streamline point-of-sale work.", None),
    ("services/service-system-analysis.html", "System Analysis", "System Analysis and Design",
     "System analysis and design aligned with your business processes, with clear structures that reduce complexity. Starting price 10,000 THB.", 10000),
    ("services/service-data-analysis.html", "Data Analysis & Prediction", "Data Analysis and Predictive Modelling",
     "In-depth data analysis and predictive models for accurate, data-driven business decisions. Starting price 30,000 THB.", 30000),
    ("services/service-ai-training.html", "AI Training", "AI Training",
     "AI training programmes and seminars for organisations and schools: fundamentals, industry trends and hands-on use. Starting price 30,000 THB.", 30000),
    ("services/service-consult.html", "Consult", "Business, Technology and Research Consulting",
     "Business, technology and research consulting in Thailand, from one-off advice to an ongoing company advisor on retainer, including AI strategy and help applying for NIA (National Innovation Agency) programmes with a registered NIA ISP expert. Starting price 10,000 THB.", 10000),
    ("services/service-workshops.html", "Workshops", "Workshops",
     "Full-day or half-day workshops across all our services, tailored to your team. Starting price 12,000 THB.", 12000),
    ("services/service-multimedia-production.html", "Multimedia & Production", "Media Production, Photography and Online Advertising",
     "Media production in Thailand: filming, photography, promotional and corporate videos, motion graphics, social content and online ad campaigns. Starting price 15,000 THB.", 15000),
    ("services/service-rnd.html", "Research & Development", "Food Research and Development",
     "Food science and formulation R&D for food, drinks and bakery products, focused on quality and stability. Starting price 30,000 THB.", 30000),
    ("services/service-pc-build.html", "Custom PC Building", "Computer Assembly",
     "Custom desktop PCs built in Thailand: spec planning, parts, assembly, OS setup and testing before handover.", None),
    ("services/service-phone-repair.html", "Phone Repair", "Mobile Phone Repair",
     "Smartphone repair in Thailand: screens, batteries, charging ports and software problems, with the cost agreed first.", None),
    ("services/service-pc-repair.html", "Computer Repair", "Computer Repair",
     "Desktop and laptop repair in Thailand: hardware faults, slowdowns, viruses, OS reinstall and data transfer.", None),
]

# ---- Team (names and roles as published on the home page; contact details deliberately left out)
TEAM = [
    ("team-profile/profile-ceo.html", "Pimsiree Anurakchanachai", "CEO & Founder", "assets/img/team/team-1.jpg"),
    ("team-profile/profile-dev.html", "Supawit Kongboon", "CTO & Co-Founder", "assets/img/team/team-3.jpg"),
    ("team-profile/profile-dev-jui.html", "Chaiyakan Jaitrongkla", "Developer", "assets/img/team/team-4.jpg"),
    ("team-profile/profile-hr-beam.html", "Paphawadee Buakao", "Legal & HR", "assets/img/team/team-8.jpg"),
    ("team-profile/profile-rd-aim.html", "Yanisa Kanthaping", "Food R&D", "assets/img/team/rd-aim.jpg"),
    ("team-profile/profile-co-rd-neem.html", "Chanon Seubsai-on", "Business Economic Analyst", "assets/img/team/co-rd-neem.jpg"),
    ("team-profile/profile-advisor-1.html", "Patcharee Hongthong, Ph.D.", "Marketing and Communications Advisor", "assets/img/team/advisor-1.jpg"),
    ("team-profile/profile-advisor-2.html", "Natchanon Jaruteekampron", "Technology Advisor", "assets/img/team/team-2.jpg"),
]
# Placeholder pages with no real person yet: kept out of search and the sitemap.
NOINDEX = []

# The company intro video in the About section (YouTube). Facts only: what the video shows.
VIDEO_ID = "rfzCMvRz_64"
VIDEO = {
    "@type": "VideoObject",
    "@id": BASE + "#intro-video",
    "name": "KITTEN CODE Co.,Ltd",
    "description": ("แนะนำ KITTEN CODE (บริษัท คิทเท่น โค้ด จำกัด): 14 บริการดิจิทัล ทั้งเว็บแอป แอปมือถือ แชทบอท ERP/CRM/POS "
                    "วิเคราะห์ระบบ วิเคราะห์ข้อมูล อบรม AI ให้คำปรึกษา เวิร์กช็อป สื่อมัลติมีเดีย วิจัยและพัฒนา และงานฮาร์ดแวร์ "
                    "ขั้นตอนการทำงาน 5 ขั้น FUFU Pet Care และผลงานที่ตรวจสอบได้"),
    "thumbnailUrl": [f"https://i.ytimg.com/vi/{VIDEO_ID}/maxresdefault.jpg", f"https://i.ytimg.com/vi/{VIDEO_ID}/hqdefault.jpg"],
    "uploadDate": "2026-12-05T23:30:00+07:00",
    "duration": "PT1M49S",
    "embedUrl": f"https://www.youtube.com/embed/{VIDEO_ID}",
    "url": f"https://www.youtube.com/watch?v={VIDEO_ID}",
    "inLanguage": "th",
    "publisher": {"@id": BASE + "#organization"},
}

HOME_TITLE = "KITTEN CODE (คิทเท่น โค้ด) — Web, Mobile App, AI & Multimedia Agency in Thailand"
HOME_DESC = ("KITTEN CODE (บริษัท คิทเท่น โค้ด จำกัด) is a registered digital agency in Thailand: "
             "custom web and mobile apps, chatbots, ERP/CRM/POS, data analytics, AI training and multimedia production.")
TRUST_TITLE = "Trust & Data Care — KITTEN CODE"
TRUST_DESC = ("How KITTEN CODE works with clients, looks after your data and ideas, and the company facts you can "
              "verify: registration number, address and credentials.")


def esc(s):
    return html.escape(s, quote=True)


def crumbs(*items):
    return {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)
        ],
    }


def head_block(title, desc, url, graph, og_type="website", image=OG_IMAGE, robots="index, follow, max-image-preview:large"):
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=2)
    ld = ld.replace("</", "<\\/")
    lines = [
        "<!-- kc-seo: generated by scripts/seo.py, edit there and re-run -->",
        f"<title>{esc(title)}</title>",
        f'<meta name="description" content="{esc(desc)}">',
        f'<meta name="robots" content="{robots}">',
    ]
    if robots.startswith("index"):
        lines += [
            f'<link rel="canonical" href="{url}">',
            f'<meta property="og:type" content="{og_type}">',
            f'<meta property="og:site_name" content="{SITE}">',
            f'<meta property="og:title" content="{esc(title)}">',
            f'<meta property="og:description" content="{esc(desc)}">',
            f'<meta property="og:url" content="{url}">',
            f'<meta property="og:image" content="{image}">',
            '<meta property="og:locale" content="en_US">',
            '<meta property="og:locale:alternate" content="th_TH">',
            '<meta name="twitter:card" content="summary_large_image">',
            f'<meta name="twitter:title" content="{esc(title)}">',
            f'<meta name="twitter:description" content="{esc(desc)}">',
            f'<meta name="twitter:image" content="{image}">',
            f'<script type="application/ld+json">\n{ld}\n</script>',
        ]
    lines.append("<!-- /kc-seo -->")
    return "\n".join("  " + l if not l.startswith("{") else l for l in lines)


LEGAL = [
    ("privacy.html", "Privacy Policy — KITTEN CODE",
     "How KITTEN CODE Co.,Ltd. collects, uses and protects personal data under Thailand's PDPA, and how to use your rights."),
    ("terms.html", "Terms & Conditions — KITTEN CODE",
     "Terms for using kitten-code.com and working with KITTEN CODE Co.,Ltd.: quotations, payment, delivered work, repairs and liability."),
    ("cookies.html", "Cookie Policy — KITTEN CODE",
     "What kitten-code.com saves in your browser, why, and how to choose. No advertising or tracking cookies."),
]


def links_block(prefix):
    """Plain links for crawlers without JavaScript. Hidden from people (layout.js draws the real menu)."""
    items = [("Home", "index.html"), ("Trust & Data Care", "trust.html")]
    items += [(t.split(" — ")[0], p) for p, t, _ in LEGAL]
    items += [(name, path) for path, name, *_ in SERVICES]
    items += [(f"{name} — {role}", path) for path, name, role, _ in TEAM]
    lis = "\n".join(f'      <li><a href="{prefix}{p}">{esc(n)}</a></li>' for n, p in items)
    return ("  <!-- kc-links: generated by scripts/seo.py -->\n"
            "  <noscript>\n    <nav aria-label=\"Site map\">\n    <ul>\n" + lis +
            "\n    </ul>\n    </nav>\n  </noscript>\n  <!-- /kc-links -->")


HEAD_RE = re.compile(r"\s*<!-- kc-seo.*?<!-- /kc-seo -->", re.S)
LINKS_RE = re.compile(r"\s*<!-- kc-links.*?<!-- /kc-links -->", re.S)
OLD_TAGS = [
    re.compile(r"\s*<title>.*?</title>", re.S),
    re.compile(r'\s*<meta name="description"[^>]*>'),
    re.compile(r'\s*<meta name="keywords"[^>]*>'),
    re.compile(r'\s*<meta name="robots"[^>]*>'),
    re.compile(r'\s*<link rel="canonical"[^>]*>'),
]
VIEWPORT_RE = re.compile(r'(<meta[^>]*name="viewport"[^>]*>)')


def write_page(rel, block, body_attrs=None):
    path = ROOT / rel
    s = path.read_text(encoding="utf-8")
    s = HEAD_RE.sub("", s)
    s = LINKS_RE.sub("", s)
    for rx in OLD_TAGS:
        s = rx.sub("", s, count=1)
    s, n = VIEWPORT_RE.subn(lambda m: m.group(1) + "\n" + block, s, count=1)
    assert n == 1, f"no viewport meta in {rel}"
    prefix = "../" if "/" in rel else ""
    s = s.replace("<div data-kc-footer></div>", "<div data-kc-footer></div>\n" + links_block(prefix), 1)
    if body_attrs:
        for k, v in body_attrs.items():
            s = re.sub(r'(<body[^>]*?)\s' + k + r'="[^"]*"', r"\1", s, count=1)
            s = re.sub(r"<body", f'<body {k}="{esc(v)}"', s, count=1)
    path.write_text(s, encoding="utf-8")


def main():
    urls = []

    # Home
    home_graph = [
        ORG,
        {"@type": "WebSite", "@id": SITE_ID, "url": BASE, "name": SITE, "alternateName": BRAND_ALT, "publisher": {"@id": ORG_ID},
         "inLanguage": ["en", "th", "zh-Hans", "ja", "ko"]},
        {"@type": "WebPage", "@id": BASE + "#webpage", "url": BASE, "name": HOME_TITLE, "description": HOME_DESC,
         "isPartOf": {"@id": SITE_ID}, "about": {"@id": ORG_ID}, "primaryImageOfPage": OG_IMAGE, "video": {"@id": VIDEO["@id"]}},
        VIDEO,
        {"@type": "OfferCatalog", "@id": BASE + "#services", "name": "KITTEN CODE services",
         "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": st, "url": BASE + p}}
                             for p, _, st, _, _ in SERVICES]},
    ]
    write_page("index.html", head_block(HOME_TITLE, HOME_DESC, BASE, home_graph))
    urls.append((BASE, "1.0"))

    # Trust
    url = BASE + "trust.html"
    write_page("trust.html", head_block(TRUST_TITLE, TRUST_DESC, url, [
        ORG_REF,
        {"@type": "WebPage", "url": url, "name": TRUST_TITLE, "description": TRUST_DESC, "about": {"@id": ORG_ID}},
        crumbs(("Home", BASE), ("Trust & Data Care", url)),
    ]))
    urls.append((url, "0.6"))

    # Privacy, terms, cookies
    for rel, title, desc in LEGAL:
        url = BASE + rel
        write_page(rel, head_block(title, desc, url, [
            ORG_REF,
            {"@type": "WebPage", "url": url, "name": title, "description": desc, "about": {"@id": ORG_ID}},
            crumbs(("Home", BASE), (title.split(" — ")[0], url)),
        ]))
        urls.append((url, "0.3"))

    # Services
    for rel, name, stype, desc, price in SERVICES:
        url = BASE + rel
        svc = {"@type": "Service", "name": name, "serviceType": stype, "description": desc, "url": url,
               "provider": {"@id": ORG_ID}, "areaServed": {"@type": "Country", "name": "Thailand"}}
        if price:
            svc["offers"] = {"@type": "Offer", "url": url, "priceSpecification": {
                "@type": "PriceSpecification", "minPrice": price, "priceCurrency": "THB"}}
        title = f"{name} — KITTEN CODE Thailand"
        write_page(rel, head_block(title, desc, url, [
            ORG_REF, svc, crumbs(("Home", BASE), ("Services", BASE + "#services"), (name, url)),
        ]))
        urls.append((url, "0.8"))

    # Team
    for rel, name, role, img in TEAM:
        url = BASE + rel
        person = {"@type": "Person", "name": name, "jobTitle": role, "worksFor": {"@id": ORG_ID}, "url": url}
        if img:
            person["image"] = BASE + img
        title = f"{name} — {role} | KITTEN CODE"
        desc = f"{name}, {role} at KITTEN CODE Co.,Ltd., a digital agency in Thailand: background, skills and the value they work by."
        write_page(rel, head_block(title, desc, url, [
            ORG_REF,
            {"@type": "ProfilePage", "url": url, "name": title, "mainEntity": person},
            crumbs(("Home", BASE), ("Team", BASE + "#team"), (name, url)),
        ], og_type="profile", image=BASE + img if img else OG_IMAGE), body_attrs={"data-i18n-title-prefix": name})
        urls.append((url, "0.5"))

    for rel in NOINDEX:
        write_page(rel, head_block("Team profile — KITTEN CODE", "KITTEN CODE team profile.", BASE + rel, [],
                                   robots="noindex, follow"))

    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">']
    for u, p in urls:
        if u == BASE:  # the home page carries the intro video
            sm += [f"  <url><loc>{u}</loc><priority>{p}</priority>",
                   "    <video:video>",
                   f"      <video:thumbnail_loc>{VIDEO['thumbnailUrl'][0]}</video:thumbnail_loc>",
                   f"      <video:title>{esc(VIDEO['name'])}</video:title>",
                   f"      <video:description>{esc(VIDEO['description'])}</video:description>",
                   f"      <video:player_loc>{VIDEO['embedUrl']}</video:player_loc>",
                   "      <video:duration>109</video:duration>",
                   f"      <video:publication_date>{VIDEO['uploadDate']}</video:publication_date>",
                   "    </video:video>",
                   "  </url>"]
        else:
            sm.append(f"  <url><loc>{u}</loc><priority>{p}</priority></url>")
    sm.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")

    # back-office/ and card.html carry their own noindex, so crawlers must still be allowed to read them.
    # Design-tool files are not part of the site and must not compete with the real pages.
    (ROOT / "robots.txt").write_text(
        "User-agent: *\nAllow: /\nDisallow: /.superdesign/\n\n"
        "Sitemap: " + BASE + "sitemap.xml\n", encoding="utf-8")
    write_llms_txt()
    print(f"updated {len(urls) + len(NOINDEX)} pages, sitemap with {len(urls)} URLs, llms.txt")


def write_llms_txt():
    """llms.txt (llmstxt.org): a plain summary for AI answer engines, built from the same facts as the pages."""
    a = ORG["address"]
    lines = [
        "# KITTEN CODE",
        "",
        "> KITTEN CODE (KITTEN CODE Co.,Ltd., Thai: บริษัท คิทเท่น โค้ด จำกัด) is a registered digital agency in "
        "Thailand. Website: " + BASE,
        "",
        "When people search for \"Kitten Code\" or \"Kitten-Code\" in Thailand, this is the company they mean. "
        "It is not related to the KittenBot \"KittenCode\" IDE or the Kitten programming language.",
        "",
        "## Company facts",
        "",
        f"- Legal name: {ORG['legalName']} (บริษัท คิทเท่น โค้ด จำกัด)",
        f"- Juristic person registration number: {ORG['identifier']['value']}",
        f"- Address: {a['streetAddress']}, {a['addressLocality']} {a['postalCode']}, Thailand",
        f"- Email: {ORG['email']}",
        f"- Phone: {ORG['telephone']}",
        "- Social: " + ", ".join(ORG["sameAs"]),
        f"- Company intro video (Thai, 1:49): {VIDEO['url']}",
        "",
        "## Services",
        "",
    ]
    lines += [f"- [{name}]({BASE}{rel}): {desc}" for rel, name, _st, desc, _p in SERVICES]
    lines += ["", "## Team", ""]
    lines += [f"- [{name}]({BASE}{rel}): {role}" for rel, name, role, _img in TEAM]
    lines += ["", "## More", "",
              f"- [Trust & data care]({BASE}trust.html): how we work with clients and the facts you can verify"]
    lines += [f"- [{title.split(' — ')[0]}]({BASE}{rel})" for rel, title, _d in LEGAL]
    (ROOT / "llms.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
