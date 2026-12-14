// Things the public site finds on `window` (APIs our own code puts there for older scripts and the
// console). Types for npm libraries that ship none are in vendor-types.d.ts.
import type { Lang, Translate } from './i18n';
import 'react';

declare global {
  interface Window {
    KCi18n?: {
      lang: Lang | null;
      t: Translate;
      setLanguage(lang: string): void;
      LANGS: readonly { code: Lang; label: string; name: string; html: string }[];
      apply(root?: ParentNode): void;
    };
  }
  /** Swiper keeps its instance on the slider element */
  interface HTMLElement {
    swiper?: import('swiper').Swiper;
  }
}

// CSS custom properties in style={{ '--i': 2 }}
declare module 'react' {
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined;
  }
}

export {};
