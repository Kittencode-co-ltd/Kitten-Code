import type { ReactNode } from 'react';
import ShareDocument from '../_site/share/ShareDocument';

export { viewport } from '../_site/share/ShareDocument';
export const metadata = { title: 'พอร์ตโฟลิโอ — KITTEN CODE Co.,Ltd', robots: 'noindex, nofollow' };

export default function Layout({ children }: { children: ReactNode }) {
  return <ShareDocument bodyClass="fo-page" links={[{ rel: 'stylesheet', href: '/assets/css/folio.css' }]}>{children}</ShareDocument>;
}
