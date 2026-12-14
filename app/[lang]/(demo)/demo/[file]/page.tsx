// One live demo page per system (demo/<slug>.html). Page data is in app/_site/data/demos.js.
import { notFound } from 'next/navigation';
import { metadataFor } from '../../../../_site/seo';
import { en, enGroup, text, quote } from '../../../../_site/en';
import { DEMO_PAGES } from '../../../../_site/data/demos';
import { SITE_MAIL as MAIL } from '../../../../_site/data/site';
import DemoPage from '../../../../_site/demo/DemoPage';
import DemoApp from '../../../../_site/demo/DemoApp';


export const dynamicParams = false;
export function generateStaticParams() {
  return DEMO_PAGES.map(([slug]) => ({ file: slug }));
}
type Props = { params: Promise<{ file: string; lang: string }> };

export async function generateMetadata({ params }: Props) {
  const { file, lang } = await params;
  return metadataFor('demo/' + file + '.html', lang);
}

export default async function Page({ params }: Props) {
  const { file, lang } = await params;
  const page = DEMO_PAGES.find(([slug]) => slug === file);
  if (!page) notFound();
  const [slug, key, tags, layout, phoneIcon, consoleIcon, related] = page;
  const d = enGroup('demo.' + key), common = enGroup('demo.common');
  const mailto = `mailto:${MAIL}?subject=${quote(`Interested: ${en(`demo.items.${key}.title`)}`).replace(/\//g, '%2F')}`;
  const missions = Object.keys(d).filter((x) => /^m\d+$/.test(x)).length;
  // English for the parts the demo draws in the browser
  const fbs: Record<string, string> = {};
  for (const x of ['sample_note', 'reset', 'missions', 'done_title', 'done_text', 'want']) fbs['demo.common.' + x] = text(common[x]);
  for (const x of ['phone_label', 'console']) if (d[x] != null) fbs[`demo.${key}.${x}`] = text(d[x]);
  for (let i = 1; i <= missions; i++) fbs[`demo.${key}.m${i}`] = text(d['m' + i]);
  return (
    <DemoPage lang={lang} file={file + '.html'} k={key} tags={tags} related={related} mailto={mailto}>
      <DemoApp k={key} slug={slug} layout={layout} phoneIcon={phoneIcon} consoleIcon={consoleIcon} missions={missions} mailto={mailto} fb={fbs} />
    </DemoPage>
  );
}
