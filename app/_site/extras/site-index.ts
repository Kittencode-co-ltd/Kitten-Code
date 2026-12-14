// What Ask searches: every page, home section and live demo, with its title and text in the visitor's language.
import { DEMOS, SERVICES as SITE_SERVICES } from '../data/site';
import { home, raw, site, t } from './kit';

/** one thing Ask can find: a page, a section or a demo */
export type PageEntry = { title: string; body: string; extra: string; href: string; icon: string };

// [i18n key, page slug, icon], from the same list as the service pages
export var SERVICES_KEYS = SITE_SERVICES.map(function (s): [key: string, slug: string, icon: string] { return [s[1], s[0], s[2]]; });
// [section id, title key, text keys, icon]
var SECTIONS: [id: string, title: string, text: string[], icon: string][] = [
  ['about', 'about.heading', ['about.description', 'about.mission_heading'], 'bi-info-circle'],
  ['vision', 'vision.label', ['vision.statement', 'values.subheading'], 'bi-eye'],
  ['services-2', 'services.heading', ['services.check_subheading', 'services.cta.text'], 'bi-grid'],
  ['process', 'process.heading', ['process.subheading', 'process.s1.title', 'process.s2.title', 'process.s3.title', 'process.s4.title', 'process.s5.title'], 'bi-signpost-split'],
  ['product', 'products.heading', ['products.subheading', 'fufu.intro'], 'bi-box-seam'],
  ['tech', 'tech.heading', ['tech.subheading'], 'bi-stack'],
  ['portfolio', 'portfolio.heading', ['portfolio.subheading'], 'bi-images'],
  ['credentials', 'credentials.heading', ['credentials.subheading'], 'bi-award'],
  ['journey', 'timeline.heading', ['timeline.subheading'], 'bi-clock-history'],
  ['team', 'team.heading', ['team.subheading'], 'bi-people-fill'],
  ['payment', 'payment.heading', ['payment.subheading'], 'bi-credit-card'],
  ['contact', 'contact.heading', ['contact.email_hint', 'contact.call_title', 'contact.address_title'], 'bi-envelope']
];
var EXTRA_WORDS: Record<string, string> = {
  contact: 'email mail kittencode.co.ltd@gmail.com phone call +66 080 885 0555 0808850555 083 330 3393 0833303393 phitsanulok พิษณุโลก อีเมล เบอร์ โทร',
  team: 'Pimsiree Supawit Chaiyakan Paphawadee Yanisa Chanon Patcharee Natchanon CEO CTO',
  product: 'FUFU Pet Care app แอป',
  payment: 'kbank kasikorn krungthai ktb alipay paypal bank transfer qr กสิกร กรุงไทย โอน',
  credentials: 'depa ip mart asean copyright dbd ลิขสิทธิ์ รางวัล'
};

// live demos (DEMOS in data/site.ts): [i18n key, page slug, icon, extra search words people type]

export function buildIndex() {
  var items: PageEntry[] = [];
  items.push({
    title: t('demo.hub.title', 'Live demos'),
    body: t('demo.hub.lead', ''),
    extra: 'demo demos try sample example live ทดลอง ตัวอย่าง ทดลองใช้ ระบบตัวอย่าง เดโม่ ' + DEMOS.map(function (d) { return t('demo.items.' + d[0] + '.title', ''); }).join(' '),
    href: site('demo'),
    icon: 'bi-play-circle'
  });
  DEMOS.forEach(function (d) {
    var feats = raw('demo.' + d[0] + '.features');
    items.push({
      title: t('demo.items.' + d[0] + '.title', d[1].replace(/-/g, ' ')),
      body: [t('demo.items.' + d[0] + '.desc', ''), t('demo.' + d[0] + '.lead', ''), Array.isArray(feats) ? feats.join(' · ') : ''].join(' '),
      extra: 'demo ทดลอง ตัวอย่าง ' + d[3],
      href: site('demo/' + d[1]),
      icon: d[2]
    });
  });
  SERVICES_KEYS.forEach(function (s) {
    var feats = raw('services.list.' + s[0] + '.features');
    items.push({
      title: t('services.list.' + s[0] + '.title', s[1].replace(/-/g, ' ')),
      body: [t('services.list.' + s[0] + '.description', ''), Array.isArray(feats) ? feats.join(' · ') : ''].join(' '),
      extra: s[1].replace(/-/g, ' ') + ' ' + t('services.list.' + s[0] + '.price', ''),
      href: site('services/service-' + s[1]),
      icon: s[2]
    });
  });
  SECTIONS.forEach(function (s) {
    items.push({
      title: t(s[1], s[0]),
      body: s[2].map(function (k) { return t(k, ''); }).join(' · '),
      extra: s[0] + ' ' + (EXTRA_WORDS[s[0]] || ''),
      href: home(s[0]),
      icon: s[3]
    });
  });
  [['privacy', 'bi-shield-lock', 'privacy personal data pdpa ความเป็นส่วนตัว ข้อมูลส่วนบุคคล'],
   ['terms', 'bi-file-earmark-text', 'terms conditions contract warranty payment ข้อกำหนด เงื่อนไข สัญญา'],
   ['cookies', 'bi-cookie', 'cookie cookies storage คุกกี้']].forEach(function (p) {
    items.push({ title: t('policy.' + p[0] + '_title', p[0]), body: '', extra: p[2], href: site(p[0]), icon: p[1] });
  });
  items.push({ title: t('footer.trust', 'Trust & data care'), body: t('trust.intro', ''), extra: 'trust privacy data nda security', href: site('trust'), icon: 'bi-shield-check' });
  return items;
}
