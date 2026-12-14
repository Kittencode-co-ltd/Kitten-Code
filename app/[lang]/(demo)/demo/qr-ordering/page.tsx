// The first live demo, restaurant queue & scan-to-order. It has its own screens (app/_site/demo/QrDemo.tsx)
// rather than the shared demo kit, so it keeps its own addresses for missions, reset and the switch.
import { metadataFor, type LangProps } from '../../../../_site/seo';
import { enGroup, text, quote } from '../../../../_site/en';
import { SITE_MAIL } from '../../../../_site/data/site';
import { QR_PAGE } from '../../../../_site/data/demos';
import DemoPage from '../../../../_site/demo/DemoPage';
import QrDemo from '../../../../_site/demo/QrDemo';

const MAILTO = `mailto:${SITE_MAIL}?subject=${quote('Interested: restaurant queue & scan-to-order system')}`;

export const generateMetadata = async ({ params }: LangProps) => metadataFor('demo/qr-ordering.html', (await params).lang);

export default async function Page({ params }: LangProps) {
  const { lang } = await params;
  const d = enGroup('demo.qr'), common = enGroup('demo.common');
  const fb: Record<string, string> = {};
  for (const x of ['sample_note', 'reset', 'missions', 'done_title', 'done_text', 'want']) fb['demo.common.' + x] = text(common[x]);
  for (const x of ['phone_label', 'console', 'm1', 'm2', 'm3', 'm4']) fb['demo.qr.' + x] = text(d[x]);
  return (
    <DemoPage lang={lang} file="qr-ordering.html" k={QR_PAGE[1]} tags={QR_PAGE[2]} related={QR_PAGE[6]} mailto={MAILTO}>
      <QrDemo mailto={MAILTO} fb={fb} />
    </DemoPage>
  );
}
