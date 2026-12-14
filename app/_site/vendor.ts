'use client';
// Third-party libraries from npm. Each one is its own small chunk, loaded only on a page (and at the
// moment) that uses it, instead of the old <script> tags from assets/vendor on every page.
// Their CSS is imported by the layouts that need it (SiteDocument, the home and team layouts).
import type AOSType from 'aos';
import type { SwiperOptions } from 'swiper/types';

let aosReady: Promise<typeof AOSType> | null = null;

/** AOS scroll reveals: started once per page, then refreshed when the layout changes */
export function aos(): Promise<typeof AOSType> {
  if (!aosReady) {
    aosReady = import('aos').then((m) => {
      m.default.init({ duration: 600, easing: 'ease-in-out', once: true, mirror: false });
      return m.default;
    });
  }
  return aosReady;
}
/** re-measure the AOS elements (after images load, a filter, a language switch) */
export function aosRefresh(): void {
  if (aosReady) aosReady.then((a) => a.refresh());
}

/** a Swiper slider on el (the element gets .swiper, as Swiper's own docs do) */
export async function swiper(el: HTMLElement, opts: SwiperOptions) {
  const { default: Swiper } = await import('swiper/bundle');
  return new Swiper(el, opts);
}

/** the lightbox for every a.glightbox on the page */
export async function lightbox(): Promise<{ destroy(): void }> {
  const { default: GLightbox } = await import('glightbox');
  return GLightbox({ selector: '.glightbox' });
}

/** count-up numbers on every .purecounter */
export async function counters(): Promise<void> {
  const { default: PureCounter } = await import('@srexi/purecounterjs');
  new PureCounter();
}

/** the filterable portfolio grid: waits for its images, then lays it out */
export async function isotope(container: Element, opts: Record<string, unknown>): Promise<IsotopeGrid> {
  const [{ default: Isotope }, { default: imagesLoaded }] = await Promise.all([import('isotope-layout'), import('imagesloaded')]);
  await new Promise<void>((done) => { imagesLoaded(container, () => done()); });
  return new Isotope(container, opts);
}

/** Leaflet, for the office map (its CSS comes with it) */
export async function leaflet() {
  const [L] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]);
  return L;
}
