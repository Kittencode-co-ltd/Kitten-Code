// Ask: site search and the chat assistant in one place. The search button in the header, "/" or Ctrl/⌘+K
// opens it. Answers come from the site's own content in the visitor's language; nothing typed leaves the browser.
import { DEMOS } from '../data/site';
import { ROOT, escapeHtml, home, lang, lock, make, part, raw, site, t, translate } from './kit';
import { buildIndex, type PageEntry } from './site-index';
import { SERVICES_KEYS as SERVICES } from './site-index';

/* ------------------------------------------------------------------
 * 5. Ask: site search and the chat assistant in one place.
 * The search button in the header, "/" or Ctrl/⌘+K opens it. It starts as one big
 * message box; the first message turns it into a conversation.
 * Answers come from the site's own content (services, prices,
 * process, contact, payment) in the visitor's language, and every
 * answer lists the closest pages on the site, which is the search.
 * No server, no AI service: nothing typed here leaves the browser.
 * ------------------------------------------------------------------ */
var MAIL = 'mailto:kittencode.co.ltd@gmail.com?subject=Project%20inquiry';
var ALIASES: Record<string, string[]> = {
  web_app: ['เว็บ', 'website', 'web app', 'web', '网站', 'ウェブ', 'サイト', '웹'],
  mobile_app: ['แอป', 'แอพ', 'mobile app', 'app', 'ios', 'android', '应用', 'アプリ', '앱'],
  chatbot: ['แชทบอท', 'แชตบอต', 'chatbot', 'bot', '聊天机器人', 'チャットボット', '챗봇'],
  ai_training: ['อบรม', 'training', 'course', '培训', '研修', '교육'],
  erp: ['erp', 'crm', 'pos', 'ระบบขาย', 'หน้าร้าน'],
  system_analysis: ['วิเคราะห์ระบบ', 'system analysis', '系统分析', 'システム分析', '시스템 분석'],
  data_analysis: ['วิเคราะห์ข้อมูล', 'data', 'dashboard', 'พยากรณ์', '数据', 'データ', '데이터'],
  multimedia_production: ['วิดีโอ', 'ถ่ายทำ', 'ถ่ายภาพ', 'ถ่ายรูป', 'ยิงแอด', 'โฆษณา', 'video', 'photo', 'media', ' ads', 'advert', '视频', '拍摄', '動画', '撮影', '영상', '촬영'],
  consult: ['ที่ปรึกษา', 'ปรึกษา', 'consult', 'advisor', ' nia', 'ขอทุน', 'ทุนนวัตกรรม', 'สำนักงานนวัตกรรม', 'innovation fund', 'grant', '咨询', 'コンサル', '컨설팅'],
  workshops: ['เวิร์กช็อป', 'เวิร์คช็อป', 'workshop', '工作坊', 'ワークショップ', '워크숍'],
  rnd: ['สูตรอาหาร', 'วิทยาศาสตร์การอาหาร', 'สูตรเครื่องดื่ม', 'food science', 'recipe', 'วิจัย', 'r&d', 'research', 'prototype', 'ต้นแบบ', 'poc', '研发', '研究開発', '연구개발', '食品', '식품'],
  pc_build: ['ประกอบคอม', 'จัดสเปก', 'สเปกคอม', 'build pc', 'pc build', 'gaming pc', '组装', '組み立て', '조립'],
  phone_repair: ['ซ่อมมือถือ', 'ซ่อมโทรศัพท์', 'จอแตก', 'เปลี่ยนแบต', 'phone repair', 'cracked screen', 'battery', '手机维修', 'スマホ修理', '휴대폰 수리'],
  pc_repair: ['ซ่อมคอม', 'โน้ตบุ๊ก', 'โน๊ตบุ๊ค', 'laptop', 'notebook', 'computer repair', 'ไวรัส', 'virus', '电脑维修', 'パソコン修理', '컴퓨터 수리']
};
var INTENTS: [topic: string, words: string[]][] = [
  ['thanks', ['ขอบคุณ', 'thank', 'thx', '谢谢', 'ありがとう', '감사', '고마워']],
  ['hours', ['เวลาทำการ', 'เปิดกี่โมง', 'ปิดกี่โมง', 'เปิดวันไหน', 'opening hours', 'business hours', 'hours', '营业时间', '営業時間', '영업시간']],
  ['payment', ['ชำระ', 'จ่ายเงิน', 'โอนเงิน', 'เลขบัญชี', 'payment', 'pay ', 'bank', 'transfer', 'paypal', 'alipay', '付款', '支付', '支払', '振込', '결제', '이체']],
  ['price', ['ราคา', 'เท่าไร', 'เท่าไหร่', 'งบประมาณ', ' งบ', 'ค่าใช้จ่าย', 'price', 'cost', 'how much', 'quote', 'budget', '价格', '多少钱', '报价', '料金', '値段', '見積', '가격', '비용', '견적']],
  ['repair', ['ซ่อม', 'ประกอบ', 'repair', 'fix', 'broken', '维修', '组装', '修理', '수리']],
  ['where', ['ที่ไหน', 'ที่อยู่', 'อยู่ไหน', 'แผนที่', 'where', 'address', 'location', 'office', 'map', '地址', '在哪', '所在地', '住所', 'どこ', '위치', '주소', '어디']],
  ['contact', ['ติดต่อ', 'อีเมล', 'เมล', 'โทร', 'เบอร์', 'ไลน์', 'contact', 'email', 'e-mail', 'phone', 'call', '联系', '邮件', '电话', '連絡', 'メール', '電話', '연락', '이메일', '전화']],
  ['process', ['ขั้นตอน', 'เริ่มยังไง', 'เริ่มต้น', 'กี่วัน', 'ระยะเวลา', 'process', 'how do you work', 'get started', 'timeline', 'how long', '流程', '进行', '進め方', '流れ', '진행', '절차']],
  ['fufu', ['fufu', 'ฟูฟู', 'สัตว์เลี้ยง', 'pet', '宠物', 'ペット', '반려']],
  ['portfolio', ['ผลงาน', 'portfolio', 'past work', 'examples', '作品', '実績', '포트폴리오']],
  ['legal', ['นโยบาย', 'ความเป็นส่วนตัว', 'คุกกี้', 'ข้อกำหนด', 'privacy', 'cookie', 'terms', 'policy', '隐私', '条款', 'プライバシー', '規約', '개인정보', '약관', '쿠키']],
  ['about', ['บริษัท', 'เกี่ยวกับ', 'about', 'company', 'registered', '公司', '会社', '회사']],
  // small talk: น้องคิทเท่น answers these in its own voice
  ['howareyou', ['สบายดีไหม', 'สบายดีมั้ย', 'เป็นไงบ้าง', 'เป็นยังไงบ้าง', 'how are you', 'how r u', 'how’s it going', "how's it going", '你好吗', '最近怎么样', '元気', '調子どう', '잘 지내', '어떻게 지내']],
  ['whoami', ['ชื่ออะไร', 'เป็นใคร', 'คือใคร', 'คุณคือ', 'น้องคือ', 'your name', 'who are you', 'what are you', '你是谁', '叫什么', '名前は', '誰です', '이름이 뭐', '누구']],
  ['isbot', ['บอท', 'เอไอ', ' ai ', ' ai?', 'robot', 'are you real', 'real person', 'a human', 'are you human', 'คนจริง', 'คนตอบ', 'เป็นคนหรือ', '人工智能', '机器人', '真人', 'ロボット', '人間', '봇', '로봇', '사람이야']],
  ['bye', ['บาย', 'ลาก่อน', 'ไปก่อนนะ', 'bye', 'see you', 'goodbye', '再见', '拜拜', 'さようなら', 'またね', 'じゃあね', '안녕히', '잘 가', '바이']],
  ['compliment', ['น่ารัก', 'เก่งมาก', 'เก่งจัง', 'เจ๋ง', 'cute', 'smart', 'awesome', 'good job', 'love you', '可爱', '厉害', 'かわいい', 'すごい', '귀여', '최고']],
  ['cat', ['แมว', 'เหมียว', 'meow', ' cat', 'kitty', '猫', 'ねこ', 'ネコ', '고양이', '냥']],
  ['joke', ['มุก', 'ตลก', 'joke', 'funny', '笑话', '冗談', 'ジョーク', '농담']],
  ['help', ['ช่วยอะไรได้', 'ทำอะไรได้บ้าง', 'ถามอะไรได้', 'what can you do', 'help me', '能做什么', '可以问什么', '何ができ', '뭘 할 수', '무엇을 할 수']],
  ['ack', ['โอเค', 'ok', 'okay', 'ได้เลย', 'เข้าใจแล้ว', 'รับทราบ', 'got it', 'cool', '好的', '明白', 'わかりました', '了解', '알겠', '오케이']],
  ['demo', ['ตัวอย่างระบบ', 'ระบบตัวอย่าง', 'เดโม', 'ทดลองใช้', 'ลองเล่น', 'demo', 'sample system', 'try a system', '演示', '试用', 'デモ', '데모', '체험']],
  ['services', ['บริการ', 'ทำอะไร', 'รับทำ', 'services', 'service', 'what do you do', '服务', 'サービス', '서비스']],
  ['greet', ['สวัสดี', 'หวัดดี', 'ดีครับ', 'ดีค่ะ', 'hello', 'hey', 'good morning', '你好', 'こんにちは', '안녕']]
];
// topics น้องคิทเท่น chats about rather than looks up
var SOCIAL = ['greet', 'thanks', 'howareyou', 'whoami', 'isbot', 'bye', 'compliment', 'cat', 'joke', 'help', 'ack'];
// the suggestion buttons, in the order they are offered
// starter cards on the empty screen: [topic, icon, title key, line under it]
var CARDS = [['services', 'bi-grid', 'chat.chip_services', 'ask.card_services'], ['price', 'bi-tag', 'chat.chip_price', 'ask.card_price'],
  ['process', 'bi-signpost-split', 'chat.chip_process', 'ask.card_process'], ['contact', 'bi-envelope', 'chat.chip_contact', 'ask.card_contact']];
var CHIPS = [['services', 'chat.chip_services'], ['demo', 'chat.chip_demo'], ['price', 'chat.chip_price'], ['process', 'chat.chip_process'],
  ['repair', 'chat.chip_repair'], ['contact', 'chat.chip_contact'], ['where', 'chat.chip_where']];
var STOP = ['the', 'and', 'you', 'your', 'can', 'tell', 'what', 'how', 'for', 'are', 'with', 'about', 'this', 'that', 'have', 'does', 'do', 'is', 'me', 'my', 'we', 'it', 'to', 'of', 'in', 'a', 'an',
  'ครับ', 'ค่ะ', 'คะ', 'นะ', 'ไหม', 'มั้ย', 'หน่อย', 'อยาก', 'ต้องการ', 'ได้', 'มี', 'ไหน', 'อะไร', 'บ้าง', 'การ', 'ของ', 'และ', 'ที่', 'เป็น', 'ให้', 'กับ', 'จะ', 'อยู่', 'แค่', 'ยังไง', 'อย่างไร', 'หรือ', 'เปล่า', 'ไหม', 'มั้ย', 'คือ', 'แล้ว', 'ล่ะ'];

// Split text into words, Thai, Chinese and Japanese included (they don't use spaces)
function segmenter(kind: Intl.SegmenterOptions['granularity']) {
  try { return new Intl.Segmenter(lang(), { granularity: kind }); } catch (e) { return null; }
}
function words(text: string) {
  var seg = segmenter('word'), out: string[] = [];
  text = text.toLowerCase();
  if (seg) Array.from(seg.segment(text)).forEach(function (s) { if (s.isWordLike) out.push(s.segment); });
  else out = text.split(/[\s,.;:!?()"']+/);
  return out.filter(function (w, i) { return w.length > 1 && STOP.indexOf(w) < 0 && out.indexOf(w) === i; });
}

// The site search: pages whose title and text best match the question
function findPages(q: string, index: PageEntry[], max?: number) {
  var phrase = q.trim().toLowerCase(), ws = words(q);
  if (!phrase) return [];
  return index.map(function (it) {
    var title = it.title.toLowerCase(), hay = (it.title + ' ' + it.body + ' ' + it.extra).toLowerCase();
    var score = title.indexOf(phrase) >= 0 ? 10 : hay.indexOf(phrase) >= 0 ? 4 : 0;
    ws.forEach(function (w) { score += title.indexOf(w) >= 0 ? 3 : hay.indexOf(w) >= 0 ? 1 : 0; });
    return { it: it, score: score };
  }).filter(function (h) { return h.score >= Math.min(2, Math.max(1, ws.length)); })
    .sort(function (a, b) { return b.score - a.score; }).slice(0, max || 3);
}

export function askUI() {
  // น้องคิทเท่น (Kitten), the company mascot, is the face of the assistant
  var FACE = '<span class="kc-ask-mark" aria-hidden="true"><img src="' + ROOT + 'assets/img/mascot/kitten-face-96.png" alt="" width="96" height="96" loading="lazy"></span>';
  var tools = document.querySelector('.header-tools');
  var headBtn = tools ? make('<button type="button" class="kc-search-btn" aria-label="Ask or search" data-i18n-aria="ask.open"><i class="bi bi-search" aria-hidden="true"></i></button>') : null;
  if (tools && headBtn) tools.insertBefore(headBtn, tools.firstChild);

  var dlg = make(
    '<div class="kc-ask" hidden>' +
    '<div class="kc-ask-box" role="dialog" aria-modal="true" aria-label="Kitten" data-i18n-aria="chat.title">' +
    '<div class="kc-ask-head">' +
    FACE +
    '<span class="kc-ask-who"><strong data-i18n="chat.title">Kitten</strong><small data-i18n="chat.note">Automated assistant</small></span>' +
    '<button type="button" class="kc-ask-icon kc-ask-new" hidden aria-label="New chat" data-i18n-aria="ask.new_chat"><i class="bi bi-pencil-square" aria-hidden="true"></i></button>' +
    '<button type="button" class="kc-ask-icon kc-ask-close" aria-label="Close" data-i18n-aria="chat.close"><i class="bi bi-x-lg" aria-hidden="true"></i></button>' +
    '</div>' +
    '<div class="kc-ask-scroll">' +
    '<div class="kc-ask-hello"><span class="kc-ask-logo" aria-hidden="true"><img src="' + ROOT + 'assets/img/mascot/kitten-256.png" alt="" width="256" height="265" loading="lazy"></span><h2>How can I help?</h2><p data-i18n="chat.greet">Ask about our services, prices or how to reach the team.</p></div>' +
    '<div class="kc-ask-thread" aria-live="polite"></div>' +
    '</div>' +
    '<div class="kc-ask-foot">' +
    '<button type="button" class="kc-ask-down" hidden aria-label="Latest message" data-i18n-aria="ask.down"><i class="bi bi-arrow-down" aria-hidden="true"></i></button>' +
    '<form class="kc-ask-composer">' +
    '<textarea rows={1} maxlength="400" autocomplete="off" placeholder="Ask" data-i18n-ph="chat.placeholder" aria-label="Message" data-i18n-aria="chat.placeholder"></textarea>' +
    '<button type="submit" class="kc-ask-send" disabled aria-label="Send" data-i18n-aria="chat.send"><i class="bi bi-arrow-up" aria-hidden="true"></i><i class="bi bi-stop-fill" aria-hidden="true"></i></button>' +
    '</form>' +
    '<div class="kc-ask-under"></div>' +
    '<p class="kc-ask-note"><span data-i18n="ask.privacy">Answers come from this website only. What you type stays in your browser.</span>' +
    ' <span class="kc-ask-keys" data-i18n="ask.hint">Enter to send · Shift + Enter for a new line</span></p>' +
    '</div></div></div>'
  );
  document.body.appendChild(dlg);
  [dlg].concat(headBtn ? [headBtn] : []).forEach(translate);

  var box = part(dlg, '.kc-ask-box');
  var scroller = part(dlg, '.kc-ask-scroll');
  var thread = part(dlg, '.kc-ask-thread');
  var foot = part(dlg, '.kc-ask-foot');
  var under = part(dlg, '.kc-ask-under');
  var form = part(dlg, '.kc-ask-composer');
  var input = part<HTMLTextAreaElement>(form, 'textarea');
  var sendBtn = part<HTMLButtonElement>(form, '.kc-ask-send');
  var newBtn = part(dlg, '.kc-ask-new');
  var downBtn = part(dlg, '.kc-ask-down');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  type Link = { label: string; href: string; icon?: string; external?: boolean };
  type Service = { key: string; slug: string; icon: string; title: string; desc: string; price: string };
  type Hit = ReturnType<typeof findPages>[number];
  type Reply = { html: string; intent: string | null; pages: Hit[] };
  var index: PageEntry[] = [], asked: string[] = [], busy = false, opener: HTMLElement | null = null, timers: ReturnType<typeof setTimeout>[] = [];
  var pending: { id: ReturnType<typeof setTimeout>; run: () => void } | null = null, skip = false, last = '';

  function later(fn: () => void, ms: number) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function services(): Service[] {
    return SERVICES.map(function (s) {
      return { key: s[0], slug: s[1], icon: s[2], title: t('services.list.' + s[0] + '.title', s[1]),
        desc: t('services.list.' + s[0] + '.description', ''), price: t('services.list.' + s[0] + '.price', '') };
    });
  }
  function page(s: Service) { return site('services/service-' + s.slug); }
  function links(list: Link[]) {
    return '<div class="kc-msg-links">' + list.map(function (l) {
      return '<a href="' + l.href + '"' + (l.external ? ' target="_blank" rel="noopener"' : '') + '>' +
        (l.icon ? '<i class="bi ' + l.icon + '" aria-hidden="true"></i>' : '') + '<span>' + escapeHtml(l.label) + '</span></a>';
    }).join('') + '</div>';
  }
  // One of Kitten's lines for a topic: the main chat.<topic> line plus the extra kitten.<topic> ones,
  // never the same one twice in a row. {name} becomes the visitor's name.
  var lastLine: Record<string, number> = {}, visitor = '', lastServices: string[] = [], nudged = false;
  function line(topic: string) {
    var main = raw('chat.' + topic), extra = raw('kitten.' + topic);
    var list = (typeof main === 'string' && main ? [main] : [] as string[]).concat(Array.isArray(extra) ? extra.map(String) : (typeof extra === 'string' ? [extra] : []));
    if (!list.length) return '';
    var i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === lastLine[topic]) i = (i + 1) % list.length;
    lastLine[topic] = i;
    return list[i].replace(/\{name\}/g, visitor);
  }
  function p(topic: string) { return '<p>' + escapeHtml(line(topic)) + '</p>'; }
  function hello() {
    var h = new Date().getHours();
    return t('kitten.hello_' + (h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'), '');
  }
  // "ผมชื่อบีม", "my name is Sam", "我叫小明", "名前はゆき", "제 이름은 민수" …
  function nameIn(text: string) {
    var m = text.match(/(?:ผม|ฉัน|หนู|เรา|ดิฉัน)ชื่อ(?:เล่น)?(?:ว่า)?\s*([^\s,.!?]{1,24})/) ||
      text.match(/\bmy name(?:'s| is)\s+([\p{L}'-]{1,20})/iu) || text.match(/\bcall me\s+(?!back\b|at\b|on\b|later\b|now\b)([\p{L}'-]{1,20})/iu) ||
      text.match(/我叫([\p{L}]{1,10})/u) || text.match(/名前は([\p{L}]{1,10}?)(?:です|だよ|。|$)/u) ||
      text.match(/제 이름은\s*([\p{L}]{1,10}?)(?:입니다|이에요|예요|이야|야)/u);
    // drop the polite ending Thai speakers add: ครับ ค่ะ นะ จ้า
    return m ? m[1].replace(/(ครับ|ค่ะ|คะ|นะ|จ้า|จ้ะ|จ้ะ)+$/, '').slice(0, 20) : '';
  }
  // now and then, a friendly nudge after a real answer (never twice in a row)
  function nudge(html: string) {
    if (nudged || Math.random() > 0.4) { nudged = false; return html; }
    nudged = true;
    return html + '<p class="kc-msg-nudge">' + escapeHtml(line('nudge')) + '</p>';
  }
  function emailLink(): Link { return { label: t('chat.email_btn', 'Email the team'), href: MAIL, icon: 'bi-envelope' }; }
  function callLink(): Link { return { label: t('chat.call_btn', 'Call'), href: 'tel:+66808850555', icon: 'bi-telephone' }; }

  function serviceCards(list: Service[]) {
    return list.map(function (s) {
      return '<div class="kc-msg-card"><strong>' + escapeHtml(s.title) + '</strong><p>' + escapeHtml(s.desc) + '</p>' +
        '<p class="kc-msg-price">' + escapeHtml(s.price) + '</p>' +
        '<a href="' + page(s) + '">' + escapeHtml(t('chat.open_page', 'Open')) + ' <i class="bi bi-arrow-right"></i></a></div>';
    }).join('');
  }

  // The FAQ knowledge base: every question answered on the site (the demo hub and each demo page),
  // in the visitor's language, with the page it comes from
  type Faq = { q: string; a: string; href: string; icon: string };
  function faqs() {
    var out: Faq[] = [];
    function add(pre: string, href: string, icon: string) {
      for (var n = 1; n <= 6; n++) {
        var q = t(pre + '.faq_q' + n, ''), a = t(pre + '.faq_a' + n, '');
        if (q && a) out.push({ q: q, a: a, href: href, icon: icon });
      }
    }
    add('demo.hub', site('demo'), 'bi-play-circle');
    DEMOS.forEach(function (d) { add('demo.' + d[0], site('demo/' + d[1]), d[2]); });
    return out;
  }
  // The FAQ entry that best matches the question, if it shares enough words with it
  function bestFaq(text: string) {
    var ws = words(text);
    if (ws.length < 2) return null;
    var best: { f: Faq; score: number; ratio: number } | null = null;
    faqs().forEach(function (f) {
      var q = f.q.toLowerCase(), a = f.a.toLowerCase(), hit = 0, score = 0;
      ws.forEach(function (w) { if (q.indexOf(w) >= 0) { hit++; score += 2; } else if (a.indexOf(w) >= 0) score += 0.5; });
      var ratio = hit / ws.length;
      if (hit >= 2 && ratio >= 0.5 && (!best || score > best.score)) best = { f: f, score: score, ratio: ratio };
    });
    return best as { f: Faq; score: number; ratio: number } | null;
  }
  function faqAnswer(f: Faq) {
    return '<p class="kc-msg-q">' + escapeHtml(f.q) + '</p><p>' + escapeHtml(f.a) + '</p>' +
      links([{ label: t('chat.faq_open', 'Open this page'), href: f.href, icon: f.icon }, emailLink()]);
  }
  // Live demos that match the question; the six most tried ones when nothing matches
  function demoCards(text?: string) {
    var demoIndex = index.filter(function (it) { return it.href.indexOf('/demo/') >= 0; });
    var hits = text ? findPages(text, demoIndex, 4).map(function (h) { return h.it; }) : [];
    if (!hits.length) hits = demoIndex.slice(0, 6);
    return links(hits.map(function (it) { return { label: it.title, href: it.href, icon: it.icon }; })
      .concat([{ label: t('chat.demo_btn', 'See all demos'), href: site('demo'), icon: 'bi-grid' }]));
  }

  // The answer for a topic, as HTML
  function compose(intent: string | null, matched?: string[] | null, text?: string) {
    var list = services();
    if (matched && matched.length) {
      return serviceCards(list.filter(function (s) { return matched.indexOf(s.key) >= 0; }).slice(0, 3)) + links([emailLink()]);
    }
    switch (intent) {
      case 'greet': return '<p>' + escapeHtml(hello() + ' ' + line(visitor ? 'greet_named' : 'greet')) + '</p>';
      case 'thanks': return p(visitor ? 'thanks_named' : 'thanks');
      case 'cat':
        return p('cat') + links([{ label: 'FUFU Pet Care', href: 'https://fufupetcare.com', icon: 'bi-heart', external: true }]);
      case 'howareyou': case 'whoami': case 'isbot': case 'bye': case 'compliment': case 'joke': case 'help': case 'ack':
        return p(intent);
      case 'demo':
        return p('demo') + demoCards(text);
      case 'services':
        return p('services') + links(list.map(function (s) { return { label: s.title, href: page(s), icon: s.icon }; }));
      case 'price':
        return p('price') + '<ul class="kc-msg-prices">' + list.map(function (s) {
          return '<li><a href="' + page(s) + '">' + escapeHtml(s.title) + '</a><span>' + escapeHtml(s.price) + '</span></li>';
        }).join('') + '</ul>' + links([emailLink()]);
      case 'repair':
        return p('repair') + links(list.filter(function (s) {
          return ['pc_build', 'phone_repair', 'pc_repair'].indexOf(s.key) >= 0;
        }).map(function (s): Link { return { label: s.title, href: page(s), icon: s.icon }; }).concat([emailLink()]));
      case 'contact':
        return p('contact') + '<p class="kc-msg-strong">kittencode.co.ltd@gmail.com<br>+66 80 885 0555</p>' + links([emailLink(), callLink()]);
      case 'where':
        return p('where') + links([{ label: t('chat.map_btn', 'Open map'), icon: 'bi-geo-alt', external: true,
          href: 'https://www.google.com/maps/search/?api=1&query=16.768030%2C100.223462' }]);
      case 'process':
        return p('process') + '<ol class="kc-msg-steps">' + [1, 2, 3, 4, 5].map(function (n) {
          return '<li><strong>' + escapeHtml(t('process.s' + n + '.title', '')) + '</strong> ' + escapeHtml(t('process.s' + n + '.desc', '')) + '</li>';
        }).join('') + '</ol>' + links([emailLink()]);
      case 'payment':
        return p('payment') + links([{ label: t('chat.payment_btn', 'See payment details'), href: home('payment'), icon: 'bi-credit-card' }]);
      case 'hours': return p('hours') + links([emailLink(), callLink()]);
      case 'about': return p('about') + links([{ label: t('about.heading', 'About us'), href: home('about'), icon: 'bi-info-circle' }]);
      case 'fufu': return p('fufu') + links([{ label: 'fufupetcare.com', href: 'https://fufupetcare.com', icon: 'bi-box-arrow-up-right', external: true }]);
      case 'portfolio': return p('portfolio') + links([{ label: t('chat.portfolio_btn', 'See portfolio'), href: home('portfolio'), icon: 'bi-images' }]);
      case 'legal':
        return p('legal') + links([
          { label: t('policy.privacy_title', 'Privacy Policy'), href: site('privacy'), icon: 'bi-shield-lock' },
          { label: t('policy.terms_title', 'Terms & Conditions'), href: site('terms'), icon: 'bi-file-earmark-text' },
          { label: t('policy.cookies_title', 'Cookie Policy'), href: site('cookies'), icon: 'bi-cookie' }]);
    }
    return '';
  }

  // Work out what the visitor means; returns { html, intent, pages }
  function understand(text: string): Reply {
    var lower = text.toLowerCase(), q = ' ' + lower + ' ';
    var name = nameIn(text);
    if (name) { visitor = name; return { html: p('name_ack'), intent: 'name', pages: [] }; }
    var matched = Object.keys(ALIASES).filter(function (k) {
      var title = t('services.list.' + k + '.title', '').toLowerCase();
      return (title && q.indexOf(title) >= 0) || ALIASES[k].some(function (a) { return q.indexOf(a) >= 0; });
    }).slice(0, 3);
    var found = INTENTS.filter(function (it) { return it[1].some(function (w) { return q.indexOf(w) >= 0; }); }).map(function (it) { return it[0]; });
    if (/^\s*(hi|hey|yo)\b/.test(lower) && found.indexOf('greet') < 0) found.push('greet');
    // "ok" only counts as a reply on its own, not inside a longer question
    if (lower.trim().length > 14) found = found.filter(function (f) { return f !== 'ack'; });
    var topics = found.filter(function (f) { return SOCIAL.indexOf(f) < 0; });
    var social = found.filter(function (f) { return SOCIAL.indexOf(f) >= 0; });
    var pages = findPages(text, index, 3);
    // "hi, how much is…" gets a short hello before the answer
    var lead = social.indexOf('greet') >= 0 && (topics.length || matched.length) ? '<p>' + escapeHtml(hello()) + '</p>' : '';

    // a question the site already answers word for word (FAQ) gets that answer
    var fq = bestFaq(text);
    if (fq && fq.ratio >= 0.6 && ['contact', 'where', 'payment', 'hours'].indexOf(topics[0]) < 0) {
      return { html: lead + faqAnswer(fq.f), intent: 'faq', pages: pages };
    }
    // "I want to try a demo for …": the matching live demos
    if (topics[0] === 'demo' || (topics.indexOf('demo') >= 0 && !matched.length)) {
      return { html: lead + compose('demo', null, text), intent: 'demo', pages: [] };
    }
    // a specific service wins over general topics, except contact, place, payment, policy, hours and process questions
    if (matched.length && ['contact', 'where', 'payment', 'legal', 'hours', 'process'].indexOf(topics[0]) < 0 &&
        !(topics[0] === 'repair' && matched.every(function (k) { return ['pc_build', 'phone_repair', 'pc_repair'].indexOf(k) < 0; }))) {
      lastServices = matched;
      return { html: nudge(lead + compose(null, matched)), intent: 'service', pages: pages };
    }
    // "and the price?" right after talking about a service: that service's price
    if (topics[0] === 'price' && lastServices.length && words(text).length <= 4) {
      return { html: lead + p('price_for') + compose(null, lastServices), intent: 'price', pages: [] };
    }
    if (topics.length) {
      // up to two topics in one message, e.g. "price and how to contact you"
      var html = lead + topics.slice(0, 2).map(function (f) { return compose(f, null, text); }).join('<hr class="kc-msg-sep">');
      return { html: nudge(html), intent: topics[0], pages: pages };
    }
    if (social.length) return { html: compose(social[0]), intent: social[0], pages: [] };
    // nothing recognised: the closest pages (the search), if they match a good share of the words, then the team
    if (fq) return { html: faqAnswer(fq.f), intent: 'faq', pages: pages };
    var need = Math.max(2, Math.ceil(words(text).length / 2));
    pages = pages.filter(function (h) { return h.score >= need; });
    if (pages.length) return { html: p('fallback') + links([emailLink()]), intent: null, pages: pages };
    return { html: p('fallback_none') + links([emailLink()]), intent: null, pages: [] };
  }

  function sourcesHtml(pages: Hit[], answerHtml: string) {
    pages = pages.filter(function (h) { return answerHtml.indexOf('href="' + h.it.href + '"') < 0; });
    if (!pages.length) return '';
    return '<div class="kc-sources"><p class="kc-sources-label" data-i18n="ask.sources">' + escapeHtml(t('ask.sources', 'On this site')) + '</p>' +
      pages.map(function (h) {
        var body = h.it.body.replace(/\s+/g, ' ').trim();
        return '<a class="kc-source" href="' + h.it.href + '"><i class="bi ' + h.it.icon + '" aria-hidden="true"></i>' +
          '<span><strong>' + escapeHtml(h.it.title) + '</strong>' + (body ? '<small>' + escapeHtml(body.slice(0, 96)) + (body.length > 96 ? '…' : '') + '</small>' : '') + '</span>' +
          '<i class="bi bi-arrow-up-right kc-source-go" aria-hidden="true"></i></a>';
      }).join('') + '</div>';
  }
  function followHtml() {
    var next = CHIPS.filter(function (c) { return asked.indexOf(c[0]) < 0; }).slice(0, 3);
    if (!next.length) return '';
    return '<div class="kc-follow">' + next.map(function (c) {
      return '<button type="button" data-intent="' + c[0] + '"><i class="bi bi-arrow-return-right" aria-hidden="true"></i>' + escapeHtml(t(c[1], c[0])) + '</button>';
    }).join('') + '</div>';
  }

  /* ---- conversation ---- */
  function nearBottom() { return scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80; }
  function toBottom(smooth: boolean) { scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth && !reduce ? 'smooth' : 'auto' }); }

  // Move from the empty start screen to a conversation, sliding the message box down
  function startChat() {
    if (dlg.classList.contains('is-chat')) return;
    var before = form.getBoundingClientRect().top;
    dlg.classList.add('is-chat');
    newBtn.hidden = false;
    if (reduce) return;
    var shift = before - form.getBoundingClientRect().top;
    foot.style.transition = 'none';
    foot.style.transform = 'translateY(' + shift + 'px)';
    foot.getBoundingClientRect();
    foot.style.transition = '';
    foot.style.transform = '';
  }

  // Reveal the answer word by word behind a text cursor, the way chat apps stream a reply.
  // The stop button (or a second Enter) shows the rest at once.
  function stream(el: HTMLElement, done: () => void) {
    if (reduce) { done(); return; }
    var seg = segmenter('word'), units: HTMLElement[] = [];
    (function walk(node: Node) {
      Array.from(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var value = n.nodeValue || '';
          if (!value.trim()) return;
          var parts = seg ? Array.from(seg.segment(value), function (s) { return s.segment; }) : value.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (w) {
            if (!w) return;
            var s = document.createElement('span');
            s.className = 'kc-w';
            s.textContent = w;
            frag.appendChild(s);
            units.push(s);
          });
          n.parentNode!.replaceChild(frag, n);
        } else if (n instanceof HTMLElement) {
          if (n.matches('i.bi')) { n.classList.add('kc-w'); units.push(n); return; }
          if (n.matches('.kc-msg-links a, .kc-msg-card, .kc-msg-prices li, .kc-msg-steps li, .kc-msg-strong')) n.classList.add('kc-hold');
          walk(n);
        }
      });
    })(el);
    var caret = document.createElement('span');
    caret.className = 'kc-caret';
    caret.setAttribute('aria-hidden', 'true');
    var i = 0, per = Math.max(1, Math.ceil(units.length / 55)), stick = true;
    el.classList.add('is-streaming');
    function show(u: HTMLElement) {
      u.classList.add('on');
      var hold = u.closest('.kc-hold');
      if (hold) hold.classList.add('on');
    }
    (function tick() {
      var n = skip ? units.length : per;
      for (var k = 0; k < n && i < units.length; k++, i++) show(units[i]);
      if (i < units.length) {
        if (units[i - 1].tagName === 'SPAN') units[i - 1].after(caret);
        if (stick) toBottom(false);
        later(tick, 24);
      } else {
        caret.remove();
        el.classList.remove('is-streaming');
        if (stick) toBottom(false);
        done();
      }
    })();
    scroller.addEventListener('wheel', function off() { stick = false; scroller.removeEventListener('wheel', off); }, { passive: true });
    scroller.addEventListener('touchmove', function off() { stick = false; scroller.removeEventListener('touchmove', off); }, { passive: true });
  }

  function userTurn(text: string) {
    thread.appendChild(make('<div class="kc-turn kc-turn-user"><div class="kc-bubble">' + escapeHtml(text).replace(/\n/g, '<br>') + '</div></div>'));
  }

  // While "thinking", count through the site's pages: that is the search it really runs
  function scanning(total: number) {
    return '<div class="kc-thinking"><p class="kc-thinking-label"><i class="bi bi-search" aria-hidden="true"></i>' +
      '<span class="kc-scan-text">' + escapeHtml(t('ask.scanning', 'Searching {n}/{total} pages').replace('{n}', '0').replace('{total}', String(total))) + '</span></p>' +
      '<div class="kc-skel" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<div class="kc-scan-bar" aria-hidden="true"><i></i></div></div>';
  }

  function botTurn(reply: Reply) {
    var total = index.length;
    var wait = skip ? 0 : 520 + Math.random() * 420;
    var turn = make('<div class="kc-turn kc-turn-bot">' + FACE + '<div class="kc-turn-body">' + scanning(total) + '</div></div>');
    thread.appendChild(turn);
    toBottom(true);
    var body = part(turn, '.kc-turn-body');
    var label = part(body, '.kc-scan-text');
    var bar = part(body, '.kc-scan-bar i');
    var started = Date.now();
    (function count() {
      if (!label.isConnected) return;
      var f = Math.min(1, (Date.now() - started) / Math.max(1, wait));
      label.textContent = t('ask.scanning', 'Searching {n}/{total} pages').replace('{n}', String(Math.round(f * total))).replace('{total}', String(total));
      bar.style.transform = 'scaleX(' + f.toFixed(3) + ')';
      if (f < 1) requestAnimationFrame(count);
    })();
    function answerNow() {
      pending = null;
      body.innerHTML = '<div class="kc-answer">' + reply.html + '</div>';
      stream(body.firstElementChild as HTMLElement, function () {
        var stick = nearBottom() || reduce;
        var extra = make('<div class="kc-after">' + sourcesHtml(reply.pages, reply.html) +
          '<div class="kc-actions"><button type="button" class="kc-copy" aria-label="Copy" data-i18n-aria="ask.copy"><i class="bi bi-copy" aria-hidden="true"></i><span data-i18n="ask.copy">Copy</span></button></div>' +
          followHtml() + '</div>');
        body.appendChild(extra);
        translate(extra);
        requestAnimationFrame(function () { extra.classList.add('on'); if (stick) toBottom(true); });
        busy = false;
        skip = false;
        refresh();
      });
    }
    pending = { id: later(answerNow, wait), run: answerNow };
  }

  // Stop button: skip the wait and show the whole answer now
  function hurry() {
    if (!busy) return;
    skip = true;
    if (pending) { clearTimeout(pending.id); pending.run(); }
  }

  function ask(text: string, intent?: string | null) {
    text = text.trim();
    if (!text || busy) return;
    busy = true;
    last = text;
    startChat();
    thread.querySelectorAll('.kc-follow').forEach(function (f) { f.remove(); });
    userTurn(text);
    // a suggestion already names its topic, so it needs no page search
    var reply: Reply = intent ? { html: compose(intent), intent: intent, pages: [] } : understand(text);
    if (reply.intent && asked.indexOf(reply.intent) < 0) asked.push(reply.intent);
    botTurn(reply);
    input.value = '';
    refresh();
  }

  /* ---- start screen: starter cards, or matching pages while typing ---- */
  function fillUnder() {
    if (dlg.classList.contains('is-chat')) { under.innerHTML = ''; return; }
    var q = input.value.trim();
    if (!q) {
      if (under.querySelector('.kc-ask-cards')) return;
      under.innerHTML = '<div class="kc-ask-cards">' + CARDS.map(function (c, i) {
        var title = t(c[2], c[0]);
        return '<button type="button" class="kc-ask-card" data-intent="' + c[0] + '" data-label="' + escapeHtml(title) + '" style="--i:' + i + '">' +
          '<i class="bi ' + c[1] + '" aria-hidden="true"></i><span><strong>' + escapeHtml(title) + '</strong><small>' + escapeHtml(t(c[3], '')) + '</small></span>' +
          '<i class="bi bi-arrow-right kc-ask-card-go" aria-hidden="true"></i></button>';
      }).join('') + '</div>';
      return;
    }
    var hits = findPages(q, index, 4);
    under.innerHTML = !hits.length ? '' : '<div class="kc-ask-pages"><p class="kc-sources-label">' + escapeHtml(t('ask.pages', 'Go to a page')) + '</p>' +
      hits.map(function (h) {
        return '<a class="kc-source" href="' + h.it.href + '"><i class="bi ' + h.it.icon + '" aria-hidden="true"></i><span><strong>' + escapeHtml(h.it.title) + '</strong></span>' +
          '<i class="bi bi-arrow-up-right kc-source-go" aria-hidden="true"></i></a>';
      }).join('') + '</div>';
  }
  function grow() {
    if (dlg.hidden) return;
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 168) + 'px';
  }
  function refresh() {
    sendBtn.disabled = !busy && !input.value.trim();
    sendBtn.classList.toggle('is-busy', busy);
    var key = busy ? 'ask.stop' : 'chat.send';
    sendBtn.setAttribute('data-i18n-aria', key);
    sendBtn.setAttribute('aria-label', t(key, busy ? 'Stop' : 'Send'));
    sendBtn.setAttribute('title', t(key, busy ? 'Stop' : 'Send'));
    grow();
    fillUnder();
  }

  // The greeting writes itself in, word by word
  function helloIn() {
    var h = part(dlg, '.kc-ask-hello h2');
    var text = t('ask.hello', 'How can I help?');
    if (reduce) { h.textContent = text; return; }
    var seg = segmenter('word');
    var parts = seg ? Array.from(seg.segment(text), function (s) { return s.segment; }) : text.split(/(\s+)/);
    h.innerHTML = parts.map(function (w, i) { return '<span style="--i:' + i + '">' + escapeHtml(w) + '</span>'; }).join('');
    h.setAttribute('aria-label', text);
  }

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    busy = false;
    skip = false;
    pending = null;
    asked = [];
    thread.innerHTML = '';
    dlg.classList.remove('is-chat');
    newBtn.hidden = true;
    downBtn.hidden = true;
    input.value = '';
    under.innerHTML = '';
    helloIn();
    refresh();
    input.focus();
  }

  function open(from: HTMLElement | null) {
    if (!dlg.hidden) return;
    opener = from || (document.activeElement as HTMLElement | null);
    index = buildIndex();
    translate(dlg);
    if (!dlg.classList.contains('is-chat')) { under.innerHTML = ''; helloIn(); }
    dlg.hidden = false;
    // grow out of the button that opened it
    var b = box.getBoundingClientRect(), o = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    box.style.transformOrigin = o && o.width ? (o.left + o.width / 2 - b.left) + 'px ' + (o.top + o.height / 2 - b.top) + 'px' : '';
    refresh();
    lock(true);
    requestAnimationFrame(function () { dlg.classList.add('open'); input.focus({ preventScroll: true }); });
  }
  function close() {
    dlg.classList.remove('open');
    lock(false);
    setTimeout(function () { dlg.hidden = true; }, 260);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }

  if (headBtn) headBtn.addEventListener('click', function () { open(headBtn); });
  part(dlg, '.kc-ask-close').addEventListener('click', close);
  newBtn.addEventListener('click', reset);
  downBtn.addEventListener('click', function () { toBottom(true); });
  scroller.addEventListener('scroll', function () {
    downBtn.hidden = !dlg.classList.contains('is-chat') || nearBottom();
  }, { passive: true });
  form.addEventListener('submit', function (e) { e.preventDefault(); if (busy) hurry(); else ask(input.value); });
  input.addEventListener('input', refresh);
  input.addEventListener('keydown', function (e) {
    // Enter sends; Shift+Enter is a new line; never send while an IME (Thai, Japanese…) is composing
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      if (busy) hurry(); else ask(input.value);
    }
    // ↑ in an empty box brings back the last question to edit
    else if (e.key === 'ArrowUp' && !input.value && last) {
      e.preventDefault();
      input.value = last;
      refresh();
      input.setSelectionRange(last.length, last.length);
    }
  });
  dlg.addEventListener('click', function (e) {
    var el = e.target as Element;
    if (el === dlg) { close(); return; }
    var chip = el.closest('[data-intent]');
    if (chip) { ask(chip.getAttribute('data-label') || chip.textContent || '', chip.getAttribute('data-intent')); return; }
    var copy = el.closest('.kc-copy');
    if (copy) {
      var done = copy;
      var text = part(done.closest('.kc-turn-body')!, '.kc-answer').innerText;
      var label = part(done, 'span');
      var icon = part(done, '.bi');
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
        label.textContent = t('ask.copied', 'Copied');
        icon.className = 'bi bi-check2';
        done.classList.add('is-done');
        setTimeout(function () { label.textContent = t('ask.copy', 'Copy'); icon.className = 'bi bi-copy'; done.classList.remove('is-done'); }, 1600);
      }).catch(function () { });
      return;
    }
    if (el.closest('a[href]') && !el.closest('a[target]')) close();
  });
  document.addEventListener('keydown', function (e) {
    var active = document.activeElement as HTMLElement | null;
    var typing = !!active && (/INPUT|TEXTAREA|SELECT/.test(active.tagName) || active.isContentEditable);
    if (e.key === 'Escape' && !dlg.hidden) { close(); return; }
    if (dlg.hidden && ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
      e.preventDefault();
      open(headBtn);
    }
  });
  document.addEventListener('kc:langchange', function () {
    [dlg].concat(headBtn ? [headBtn] : []).forEach(translate);
    if (!dlg.hidden) {
      index = buildIndex();
      under.innerHTML = '';
      if (!dlg.classList.contains('is-chat')) helloIn();
      refresh();
    }
  });
}
