// The page frame every public marketing page shares: header, the page's <main>, footer, back-to-top,
// preloader, the extras (Ask, theme song, games, cookie notice) and the site-wide motion layer.
import Header from './Header';
import Footer from './Footer';
import SiteMotion from './SiteMotion';
import Extras from './extras/Extras';
import { SEO } from './seo';

import type { ReactNode } from 'react';

type SiteProps = {
  active?: string;       // nav item to mark as the current page
  isHome?: boolean;
  children?: ReactNode;
};

export default function Site({ active = '', isHome = false, children }: SiteProps) {
  return (
    <>
      <Header active={active} isHome={isHome} />
      {children}
      <Footer isHome={isHome} links={SEO.links} />
      <Extras isHome={isHome} />
      <SiteMotion />
    </>
  );
}
