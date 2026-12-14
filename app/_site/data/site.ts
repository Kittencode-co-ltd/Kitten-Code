// Shared lists for the public site: services and live demos (keys match assets/i18n/*.json).

// slug, i18n key, icon, photo, photo alt key
export type Service = [slug: string, key: string, icon: string, photo: string, altKey: string];
export const SERVICES: Service[] = [
  ['web-app', 'web_app', 'bi-display', 'services/web-app.webp', 'images.svc.web_app'],
  ['mobile-app', 'mobile_app', 'bi-phone', 'services/mobile-app.webp', 'images.svc.mobile_app'],
  ['chatbot', 'chatbot', 'bi-robot', 'services/chatbot.webp', 'images.svc.chatbot'],
  ['ai-training', 'ai_training', 'bi-mortarboard', 'services/ai-training.webp', 'images.svc.ai_training'],
  ['erp', 'erp', 'bi-cpu', 'services/erp.webp', 'images.svc.erp'],
  ['system-analysis', 'system_analysis', 'bi-diagram-3', 'services/system-analysis.webp', 'images.svc.system_analysis'],
  ['data-analysis', 'data_analysis', 'bi-graph-up-arrow', 'services/data-analysis.webp', 'images.svc.data_analysis'],
  ['multimedia-production', 'multimedia_production', 'bi-film', 'services/multimedia-production.webp', 'images.svc.multimedia_production'],
  ['consult', 'consult', 'bi-people', 'services/consult.webp', 'images.svc.consult'],
  ['workshops', 'workshops', 'bi-easel', 'services/workshops.webp', 'images.svc.workshops'],
  ['rnd', 'rnd', 'bi-lightbulb', 'services/rnd.webp', 'images.svc.rnd'],
  ['pc-build', 'pc_build', 'bi-pc-display', 'services/pc-build.webp', 'images.svc.pc_build'],
  ['phone-repair', 'phone_repair', 'bi-phone-vibrate', 'services/phone-repair.webp', 'images.svc.phone_repair'],
  ['pc-repair', 'pc_repair', 'bi-tools', 'services/pc-repair.webp', 'images.svc.pc_repair']
];

// Live demos shown on each service page, by demo key; order = order on the page
export const SERVICE_DEMOS: Record<string, string[]> = {
  'web-app': ['shop', 'hotel', 'school', 'ticket', 'clinic', 'event', 'dorm', 'est'],
  'mobile-app': ['qr', 'deliv', 'fit', 'shop', 'ticket'],
  chatbot: ['agent'],
  'ai-training': ['course', 'train', 'agent'],
  erp: ['crm', 'hr', 'factory', 'etax', 'wms', 'qr', 'bi'],
  'system-analysis': ['req', 'est', 'factory'],
  'data-analysis': ['bi', 'iot', 'crm'],
  'multimedia-production': [],
  consult: [],
  workshops: ['course', 'train'],
  rnd: ['iot'],
  'pc-build': ['pc'],
  'phone-repair': ['repair'],
  'pc-repair': ['repair']
};

// photo sizes: most are 1448x1086 (4:3); these are 1672x941 (16:9)
export const WIDE = new Set(['pc-repair', 'multimedia-production', 'workshops', 'phone-repair', 'rnd']);
export const photoSize = (slug: string): [number, number] => (WIDE.has(slug) ? [1672, 941] : [1448, 1086]);

// live demos: [i18n key, page slug, icon, extra search words people type]
export type Demo = [key: string, slug: string, icon: string, words: string];
export const DEMOS: Demo[] = [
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

export const demoByKey = Object.fromEntries(DEMOS.map((d) => [d[0], d]));

// the company's public email address, used for every email link on the site
export const SITE_MAIL = 'kittencode.co.ltd@gmail.com';
