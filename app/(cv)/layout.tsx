import type { ReactNode } from 'react';
import '@fortawesome/fontawesome-free/css/all.min.css';
import ShareDocument from '../_site/share/ShareDocument';

export { viewport } from '../_site/share/ShareDocument';
export const metadata = { title: 'CV — KITTEN CODE Co.,Ltd', robots: 'noindex, nofollow, noarchive' };

const LINKS = [
  { href: 'https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@400;500;600;700&family=Sarabun:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Noto+Serif+Thai:wght@400;600;700&family=Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400&family=IBM+Plex+Sans+Thai:wght@400;500;600&display=swap', rel: 'stylesheet' },
  { rel: 'stylesheet', href: '/assets/css/bo/pages/resume.css' },
  { rel: 'stylesheet', href: '/assets/css/share.css' }
];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ShareDocument bodyClass="sv" referrer="no-referrer" links={LINKS} scripts={['/assets/js/bo/documents/resume-template.js']}>
      {children}
    </ShareDocument>
  );
}
