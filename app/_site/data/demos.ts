// Live demo pages: slug, i18n key, tags, layout (pair = phone + staff screen, wide = one screen), phone icon,
// console icon, related service [page, i18n key, English name]. (Was scripts/demo_pages.py.)
export type DemoPageRow = [
  slug: string, key: string, tags: string[], layout: 'pair' | 'wide', phoneIcon: string | null, consoleIcon: string,
  related: [page: string, key: string, name: string]
];
export const DEMO_PAGES: DemoPageRow[] = [
  ['ticketing', 'ticket', ['Booking', 'POS'], 'pair', 'bi-phone', 'bi-upc-scan', ['service-web-app', 'services.list.web_app.title', 'Web Application']],
  ['event-agency', 'event', ['CRM', 'ERP'], 'pair', 'bi-envelope-paper', 'bi-kanban', ['service-erp', 'services.list.erp.title', 'ERP / CRM / POS System']],
  ['factory', 'factory', ['ERP', 'HRM', 'POS'], 'pair', 'bi-person-badge', 'bi-buildings', ['service-erp', 'services.list.erp.title', 'ERP / CRM / POS System']],
  ['e-tax', 'etax', ['ERP'], 'wide', null, 'bi-receipt', ['service-erp', 'services.list.erp.title', 'ERP / CRM / POS System']],
  ['ai-agent', 'agent', ['AI', 'CRM'], 'pair', 'bi-chat-dots', 'bi-cpu', ['service-chatbot', 'services.list.chatbot.title', 'Chatbot Development']],
  ['clinic-booking', 'clinic', ['Booking', 'CRM'], 'pair', 'bi-phone', 'bi-calendar3-week', ['service-web-app', 'services.list.web_app.title', 'Web Application']],
  ['sales-dashboard', 'bi', ['AI', 'ERP'], 'wide', null, 'bi-graph-up-arrow', ['service-data-analysis', 'services.list.data_analysis.title', 'Data Analysis & Prediction']],
  ['project-estimator', 'est', ['CRM'], 'wide', null, 'bi-calculator', ['service-system-analysis', 'services.list.system_analysis.title', 'System Analysis']],
  ['repair-tracking', 'repair', ['CRM', 'ERP'], 'pair', 'bi-phone', 'bi-tools', ['service-phone-repair', 'services.list.phone_repair.title', 'Phone Repair']],
  ['workshop-certificate', 'train', ['Booking', 'CRM'], 'pair', 'bi-phone', 'bi-award', ['service-workshops', 'services.list.workshops.title', 'Workshops']],
  ['iot-dashboard', 'iot', ['IoT'], 'wide', null, 'bi-broadcast', ['service-rnd', 'services.list.rnd.title', 'Research & Development']],
  ['dorm-management', 'dorm', ['ERP', 'CRM'], 'pair', 'bi-line', 'bi-house-door', ['service-web-app', 'services.list.web_app.title', 'Web Application']],
  ['pc-builder', 'pc', ['POS'], 'wide', null, 'bi-pc-display', ['service-pc-build', 'services.list.pc_build.title', 'Custom PC Building']],
  ['video-review', 'video', ['CRM'], 'wide', null, 'bi-camera-reels', ['service-multimedia-production', 'services.list.multimedia_production.title', 'Multimedia & Production']],
  ['delivery-tracking', 'deliv', ['POS', 'CRM'], 'pair', 'bi-phone', 'bi-scooter', ['service-mobile-app', 'services.list.mobile_app.title', 'Mobile Application']],
  ['warehouse-wms', 'wms', ['ERP'], 'wide', null, 'bi-upc-scan', ['service-erp', 'services.list.erp.title', 'ERP / CRM / POS System']],
  ['fitness-membership', 'fit', ['CRM', 'Booking'], 'pair', 'bi-phone', 'bi-person-badge', ['service-mobile-app', 'services.list.mobile_app.title', 'Mobile Application']],
  ['online-course', 'course', ['AI', 'Booking'], 'pair', 'bi-phone', 'bi-mortarboard', ['service-ai-training', 'services.list.ai_training.title', 'AI Training']],
  ['requirements-workflow', 'req', ['ERP'], 'wide', null, 'bi-diagram-3', ['service-system-analysis', 'services.list.system_analysis.title', 'System Analysis']],
  ['online-shop', 'shop', ['POS', 'ERP'], 'pair', 'bi-phone', 'bi-shop', ['service-web-app', 'services.list.web_app.title', 'Web Application']],
  ['hr-payroll', 'hr', ['HRM', 'ERP'], 'pair', 'bi-phone', 'bi-person-workspace', ['service-erp', 'services.list.erp.title', 'ERP / CRM / POS System']],
  ['hotel-booking', 'hotel', ['Booking', 'POS'], 'pair', 'bi-phone', 'bi-door-open', ['service-web-app', 'services.list.web_app.title', 'Web Application']],
  ['school-system', 'school', ['CRM', 'Booking'], 'pair', 'bi-phone', 'bi-backpack2', ['service-web-app', 'services.list.web_app.title', 'Web Application']],
  ['crm-pipeline', 'crm', ['CRM'], 'wide', null, 'bi-kanban', ['service-erp', 'services.list.erp.title', 'ERP / CRM / POS System']]
];

// The first demo has its own page (app/(demo)/demo/qr-ordering) rather than the shared [file] route.
export const QR_PAGE: DemoPageRow = ['qr-ordering', 'qr', ['POS', 'CRM'], 'pair', 'bi-phone', 'bi-shop', ['service-erp', 'services.list.erp.title', 'ERP / CRM / POS System']];

// The /demo hub, in the order shown: address, industries (demo.ind.<first> is the card's label), minutes
// to try, filter categories. Title, tags, screens and missions come from the page rows above.
export type HubRow = [slug: string, ind: string, min: number, cats: string];
export const HUB: HubRow[] = [
  ['qr-ordering', 'food', 2, 'pos crm booking'],
  ['ticketing', 'event', 2, 'booking pos'],
  ['event-agency', 'event', 3, 'crm erp'],
  ['factory', 'factory retail', 3, 'erp hrm pos'],
  ['e-tax', 'office retail', 2, 'erp'],
  ['ai-agent', 'food retail health', 2, 'ai crm'],
  ['clinic-booking', 'health', 2, 'booking crm'],
  ['sales-dashboard', 'food retail', 2, 'ai erp'],
  ['project-estimator', 'office', 2, 'crm'],
  ['repair-tracking', 'retail office', 2, 'crm erp'],
  ['workshop-certificate', 'edu event', 2, 'booking crm'],
  ['iot-dashboard', 'factory food', 2, 'iot'],
  ['dorm-management', 'home', 2, 'erp crm'],
  ['pc-builder', 'retail', 2, 'pos'],
  ['video-review', 'office event', 2, 'crm'],
  ['delivery-tracking', 'food retail', 2, 'pos crm'],
  ['warehouse-wms', 'factory retail', 3, 'erp'],
  ['fitness-membership', 'health', 2, 'booking crm'],
  ['online-course', 'edu', 2, 'booking ai'],
  ['requirements-workflow', 'office', 2, 'erp'],
  ['online-shop', 'retail', 2, 'pos erp'],
  ['hr-payroll', 'office', 2, 'hrm erp'],
  ['hotel-booking', 'stay', 2, 'booking pos'],
  ['school-system', 'edu', 2, 'crm booking'],
  ['crm-pipeline', 'office', 2, 'crm']
];
export const IND_ICON: Record<string, string> = {
  food: 'bi-cup-hot', retail: 'bi-bag', event: 'bi-stars', factory: 'bi-buildings', health: 'bi-heart-pulse',
  office: 'bi-briefcase', home: 'bi-house-door', stay: 'bi-luggage', edu: 'bi-mortarboard'
};
/** every demo page row by address (the hub reads them) */
export const demoPage = (slug: string): DemoPageRow | undefined =>
  slug === QR_PAGE[0] ? QR_PAGE : DEMO_PAGES.find((r) => r[0] === slug);
