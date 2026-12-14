// The HTML document of the three pages people share from the back office: the digital business card
// (/card?u=), the portfolio (/folio?u=) and a shared CV (/cv?k=). They are not part of the marketing site:
// no header or footer, noindex, and they read one Firestore document each (see each page's App).
import type { LinkHTMLAttributes, ReactNode } from 'react';

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

const CSP = "object-src 'none'; base-uri 'self'; form-action 'self'";

type Props = {
  bodyClass?: string;
  referrer?: string;
  links?: (LinkHTMLAttributes<HTMLLinkElement> & { href: string })[];
  scripts?: string[];
  children: ReactNode;
};

export default function ShareDocument({ bodyClass, referrer = 'strict-origin-when-cross-origin', links = [], scripts = [], children }: Props) {
  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <meta name="referrer" content={referrer} />
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/assets/img/favicon-192.png" />
        {links.map((l) => <link key={l.href} {...l} />)}
        {scripts.map((src) => <script key={src} src={src} />)}
      </head>
      <body className={bodyClass} suppressHydrationWarning>{children}</body>
    </html>
  );
}
