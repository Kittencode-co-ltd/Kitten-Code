# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Company website and back-office financial management system for **KITTEN CODE Co.,Ltd (บริษัท คิทเท่น โค้ด จำกัด)** — a Thai digital agency. Two distinct sections:
- **Public website** (React routes in `app/`: `/`, `/trust`, `/services`, `/team-profile/…`, `/demo`): Marketing, portfolio, team profiles, credentials and the customer-facing Trust page. Company claims on these pages must be verifiable (see the Awards & Credentials section); don't add unproven figures
- **Back-office** (`back-office/`): Authenticated internal tool for invoices, quotations, receipts, financial tracking, and calendaring

## Tech Stack

- **Frontend**: Public site in Next.js 16 + React 19 (App Router, `app/`) in TypeScript; back office in vanilla HTML5 + JavaScript (ES6 modules, no build step)
- **Styling**: Bootstrap 5.3.3 + custom CSS (`assets/css/main.css` for the public site)
- **Backend**: Firebase (Firestore, Auth, Realtime Database)
- **Data Connect**: Firebase Data Connect with PostgreSQL (`fdcdb` database, `asia-southeast1`)
- **i18n**: Custom switcher for Thai, English, Chinese (Simplified), Japanese and Korean via `app/_site/i18n.tsx` and `assets/i18n/{th,en,zh,ja,ko}.json`
- **UI libs**: AOS, GLightbox, Swiper, Isotope, PureCounter, Leaflet (public site, npm packages loaded through `app/_site/vendor.ts`); Chart.js (back office)

## Local Development

```bash
npm install                  # Next.js, React, Firebase SDK
npm run dev                  # copy the site into public/ and start Next.js on :3000
firebase emulators:start     # run local Firebase emulators
```

The site runs on **Next.js** (see `docs/nextjs-migration.md`). Every public page is a React route in `app/` (shared frame and helpers in `app/_site/`); `next/site.mjs` copies the back office and `assets/` into `public/` (generated, git-ignored, never edit it). Public addresses have no `.html` (`/trust`, `/services/service-erp`, `/demo/qr-ordering`, `/card?u=`); `proxy.ts` permanently redirects old `.html`, `index.html` and trailing-slash addresses to them. Link to pages with clean absolute paths (`/services/service-erp`, `/#contact`). The back office keeps its `.html` addresses.

Firebase emulator ports: Firestore `8080`, Auth `9099`, Realtime DB `9000`, Data Connect `9399`.

Firebase config is the public web config in `assets/js/bo/core/firebase-web-config.js`, the one copy both sides import: the back office through `firebase-config.js` (a page may set `window.__ENV__` to override it) and the public site through `app/_site/firebase.ts` (npm `firebase`: `readDoc` for the share pages with Firestore Lite, `watchSignIn` for the footer; logout calls the back office's `signOut` so its offline-copy safety stays in one place). No manual setup is needed. Local pages use the real `kitten-code` project; nothing connects to the emulators.

Scripts: `npm run dev`, `npm run build`, `npm start`. No linting or test suites are configured; `npm run typecheck` (also run by `next build`, which fails on a type error) is the main check.

TypeScript: every file in `app/` is `.tsx`/`.ts` under `strict`, and so are `proxy.ts` and `next.config.ts`; write new ones the same way (no new `.js`/`.jsx` there, and no `any`). `next/site.mjs` stays JavaScript (Node runs it before the build) but is type-checked with `// @ts-check`. `window.KCi18n` is typed in `app/_site/globals.d.ts`, and the npm libraries without their own types (Isotope, imagesLoaded, PureCounter) in `app/_site/vendor-types.d.ts`; demo engines declare their own `State` type and use `DemoEngine<State>`/`DemoCtx<State>` from `app/_site/demo/types.ts`. Back-office JS files that the public pages also bundle (`card-lib.js`, `folio-lib.js`, `firebase-web-config.js`) have a `.d.ts` next to them; keep it in step when their exports change.

Public-site building blocks: third-party libraries come from npm, loaded on demand through `app/_site/vendor.ts` (no `<script>` tags, no `assets/vendor` copy; `next/site.mjs` copies Bootstrap from `node_modules` for the back office). CSS is imported in `app/_site/SiteDocument.tsx` (libraries first, then `main.css`) and fonts come from `next/font` (`app/_site/fonts.ts`). Show text with `tx(key, fallback)` / `<T>` as React text, never `dangerouslySetInnerHTML` (only `<br>` in a translation becomes a line break). Use `next/image` for pictures: import a file under `assets/img` for its size, or give `width`/`height`; add `sizes` when CSS sets the width. Small logos that CSS caps with `max-height`, and photos listed at run time, stay plain `<img>`. The team lives in one file, `app/_site/data/team.json` (home Team section, the `/team-profile/[slug]` template and `scripts/seo.py` all read it; translations stay under `profiles.<key>` in the language files); profile sliders read `assets/img/portfolio/Port-*/files.json`, which `next/site.mjs` writes on every dev/build (just add or remove photos). The `/demo` hub cards are built from `HUB` and the page rows in `app/_site/data/demos.ts`; only each card's little picture is hand-written (`app/[lang]/(demo)/demo/HubArt.tsx`). The back office stays plain JavaScript (it has no build step).

## Deployment

The public site is **kitten-code.com**, served by Vercel as a Next.js project (`npm run build`). `.vercelignore` is an allowlist: a new top-level static folder must be added there **and** to the `SITE` list in `next/site.mjs` (pages are routes in `app/`).

The old GitHub Pages address (`kittencode-co-ltd.github.io/Kitten-Code/`) only redirects: on push to `main`, `.github/workflows/deploy.yml` runs `scripts/redirect_pages.py`, which publishes one redirect stub per public page (keeping `?query` and `#hash`) plus a `404.html` catch-all, all pointing at the same page's clean address on kitten-code.com. Don't publish the real site there again; two copies split search results.

After editing SEO data or legal text, run `python3 scripts/legal.py && python3 scripts/seo.py` (`app/_site/data/legal.json`, `app/_site/data/seo.json` for titles/canonical/JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`).

Firebase rules and indexes deploy separately via `firebase deploy`.

## Architecture

### JavaScript Modules (`assets/js/`)

Each page has a dedicated JS file:
- `bo/core/firebase-config.js` — Firebase SDK initialization (Auth, Firestore); back-office code lives in `assets/js/bo/` and styles in `assets/css/bo/` (see AGENTS.md)
- Public site (React, `app/_site/`): `Header.tsx` / `Footer.tsx` (the footer's Login / Back Office / Logout follows the real Firebase Auth session), `i18n.tsx` (th/en/zh/ja/ko by address, `langs.ts`; the choice saved in `localStorage.appLang`), `SiteMotion.tsx` (scroll, AOS), `extras/` (`Music.tsx` theme song and `Consent.tsx` cookie notice in React; `ask.ts` Ask, `games.ts` mini games loaded on first open, `mail.ts` email chooser, shared helpers in `kit.ts`), `demo/` (live demos); home sections in `app/[lang]/(home)/sections/`
- `dashboard.js` — Chart.js financial charts
- `financial.js` — transaction/category CRUD
- `script-invoice.js`, `script-quotation.js`, `script-receipt.js` — document generation

### Offline copy and hidden back-office address

- `firebase-config.js` turns on Firestore's offline cache (IndexedDB, shared by tabs and the shell's iframe): with no internet, pages read from it and writes queue and sync later. Its `signOut` asks before dropping unsent changes, then wipes the copy. Use `settle(write)` (true = on the server, false = queued) instead of a bare `await setDoc/updateDoc`, which never settles offline; documents save through `KCDoc.save` in `doc-common.js`, which already does.
- Back-office pages show only `/` in the address bar (`assets/js/bo/core/hide-url.js`, `<base href="/back-office/">`); read the real address with `KCHide.path()/search()/hash()`, not `location`. A reload of `/` returns to the page through the short-lived `kc_bo_back` cookie, checked in `proxy.ts`.

### Firestore Security Model

`firestore.rules` enforces role-based access:
- **admin** role: full access to financial data, user management
- **user** role: read-only or scoped write access
- All operations require authentication

### Firestore Collections

Key collections: `users`, `categories`, `transactions`, `quotations`, `invoices`, `receipts`, `deliveries`, `calendar_events`, `attendance`, `leave_requests`, `equipment`, `equipment_log`, `announcements`, `company_profile`, `contracts` (admin only), `ims_docs`, `ims_policies`, `ims_acks`, `ims_roles`, `ims_raci`, `ims_training`, `ims_stakeholders`, `ims_comms`, `ims_risks`, `ims_objectives`, `resumes` (private per-person CV; owner write, admin read), `portfolios` (public per-person portfolio; `/folio?u=`), `pm_projects` / `pm_tasks` (tasks board; all staff collaborate), `cards` (public digital business cards; `/card?u=` reads one), `ims_changes` (ISO registers; staff read, admin write; `ims_acks` = own policy acknowledgements), `cv_shares` (trimmed CV copies opened by `/cv?k=<token>` until they expire).

### Data Connect Schema (`dataconnect/schema/schema.gql`)

PostgreSQL tables via Firebase Data Connect: `User`, `Collection`, `Entry`.

### Multilingual Support

Public pages exist in five languages, each at its own address: English at the plain address (`/services`), Thai, Chinese, Japanese and Korean under `/th`, `/zh`, `/ja`, `/ko` (`/th/services`). The routes live in `app/[lang]/`; `proxy.ts` serves the plain address from `/en/…` without changing it and sends a typed `/en/…` back to the plain one (`/card`, `/cv`, `/folio` and the back office have one address). The server renders each page already in its language (`app/_site/dicts/Dict.tsx` loads only that language's dictionary), and `scripts/seo.py` gives every version its own title, description, canonical and hreflang links (`langs` in `seo.json`, `metadataFor(rel, lang)`, `JsonLd rel lang`). Codes and helpers are in `app/_site/langs.ts`. Choosing a language in the header goes to that language's address and saves it in `localStorage.appLang`; on the English pages a visitor whose saved choice (or browser language) is another language is moved there by the browser.

All user-facing strings are keyed in `assets/i18n/<lang>.json`; English is the source of truth and any key missing from another language falls back to English. Add a new key to all five files. In React use the helpers in `app/_site/T.tsx` (`<T k=…>` text, `TImg` a next/image with a translated alt, `TList` lists, `A` a link in the page's language for server templates) or `useI18n()` (`tx` element text, `s` plain strings for attributes); client code puts its own links in the page's language with `useHref()` (`h('/services')` → `/th/services` on Thai pages), and plain scripts with `site()` from `extras/kit.ts`. Never hard-code a page link without one of these. A page's title comes from `scripts/seo.py` (for the other languages, from the page's keys in the language files: re-run it after changing them). Scripts can call `window.KCi18n.t(key)` and listen for the `kc:langchange` event.

The back office is Thai with an English switch (Profile → System Language, kept by `bo-theme.js`). `assets/js/bo/core/bo-en.js` (loaded right after `bo-theme.js` on every back-office page) holds the English: `EN` maps each Thai phrase exactly as shown on screen to English, and `PATTERNS` covers phrases with a value inside (`{}`). In English it swaps Thai on screen, including text scripts add later, alerts and confirms; switching back restores the Thai. When you add Thai text to a back-office page or script, add its English line there. Printed-document previews (`#preview-panel`, `#pf-preview`), text boxes, the handbook content and `[data-no-translate]` stay Thai on purpose; text drawn on canvas (charts) goes through `KCLang.t('…')`.
