// Types for the npm libraries vendor.ts loads that ship without their own (only the parts we use).
interface IsotopeGrid {
  arrange(opts: { filter?: string | null }): void;
  layout(): void;
}
declare module 'isotope-layout' {
  const Isotope: new (el: Element, opts: Record<string, unknown>) => IsotopeGrid;
  export default Isotope;
}
declare module 'imagesloaded' {
  const imagesLoaded: (el: Element, done: () => void) => unknown;
  export default imagesLoaded;
}
declare module '@srexi/purecounterjs' {
  const PureCounter: new (opts?: Record<string, unknown>) => unknown;
  export default PureCounter;
}

