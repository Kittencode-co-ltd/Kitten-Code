// Types for card-lib.js, the parts the public /card and /folio pages use (Next bundles this file; the
// back office loads it as it is).
export declare const SLUG_RE: RegExp;
export declare function mountCard(root: HTMLElement | null, data: Record<string, unknown>, opts: {
  url: string | (() => string);
  lang?: string;
  onToast?(msg: string): void;
  onLang?(lang: string): void;
  preview?: boolean;
}): { update(d: Record<string, unknown>): void; setLang(lang: string): void };
