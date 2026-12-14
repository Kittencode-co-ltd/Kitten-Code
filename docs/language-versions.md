# Language versions of the public site

Status: built (December 2026). Not yet deployed.

## What visitors and search engines get

Every public page exists in five languages, each at its own address, with the text already in the HTML:

| English | Thai | Chinese (Simplified) | Japanese | Korean |
| --- | --- | --- | --- | --- |
| `/` | `/th` | `/zh` | `/ja` | `/ko` |
| `/services/service-erp` | `/th/services/service-erp` | `/zh/services/service-erp` | `/ja/…` | `/ko/…` |

54 pages × 5 languages = 270 addresses. `/card`, `/cv`, `/folio` and the back office keep one address.

Each version has its own `<html lang>`, title, description, canonical and Open Graph locale, and lists the
others with `hreflang` (English is also `x-default`). `sitemap.xml` lists all 270 with the same alternates.
JSON-LD links point at the same language's pages; ids (`@id`) are shared by every version.

## How it works

- Routes: `app/[lang]/(group)/…`, built statically for `en th zh ja ko` (`langParams` in `app/_site/langs.ts`).
- `proxy.ts`: `/x` is served from `/en/x` without changing the address; a typed `/en/x` redirects to `/x`.
- `app/_site/SiteDocument.tsx` renders `<Dict lang>` (`app/_site/dicts/Dict.tsx`): English is in the page
  script, each other language is its own file loaded only on that language's pages.
- Links: `useHref()` in client components, `<A>` / `<T as="a">` in server templates, `site()` in plain scripts
  (Ask, site search). The legal text's links are rewritten in `LegalMain.tsx`.
- Switching language in the header goes to that language's address and saves `localStorage.appLang`.
  On English pages, a visitor whose saved choice (or, the first time, browser language) is another language is
  moved there by the browser. Search engine crawlers are never moved by the server.
- Titles and descriptions: `scripts/seo.py` takes them from each language file (`meta.*`, `services.all.*`,
  `services.list.<key>.*`, `demo.hub.*`, `demo.items.<key>.*`, `trust.*`, `policy.*_title`, `team.roles.*`).
  It stops with an error if a page has no title in a language. Re-run it after changing those keys.

## Still to do by people

- Native speakers should read the Thai, Chinese, Japanese and Korean titles and descriptions
  (`langs` in `app/_site/data/seo.json`): they come straight from the site text, and some are short.
- The privacy, terms and cookies text is Thai and English only on every language version.
- After deploying, resubmit `https://kitten-code.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
