import type { ReactNode } from 'react';
import SiteDocument from '../../_site/SiteDocument';
import { isLang, langParams } from '../../_site/langs';
import '../../../assets/css/demo.css';
export { viewport } from '../../_site/SiteDocument';

export const dynamicParams = false;
export const generateStaticParams = langParams;

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <SiteDocument lang={isLang(lang) ? lang : 'en'} bodyClass="demo-page service-details-page">{children}</SiteDocument>;
}
