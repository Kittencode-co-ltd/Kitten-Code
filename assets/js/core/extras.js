/**
 * Kitten Code — small extras shared by every public page (loaded by layout.js):
 *   1. Site index       titles and text of every page, for Ask to search
 *   2. Theme song       a pill at the bottom-left that plays the Kitten Code song
 *                       (Thai version for Thai, international version otherwise)
 *   3. Mini games       Bug Hunt, Snake and XO behind a button on the right-hand rail
 *   4. Cookie notice    asks once; optional storage waits for consent
 *   5. Ask              site search and chat assistant in one: the header search
 *                       button, "/" or Ctrl/⌘+K opens it
 * Strings come from assets/i18n/<lang>.json (ask.*, chat.*, music.*, game.*, consent.*).
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var ROOT = new URL('../../../', script ? script.src : location.href).href;
  var isHome = document.body.classList.contains('index-page');

  function raw(key) { return window.KCi18n ? window.KCi18n.t(key) : undefined; }
  function t(key, fallback) { var v = raw(key); return typeof v === 'string' && v ? v : fallback; }
  function lang() { return (window.KCi18n && window.KCi18n.lang) || document.documentElement.lang || 'en'; }
  function home(id) { return isHome ? '#' + id : ROOT + 'index.html#' + id; }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function make(html) {
    var box = document.createElement('div');
    box.innerHTML = html.trim();
    return box.firstChild;
  }
  // Translate only our own nodes (data-i18n text, data-i18n-ph placeholder, data-i18n-aria label)
  function all(root, sel) {
    var list = Array.prototype.slice.call(root.querySelectorAll(sel));
    if (root.matches && root.matches(sel)) list.unshift(root);
    return list;
  }
  function translate(root) {
    all(root, '[data-i18n]').forEach(function (n) {
      var v = raw(n.getAttribute('data-i18n'));
      if (typeof v === 'string' && v) n.textContent = v;
    });
    all(root, '[data-i18n-ph]').forEach(function (n) {
      n.setAttribute('placeholder', t(n.getAttribute('data-i18n-ph'), n.getAttribute('placeholder')));
    });
    all(root, '[data-i18n-aria]').forEach(function (n) {
      var v = t(n.getAttribute('data-i18n-aria'), n.getAttribute('aria-label'));
      n.setAttribute('aria-label', v);
      n.setAttribute('title', v);
    });
  }
  function lock(on) { document.documentElement.classList.toggle('kc-lock', on); }

  /* Cookie consent: { v, pref, media, at } in localStorage "kc-consent".
     Necessary storage (language, theme, this choice) is always on. */
  var CONSENT = 'kc-consent';
  function consent() {
    try { var c = JSON.parse(localStorage.getItem(CONSENT) || 'null'); return c && c.v === 1 ? c : null; } catch (e) { return null; }
  }
  function allowed(kind) { var c = consent(); return !!(c && c[kind]); }
  function saveConsent(pref, media) {
    try { localStorage.setItem(CONSENT, JSON.stringify({ v: 1, pref: !!pref, media: !!media, at: new Date().toISOString() })); } catch (e) { }
    if (!pref) {
      try { ['kc-music', 'kc-bughunt-best', 'kc-snake-best'].forEach(function (k) { localStorage.removeItem(k); }); sessionStorage.removeItem('kc-music-time'); } catch (e) { }
    }
    document.dispatchEvent(new CustomEvent('kc:consent', { detail: consent() }));
  }

  /* ------------------------------------------------------------------
   * 1. Site index: what Ask (section 5) searches
   * ------------------------------------------------------------------ */
  var SERVICES = [
    ['web_app', 'web-app', 'bi-display'], ['mobile_app', 'mobile-app', 'bi-phone'], ['chatbot', 'chatbot', 'bi-robot'],
    ['ai_training', 'ai-training', 'bi-mortarboard'], ['erp', 'erp', 'bi-cpu'], ['system_analysis', 'system-analysis', 'bi-diagram-3'],
    ['data_analysis', 'data-analysis', 'bi-graph-up-arrow'], ['multimedia_production', 'multimedia-production', 'bi-film'],
    ['consult', 'consult', 'bi-people'], ['workshops', 'workshops', 'bi-easel'], ['rnd', 'rnd', 'bi-lightbulb'],
    ['pc_build', 'pc-build', 'bi-pc-display'], ['phone_repair', 'phone-repair', 'bi-phone-vibrate'], ['pc_repair', 'pc-repair', 'bi-tools']
  ];
  // [section id, title key, text keys, icon]
  var SECTIONS = [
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
  var EXTRA_WORDS = {
    contact: 'email mail kittencode.co.ltd@gmail.com phone call +66 080 885 0555 0808850555 083 330 3393 0833303393 phitsanulok พิษณุโลก อีเมล เบอร์ โทร',
    team: 'Pimsiree Supawit Chaiyakan Paphawadee Yanisa Chanon Patcharee Natchanon CEO CTO',
    product: 'FUFU Pet Care app แอป',
    payment: 'kbank kasikorn krungthai ktb alipay paypal bank transfer qr กสิกร กรุงไทย โอน',
    credentials: 'depa ip mart asean copyright dbd ลิขสิทธิ์ รางวัล'
  };

  // live demos: [i18n key, page slug, icon, extra search words people type]
  var DEMOS = [
    ['qr', 'qr-ordering', 'bi-qr-code-scan', 'qr ordering restaurant queue kitchen menu table สแกน สั่งอาหาร จองคิว ร้านอาหาร คิว เมนู จอครัว pos'],
    ['ticket', 'ticketing', 'bi-ticket-perforated', 'ticket ticketing cinema concert seat booking จองตั๋ว ตั๋วหนัง คอนเสิร์ต ที่นั่ง โรงหนัง'],
    ['event', 'event-agency', 'bi-calendar-event', 'event agency organizer rsvp invitation check-in อีเวนต์ อีเว้นท์ จัดงาน ออแกไนเซอร์ บัตรเชิญ เช็กอิน crm'],
    ['factory', 'factory', 'bi-buildings', 'factory manufacturing hrm hr erp pos bom stock clock in leave payroll โรงงาน ผลิต ลงเวลา ขอลา สต็อก วัตถุดิบ เงินเดือน บุคคล'],
    ['etax', 'e-tax', 'bi-receipt', 'e-tax etax invoice receipt quotation vat withholding promptpay billing ใบกำกับภาษี ใบเสร็จ ใบแจ้งหนี้ ใบเสนอราคา วางบิล ภาษี หัก ณ ที่จ่าย พร้อมเพย์ erp บัญชี'],
    ['agent', 'ai-agent', 'bi-chat-dots', 'ai agent chatbot line oa line official account messenger auto reply แชทบอท ไลน์ ตอบแชท อัตโนมัติ เอไอ'],
    ['clinic', 'clinic-booking', 'bi-calendar2-heart', 'clinic salon spa booking appointment loyalty points member คลินิก ร้านเสริมสวย สปา จองคิว นัดหมาย สะสมแต้ม สมาชิก ทันตกรรม'],
    ['bi', 'sales-dashboard', 'bi-graph-up-arrow', 'dashboard bi sales report forecast analytics แดชบอร์ด ยอดขาย รายงาน พยากรณ์ วิเคราะห์ข้อมูล หลายสาขา'],
    ['est', 'project-estimator', 'bi-calculator', 'estimate estimator quote quotation price calculator scope budget lead ประเมินราคา ใบเสนอราคา คำนวณราคา งบประมาณ ขอบเขตงาน ค่าทำเว็บ ค่าทำแอป'],
    ['repair', 'repair-tracking', 'bi-tools', 'repair service job tracking ticket warranty phone computer ซ่อม ร้านซ่อม ติดตามงานซ่อม ซ่อมมือถือ ซ่อมคอม ใบรับเครื่อง ประกัน สถานะงาน'],
    ['train', 'workshop-certificate', 'bi-award', 'workshop training seminar course registration check-in certificate verify อบรม สัมมนา ลงทะเบียน เช็กอิน ใบประกาศ ใบประกาศนียบัตร เกียรติบัตร ตรวจสอบใบประกาศ'],
    ['iot', 'iot-dashboard', 'bi-broadcast', 'iot sensor monitoring temperature humidity cold room cold chain smart farm greenhouse alert ไอโอที เซนเซอร์ วัดอุณหภูมิ ห้องเย็น สมาร์ทฟาร์ม โรงเรือน แจ้งเตือน ความชื้น'],
    ['dorm', 'dorm-management', 'bi-house-door', 'dorm dormitory apartment rental room tenant meter bill rent line หอพัก อพาร์ตเมนต์ ห้องเช่า ผู้เช่า จดมิเตอร์ ค่าน้ำ ค่าไฟ บิลค่าเช่า แจ้งหนี้'],
    ['pc', 'pc-builder', 'bi-pc-display', 'pc builder configurator custom pc spec compatibility cpu gpu psu จัดสเปกคอม ประกอบคอม สเปกคอม การ์ดจอ ซีพียู พาวเวอร์ เช็กความเข้ากันได้'],
    ['video', 'video-review', 'bi-camera-reels', 'video review approval feedback comment timecode version production agency client ส่งงานวิดีโอ รีวิววิดีโอ คอมเมนต์ ขอแก้ อนุมัติงาน โปรดักชัน ตัดต่อ'],
    ['deliv', 'delivery-tracking', 'bi-scooter', 'delivery app food ordering rider tracking dispatch map gps เดลิเวอรี ส่งอาหาร แอปสั่งอาหาร ไรเดอร์ ติดตามไรเดอร์ แผนที่ จัดส่ง'],
    ['wms', 'warehouse-wms', 'bi-upc-scan', 'wms warehouse inventory stock barcode scan receiving picking packing cycle count stock card คลังสินค้า สต็อก บาร์โค้ด รับสินค้า หยิบสินค้า ตรวจนับ นับสต็อก สต็อกการ์ด'],
    ['fit', 'fitness-membership', 'bi-activity', 'fitness gym membership class booking yoga waitlist qr check-in ฟิตเนส ยิม สมาชิก จองคลาส เช็กอิน 健身 会员 フィットネス ジム 피트니스 헬스장'],
    ['course', 'online-course', 'bi-mortarboard', 'online course e-learning lms quiz certificate learner progress training คอร์สออนไลน์ อีเลิร์นนิง แบบทดสอบ ใบประกาศ อบรม 在线课程 测验 オンライン講座 テスト 온라인 강좌 퀴즈'],
    ['req', 'requirements-workflow', 'bi-diagram-3', 'system analysis requirements workflow use case spec diagram swimlane วิเคราะห์ระบบ ความต้องการ เวิร์กโฟลว์ ยูสเคส สเปก 系统分析 需求 用例 システム分析 要件 ユースケース 시스템 분석 요구사항 유스케이스'],
    ['shop', 'online-shop', 'bi-shop', 'online shop e-commerce store cart checkout stock inventory shipping ร้านค้าออนไลน์ เว็บขายของ ตะกร้า สต็อก อีคอมเมิร์ซ 网店 电商 购物车 ネットショップ EC 온라인 쇼핑몰'],
    ['hr', 'hr-payroll', 'bi-person-workspace', 'hr hrm payroll salary payslip leave attendance time clock ระบบ hr ลงเวลา ลางาน เงินเดือน สลิป ประกันสังคม 人事 考勤 薪资 勤怠 給与 근태 급여'],
    ['hotel', 'hotel-booking', 'bi-door-open', 'hotel resort booking reservation room front desk housekeeping homestay ระบบจองโรงแรม รีสอร์ต จองห้องพัก โฮมสเตย์ เช็กอิน 酒店 预订 民宿 ホテル 予約 호텔 예약'],
    ['school', 'school-system', 'bi-backpack2', 'school student records attendance timetable grades gradebook parent app ระบบโรงเรียน ทะเบียนนักเรียน เช็กชื่อ ตารางเรียน ผลการเรียน เกรด ผู้ปกครอง 学校 学籍 课表 成绩 学校 時間割 成績 학교 시간표 성적'],
    ['crm', 'crm-pipeline', 'bi-kanban', 'crm sales pipeline leads deals forecast follow up kanban ระบบ crm ติดตามลูกค้า ดีล ลีด ยอดขาย พยากรณ์ 销售漏斗 客户管理 営業 パイプライン 영업 파이프라인']
  ];

  function buildIndex() {
    var items = [];
    items.push({
      title: t('demo.hub.title', 'Live demos'),
      body: t('demo.hub.lead', ''),
      extra: 'demo demos try sample example live ทดลอง ตัวอย่าง ทดลองใช้ ระบบตัวอย่าง เดโม่ ' + DEMOS.map(function (d) { return t('demo.items.' + d[0] + '.title', ''); }).join(' '),
      href: ROOT + 'demo/index.html',
      icon: 'bi-play-circle'
    });
    DEMOS.forEach(function (d) {
      var feats = raw('demo.' + d[0] + '.features');
      items.push({
        title: t('demo.items.' + d[0] + '.title', d[1].replace(/-/g, ' ')),
        body: [t('demo.items.' + d[0] + '.desc', ''), t('demo.' + d[0] + '.lead', ''), Array.isArray(feats) ? feats.join(' · ') : ''].join(' '),
        extra: 'demo ทดลอง ตัวอย่าง ' + d[3],
        href: ROOT + 'demo/' + d[1] + '.html',
        icon: d[2]
      });
    });
    SERVICES.forEach(function (s) {
      var feats = raw('services.list.' + s[0] + '.features');
      items.push({
        title: t('services.list.' + s[0] + '.title', s[1].replace(/-/g, ' ')),
        body: [t('services.list.' + s[0] + '.description', ''), Array.isArray(feats) ? feats.join(' · ') : ''].join(' '),
        extra: s[1].replace(/-/g, ' ') + ' ' + t('services.list.' + s[0] + '.price', ''),
        href: ROOT + 'services/service-' + s[1] + '.html',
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
      items.push({ title: t('policy.' + p[0] + '_title', p[0]), body: '', extra: p[2], href: ROOT + p[0] + '.html', icon: p[1] });
    });
    items.push({ title: t('footer.trust', 'Trust & data care'), body: t('trust.intro', ''), extra: 'trust privacy data nda security', href: ROOT + 'trust.html', icon: 'bi-shield-check' });
    return items;
  }

  /* ------------------------------------------------------------------
   * 2. Theme song
   * ------------------------------------------------------------------ */
  function musicUI() {
    var KEY = 'kc-music', TIME = 'kc-music-time';
    var btn = make(
      '<button type="button" class="kc-music" aria-pressed="false" aria-label="Play music" data-i18n-aria="music.play">' +
      '<i class="bi bi-volume-mute" aria-hidden="true"></i>' +
      '<span class="kc-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="kc-music-name" data-i18n="music.title">Kitten Code Theme Song</span></button>'
    );
    document.body.appendChild(btn);
    translate(btn);

    var audio = new Audio();
    audio.loop = true;
    audio.preload = 'none';
    var playing = false, fadeTimer;

    function src() { return ROOT + 'assets/audio/kitten-code-theme-' + (lang() === 'th' ? 'th' : 'en') + '.mp3'; }
    function store(k, v) { if (!allowed('pref')) return; try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } }
    function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function session(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

    function fade(to, then) {
      clearInterval(fadeTimer);
      fadeTimer = setInterval(function () {
        var v = audio.volume + (to > audio.volume ? 0.05 : -0.05);
        if ((to > audio.volume && v >= to) || (to <= audio.volume && v <= to)) {
          audio.volume = to; clearInterval(fadeTimer); if (then) then();
        } else audio.volume = Math.max(0, Math.min(1, v));
      }, 40);
    }
    function render() {
      btn.classList.toggle('is-on', playing);
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('data-i18n-aria', playing ? 'music.pause' : 'music.play');
      btn.querySelector('.bi').className = 'bi ' + (playing ? 'bi-volume-up' : 'bi-volume-mute');
      translate(btn);
    }
    function play(fromTime) {
      var want = src();
      if (audio.src !== want) { audio.src = want; if (fromTime) audio.currentTime = fromTime; }
      audio.volume = 0;
      return audio.play().then(function () {
        playing = true; render(); fade(0.45); store(KEY, 'on');
      });
    }
    function pause() {
      playing = false; render(); store(KEY, 'off');
      fade(0, function () { audio.pause(); });
    }

    btn.addEventListener('click', function () {
      if (playing) pause();
      else play().catch(function () { });
    });

    // keep the song going across pages if the visitor switched it on
    window.addEventListener('pagehide', function () { if (playing && allowed('pref')) session(TIME, String(audio.currentTime)); });
    if (read(KEY) === 'on') {
      var resumeAt = parseFloat(session(TIME) || '0') || 0;
      play(resumeAt).catch(function () {
        // browsers block sound until the visitor interacts: start on the first tap or key press
        var once = function () {
          document.removeEventListener('pointerdown', once, true);
          document.removeEventListener('keydown', once, true);
          if (!playing && read(KEY) === 'on') play(resumeAt).catch(function () { });
        };
        document.addEventListener('pointerdown', once, true);
        document.addEventListener('keydown', once, true);
      });
    }
    // switch to the Thai / international version when the language changes
    document.addEventListener('kc:langchange', function () {
      translate(btn);
      if (playing && audio.src !== src()) { audio.src = src(); audio.play().catch(function () { }); }
    });
  }

  /* ------------------------------------------------------------------
   * 3. Mini games: Bug Hunt, Snake, XO (one panel, three tabs)
   * ------------------------------------------------------------------ */
  function gameUI() {
    var btn = make('<button type="button" class="kc-game-btn" aria-expanded="false" aria-label="Mini game" data-i18n-aria="game.open"><i class="bi bi-controller" aria-hidden="true"></i></button>');
    var panel = make(
      '<div class="kc-game" hidden role="dialog" aria-label="Mini game" data-i18n-aria="game.open" tabindex="-1">' +
      '<div class="kc-game-head">' +
      '<div class="kc-game-tabs" role="tablist">' +
      '<button type="button" role="tab" data-game="bug" class="is-active" data-i18n="game.tab_bug">Bug Hunt</button>' +
      '<button type="button" role="tab" data-game="snake" data-i18n="game.tab_snake">Snake</button>' +
      '<button type="button" role="tab" data-game="xo" data-i18n="game.tab_xo">XO</button></div>' +
      '<button type="button" class="kc-game-close" aria-label="Close" data-i18n-aria="game.close"><i class="bi bi-x-lg"></i></button></div>' +
      '<div class="kc-game-stats">' +
      // three equal cells: label above, number below (what they show depends on the game)
      '<div class="kc-stat kc-stat-a"><span class="kc-stat-label" data-i18n="game.score">Score</span><b class="kc-score">0</b></div>' +
      '<div class="kc-stat kc-stat-best"><span class="kc-stat-label" data-i18n="game.best">Best</span><b class="kc-best">0</b></div>' +
      '<div class="kc-stat kc-stat-c"><span class="kc-stat-label" data-i18n="game.lives">Lives</span><b class="kc-lives"></b></div>' +
      '</div>' +
      '<div class="kc-game-stage"><canvas width="300" height="340"></canvas>' +
      '<div class="kc-xo" hidden role="grid"></div>' +
      '<div class="kc-game-count" hidden aria-hidden="true"></div>' +
      '<div class="kc-game-cover"><p class="kc-game-big"></p>' +
      '<p class="kc-game-hint"></p><p class="kc-game-record"></p><div class="kc-game-keys" aria-hidden="true"></div>' +
      '<div class="kc-level" role="radiogroup" aria-label="Level" data-i18n-aria="game.level" hidden>' +
      '<button type="button" role="radio" data-level="easy" data-i18n="game.easy">Easy</button>' +
      '<button type="button" role="radio" data-level="medium" data-i18n="game.medium">Medium</button>' +
      '<button type="button" role="radio" data-level="hard" data-i18n="game.hard">Hard</button></div>' +
      '<button type="button" class="btn-kc kc-game-start" data-i18n="game.start">Start</button></div></div>' +
      '<div class="kc-pad" hidden aria-hidden="true">' +
      '<button type="button" data-dir="up"><i class="bi bi-caret-up-fill"></i></button>' +
      '<button type="button" data-dir="left"><i class="bi bi-caret-left-fill"></i></button>' +
      '<button type="button" data-dir="down"><i class="bi bi-caret-down-fill"></i></button>' +
      '<button type="button" data-dir="right"><i class="bi bi-caret-right-fill"></i></button></div>' +
      '</div>'
    );
    document.body.appendChild(btn);
    document.body.appendChild(panel);
    translate(btn);
    translate(panel);

    var canvas = panel.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var W = 300, H = 340, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    var stage = panel.querySelector('.kc-game-stage');
    var cover = panel.querySelector('.kc-game-cover');
    var big = panel.querySelector('.kc-game-big');
    var hint = panel.querySelector('.kc-game-hint');
    var record = panel.querySelector('.kc-game-record');
    var keysEl = panel.querySelector('.kc-game-keys');
    var KEYCAPS = { bug: ['←', '→'], snake: ['↑', '←', '↓', '→'], xo: [] };
    var startBtn = panel.querySelector('.kc-game-start');
    var countEl = panel.querySelector('.kc-game-count');
    var scoreEl = panel.querySelector('.kc-score');
    var bestEl = panel.querySelector('.kc-best');
    var livesEl = panel.querySelector('.kc-lives');
    var levelEl = panel.querySelector('.kc-level');
    var xoEl = panel.querySelector('.kc-xo');
    var pad = panel.querySelector('.kc-pad');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function num(n) { return String(n); }
    function readBest(k) { try { return parseInt(localStorage.getItem(k) || '0', 10) || 0; } catch (e) { return 0; } }
    function saveBest(k, v) { if (!allowed('pref')) return; try { localStorage.setItem(k, String(v)); } catch (e) { } }

    var current = 'bug', running = false, raf = 0, countTimer = 0, xoTimer = 0;
    var keys = {};
    var col = {};
    // colours follow the site theme (light or dark)
    function colours() {
      var cs = getComputedStyle(panel);
      col.accent = cs.getPropertyValue('--accent-color').trim() || '#ff4a17';
      col.ink = cs.getPropertyValue('--heading-color').trim() || '#222';
      col.dark = document.documentElement.getAttribute('data-theme') === 'dark';
      col.line = col.dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
      clearTimeout(countTimer);
      clearTimeout(xoTimer);
      countEl.hidden = true;
      keys = {};
    }

    function showCover(o) {
      big.setAttribute('data-i18n', o.title); big.textContent = '';
      if (o.hintKey) { hint.setAttribute('data-i18n', o.hintKey); } else { hint.removeAttribute('data-i18n'); hint.textContent = o.hint || ''; }
      record.textContent = o.record || '';
      keysEl.innerHTML = o.over ? '' : KEYCAPS[current].map(function (k) { return '<kbd>' + k + '</kbd>'; }).join('');
      record.classList.toggle('is-new', !!o.isNew);
      startBtn.setAttribute('data-i18n', o.start || 'game.start');
      translate(cover);
      cover.classList.toggle('is-over', !!o.over);
      cover.hidden = false;
    }

    // 3, 2, 1, go — then the game starts
    function countdown(go) {
      cover.hidden = true;
      panel.focus({ preventScroll: true });
      if (reduce) { go(); return; }
      var steps = ['3', '2', '1', t('game.go', 'Go!')], i = 0;
      countEl.hidden = false;
      (function next() {
        if (i >= steps.length) { countEl.hidden = true; go(); return; }
        countEl.textContent = steps[i++];
        countEl.classList.remove('is-pop'); void countEl.offsetWidth; countEl.classList.add('is-pop');
        countTimer = setTimeout(next, i === steps.length ? 380 : 520);
      })();
    }

    /* ---- shared effects: sparks, floating scores, shake ---- */
    var sparks = [], pops = [], shake = 0;
    function burst(x, y, colour, n) {
      if (reduce) return;
      for (var i = 0; i < (n || 10); i++) {
        var a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 2.6;
        sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.6, life: 26 + Math.random() * 14, max: 40, c: colour, r: 1.6 + Math.random() * 2 });
      }
    }
    function pop(x, y, text, good) { pops.push({ x: x, y: y, text: text, life: 36, good: good }); }
    function effects(dt) {
      sparks.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.08 * dt; p.life -= dt; });
      sparks = sparks.filter(function (p) { return p.life > 0; });
      pops.forEach(function (p) { p.y -= 0.7 * dt; p.life -= dt; });
      pops = pops.filter(function (p) { return p.life > 0; });
      shake = Math.max(0, shake - dt);
    }
    function drawEffects() {
      sparks.forEach(function (p) {
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.font = '800 15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      pops.forEach(function (p) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 20));
        ctx.fillStyle = p.good ? col.accent : (col.dark ? '#aaa' : '#777');
        ctx.fillText(p.text, p.x, p.y);
      });
      ctx.globalAlpha = 1;
    }
    function frame(drawBoard) {
      colours();
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      drawBoard();
      drawEffects();
      ctx.restore();
    }
    // a fine 20px grid, like graph paper on a screen
    function dots() {
      ctx.fillStyle = col.line;
      for (var gx = 20; gx < W; gx += 20) ctx.fillRect(gx, 0, 1, H);
      for (var gy = 20; gy < H; gy += 20) ctx.fillRect(0, gy, W, 1);
    }
    // Small hand-drawn sprites (no emoji): ladybug, flame, fish, and น้องคิทเท่น as the catcher
    var kitten = new Image();
    kitten.src = ROOT + 'assets/img/mascot/kitten-face-96.png';
    function ladybug(x, y, r) {
      ctx.fillStyle = '#3a3a3c';
      ctx.beginPath(); ctx.arc(x, y - r * 0.85, r * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5322d';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1d1d1f'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
      ctx.fillStyle = '#1d1d1f';
      [[-0.45, -0.25], [0.45, -0.25], [-0.4, 0.4], [0.4, 0.4]].forEach(function (d) {
        ctx.beginPath(); ctx.arc(x + d[0] * r, y + d[1] * r, r * 0.18, 0, Math.PI * 2); ctx.fill();
      });
    }
    function flame(x, y, r, t) {
      var f = 1 + Math.sin(t) * 0.08;
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.25 * f);
      ctx.quadraticCurveTo(x + r * 1.05, y - r * 0.1, x + r * 0.55, y + r * 0.8);
      ctx.quadraticCurveTo(x, y + r * 1.1, x - r * 0.55, y + r * 0.8);
      ctx.quadraticCurveTo(x - r * 1.05, y - r * 0.1, x, y - r * 1.25 * f);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.35, r * 0.32, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    }
    function fish(x, y, r, colour) {
      ctx.fillStyle = colour || '#2f8fe0';
      ctx.beginPath(); ctx.ellipse(x - r * 0.15, y, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + r * 0.6, y); ctx.lineTo(x + r * 1.25, y - r * 0.55); ctx.lineTo(x + r * 1.25, y + r * 0.55); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.62, y - r * 0.12, r * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d1d1f'; ctx.beginPath(); ctx.arc(x - r * 0.66, y - r * 0.12, r * 0.08, 0, Math.PI * 2); ctx.fill();
    }

    /* ---- Bug Hunt: catch bugs, dodge fire; a streak earns bonus points ---- */
    var bug = { x: W / 2, target: W / 2, tilt: 0, items: [], score: 0, lives: 3, spawn: 0, last: 0, streak: 0, hurt: 0 };
    function hearts() { livesEl.textContent = '♥'.repeat(Math.max(0, bug.lives)) + '♡'.repeat(Math.max(0, 3 - bug.lives)); }
    function bugBoard() {
      dots();
      // the floor line the cat walks on
      ctx.fillStyle = col.dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, H - 8, W, 1);
      bug.items.forEach(function (it) {
        var x = it.x + Math.sin(it.wob) * 3;
        if (it.kind === 'bug') ladybug(x, it.y, 9);
        else if (it.kind === 'fire') flame(x, it.y, 10, it.wob * 3);
        else fish(x, it.y, 11);
      });
      ctx.save();
      ctx.translate(bug.x, H - 28);
      ctx.rotate(bug.tilt);
      if (bug.hurt > 0 && Math.floor(bug.hurt / 4) % 2) ctx.globalAlpha = 0.35;
      if (kitten.complete && kitten.naturalWidth) {
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(kitten, -20, -20, 40, 40); ctx.restore();
        ctx.strokeStyle = col.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke();
      } else { ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      if (bug.streak >= 5) {
        ctx.font = '700 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = col.accent;
        ctx.fillText(t('game.combo', 'Combo') + ' ×' + (1 + Math.min(2, Math.floor(bug.streak / 5))), 10, 16);
      }
    }
    function bugStart() {
      colours();
      bug.items = []; bug.score = 0; bug.lives = 3; bug.spawn = 0; bug.streak = 0; bug.hurt = 0;
      sparks = []; pops = []; shake = 0;
      bug.x = bug.target = W / 2; scoreEl.textContent = num(0); hearts();
      frame(bugBoard);
      countdown(function () { running = true; bug.last = performance.now(); raf = requestAnimationFrame(bugLoop); });
    }
    function bugLoop(now) {
      if (!running || current !== 'bug') return;
      var dt = Math.min(2.5, (now - bug.last) / 16.67); bug.last = now;
      if (keys.ArrowLeft || keys.a) bug.target -= 7 * dt;
      if (keys.ArrowRight || keys.d) bug.target += 7 * dt;
      bug.target = Math.max(20, Math.min(W - 20, bug.target));
      var move = (bug.target - bug.x) * Math.min(1, 0.35 * dt);
      bug.x += move;
      bug.tilt += (Math.max(-0.3, Math.min(0.3, move * 0.05)) - bug.tilt) * 0.3;
      bug.hurt = Math.max(0, bug.hurt - dt);
      bug.spawn -= dt;
      if (bug.spawn <= 0) {
        var r = Math.random();
        bug.items.push({ kind: r < 0.68 ? 'bug' : r < 0.9 ? 'fire' : 'fish', x: 16 + Math.random() * (W - 32), y: -20,
          v: 1.4 + Math.min(bug.score, 80) * 0.04 + Math.random() * 0.8, wob: Math.random() * 6.28 });
        bug.spawn = Math.max(15, 46 - bug.score * 0.45);
      }
      for (var i = bug.items.length - 1; i >= 0; i--) {
        var it = bug.items[i];
        it.y += it.v * dt; it.wob += 0.08 * dt;
        if (it.y > H - 52 && it.y < H - 8 && Math.abs(it.x - bug.x) < 26) {
          bug.items.splice(i, 1);
          if (it.kind === 'fire') {
            bug.lives--; bug.streak = 0; bug.hurt = 40; shake = 10; hearts();
            burst(it.x, H - 40, '#ff8a00', 14); pop(it.x, H - 64, '−♥', false);
          } else {
            bug.streak++;
            var add = (it.kind === 'fish' ? 3 : 1) * (1 + Math.min(2, Math.floor(bug.streak / 5)));
            bug.score += add; scoreEl.textContent = num(bug.score);
            burst(it.x, H - 40, it.kind === 'fish' ? '#2f8fe0' : col.accent, 9); pop(it.x, H - 64, '+' + add, true);
          }
        } else if (it.y > H + 20) {
          if (it.kind === 'bug') bug.streak = 0; // a bug got away: the streak starts again
          bug.items.splice(i, 1);
        }
      }
      effects(dt);
      frame(bugBoard);
      if (bug.lives <= 0) { end('kc-bughunt-best', bug.score); return; }
      raf = requestAnimationFrame(bugLoop);
    }

    /* ---- Snake: eat fish, grow, avoid walls and yourself ----
       Turns wait in a short queue so quick presses are never lost, and the
       snake glides between squares instead of jumping. */
    var C = 20, COLS = W / C, ROWS = H / C;
    var snake = { body: [], prev: [], dir: 'right', queue: [], food: null, score: 0, acc: 0, last: 0, foodT: 0, dead: false };
    var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
    function placeFood() {
      var free = [];
      for (var x = 0; x < COLS; x++) for (var y = 0; y < ROWS; y++) {
        if (!snake.body.some(function (b) { return b.x === x && b.y === y; })) free.push({ x: x, y: y });
      }
      snake.food = free.length ? free[Math.floor(Math.random() * free.length)] : null;
    }
    function snakeSpeed() { return Math.max(70, 150 - snake.score * 4); }
    function snakeBoard(k) {
      // checkerboard
      ctx.fillStyle = col.line;
      for (var x = 0; x < COLS; x++) for (var y = 0; y < ROWS; y++) if ((x + y) % 2) ctx.fillRect(x * C, y * C, C, C);
      if (snake.food) {
        var s = 1 + Math.sin(snake.foodT / 160) * 0.06;
        fish(snake.food.x * C + C / 2, snake.food.y * C + C / 2, 6.5 * s);
      }
      if (!snake.body.length) return;
      // body: a thick rounded line through every segment, tail fading lighter
      var pts = snake.body.map(function (b, i) {
        var p = snake.prev[i] || b;
        if (Math.abs(b.x - p.x) > 1 || Math.abs(b.y - p.y) > 1) p = b; // it just wrapped
        return { x: (p.x + (b.x - p.x) * k) * C + C / 2, y: (p.y + (b.y - p.y) * k) * C + C / 2 };
      });
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = pts.length - 1; i > 0; i--) {
        ctx.strokeStyle = col.accent;
        ctx.globalAlpha = Math.max(0.35, 1 - i / (pts.length + 6));
        ctx.lineWidth = Math.max(9, 15 - i * 0.25);
        ctx.fillStyle = col.accent;
        ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill();
        if (Math.abs(pts[i].x - pts[i - 1].x) > C * 1.5 || Math.abs(pts[i].y - pts[i - 1].y) > C * 1.5) continue; // the gap across a wall
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i - 1].x, pts[i - 1].y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      var h = pts[0], d = DIRS[snake.dir];
      ctx.fillStyle = col.accent;
      ctx.beginPath(); ctx.arc(h.x, h.y, 9, 0, Math.PI * 2); ctx.fill();
      // eyes look the way the snake is going
      var px = -d[1], py = d[0];
      [1, -1].forEach(function (side) {
        var ex = h.x + d[0] * 3 + px * 4 * side, ey = h.y + d[1] * 3 + py * 4 * side;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(ex + d[0] * 1.1, ey + d[1] * 1.1, 1.4, 0, Math.PI * 2); ctx.fill();
      });
    }
    function snakeStep() {
      if (snake.queue.length) snake.dir = snake.queue.shift();
      var d = DIRS[snake.dir], h = snake.body[0];
      // through a wall and out the other side
      var head = { x: (h.x + d[0] + COLS) % COLS, y: (h.y + d[1] + ROWS) % ROWS };
      var eats = snake.food && head.x === snake.food.x && head.y === snake.food.y;
      // the tail moves out of the way this step, unless the snake is growing
      var solid = eats ? snake.body : snake.body.slice(0, -1);
      if (solid.some(function (b) { return b.x === head.x && b.y === head.y; })) {
        snake.dead = true; shake = 12;
        burst(h.x * C + C / 2, h.y * C + C / 2, col.accent, 18);
        return false;
      }
      var before = snake.body.map(function (b) { return { x: b.x, y: b.y }; });
      snake.body.unshift(head);
      if (eats) {
        snake.score++; scoreEl.textContent = num(snake.score);
        burst(head.x * C + C / 2, head.y * C + C / 2, '#2f8fe0', 10);
        pop(head.x * C + C / 2, head.y * C - 4, '+1', true);
        before.push(before[before.length - 1]);
        placeFood();
      } else snake.body.pop();
      snake.prev = before;
      return true;
    }
    function snakeLoop(now) {
      if (!running || current !== 'snake') return;
      var ms = Math.min(250, now - snake.last); snake.last = now;
      snake.acc += ms; snake.foodT += ms;
      var speed = snakeSpeed();
      while (snake.acc >= speed) {
        snake.acc -= speed;
        if (!snakeStep()) { deathFrames(performance.now()); return; }
      }
      effects(ms / 16.67);
      frame(function () { snakeBoard(snake.acc / speed); });
      raf = requestAnimationFrame(snakeLoop);
    }
    // let the crash sparks play for a moment before the game-over card
    function deathFrames(startAt) {
      (function f(now) {
        effects(1);
        frame(function () { snakeBoard(1); });
        if (now - startAt < 520 && !reduce) raf = requestAnimationFrame(f);
        else end('kc-snake-best', snake.score);
      })(startAt);
    }
    function snakeStart() {
      colours();
      var mx = Math.floor(COLS / 2), my = Math.floor(ROWS / 2);
      snake.body = [{ x: mx, y: my }, { x: mx - 1, y: my }, { x: mx - 2, y: my }];
      snake.prev = snake.body.map(function (b) { return { x: b.x, y: b.y }; });
      snake.dir = 'right'; snake.queue = []; snake.score = 0; snake.acc = 0; snake.dead = false;
      sparks = []; pops = []; shake = 0;
      scoreEl.textContent = num(0);
      placeFood();
      frame(function () { snakeBoard(1); });
      countdown(function () { running = true; snake.last = performance.now(); raf = requestAnimationFrame(snakeLoop); });
    }
    function turn(dir) {
      if (current !== 'snake' || !DIRS[dir]) return;
      var last = snake.queue.length ? snake.queue[snake.queue.length - 1] : snake.dir;
      if (dir === last || dir === OPP[last] || snake.queue.length >= 3) return;
      snake.queue.push(dir);
    }

    /* ---- XO: you are X; three levels; who goes first takes turns ---- */
    var xo = { cells: [], over: true, tally: { w: 0, l: 0, d: 0 }, level: 'medium', cpuFirst: false, lastMove: -1 };
    var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    function winner(c) {
      for (var i = 0; i < LINES.length; i++) { var l = LINES[i]; if (c[l[0]] && c[l[0]] === c[l[1]] && c[l[0]] === c[l[2]]) return { mark: c[l[0]], line: l }; }
      return c.every(Boolean) ? { mark: 'draw' } : null;
    }
    function freeCells(c) { return c.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; }); }
    function finds(c, mark) {
      var free = freeCells(c);
      for (var i = 0; i < free.length; i++) { var tt = c.slice(); tt[free[i]] = mark; var w = winner(tt); if (w && w.mark === mark) return free[i]; }
      return -1;
    }
    // Hard: perfect play (you can draw, never win)
    function minimax(c, me) {
      var w = winner(c);
      if (w) return { score: w.mark === 'O' ? 10 : w.mark === 'X' ? -10 : 0 };
      var best = { score: me ? -99 : 99, move: -1 };
      freeCells(c).forEach(function (i) {
        c[i] = me ? 'O' : 'X';
        var s = minimax(c, !me).score;
        s += s > 0 ? -0.1 : s < 0 ? 0.1 : 0; // prefer faster wins, slower losses
        c[i] = '';
        if (me ? s > best.score : s < best.score) best = { score: s, move: i };
      });
      return best;
    }
    function cpuMove() {
      var c = xo.cells, free = freeCells(c);
      if (xo.level === 'hard') {
        if (free.length === 9) return [0, 2, 6, 8, 4][Math.floor(Math.random() * 5)];
        return minimax(c.slice(), true).move;
      }
      if (xo.level === 'easy' && Math.random() < 0.55) return free[Math.floor(Math.random() * free.length)];
      var m = finds(c, 'O');
      if (m < 0) {
        m = finds(c, 'X');
        // medium sometimes misses a block, so a sharp player can win
        if (m >= 0 && Math.random() < (xo.level === 'easy' ? 0.5 : 0.2)) m = -1;
      }
      if (m < 0 && !c[4] && Math.random() < 0.8) m = 4;
      if (m < 0) { var corners = [0, 2, 6, 8].filter(function (i) { return !c[i]; }); if (corners.length && Math.random() < 0.7) m = corners[Math.floor(Math.random() * corners.length)]; }
      if (m < 0) m = free[Math.floor(Math.random() * free.length)];
      return m;
    }
    function xoStats() {
      scoreEl.textContent = xo.tally.w;
      bestEl.textContent = xo.tally.l;
      livesEl.textContent = xo.tally.d;
    }
    var MARK = {
      X: '<svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M11 11 L29 29"/><path pathLength="1" d="M29 11 L11 29"/></svg>',
      O: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle pathLength="1" cx="20" cy="20" r="10.5"/></svg>'
    };
    function xoRender(win) {
      xoEl.innerHTML = xo.cells.map(function (v, i) {
        var hot = win && win.line && win.line.indexOf(i) >= 0;
        return '<button type="button" role="gridcell" data-i="' + i + '" class="' + (v ? 'is-' + v.toLowerCase() : '') + (i === xo.lastMove ? ' is-new' : '') + (hot ? ' is-win' : '') + '"' +
          (v || xo.over ? ' disabled' : '') + ' aria-label="' + (v || (i + 1)) + '">' + (v ? MARK[v] : '') + '</button>';
      }).join('');
      xoEl.classList.toggle('is-thinking', !!xo.thinking);
    }
    function xoFinish(w) {
      xo.over = true;
      var key = w.mark === 'X' ? 'game.you_win' : w.mark === 'O' ? 'game.cpu_win' : 'game.draw';
      xo.tally[w.mark === 'X' ? 'w' : w.mark === 'O' ? 'l' : 'd']++;
      xoStats(); xoRender(w);
      xoTimer = setTimeout(function () {
        showCover({ title: key, hintKey: 'game.xo_next', start: 'game.again', over: true });
      }, 900);
    }
    function cpuTurn() {
      xo.thinking = true; xo.over = true; xoRender();
      xoTimer = setTimeout(function () {
        xo.thinking = false; xo.over = false;
        var m = cpuMove();
        xo.cells[m] = 'O'; xo.lastMove = m;
        var w = winner(xo.cells);
        if (w) xoFinish(w); else xoRender();
      }, 420 + Math.random() * 260);
    }
    function xoStart() {
      xo.cells = Array(9).fill(''); xo.over = false; xo.lastMove = -1; xo.thinking = false;
      cover.hidden = true; xoStats(); xoRender();
      if (xo.cpuFirst) cpuTurn();
      xo.cpuFirst = !xo.cpuFirst; // the next round the other side opens
    }
    function setLevel(level) {
      xo.level = level;
      levelEl.querySelectorAll('[data-level]').forEach(function (b) {
        var on = b.getAttribute('data-level') === level;
        b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }
    levelEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-level]');
      if (!b || b.getAttribute('data-level') === xo.level) return;
      setLevel(b.getAttribute('data-level'));
      xo.tally = { w: 0, l: 0, d: 0 }; xo.cpuFirst = false;
      xoStats();
    });
    xoEl.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]');
      if (!b || xo.over) return;
      var i = +b.getAttribute('data-i');
      if (xo.cells[i]) return;
      xo.cells[i] = 'X'; xo.lastMove = i;
      var w = winner(xo.cells);
      if (w) { xoFinish(w); return; }
      cpuTurn();
    });

    /* ---- shared ---- */
    function end(bestKey, score) {
      running = false;
      cancelAnimationFrame(raf);
      var best = readBest(bestKey), isNew = score > 0 && score > best;
      if (isNew) { saveBest(bestKey, score); bestEl.textContent = num(score); }
      showCover({ title: 'game.over', hint: t('game.score', 'Score') + ' ' + score,
        record: isNew ? t('game.new_best', 'New best!') : t('game.best', 'Best') + ' ' + Math.max(best, score), isNew: isNew, start: 'game.again', over: true });
      startBtn.focus({ preventScroll: true });
    }
    var INFO = {
      bug: { title: 'game.title', hint: 'game.hint', best: 'kc-bughunt-best' },
      snake: { title: 'game.snake_title', hint: 'game.snake_hint', best: 'kc-snake-best' },
      xo: { title: 'game.xo_title', hint: 'game.xo_hint', best: null }
    };
    function select(name) {
      stop();
      current = name;
      colours();
      panel.querySelectorAll('[data-game]').forEach(function (b) {
        var on = b.getAttribute('data-game') === name;
        b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var info = INFO[name];
      canvas.hidden = name === 'xo';
      xoEl.hidden = name !== 'xo';
      pad.hidden = name !== 'snake';
      levelEl.hidden = name !== 'xo';
      panel.classList.toggle('is-xo', name === 'xo');
      // cells: Bug Hunt score · best · lives, Snake score · best, XO wins · losses · draws
      var LABELS = { bug: ['game.score', 'game.best', 'game.lives'], snake: ['game.score', 'game.best', null], xo: ['game.wins', 'game.losses', 'game.draw'] }[name];
      ['.kc-stat-a', '.kc-stat-best', '.kc-stat-c'].forEach(function (sel, i) {
        var cell = panel.querySelector(sel);
        cell.hidden = !LABELS[i];
        if (LABELS[i]) { cell.querySelector('.kc-stat-label').setAttribute('data-i18n', LABELS[i]); translate(cell); }
      });
      bestEl.textContent = info.best ? num(readBest(info.best)) : '';
      scoreEl.textContent = num(0);
      livesEl.textContent = '';
      sparks = []; pops = []; shake = 0;
      if (name === 'bug') { bug.items = []; bug.x = W / 2; bug.lives = 3; hearts(); frame(bugBoard); }
      if (name === 'snake') { snake.body = []; snake.food = null; frame(function () { snakeBoard(1); }); }
      if (name === 'xo') { xo.cells = Array(9).fill(''); xo.over = true; xo.lastMove = -1; setLevel(xo.level); xoRender(); xoStats(); }
      var bestScore = info.best ? readBest(info.best) : 0;
      showCover({ title: info.title, hintKey: info.hint, record: bestScore ? t('game.best', 'Best') + ' ' + bestScore : '', start: 'game.start' });
    }
    panel.querySelectorAll('[data-game]').forEach(function (b) {
      b.addEventListener('click', function () { select(b.getAttribute('data-game')); });
    });
    startBtn.addEventListener('click', function () {
      if (current === 'bug') bugStart(); else if (current === 'snake') snakeStart(); else { panel.focus({ preventScroll: true }); xoStart(); }
    });

    // controls
    function toCanvasX(e) { var r = canvas.getBoundingClientRect(); return (e.clientX - r.left) * (W / r.width); }
    canvas.addEventListener('pointermove', function (e) { if (current === 'bug') bug.target = toCanvasX(e); });
    var swipe = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (current === 'bug') bug.target = toCanvasX(e);
      else swipe = { x: e.clientX, y: e.clientY };
    });
    // a swipe turns as soon as it is long enough, not only when the finger lifts
    canvas.addEventListener('pointermove', function (e) {
      if (!swipe || current !== 'snake') return;
      var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      swipe = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointerup', function () { swipe = null; });
    canvas.addEventListener('pointercancel', function () { swipe = null; });
    pad.addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-dir]'); if (b) { e.preventDefault(); turn(b.getAttribute('data-dir')); } });
    var KEYDIR = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
    // keys work while the panel is open, even if focus has wandered back to the page
    document.addEventListener('keydown', function (e) {
      if (panel.hidden || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var playing = running || !countEl.hidden;
      if (current === 'snake' && playing && KEYDIR[e.key]) { turn(KEYDIR[e.key]); e.preventDefault(); }
      if (current === 'bug' && playing && KEYDIR[e.key] && /left|right/.test(KEYDIR[e.key])) { keys[e.key] = true; e.preventDefault(); }
    });
    document.addEventListener('keyup', function (e) { keys[e.key] = false; });
    window.addEventListener('blur', function () { keys = {}; });
    // pause cleanly when the tab is hidden: the loops skip the time away
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { bug.last = snake.last = performance.now(); }
    });

    function openPanel() {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      btn.classList.add('is-open');
      select(current);
      requestAnimationFrame(function () { panel.classList.add('open'); startBtn.focus({ preventScroll: true }); });
    }
    function closePanel() {
      stop();
      panel.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.classList.remove('is-open');
      setTimeout(function () { panel.hidden = true; }, 220);
    }
    btn.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
    panel.querySelector('.kc-game-close').addEventListener('click', closePanel);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
    document.addEventListener('kc:langchange', function () { translate(btn); translate(panel); });
  }

  /* ------------------------------------------------------------------
   * 4. Cookie notice
   * ------------------------------------------------------------------ */
  function consentUI() {
    var box = make(
      '<div class="kc-consent" hidden role="dialog" aria-live="polite" aria-label="Cookies" data-i18n-aria="consent.title">' +
      '<p class="kc-consent-title" data-i18n="consent.title">Cookies on this site</p>' +
      '<p class="kc-consent-text"><span data-i18n="consent.text">We only save what the site needs.</span> ' +
      '<a href="' + ROOT + 'cookies.html" data-i18n="consent.policy">Cookie Policy</a></p>' +
      '<div class="kc-consent-opts" hidden>' +
      '<label class="kc-opt"><span><strong data-i18n="consent.necessary_title">Necessary</strong><small data-i18n="consent.necessary_desc">Always on.</small></span>' +
      '<input type="checkbox" checked disabled><i aria-hidden="true"></i></label>' +
      '<label class="kc-opt"><span><strong data-i18n="consent.pref_title">Preferences</strong><small data-i18n="consent.pref_desc">Song and game score.</small></span>' +
      '<input type="checkbox" data-kind="pref"><i aria-hidden="true"></i></label>' +
      '<label class="kc-opt"><span><strong data-i18n="consent.media_title">External media</strong><small data-i18n="consent.media_desc">YouTube video.</small></span>' +
      '<input type="checkbox" data-kind="media"><i aria-hidden="true"></i></label>' +
      '</div>' +
      '<div class="kc-consent-actions">' +
      '<button type="button" class="kc-btn-plain" data-act="necessary" data-i18n="consent.necessary">Necessary only</button>' +
      '<button type="button" class="kc-btn-plain" data-act="choose" data-i18n="consent.settings">Choose</button>' +
      '<button type="button" class="kc-btn-plain" data-act="save" data-i18n="consent.save" hidden>Save choices</button>' +
      '<button type="button" class="btn-kc kc-btn-main" data-act="all" data-i18n="consent.accept">Allow all</button>' +
      '</div></div>'
    );
    document.body.appendChild(box);
    translate(box);
    var opts = box.querySelector('.kc-consent-opts');
    var pref = box.querySelector('[data-kind="pref"]');
    var media = box.querySelector('[data-kind="media"]');

    function show(expanded) {
      var c = consent();
      pref.checked = c ? c.pref : false;
      media.checked = c ? c.media : false;
      opts.hidden = !expanded;
      box.querySelector('[data-act="choose"]').hidden = !!expanded;
      box.querySelector('[data-act="save"]').hidden = !expanded;
      translate(box);
      box.hidden = false;
      requestAnimationFrame(function () { box.classList.add('open'); });
    }
    function hide() {
      box.classList.remove('open');
      setTimeout(function () { box.hidden = true; }, 220);
    }
    box.addEventListener('click', function (e) {
      var act = e.target.closest('[data-act]');
      if (!act) return;
      var a = act.getAttribute('data-act');
      if (a === 'all') { saveConsent(true, true); hide(); }
      else if (a === 'necessary') { saveConsent(false, false); hide(); }
      else if (a === 'choose') { show(true); }
      else if (a === 'save') { saveConsent(pref.checked, media.checked); hide(); }
    });
    // "Cookie settings" links (footer, cookie policy page)
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-open-consent]')) { e.preventDefault(); show(true); }
    });
    // Without "External media", the intro video opens on YouTube instead of playing inside the page
    document.addEventListener('click', function (e) {
      var v = e.target.closest && e.target.closest('a.glightbox[href*="youtube.com"], a.glightbox[href*="youtu.be"]');
      if (!v || allowed('media')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      window.open(v.href, '_blank', 'noopener');
    }, true);
    document.addEventListener('kc:langchange', function () { translate(box); });
    if (!consent()) setTimeout(function () { show(false); }, 900);
  }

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
  var ALIASES = {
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
  var INTENTS = [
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
  function segmenter(kind) {
    try { return new Intl.Segmenter(lang(), { granularity: kind }); } catch (e) { return null; }
  }
  function words(text) {
    var seg = segmenter('word'), out = [];
    text = text.toLowerCase();
    if (seg) Array.from(seg.segment(text)).forEach(function (s) { if (s.isWordLike) out.push(s.segment); });
    else out = text.split(/[\s,.;:!?()"']+/);
    return out.filter(function (w, i) { return w.length > 1 && STOP.indexOf(w) < 0 && out.indexOf(w) === i; });
  }

  // The site search: pages whose title and text best match the question
  function findPages(q, index, max) {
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

  function askUI() {
    // น้องคิทเท่น (Kitten), the company mascot, is the face of the assistant
    var FACE = '<span class="kc-ask-mark" aria-hidden="true"><img src="' + ROOT + 'assets/img/mascot/kitten-face-96.png" alt="" width="96" height="96" loading="lazy"></span>';
    var tools = document.querySelector('.header-tools');
    var headBtn = tools ? make('<button type="button" class="kc-search-btn" aria-label="Ask or search" data-i18n-aria="ask.open"><i class="bi bi-search" aria-hidden="true"></i></button>') : null;
    if (headBtn) tools.insertBefore(headBtn, tools.firstChild);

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
      '<textarea rows="1" maxlength="400" autocomplete="off" placeholder="Ask" data-i18n-ph="chat.placeholder" aria-label="Message" data-i18n-aria="chat.placeholder"></textarea>' +
      '<button type="submit" class="kc-ask-send" disabled aria-label="Send" data-i18n-aria="chat.send"><i class="bi bi-arrow-up" aria-hidden="true"></i><i class="bi bi-stop-fill" aria-hidden="true"></i></button>' +
      '</form>' +
      '<div class="kc-ask-under"></div>' +
      '<p class="kc-ask-note"><span data-i18n="ask.privacy">Answers come from this website only. What you type stays in your browser.</span>' +
      ' <span class="kc-ask-keys" data-i18n="ask.hint">Enter to send · Shift + Enter for a new line</span></p>' +
      '</div></div></div>'
    );
    document.body.appendChild(dlg);
    [dlg].concat(headBtn ? [headBtn] : []).forEach(translate);

    var box = dlg.querySelector('.kc-ask-box');
    var scroller = dlg.querySelector('.kc-ask-scroll');
    var thread = dlg.querySelector('.kc-ask-thread');
    var foot = dlg.querySelector('.kc-ask-foot');
    var under = dlg.querySelector('.kc-ask-under');
    var form = dlg.querySelector('.kc-ask-composer');
    var input = form.querySelector('textarea');
    var sendBtn = form.querySelector('.kc-ask-send');
    var newBtn = dlg.querySelector('.kc-ask-new');
    var downBtn = dlg.querySelector('.kc-ask-down');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var index = [], asked = [], busy = false, opener = null, timers = [];
    var pending = null, skip = false, last = '';

    function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
    function services() {
      return SERVICES.map(function (s) {
        return { key: s[0], slug: s[1], icon: s[2], title: t('services.list.' + s[0] + '.title', s[1]),
          desc: t('services.list.' + s[0] + '.description', ''), price: t('services.list.' + s[0] + '.price', '') };
      });
    }
    function page(s) { return ROOT + 'services/service-' + s.slug + '.html'; }
    function links(list) {
      return '<div class="kc-msg-links">' + list.map(function (l) {
        return '<a href="' + l.href + '"' + (l.external ? ' target="_blank" rel="noopener"' : '') + '>' +
          (l.icon ? '<i class="bi ' + l.icon + '" aria-hidden="true"></i>' : '') + '<span>' + escapeHtml(l.label) + '</span></a>';
      }).join('') + '</div>';
    }
    // One of Kitten's lines for a topic: the main chat.<topic> line plus the extra kitten.<topic> ones,
    // never the same one twice in a row. {name} becomes the visitor's name.
    var lastLine = {}, visitor = '', lastServices = [], nudged = false;
    function line(topic) {
      var main = raw('chat.' + topic), extra = raw('kitten.' + topic);
      var list = (typeof main === 'string' && main ? [main] : []).concat(Array.isArray(extra) ? extra : (typeof extra === 'string' ? [extra] : []));
      if (!list.length) return '';
      var i = Math.floor(Math.random() * list.length);
      if (list.length > 1 && i === lastLine[topic]) i = (i + 1) % list.length;
      lastLine[topic] = i;
      return list[i].replace(/\{name\}/g, visitor);
    }
    function p(topic) { return '<p>' + escapeHtml(line(topic)) + '</p>'; }
    function hello() {
      var h = new Date().getHours();
      return t('kitten.hello_' + (h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'), '');
    }
    // "ผมชื่อบีม", "my name is Sam", "我叫小明", "名前はゆき", "제 이름은 민수" …
    function nameIn(text) {
      var m = text.match(/(?:ผม|ฉัน|หนู|เรา|ดิฉัน)ชื่อ(?:เล่น)?(?:ว่า)?\s*([^\s,.!?]{1,24})/) ||
        text.match(/\bmy name(?:'s| is)\s+([\p{L}'-]{1,20})/iu) || text.match(/\bcall me\s+(?!back\b|at\b|on\b|later\b|now\b)([\p{L}'-]{1,20})/iu) ||
        text.match(/我叫([\p{L}]{1,10})/u) || text.match(/名前は([\p{L}]{1,10}?)(?:です|だよ|。|$)/u) ||
        text.match(/제 이름은\s*([\p{L}]{1,10}?)(?:입니다|이에요|예요|이야|야)/u);
      // drop the polite ending Thai speakers add: ครับ ค่ะ นะ จ้า
      return m ? m[1].replace(/(ครับ|ค่ะ|คะ|นะ|จ้า|จ้ะ|จ้ะ)+$/, '').slice(0, 20) : '';
    }
    // now and then, a friendly nudge after a real answer (never twice in a row)
    function nudge(html) {
      if (nudged || Math.random() > 0.4) { nudged = false; return html; }
      nudged = true;
      return html + '<p class="kc-msg-nudge">' + escapeHtml(line('nudge')) + '</p>';
    }
    function emailLink() { return { label: t('chat.email_btn', 'Email the team'), href: MAIL, icon: 'bi-envelope' }; }
    function callLink() { return { label: t('chat.call_btn', 'Call'), href: 'tel:+66808850555', icon: 'bi-telephone' }; }

    function serviceCards(list) {
      return list.map(function (s) {
        return '<div class="kc-msg-card"><strong>' + escapeHtml(s.title) + '</strong><p>' + escapeHtml(s.desc) + '</p>' +
          '<p class="kc-msg-price">' + escapeHtml(s.price) + '</p>' +
          '<a href="' + page(s) + '">' + escapeHtml(t('chat.open_page', 'Open')) + ' <i class="bi bi-arrow-right"></i></a></div>';
      }).join('');
    }

    // The FAQ knowledge base: every question answered on the site (the demo hub and each demo page),
    // in the visitor's language, with the page it comes from
    function faqs() {
      var out = [];
      function add(pre, href, icon) {
        for (var n = 1; n <= 6; n++) {
          var q = t(pre + '.faq_q' + n, ''), a = t(pre + '.faq_a' + n, '');
          if (q && a) out.push({ q: q, a: a, href: href, icon: icon });
        }
      }
      add('demo.hub', ROOT + 'demo/index.html', 'bi-play-circle');
      DEMOS.forEach(function (d) { add('demo.' + d[0], ROOT + 'demo/' + d[1] + '.html', d[2]); });
      return out;
    }
    // The FAQ entry that best matches the question, if it shares enough words with it
    function bestFaq(text) {
      var ws = words(text);
      if (ws.length < 2) return null;
      var best = null;
      faqs().forEach(function (f) {
        var q = f.q.toLowerCase(), a = f.a.toLowerCase(), hit = 0, score = 0;
        ws.forEach(function (w) { if (q.indexOf(w) >= 0) { hit++; score += 2; } else if (a.indexOf(w) >= 0) score += 0.5; });
        var ratio = hit / ws.length;
        if (hit >= 2 && ratio >= 0.5 && (!best || score > best.score)) best = { f: f, score: score, ratio: ratio };
      });
      return best;
    }
    function faqAnswer(f) {
      return '<p class="kc-msg-q">' + escapeHtml(f.q) + '</p><p>' + escapeHtml(f.a) + '</p>' +
        links([{ label: t('chat.faq_open', 'Open this page'), href: f.href, icon: f.icon }, emailLink()]);
    }
    // Live demos that match the question; the six most tried ones when nothing matches
    function demoCards(text) {
      var demoIndex = index.filter(function (it) { return it.href.indexOf('/demo/') >= 0 && it.href.indexOf('index.html') < 0; });
      var hits = text ? findPages(text, demoIndex, 4).map(function (h) { return h.it; }) : [];
      if (!hits.length) hits = demoIndex.slice(0, 6);
      return links(hits.map(function (it) { return { label: it.title, href: it.href, icon: it.icon }; })
        .concat([{ label: t('chat.demo_btn', 'See all demos'), href: ROOT + 'demo/index.html', icon: 'bi-grid' }]));
    }

    // The answer for a topic, as HTML
    function compose(intent, matched, text) {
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
          }).map(function (s) { return { label: s.title, href: page(s), icon: s.icon }; }).concat([emailLink()]));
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
            { label: t('policy.privacy_title', 'Privacy Policy'), href: ROOT + 'privacy.html', icon: 'bi-shield-lock' },
            { label: t('policy.terms_title', 'Terms & Conditions'), href: ROOT + 'terms.html', icon: 'bi-file-earmark-text' },
            { label: t('policy.cookies_title', 'Cookie Policy'), href: ROOT + 'cookies.html', icon: 'bi-cookie' }]);
      }
      return '';
    }

    // Work out what the visitor means; returns { html, intent, pages }
    function understand(text) {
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

    function sourcesHtml(pages, answerHtml) {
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
    function toBottom(smooth) { scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth && !reduce ? 'smooth' : 'auto' }); }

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
    function stream(el, done) {
      if (reduce) { done(); return; }
      var seg = segmenter('word'), units = [];
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            if (!n.nodeValue.trim()) return;
            var parts = seg ? Array.from(seg.segment(n.nodeValue), function (s) { return s.segment; }) : n.nodeValue.split(/(\s+)/);
            var frag = document.createDocumentFragment();
            parts.forEach(function (w) {
              if (!w) return;
              var s = document.createElement('span');
              s.className = 'kc-w';
              s.textContent = w;
              frag.appendChild(s);
              units.push(s);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1) {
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
      function show(u) {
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

    function userTurn(text) {
      thread.appendChild(make('<div class="kc-turn kc-turn-user"><div class="kc-bubble">' + escapeHtml(text).replace(/\n/g, '<br>') + '</div></div>'));
    }

    // While "thinking", count through the site's pages: that is the search it really runs
    function scanning(total) {
      return '<div class="kc-thinking"><p class="kc-thinking-label"><i class="bi bi-search" aria-hidden="true"></i>' +
        '<span class="kc-scan-text">' + escapeHtml(t('ask.scanning', 'Searching {n}/{total} pages').replace('{n}', '0').replace('{total}', total)) + '</span></p>' +
        '<div class="kc-skel" aria-hidden="true"><i></i><i></i><i></i></div>' +
        '<div class="kc-scan-bar" aria-hidden="true"><i></i></div></div>';
    }

    function botTurn(reply) {
      var total = index.length;
      var wait = skip ? 0 : 520 + Math.random() * 420;
      var turn = make('<div class="kc-turn kc-turn-bot">' + FACE + '<div class="kc-turn-body">' + scanning(total) + '</div></div>');
      thread.appendChild(turn);
      toBottom(true);
      var body = turn.querySelector('.kc-turn-body');
      var label = body.querySelector('.kc-scan-text');
      var bar = body.querySelector('.kc-scan-bar i');
      var started = Date.now();
      (function count() {
        if (!label.isConnected) return;
        var f = Math.min(1, (Date.now() - started) / Math.max(1, wait));
        label.textContent = t('ask.scanning', 'Searching {n}/{total} pages').replace('{n}', Math.round(f * total)).replace('{total}', total);
        bar.style.transform = 'scaleX(' + f.toFixed(3) + ')';
        if (f < 1) requestAnimationFrame(count);
      })();
      function answerNow() {
        pending = null;
        body.innerHTML = '<div class="kc-answer">' + reply.html + '</div>';
        stream(body.firstChild, function () {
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

    function ask(text, intent) {
      text = text.trim();
      if (!text || busy) return;
      busy = true;
      last = text;
      startChat();
      thread.querySelectorAll('.kc-follow').forEach(function (f) { f.remove(); });
      userTurn(text);
      // a suggestion already names its topic, so it needs no page search
      var reply = intent ? { html: compose(intent), intent: intent, pages: [] } : understand(text);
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
      var h = dlg.querySelector('.kc-ask-hello h2');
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

    function open(from) {
      if (!dlg.hidden) return;
      opener = from || document.activeElement;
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
    dlg.querySelector('.kc-ask-close').addEventListener('click', close);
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
      if (e.target === dlg) { close(); return; }
      var chip = e.target.closest('[data-intent]');
      if (chip) { ask(chip.getAttribute('data-label') || chip.textContent, chip.getAttribute('data-intent')); return; }
      var copy = e.target.closest('.kc-copy');
      if (copy) {
        var text = copy.closest('.kc-turn-body').querySelector('.kc-answer').innerText;
        var label = copy.querySelector('span');
        var icon = copy.querySelector('.bi');
        (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
          label.textContent = t('ask.copied', 'Copied');
          icon.className = 'bi bi-check2';
          copy.classList.add('is-done');
          setTimeout(function () { label.textContent = t('ask.copy', 'Copy'); icon.className = 'bi bi-copy'; copy.classList.remove('is-done'); }, 1600);
        }).catch(function () { });
        return;
      }
      if (e.target.closest('a[href]') && !e.target.closest('a[target]')) close();
    });
    document.addEventListener('keydown', function (e) {
      var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName) || (document.activeElement && document.activeElement.isContentEditable);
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

  function init() {
    askUI();
    musicUI();
    gameUI();
    consentUI();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
