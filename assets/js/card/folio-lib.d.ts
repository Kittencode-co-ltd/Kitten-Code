// Types for folio-lib.js, the parts the public /folio page uses (Next bundles this file; the back office
// loads it as it is).
export interface FolioLabels { copy: string; copied: string; share: string; print: string; [key: string]: string }
export declare function labels(lang?: unknown): FolioLabels;
/** the portfolio as HTML; every value in it is escaped and links are checked */
export declare function folioHtml(d: Record<string, unknown>): string;
