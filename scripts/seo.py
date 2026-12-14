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


def path(rel):
    """The address a page is served at: no .html and no index.html (services/index.html -> /services)."""
    rel = re.sub(r"(^|/)index\.html$", "", rel)
    return "/" + re.sub(r"\.html$", "", rel).rstrip("/")


def U(rel):
    """Full canonical URL of a page from its source file name."""
    return BASE.rstrip("/") + path(rel) if path(rel) != "/" else BASE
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
# Crawlers of AI search and answer engines (robots.txt names them so they are plainly allowed)
AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
           "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot"]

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
# The team comes from app/_site/data/team.json (the same list the site uses).
TEAM_DATA = json.loads((ROOT / "app/_site/data/team.json").read_text(encoding="utf-8"))["members"]
TEAM = [("team-profile/%s.html" % m["slug"], m["fullName"], m["role"], m["photo"][0]) for m in TEAM_DATA]

# The founders, as named on the home page and their profiles (the Person on each profile has the same @id)
for _rel, _name, _role, _img in TEAM:
    if "Founder" in _role:
        ORG.setdefault("founder", []).append({"@type": "Person", "@id": U(_rel) + "#person", "name": _name, "url": U(_rel)})
ORG["slogan"] = "Beyond Technology, Creating Possibilities."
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

# ---- Live demos (demo/): interactive sample systems. FAQ text is read from assets/i18n/en.json (demo.*),
# the same words the page shows, so the structured data never drifts from the page.
DEMO_HUB = ("demo/index.html",
            "Live demos: try POS, ERP, CRM & HRM systems — KITTEN CODE",
            "ทดลองระบบตัวอย่างฟรี: POS, ERP, CRM, HRM, ระบบจองและ AI จาก KITTEN CODE. Try working demos of custom business "
            "systems built in Thailand, with sample data in your browser.",
            "hub")
DEMOS = [
    ("demo/qr-ordering.html",
     "ระบบสแกน QR สั่งอาหาร & จองคิวร้านอาหาร | Restaurant QR ordering & queue system — KITTEN CODE",
     "ทดลองระบบสแกน QR สั่งอาหาร จองคิวหน้าร้าน จอครัว และจ่ายด้วย PromptPay. Try a live restaurant scan-to-order, "
     "kitchen display and queue system, then have KITTEN CODE build one for your restaurant.",
     "qr", "Restaurant QR ordering and queue system"),
    ("demo/ticketing.html",
     "ระบบจองตั๋วหนัง คอนเสิร์ต เลือกที่นั่ง | Cinema & concert ticketing system — KITTEN CODE",
     "ทดลองระบบจองตั๋วเลือกที่นั่ง ล็อกที่นั่งพร้อมนับถอยหลัง จ่ายด้วย PromptPay และสแกนตั๋ว QR หน้างาน. "
     "Try a live seat-map ticketing system with seat hold, PromptPay and QR check-in.",
     "ticket", "Cinema and concert ticketing system"),
    ("demo/event-agency.html",
     "ระบบจัดการงานอีเวนต์ สำหรับเอเจนซี่ | Event agency management system — KITTEN CODE",
     "ทดลองระบบผู้ช่วยเอเจนซี่จัดอีเวนต์: บัตรเชิญออนไลน์ RSVP เช็กอินด้วย QR ไทม์ไลน์ ซัพพลายเออร์ และงบประมาณ. "
     "Try a live event agency system with e-invites, RSVP, QR check-in, timeline, suppliers and budget.",
     "event", "Event agency management system"),
    ("demo/factory.html",
     "ระบบโรงงาน HRM ERP POS ลงเวลา สั่งผลิต สต็อก | Factory HRM, ERP & POS system — KITTEN CODE",
     "ทดลองระบบโรงงาน: ลงเวลาและขอลาผ่านมือถือ ใบสั่งผลิตตัดวัตถุดิบตามสูตร (BOM) สต็อก และขายหน้าร้าน. "
     "Try a live factory system: clock-in and leave, production orders by BOM, stock and a sales counter.",
     "factory", "Factory HRM, ERP and POS system"),
    ("demo/e-tax.html",
     "ระบบ e-Tax Invoice ใบกำกับภาษีอิเล็กทรอนิกส์ วางบิล PromptPay | e-Tax invoice system — KITTEN CODE",
     "ทดลองระบบออกใบเสนอราคา ใบแจ้งหนี้ ใบเสร็จ/ใบกำกับภาษี คำนวณ VAT 7% และหัก ณ ที่จ่าย 3% พร้อม QR พร้อมเพย์. "
     "Try a live e-Tax invoice and PromptPay billing system for Thai businesses.",
     "etax", "e-Tax invoice and PromptPay billing system"),
    ("demo/ai-agent.html",
     "แชทบอท AI ตอบแชท LINE OA อัตโนมัติ | AI chat agent for LINE OA — KITTEN CODE",
     "ทดลองแชทบอท AI ที่ตอบลูกค้า เช็กสต็อก รับจอง และส่งต่อให้พนักงาน ดูเบื้องหลังว่าผู้ช่วยเข้าใจอะไรและใช้เครื่องมืออะไร. "
     "Try a scripted AI chat agent that answers customers, checks stock, takes bookings and hands off to staff.",
     "agent", "AI chat agent for LINE OA and web chat"),
    ("demo/clinic-booking.html",
     "ระบบจองคิวคลินิก ร้านเสริมสวย สะสมแต้ม | Clinic & salon booking system — KITTEN CODE",
     "ทดลองระบบจองคิวออนไลน์สำหรับคลินิกและร้านเสริมสวย แจ้งเตือนนัด ตารางพนักงาน และสมาชิกสะสมแต้ม. "
     "Try a live clinic and salon booking system with reminders, staff schedule and loyalty points.",
     "clinic", "Clinic and salon booking system"),
    ("demo/sales-dashboard.html",
     "แดชบอร์ดยอดขาย พยากรณ์ยอดขาย หลายสาขา | Sales dashboard with forecast — KITTEN CODE",
     "ทดลองแดชบอร์ดยอดขายหลายสาขา กรองตามช่องทาง กราฟรายวัน ช่วงเวลาขายดี และพยากรณ์ 7 วัน. "
     "Try a live sales dashboard with branch and channel filters, best sellers, busy hours and a 7-day forecast.",
     "bi", "Sales dashboard with forecast"),
    ("demo/project-estimator.html",
     "ระบบประเมินราคาโปรเจกต์ ใบเสนอราคาออนไลน์ | Project scope & price estimator — KITTEN CODE",
     "ทดลองระบบประเมินขอบเขต ระยะเวลา และช่วงงบประมาณโปรเจกต์ซอฟต์แวร์ แล้วส่งสรุปทางอีเมล. Try a live project estimator that turns type, features and scale into effort, a timeline and a budget range.",
     "est", "Project scope and price estimator"),
    ("demo/repair-tracking.html",
     "ระบบติดตามงานซ่อม ร้านซ่อมมือถือ คอมพิวเตอร์ | Repair tracking system — KITTEN CODE",
     "ทดลองระบบรับงานซ่อม ส่งใบเสนอราคาให้ลูกค้าอนุมัติ ติดตามสถานะด้วยเลขงาน และส่งมอบพร้อมประกัน. Try a live repair tracking system with job numbers, online quote approval, status updates and warranty.",
     "repair", "Repair tracking system"),
    ("demo/workshop-certificate.html",
     "ระบบลงทะเบียนอบรม เช็กอิน QR ออกใบประกาศ | Workshop registration & certificate system — KITTEN CODE",
     "ทดลองระบบลงทะเบียนอบรมจำกัดที่นั่ง เช็กอินด้วย QR ออกใบประกาศนียบัตร และหน้าตรวจสอบใบประกาศออนไลน์. Try a live workshop registration system with QR check-in and certificates anyone can verify online.",
     "train", "Workshop registration and certificate system"),
    ("demo/iot-dashboard.html",
     "แดชบอร์ด IoT ห้องเย็น สมาร์ทฟาร์ม แจ้งเตือน LINE | IoT monitoring dashboard — KITTEN CODE",
     "ทดลองแดชบอร์ด IoT ติดตามอุณหภูมิ ความชื้น และความชื้นดินแบบสด แจ้งเตือนเมื่อค่าเกิน และสั่งงานอุปกรณ์ระยะไกล. Try a live IoT dashboard with sensor readings, out-of-range alerts and remote control.",
     "iot", "IoT monitoring dashboard"),
    ("demo/dorm-management.html",
     "ระบบหอพัก อพาร์ตเมนต์ จดมิเตอร์ ออกบิล LINE | Dorm & apartment management system — KITTEN CODE",
     "ทดลองระบบจัดการหอพัก จดมิเตอร์น้ำไฟ ออกบิลรายเดือนพร้อม QR พร้อมเพย์ ส่งบิลและประกาศทาง LINE. Try a live dorm and apartment management system with meter readings, monthly bills, PromptPay and LINE notices.",
     "dorm", "Dorm and apartment management system"),
    ("demo/pc-builder.html",
     "ระบบจัดสเปกคอม เช็กความเข้ากันได้ ราคารวม | PC builder with compatibility check — KITTEN CODE",
     "ทดลองระบบจัดสเปกคอมออนไลน์ เลือกอุปกรณ์ทีละชิ้น ตรวจซ็อกเก็ต แรม วัตต์ ความยาวการ์ดจอ และดูราคารวม. Try a live PC builder that checks socket, memory, power and card length and shows the total price.",
     "pc", "PC builder with compatibility check"),
    ("demo/video-review.html",
     "ระบบส่งงานวิดีโอ รีวิว คอมเมนต์ตามเวลา อนุมัติงาน | Video review & approval system — KITTEN CODE",
     "ทดลองระบบรีวิววิดีโอ คอมเมนต์ตรงวินาทีที่ต้องแก้ ขอแก้ไข ดูเวอร์ชันใหม่ และอนุมัติในลิงก์เดียว. Try a live video review system with time-coded comments, versions and client approval.",
     "video", "Video review and approval system"),
    ("demo/delivery-tracking.html",
     "แอปเดลิเวอรี สั่งอาหาร ติดตามไรเดอร์ | Delivery app with rider tracking — KITTEN CODE",
     "ทดลองแอปสั่งอาหารของร้านเอง จอครัว มอบหมายไรเดอร์ และติดตามไรเดอร์บนแผนที่สดจนถึงหน้าบ้าน. Try a live delivery app with a kitchen screen, rider dispatch and live map tracking.",
     "deliv", "Delivery app with rider tracking"),
    ("demo/warehouse-wms.html",
     "ระบบคลังสินค้า WMS สแกนบาร์โค้ด รับเข้า หยิบ ตรวจนับ | Warehouse management system — KITTEN CODE",
     "ทดลองระบบคลังสินค้า รับเข้าด้วยบาร์โค้ด จัดเก็บตามตำแหน่ง หยิบสินค้าตามเส้นทางสั้นสุด ตรวจนับและสต็อกการ์ด. Try a live WMS with barcode receiving, put-away, route-sorted picking, blind counts and stock cards.",
     "wms", "Warehouse management system (WMS)"),
    ("demo/fitness-membership.html",
     "Fitness membership & class booking system with QR check-in",
     "Try a gym membership system: buy a plan, book classes with seat limits and a waitlist, check in by QR and watch the front desk roster update live.",
     "fit", "Fitness membership and class booking"),
    ("demo/online-course.html",
     "ระบบคอร์สออนไลน์ แบบทดสอบ ใบประกาศ | Online course, quiz & learner progress — KITTEN CODE",
     "ทดลองระบบคอร์สออนไลน์ ดูบทเรียน ปลดล็อกแบบทดสอบ รับใบประกาศ และติดตามความคืบหน้าผู้เรียน. Try an online course system with lessons, a quiz, certificates and a trainer dashboard.",
     "course", "Online course, quiz and learner progress"),
    ("demo/requirements-workflow.html",
     "วิเคราะห์ระบบ จากความต้องการสู่ Workflow และ Use Case | Requirements to workflow & use cases — KITTEN CODE",
     "ทดลองวิเคราะห์ระบบ ติ๊กความต้องการแล้วได้แผนภาพ Workflow ผู้ใช้งาน Use Case และสรุปสเปก. Try system analysis: tick requirements and get a workflow diagram, actors, use cases and a spec summary.",
     "req", "Requirements to workflow and use cases"),
    ("demo/online-shop.html",
     "ระบบร้านค้าออนไลน์ ตะกร้า ชำระเงินพร้อมเพย์ ตัดสต็อก | Online shop with cart, payment & stock — KITTEN CODE",
     "ทดลองระบบร้านค้าออนไลน์ ใส่ตะกร้า จ่ายพร้อมเพย์ สต็อกตัดทันที แพ็ก ส่งของ และเติมสต็อก. Try an online shop with a cart, PromptPay checkout, live stock, shipping and restocking.",
     "shop", "Online shop with cart, payment and stock"),
    ("demo/hr-payroll.html",
     "ระบบ HR ลงเวลา ลางาน เงินเดือน สลิปออนไลน์ | HR system: time clock, leave & payroll — KITTEN CODE",
     "ทดลองระบบ HR ลงเวลาด้วยมือถือ ขอลางาน อนุมัติการลา รันเงินเดือนและส่งสลิป. Try an HR system with phone clock-in, leave requests and approval, and payroll with payslips.",
     "hr", "HR system: time clock, leave and payroll"),
    ("demo/hotel-booking.html",
     "ระบบจองโรงแรมและรีสอร์ต จองตรง ผังห้องพัก เช็กอิน | Hotel & resort booking system — KITTEN CODE",
     "ทดลองระบบจองโรงแรม เลือกวันและห้อง จ่ายออนไลน์ เช็กอินด้วยผังห้องพัก แม่บ้านอัปเดตห้อง และคำขอของแขก. Try a hotel booking system with online payment, a room board, housekeeping and guest requests.",
     "hotel", "Hotel and resort booking with front desk"),
    ("demo/school-system.html",
     "ระบบโรงเรียน ทะเบียนนักเรียน เช็กชื่อ ตารางเรียน ผลการเรียน | School system: records, timetable & grades — KITTEN CODE",
     "ทดลองระบบโรงเรียน เช็กชื่อแจ้งผู้ปกครอง กรอกคะแนน ประกาศผลการเรียน และตารางเรียน พร้อมแอปผู้ปกครอง. Try a school system with attendance, a gradebook, timetables and a parent app.",
     "school", "School system: records, timetable and grades"),
    ("demo/crm-pipeline.html",
     "ระบบ CRM ติดตามดีลการขาย Sales Pipeline พยากรณ์ยอดขาย | CRM sales pipeline — KITTEN CODE",
     "ทดลองระบบ CRM เพิ่มลีด เลื่อนดีลตามขั้นตอน บันทึกการโทรติดตาม เตือนดีลที่ค้าง และดูยอดพยากรณ์ถ่วงน้ำหนัก. Try a CRM sales pipeline with leads, stages, follow-up logs, stale-deal flags and a weighted forecast.",
     "crm", "CRM sales pipeline"),
]

HOME_TITLE = "KITTEN CODE (คิทเท่น โค้ด) — Web, Mobile App, AI & Multimedia Agency in Thailand"
HOME_DESC = ("KITTEN CODE (บริษัท คิทเท่น โค้ด จำกัด) is a registered digital agency in Thailand: "
             "custom web and mobile apps, chatbots, ERP/CRM/POS, data analytics, AI training and multimedia production.")
TRUST_TITLE = "Trust & Data Care — KITTEN CODE"
TRUST_DESC = ("How KITTEN CODE works with clients, looks after your data and ideas, and the company facts you can "
              "verify: registration number, address and credentials.")


SERVICES_HUB = ("services/index.html", "All services — KITTEN CODE Thailand",
                "Every KITTEN CODE service on one page: web and mobile apps, chatbots, ERP/CRM/POS, data analysis, "
                "AI training, multimedia production, consulting, workshops, R&D and computer and phone repair, "
                "with what's included and starting prices.")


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
    """The page's <head> SEO data. The Next.js pages render it (app/_site/seo.tsx)."""
    return {"title": title, "description": desc, "url": url, "robots": robots, "ogType": og_type, "image": image,
            "ld": {"@context": "https://schema.org", "@graph": graph} if robots.startswith("index") else None}


LEGAL = [
    ("privacy.html", "Privacy Policy — KITTEN CODE",
     "How KITTEN CODE Co.,Ltd. collects, uses and protects personal data under Thailand's PDPA, and how to use your rights."),
    ("terms.html", "Terms & Conditions — KITTEN CODE",
     "Terms for using kitten-code.com and working with KITTEN CODE Co.,Ltd.: quotations, payment, delivered work, repairs and liability."),
    ("cookies.html", "Cookie Policy — KITTEN CODE",
     "What kitten-code.com saves in your browser, why, and how to choose. No advertising or tracking cookies."),
]


def site_links():
    """Plain links for crawlers without JavaScript (a <noscript> list under the footer)."""
    items = [("Home", "index.html"), ("Trust & Data Care", "trust.html")]
    items += [(t.split(" — ")[0], p) for p, t, _ in LEGAL]
    items += [("All services", SERVICES_HUB[0])] + [(name, path) for path, name, *_ in SERVICES]
    items += [("Live demos", DEMO_HUB[0])] + [(d[4], d[0]) for d in DEMOS]
    items += [(f"{name} — {role}", path) for path, name, role, _ in TEAM]
    return [{"name": n, "href": path(p)} for n, p in items]


# Language versions. English is served at the plain address, the others under /th, /zh, /ja, /ko
# (app/[lang]); each gets its own title, description and canonical, and every version lists the others
# (hreflang). Their titles come from the site's own translations in assets/i18n/<lang>.json.
OTHER_LANGS = ["th", "zh", "ja", "ko"]
HREFLANG = {"en": "en", "th": "th", "zh": "zh-Hans", "ja": "ja", "ko": "ko"}
DICTS = {l: json.loads((ROOT / "assets/i18n" / (l + ".json")).read_text(encoding="utf-8")) for l in ["en"] + OTHER_LANGS}


def tr(lang, key):
    d = DICTS[lang]
    for k in key.split("."):
        d = d.get(k) if isinstance(d, dict) else None
    if isinstance(d, str) and d.strip():
        return re.sub(r"\s+", " ", re.sub(r"<br\s*/?>", " ", d)).strip()
    return None


def lang_url(url, lang):
    """https://kitten-code.com/services -> https://kitten-code.com/th/services (English keeps the plain address)"""
    if lang == "en":
        return url
    rest = url[len(BASE):]
    return BASE + lang + ("/" + rest if rest else "")


def localized(rel, lang):
    """(title, description) of a page in another language, from the translations; None where a piece is missing."""
    brand = " — KITTEN CODE"
    t = lambda k: tr(lang, k)
    if rel == "index.html":
        return t("meta.title"), t("meta.description")
    if rel == "services/index.html":
        return (t("services.all.title") or "") + brand, t("services.all.lead")
    m = re.match(r"services/service-(.+)\.html$", rel)
    if m:
        k = "services.list." + m.group(1).replace("-", "_")
        return (t(k + ".title") or "") + brand, t(k + ".description")
    if rel == "demo/index.html":
        return (t("demo.hub.title") or "") + brand, t("demo.hub.lead")
    for d in DEMOS:
        if d[0] == rel:
            return (t("demo.items.%s.title" % d[3]) or "") + brand, t("demo.items.%s.desc" % d[3])
    if rel == "trust.html":
        return (t("trust.title") or "") + brand, t("trust.intro")
    m = re.match(r"(privacy|terms|cookies)\.html$", rel)
    if m:
        return (t("policy.%s_title" % m.group(1)) or "") + brand, None
    for mb in TEAM_DATA:
        if rel == "team-profile/%s.html" % mb["slug"]:
            role = t("team.roles." + mb["roleKey"]) or mb["role"]
            return "%s — %s | KITTEN CODE" % (mb["fullName"], role), "%s — %s, KITTEN CODE" % (mb["fullName"], role)
    return None, None


PAGES = {}
SEO_JSON = ROOT / "app/_site/data/seo.json"


def write_page(rel, block):
    PAGES[rel] = dict(block)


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
         "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": st, "url": U(p)}}
                             for p, _, st, _, _ in SERVICES]},
    ]
    write_page("index.html", head_block(HOME_TITLE, HOME_DESC, BASE, home_graph))
    urls.append((BASE, "1.0"))

    # Trust
    url = U("trust.html")
    write_page("trust.html", head_block(TRUST_TITLE, TRUST_DESC, url, [
        ORG_REF,
        {"@type": "WebPage", "url": url, "name": TRUST_TITLE, "description": TRUST_DESC, "about": {"@id": ORG_ID}},
        crumbs(("Home", BASE), ("Trust & Data Care", url)),
    ]))
    urls.append((url, "0.6"))

    # Privacy, terms, cookies
    for rel, title, desc in LEGAL:
        url = U(rel)
        write_page(rel, head_block(title, desc, url, [
            ORG_REF,
            {"@type": "WebPage", "url": url, "name": title, "description": desc, "about": {"@id": ORG_ID}},
            crumbs(("Home", BASE), (title.split(" — ")[0], url)),
        ]))
        urls.append((url, "0.3"))

    # Services
    rel, title, desc = SERVICES_HUB
    svc_hub = U(rel)
    write_page(rel, head_block(title, desc, svc_hub, [
        ORG_REF,
        {"@type": "CollectionPage", "url": svc_hub, "name": title, "description": desc, "about": {"@id": ORG_ID},
         "hasPart": [{"@type": "WebPage", "url": U(p), "name": n} for p, n, *_ in SERVICES]},
        crumbs(("Home", BASE), ("Services", svc_hub)),
    ]))
    urls.append((svc_hub, "0.9"))
    for rel, name, stype, desc, price in SERVICES:
        url = U(rel)
        svc = {"@type": "Service", "name": name, "serviceType": stype, "description": desc, "url": url,
               "provider": {"@id": ORG_ID}, "areaServed": {"@type": "Country", "name": "Thailand"}}
        if price:
            svc["offers"] = {"@type": "Offer", "url": url, "priceSpecification": {
                "@type": "PriceSpecification", "minPrice": price, "priceCurrency": "THB"}}
        title = f"{name} — KITTEN CODE Thailand"
        write_page(rel, head_block(title, desc, url, [
            ORG_REF, svc, crumbs(("Home", BASE), ("Services", svc_hub), (name, url)),
        ]))
        urls.append((url, "0.8"))

    # Live demos
    en = json.loads((ROOT / "assets/i18n/en.json").read_text(encoding="utf-8"))["demo"]

    def faq(block):
        return {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": block[f"faq_q{i}"],
             "acceptedAnswer": {"@type": "Answer", "text": block[f"faq_a{i}"]}} for i in range(1, 5)]}

    rel, title, desc, _ = DEMO_HUB
    hub_url = U(rel)
    write_page(rel, head_block(title, desc, hub_url, [
        ORG_REF,
        {"@type": "CollectionPage", "url": hub_url, "name": title, "description": desc, "about": {"@id": ORG_ID},
         "hasPart": [{"@type": "WebPage", "url": U(d[0]), "name": d[4]} for d in DEMOS]},
        faq(en["hub"]),
        crumbs(("Home", BASE), ("Live demos", hub_url)),
    ]))
    urls.append((hub_url, "0.8"))
    for rel, title, desc, key, short in DEMOS:
        url = U(rel)
        write_page(rel, head_block(title, desc, url, [
            ORG_REF,
            {"@type": "Service", "name": short, "serviceType": "Custom software development", "description": desc,
             "url": url, "provider": {"@id": ORG_ID}, "areaServed": {"@type": "Country", "name": "Thailand"}},
            {"@type": "WebApplication", "name": short + " (live demo)", "url": url + "#try",
             "applicationCategory": "BusinessApplication", "operatingSystem": "Web browser",
             "isAccessibleForFree": True, "creator": {"@id": ORG_ID}},
            faq(en[key]),
            crumbs(("Home", BASE), ("Live demos", hub_url), (short, url)),
        ]))
        urls.append((url, "0.7"))

    # Team
    for rel, name, role, img in TEAM:
        url = U(rel)
        person = {"@type": "Person", "@id": url + "#person", "name": name, "jobTitle": role, "worksFor": {"@id": ORG_ID}, "url": url}
        if img:
            person["image"] = BASE + img
        title = f"{name} — {role} | KITTEN CODE"
        desc = f"{name}, {role} at KITTEN CODE Co.,Ltd., a digital agency in Thailand: background, skills and the value they work by."
        write_page(rel, head_block(title, desc, url, [
            ORG_REF,
            {"@type": "ProfilePage", "url": url, "name": title, "mainEntity": person},
            crumbs(("Home", BASE), ("Team", BASE + "#team"), (name, url)),
        ], og_type="profile", image=BASE + img if img else OG_IMAGE))
        urls.append((url, "0.5"))

    for rel in NOINDEX:
        write_page(rel, head_block("Team profile — KITTEN CODE", "KITTEN CODE team profile.", U(rel), [],
                                   robots="noindex, follow"))

    SEO_JSON.parent.mkdir(parents=True, exist_ok=True)
    LANG_TEXT = {}
    for lang in OTHER_LANGS:
        LANG_TEXT[lang] = {}
        for rel, pg in PAGES.items():
            if not pg["robots"].startswith("index"):
                continue
            title, desc = localized(rel, lang)
            if not title or title.startswith(" — "):
                raise SystemExit("seo.py: no %s title for %s (add it to assets/i18n/%s.json)" % (lang, rel, lang))
            LANG_TEXT[lang][rel] = [title, desc or pg["description"]]
    SEO_JSON.write_text(json.dumps({"pages": PAGES, "langs": LANG_TEXT, "links": site_links()}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    # Every language version is listed, each naming all the others (hreflang), English also as x-default.
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" '
          'xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">']
    for u, p in urls:
        alts = ['    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (HREFLANG[l], lang_url(u, l)) for l in ["en"] + OTHER_LANGS]
        alts.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % u)
        for lang in ["en"] + OTHER_LANGS:
            sm += [f"  <url><loc>{lang_url(u, lang)}</loc><priority>{p}</priority>"] + alts
            if u == BASE:  # the home page carries the intro video
                sm += ["    <video:video>",
                       f"      <video:thumbnail_loc>{VIDEO['thumbnailUrl'][0]}</video:thumbnail_loc>",
                       f"      <video:title>{esc(VIDEO['name'])}</video:title>",
                       f"      <video:description>{esc(VIDEO['description'])}</video:description>",
                       f"      <video:player_loc>{VIDEO['embedUrl']}</video:player_loc>",
                       "      <video:duration>109</video:duration>",
                       f"      <video:publication_date>{VIDEO['uploadDate']}</video:publication_date>",
                       "    </video:video>"]
            sm.append("  </url>")
    sm.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")

    # back-office/ and card.html carry their own noindex, so crawlers must still be allowed to read them.
    # Design-tool files are not part of the site and must not compete with the real pages.
    (ROOT / "robots.txt").write_text(
        "User-agent: *\nAllow: /\nDisallow: /.superdesign/\n\n"
        # AI search and answer engines: named so it is plain they are welcome (summary for them: /llms.txt)
        + "".join("User-agent: %s\n" % b for b in AI_BOTS) + "Allow: /\nDisallow: /.superdesign/\n\n"
        "Sitemap: " + BASE + "sitemap.xml\n", encoding="utf-8")
    write_llms_txt()
    print(f"updated {len(urls) + len(NOINDEX)} pages, sitemap with {len(urls) * (1 + len(OTHER_LANGS))} URLs, llms.txt")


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

        "- Languages: every page is in English at its plain address, and in Thai, Simplified Chinese, Japanese and "
        f"Korean under /th/, /zh/, /ja/ and /ko/ (for example {BASE}th/services)",
        "",
        "## Services",
        "",
    ]
    lines += [f"- [All services]({U(SERVICES_HUB[0])}): every service on one page with what's included and starting prices"]
    lines += [f"- [{name}]({U(rel)}): {desc}" for rel, name, _st, desc, _p in SERVICES]
    lines += ["", "## Live demos (try them in the browser, sample data only)", "",
              f"- [All live demos]({U(DEMO_HUB[0])}): working sample POS, ERP, CRM, HRM, booking and AI systems; "
              "KITTEN CODE builds custom versions for Thai businesses"]
    lines += [f"- [{d[4]}]({U(d[0])}): {d[2]}" for d in DEMOS]
    lines += ["", "## Team", ""]
    lines += [f"- [{name}]({U(rel)}): {role}" for rel, name, role, _img in TEAM]
    lines += ["", "## More", "",
              f"- [Trust & data care]({U('trust.html')}): how we work with clients and the facts you can verify"]
    lines += [f"- [{title.split(' — ')[0]}]({U(rel)})" for rel, title, _d in LEGAL]
    (ROOT / "llms.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
