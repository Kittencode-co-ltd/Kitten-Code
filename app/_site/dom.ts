'use client';
// Small browser helpers shared by the public-site components.

export const reduceMotion = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Run fn once the window has loaded (deferred vendor scripts have run); at once if it already has.
export function onLoad(fn: () => void): () => void {
  if (document.readyState === 'complete') { fn(); return () => { }; }
  window.addEventListener('load', fn);
  return () => window.removeEventListener('load', fn);
}

// Restart a CSS animation class on an element.
export function replay(el: HTMLElement | null | undefined, cls: string): void {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

export function copyText(text: string): Promise<void> {
  function legacy(): Promise<void> {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove();
    return ok ? Promise.resolve() : Promise.reject();
  }
  return navigator.clipboard ? navigator.clipboard.writeText(text).catch(legacy) : legacy();
}

export { SITE_MAIL } from './data/site';
