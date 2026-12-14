// Each demo's code loads only on its own page.
import type { DemoEngine } from '../types';

const ENGINES: Record<string, () => Promise<{ default: DemoEngine }>> = {
  'ticketing': () => import('./ticketing'),
  'event-agency': () => import('./event-agency'),
  'factory': () => import('./factory'),
  'e-tax': () => import('./e-tax'),
  'ai-agent': () => import('./ai-agent'),
  'clinic-booking': () => import('./clinic-booking'),
  'sales-dashboard': () => import('./sales-dashboard'),
  'project-estimator': () => import('./project-estimator'),
  'repair-tracking': () => import('./repair-tracking'),
  'workshop-certificate': () => import('./workshop-certificate'),
  'iot-dashboard': () => import('./iot-dashboard'),
  'dorm-management': () => import('./dorm-management'),
  'pc-builder': () => import('./pc-builder'),
  'video-review': () => import('./video-review'),
  'delivery-tracking': () => import('./delivery-tracking'),
  'warehouse-wms': () => import('./warehouse-wms'),
  'fitness-membership': () => import('./fitness-membership'),
  'online-course': () => import('./online-course'),
  'requirements-workflow': () => import('./requirements-workflow'),
  'online-shop': () => import('./online-shop'),
  'hr-payroll': () => import('./hr-payroll'),
  'hotel-booking': () => import('./hotel-booking'),
  'school-system': () => import('./school-system'),
  'crm-pipeline': () => import('./crm-pipeline')
};
export default ENGINES;
