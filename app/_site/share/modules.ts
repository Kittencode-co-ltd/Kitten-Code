// What the share pages read: a Firestore document as the back office saves it, and the CV renderer the
// /cv page loads as a plain script. (card-lib.js / folio-lib.js are typed next to them in assets/js/card.)

/** a Firestore document as the back office saves it; the pages read a few known fields */
export interface SharedDoc {
  name?: string;
  published?: boolean;
  lang?: string;
  expiresAt?: unknown;
  [field: string]: unknown;
}

declare global {
  interface Window {
    /** /assets/js/bo/documents/resume-template.js */
    KCResume?: { render(data: SharedDoc, container: HTMLElement | null): void };
  }
}
