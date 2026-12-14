# KITTEN CODE on Next.js

## Where we are

### Public site: React, at clean addresses (phase B done)

Every public page is a React route in `app/`; the old HTML files, `assets/js/core/` and `assets/js/demo/` are gone.

| Address | Route | Notes |
|---|---|---|
| `/` | `app/[lang]/(home)/` | one component per section in `app/[lang]/(home)/sections/` |
| `/trust`, `/privacy`, `/terms`, `/cookies` | `app/[lang]/(trust)/`, `app/[lang]/(legal)/` | legal text: `scripts/legal_content.py` → `python3 scripts/legal.py` → `app/_site/data/legal.json` |
| `/services`, `/services/service-<slug>` | `app/[lang]/(services)/` | data in `app/_site/data/site.ts` |
| `/team-profile/profile-<name>` | `app/[lang]/(team)/` | one template `team-profile/[slug]`, people in `app/_site/data/team.json` |
| `/demo`, `/demo/<slug>` | `app/[lang]/(demo)/` | page data `app/_site/data/demos.ts`; each demo's screens `app/_site/demo/engines/<slug>.tsx` (each declares its saved `State` type and exports a `DemoEngine<State>` from `app/_site/demo/types.ts`), run by `DemoApp.tsx`; the QR demo is `QrDemo.tsx` |
| `/th/…`, `/zh/…`, `/ja/…`, `/ko/…` | the same `app/[lang]/` routes | every public page in Thai, Chinese, Japanese and Korean; English stays at the plain address (`proxy.ts` serves it from `/en/…`) |
| `/card?u=`, `/folio?u=`, `/cv?k=` | `app/(card)/`, `app/(folio)/`, `app/(cv)/` | load the renderers the back office shares (`assets/js/card/`, `assets/js/bo/…`) at run time |

- Shared frame: `app/_site/` (`SiteDocument` = `<html>`/`<head>`, `Site` = header, footer, extras, motion; `i18n.tsx` = language switcher (moves between language addresses), `langs.ts` = language codes and `langHref`, `dicts/Dict.tsx` = loads the page's dictionary, `T.tsx` helpers, `seo.tsx` = metadata + JSON-LD from `app/_site/data/seo.json`, written by `scripts/seo.py`).
- Extras are in `app/_site/extras/`, started by `Extras.tsx`: the theme song (`Music.tsx`) and cookie notice (`Consent.tsx`) are React components; Ask (`ask.ts`, searching `site-index.ts`), the mini games (`games.ts`, downloaded only when the game button is first pressed) and the "Email us" chooser (`mail.ts`) build their own panels, with shared helpers in `kit.ts`.
- **TypeScript throughout.** Every file in `app/` is `.ts`/`.tsx` under `strict`; `npm run typecheck` (also run by `next build`) must pass, with no `any`. English fallbacks on server-rendered pages come from `app/_site/en.ts` (`en` text, `enList` lists, `enGroup` groups); the demo and service lists live once in `app/_site/data/site.ts` and Ask reads them from there. `proxy.ts` and `next.config.ts` are TypeScript too. Only `next/site.mjs` (Node runs it before the build, so it stays JavaScript but is checked with `// @ts-check`) and the back office stay JavaScript.
- **Addresses have no `.html`.** `proxy.ts` sends every old address (`/index.html`, `/trust.html`, `/services/`, `/demo/ticketing.html`, `/card.html?u=…`) to the clean one with a permanent redirect, keeping `?query`; the browser keeps `#hash`. Links and QR codes printed before the change keep working. `/back-office/…` and `/assets/…` are untouched.
- `scripts/seo.py` writes clean URLs into canonical tags, JSON-LD, `sitemap.xml` and `llms.txt`; `scripts/redirect_pages.py` points the old GitHub Pages copy at them.

### Back office: still static files (next step)

`back-office/` and `assets/` are copied into `public/` by `next/site.mjs` and served unchanged.

### Run it locally

```bash
npm install
npm run dev        # http://localhost:3000 (copies the site, then starts Next.js)
npm run build && npm start   # production build
```

## Switching Vercel over (do this on a Preview first)

1. Push branch `next-migration` (not `main`). Vercel builds a Preview deployment for it.
2. In Vercel → Project → Settings → Build & Deployment, set **Framework Preset: Next.js**. Leave Build Command (`npm run build`), Output Directory and Install Command on their defaults. Node.js 20 or newer.
3. Open the Preview URL and check: home page in all 5 languages, a service page, a demo, `/card?u=…`, `/cv?k=…`, an old address such as `/services/service-erp.html` (must redirect), login, and in the back office at least a quotation, the document register and finance. In the browser console there must be no "Content Security Policy" or 404 errors.
4. Firebase Auth only accepts sign-ins from authorised domains. If the Preview login says the domain is not authorised, test login on the real domain after merging, or ask whoever manages Firebase to add the preview domain (Firebase console → Authentication → Settings → Authorized domains).
5. Merge into `main`. The production site is now served by Next.js.

**Rollback:** set Framework Preset back to "Other" and redeploy the previous production deployment (Vercel → Deployments → ⋯ → Promote / Redeploy). No data is involved.

## Phase B: converting pages to React, one at a time

A converted page moves from the HTML file into `app/` and the HTML file is removed from the copy list (or from the repository) in the same change, so only one version is ever served.

Order (smallest risk first):
1. Legal pages (`privacy`, `terms`, `cookies`), `trust.html`.
2. `team-profile/`, `services/` (shared header/footer from `assets/js/core/layout.js` becomes a React layout; i18n keys stay in `assets/i18n/*.json`).
3. Home page (`index.html`: hero scramble, glyphs, AOS, Swiper, chat assistant).
4. `demo/` pages.
5. Login, then the back-office shell (sidebar, header, finder, shortcuts) as a layout, replacing the iframe.
6. Back-office pages: today, tasks, calendar, attendance → documents (quotation, invoice, receipt, delivery, voucher, contract, certificate, letter, register, viewer; the printed A4 output must match exactly) → finance, ISO, team, CV, portfolio, card, file tools, QR.

For every converted page, before it replaces the HTML file:
- Screenshot old vs new at 1280px and 375px, light and dark (back office), every language (public site).
- Run its main flows (save, print, convert, delete) against the same data.
- SEO: same `<title>`, meta description, canonical, hreflang and JSON-LD as `scripts/seo.py` writes today.

## Phase C: server-side security (needs a Firebase service account)

Only possible once a service account key is stored as a Vercel secret:
- Session cookie login (httpOnly) and Next.js middleware that refuses back-office pages to signed-out visitors.
- Money and admin writes through Route Handlers using the Firebase Admin SDK; then `firestore.rules` can stop direct browser writes to those collections.
- Rate limiting and an access log for sign-in.

## After the migration (December 2026)

- Third-party libraries (AOS, Swiper, GLightbox, Isotope, imagesLoaded, PureCounter, Leaflet, Bootstrap CSS and icons) are npm packages. Scripts load on demand through `app/_site/vendor.ts`; the CSS is bundled in `SiteDocument.tsx`. The old `assets/vendor` folder is gone; the back office's Bootstrap files are copied from `node_modules` by `next/site.mjs`.
- Fonts come from `next/font` (`app/_site/fonts.ts`), self-hosted, with no Google Fonts request.
- Text renders as React text (`tx()`), not `dangerouslySetInnerHTML`. Only JSON-LD, the early theme script, slider configs, the generated legal text and the portfolio renderer still set HTML.
- Pictures use `next/image` (AVIF/WebP at the right size), except small height-capped logos and photos listed at run time.
- The public pages use npm Firebase (`app/_site/firebase.ts`) with the shared `firebase-web-config.js`; `/card` and `/folio` bundle the back office's `card-lib.js` / `folio-lib.js`.
- One source each for repeated data: the team is `app/_site/data/team.json` (home section, one `/team-profile/[slug]` template, `scripts/seo.py`); the `/demo` hub cards come from `HUB` in `app/_site/data/demos.ts` plus `HubArt.tsx` for each card's picture.
- `public/` no longer gets copies of `main.css` / `demo.css` (Next bundles them) or `.d.ts` files; the old `.superdesign/init` page scans were removed.
