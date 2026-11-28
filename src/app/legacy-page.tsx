'use client';

import { useEffect } from 'react';

export type LegacyScript = {
  attrs: Record<string, string | true>;
  code: string;
};

export default function LegacyPage({
  bodyHtml,
  bodyAttrs,
  scripts,
  htmlLang,
}: {
  bodyHtml: string;
  bodyAttrs: Record<string, string | true>;
  scripts: LegacyScript[];
  htmlLang: string;
}) {
  useEffect(() => {
    const body = document.body;
    const html = document.documentElement;
    const previousLang = html.lang;
    html.lang = htmlLang;
    const saved = new Map<string, string | null>();
    for (const [name, value] of Object.entries(bodyAttrs)) {
      saved.set(name, body.getAttribute(name));
      if (value === true) body.setAttribute(name, '');
      else body.setAttribute(name, value);
    }

    let cancelled = false;
    const mounted: HTMLScriptElement[] = [];
    const pendingAsync: Promise<void>[] = [];
    const run = async () => {
      for (const spec of scripts) {
        if (cancelled) break;
        const script = document.createElement('script');
        for (const [name, value] of Object.entries(spec.attrs)) {
          if (name === 'src' || name === 'async' || name === 'defer' || name === 'type') continue;
          if (value === true) script.setAttribute(name, '');
          else script.setAttribute(name, value);
        }
        const type = spec.attrs.type;
        if (typeof type === 'string') script.type = type;
        script.async = spec.attrs.async === true;
        if (typeof spec.attrs.src === 'string') {
          script.src = spec.attrs.src;
          mounted.push(script);
          const loaded = new Promise<void>((resolve) => {
            script.addEventListener('load', () => resolve(), { once: true });
            script.addEventListener('error', () => resolve(), { once: true });
          });
          body.appendChild(script);
          if (script.async) pendingAsync.push(loaded);
          else await loaded;
        } else {
          script.textContent = spec.code;
          mounted.push(script);
          body.appendChild(script);
          if (script.type === 'module') {
            await new Promise<void>((resolve) => {
              script.addEventListener('load', () => resolve(), { once: true });
              script.addEventListener('error', () => resolve(), { once: true });
            });
          }
        }
      }

      await Promise.all(pendingAsync);
      if (!cancelled) {
        // Legacy scripts attach these listeners after Next has already fired the native events.
        document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
        window.dispatchEvent(new Event('load'));
      }
    };

    void run();
    return () => {
      cancelled = true;
      html.lang = previousLang;
      for (const script of mounted) script.remove();
      for (const [name, value] of saved) {
        if (value === null) body.removeAttribute(name);
        else body.setAttribute(name, value);
      }
    };
  }, [bodyAttrs, scripts, htmlLang]);

  return <div data-kc-legacy-page="" dangerouslySetInnerHTML={{ __html: bodyHtml }} />;
}
