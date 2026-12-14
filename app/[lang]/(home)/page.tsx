// Home page (index.html). Each section is its own component in ./sections.
import Site from '../../_site/Site';
import { JsonLd, metadataFor, type LangProps } from '../../_site/seo';
import Hero from './sections/Hero';
import About from './sections/About';
import Vision from './sections/Vision';
import Stats from './sections/Stats';
import Services from './sections/Services';
import ServicesCheck from './sections/ServicesCheck';
import Process from './sections/Process';
import Product from './sections/Product';
import Tech from './sections/Tech';
import Portfolio from './sections/Portfolio';
import Credentials from './sections/Credentials';
import Journey from './sections/Journey';
import Team from './sections/Team';
import Payment from './sections/Payment';
import Contact from './sections/Contact';

export const generateMetadata = async ({ params }: LangProps) => metadataFor('index.html', (await params).lang);

export default async function Home({ params }: LangProps) {
  const { lang } = await params;
  return (
    <Site active="home" isHome>
      <main className="main">
        <Hero />
        <About />
        <Vision />
        <Stats />
        <Services />
        <ServicesCheck />
        <Process />
        <Product />
        <Tech />
        <Portfolio />
        <Credentials />
        <Journey />
        <Team />
        <Payment />
        <Contact />
      </main>
      <JsonLd rel="index.html" lang={lang} />
    </Site>
  );
}
