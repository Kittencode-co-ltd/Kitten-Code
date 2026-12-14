// /team-profile/<slug>: one template for every team member (data in app/_site/data/team.json).
import type { Metadata } from 'next';
import Site from '../../../../_site/Site';
import { JsonLd, metadataFor } from '../../../../_site/seo';
import { TEAM } from '../../../../_site/team';
import Profile from './Profile';

export const dynamicParams = false;
export function generateStaticParams() {
  return TEAM.map((m) => ({ slug: m.slug }));
}

type Params = { params: Promise<{ slug: string; lang: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, lang } = await params;
  return metadataFor(`team-profile/${slug}.html`, lang);
}

export default async function Page({ params }: Params) {
  const { slug, lang } = await params;
  return (
    <Site active="team">
      <Profile slug={slug} />
      <JsonLd rel={`team-profile/${slug}.html`} lang={lang} />
    </Site>
  );
}
