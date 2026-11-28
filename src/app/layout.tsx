import type { Metadata, Viewport } from 'next';
import ServiceWorkerRegistration from './service-worker';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'KITTEN CODE Co.,Ltd.',
  description: 'Digital agency in Thailand.',
  metadataBase: new URL('https://kitten-code.com'),
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>
        <Script src="/assets/js/__ENV__.js" strategy="beforeInteractive" />
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
