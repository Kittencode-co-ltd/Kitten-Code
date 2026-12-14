import Site from '../../../_site/Site';
import { JsonLd, metadataFor, type LangProps } from '../../../_site/seo';
import LegalMain from '../_legal/LegalMain';

export const generateMetadata = async ({ params }: LangProps) => metadataFor("privacy.html", (await params).lang);

export default async function Page({ params }: LangProps) {
  const { lang } = await params;
  return (
    <Site>
      <LegalMain doc="privacy" />
      <JsonLd rel="privacy.html" lang={lang} />
    </Site>
  );
}
