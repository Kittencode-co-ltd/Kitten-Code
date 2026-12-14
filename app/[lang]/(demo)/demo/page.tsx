import Site from '../../../_site/Site';
import { JsonLd, metadataFor, type LangProps } from '../../../_site/seo';
import Main from './Main';

export const generateMetadata = async ({ params }: LangProps) => metadataFor("demo/index.html", (await params).lang);

export default async function Page({ params }: LangProps) {
  const { lang } = await params;
  return (
    <Site active="services">
      <Main />
      <JsonLd rel="demo/index.html" lang={lang} />
    </Site>
  );
}
