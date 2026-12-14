import type { ReactNode } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.min.css';
import ShareDocument from '../_site/share/ShareDocument';

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#15222b' };
export const metadata = { title: 'นามบัตร — KITTEN CODE Co.,Ltd', robots: 'noindex, nofollow' };

const LINKS = [
  { rel: 'stylesheet', href: '/assets/css/card.css' },
  { rel: 'stylesheet', href: '/assets/css/glyphs.css' }
];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ShareDocument bodyClass="kc-page kc-stage" links={LINKS} scripts={['https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js']}>
      {children}
    </ShareDocument>
  );
}
