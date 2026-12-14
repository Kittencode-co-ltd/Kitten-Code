// The HTML document every public marketing page shares: fonts, Bootstrap, the site CSS, the early theme
// switch (no flash of the wrong theme) and the language provider. The CSS is bundled by Next in this order
// (libraries first, main.css after them so it can override them); a route group's layout imports its own
// extra CSS after this file. Library scripts load from npm where they're used (vendor.ts).
import type { ReactNode } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.min.css';
import 'aos/dist/aos.css';
import 'swiper/css/bundle';
import 'glightbox/dist/css/glightbox.min.css';
import '../../assets/css/main.css';
import { fontVars } from './fonts';
import { LANGS, type Lang } from './langs';
import Dict from './dicts/Dict';
const THEME = "(function(){var t='light';try{t=localStorage.getItem('kittencode-theme')||'light'}catch(e){}document.documentElement.setAttribute('data-theme',t)})();";

export const viewport = { width: 'device-width', initialScale: 1 };

type Props = {
  lang: Lang;
  bodyClass?: string;
  children: ReactNode;
};

export default function SiteDocument({ lang, bodyClass, children }: Props) {
  const html = LANGS.find((l) => l.code === lang)?.html || lang;
  return (
    <html lang={html} className={fontVars} suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/assets/img/favicon-192.png" />
        <link href="/assets/img/apple-touch-icon.png" rel="apple-touch-icon" />
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
      </head>
      <body className={bodyClass} suppressHydrationWarning>
        <Dict lang={lang}>{children}</Dict>
      </body>
    </html>
  );
}
