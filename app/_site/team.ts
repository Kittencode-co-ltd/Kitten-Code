// The team (app/_site/data/team.json): one list for the home Team section, the /team-profile pages and
// scripts/seo.py. Add or change a person there; translations live in assets/i18n under profiles.<key>.
import DATA from './data/team.json';

export type Member = {
  slug: string;          // page address: /team-profile/<slug>
  key: string;           // i18n key: profiles.<key>.*
  group: 'founders' | 'advisors' | 'team';
  fullName: string;      // as on the card, the page title and in search
  nick?: string;
  photo: [src: string, width: number, height: number];
  roleKey: string;       // team.roles.<roleKey>
  role: string;          // English role
  name?: string;         // the "Name" line on the profile
  degree?: string;       // one degree (profiles.<key>.degree) …
  degrees?: string[];    // … or a list (profiles.<key>.degrees)
  tel?: string;
  email?: string;
  social?: [icon: string, href: string][];
  skills?: string[];
  experience?: string[];
  expert?: { code: string; key: string; text: string; href: string; label: string };
  value?: string;        // values.<value>: the KITTEN value this person lives by
  vision?: string;
  folder: string;        // assets/img/portfolio/<folder>: the photos in the profile slider
  sliderDelay?: number;
  emptySlide?: boolean;  // no photo folder yet: the slider starts with one empty slide
  placeholder?: boolean; // profile not filled in yet
};

export const TEAM = DATA.members as Member[];
export const member = (slug: string): Member | undefined => TEAM.find((m) => m.slug === slug);

/** the KITTEN values, by key: [first letter, rest of the name] */
export const VALUES: Record<string, [string, string]> = {
  k: ['K', 'eep Exploring'], i: ['I', 'nnovate with Purpose'], t1: ['T', 'hink Beyond Boundaries'],
  t2: ['T', 'ogether We Create'], e: ['E', 'xecute with Excellence'], n: ['N', 'urture Lasting Impact']
};
