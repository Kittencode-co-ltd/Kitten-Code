# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Project Overview

Company website and back-office financial management system for **KITTEN CODE Co.,Ltd (บริษัท คิทเท่น โค้ด จำกัด)** — a Thai digital agency. Two distinct sections:
- **Public website** (Next.js/React routes in `app/`: `/`, `/trust`, `/services`, `/team-profile/…`, `/demo`): Marketing, portfolio, team profiles, credentials and the customer-facing Trust page. Company claims on these pages must be verifiable (see the Awards & Credentials section); don't add unproven figures
- **Back-office** (`back-office/`): Authenticated internal tool for invoices, quotations, receipts, financial tracking, and calendaring

## Tech Stack

- **Frontend**: Vanilla HTML5 + JavaScript (ES6 modules) — no framework
- **Styling**: Bootstrap 5.3.3 + custom CSS (`assets/css/main.css` for the public site)
- **Backend**: Firebase (Firestore, Auth, Realtime Database)
- **Data Connect**: Firebase Data Connect with PostgreSQL (`fdcdb` database, `asia-southeast1`)
- **i18n**: Custom switcher for Thai, English, Chinese (Simplified), Japanese and Korean via `app/_site/i18n.tsx` and `assets/i18n/{th,en,zh,ja,ko}.json`
- **UI libs**: AOS, GLightbox, Swiper, Isotope, PureCounter, Leaflet (public site, npm packages loaded through `app/_site/vendor.ts`); Chart.js (back office)

## Local Development

```bash
npm install                  # install Firebase SDK
firebase emulators:start     # run local Firebase emulators
```

Firebase emulator ports: Firestore `8080`, Auth `9099`, Realtime DB `9000`, Data Connect `9399`.

Firebase config lives in `assets/js/bo/core/firebase-web-config.js` (shared by the back office and the public site's bundle). `firebase-config.js` reads `window.__ENV__` if a page sets it (nothing injects it at build time) and otherwise uses that config, so local development works without extra setup. The file is committed (only `assets/js/__ENV__.js` is git-ignored).

npm scripts: `dev`, `build`, `start`, `typecheck` (see CLAUDE.md). No linting or test suites are configured.

## Deployment

kitten-code.com is served by Vercel as a Next.js project (`npm run build`; see CLAUDE.md and `docs/nextjs-migration.md`). Public addresses have no `.html`; `proxy.ts` redirects the old ones. On push to `main`, `.github/workflows/deploy.yml` only publishes redirect stubs to the old GitHub Pages address (`scripts/redirect_pages.py`).

Firebase rules and indexes deploy separately via `firebase deploy`.

## Architecture

### JavaScript (`assets/js/`)

The public website is React (`app/`): the shared header, footer, language switcher and extras are in `app/_site/` (`Header.tsx`, `Footer.tsx`, `i18n.tsx`, `extras/`); edit the header or footer there, not in the pages.

The back office lives entirely under `assets/js/bo/`:
- `bo/core/firebase-config.js` — Firebase SDK initialization (Auth, Firestore) and re-exports of SDK helpers; every back-office page imports from here
- `bo/core/bo-theme.js` — theme, text size and language preferences; loaded in `<head>` of every back-office page so they apply before first paint
- `bo/core/bo-en.js` — English for the back office (Thai phrase → English) and the translator that applies it when the language is English
- `bo/core/team-avatars.js` — maps user profiles (`firstName`, `lastName`, `email`) to their official team portrait in `assets/img/team/` (it keeps its own list because it also holds Thai spellings and aliases for matching; when a person joins or a photo changes, update it together with `app/_site/data/team.json`)
- `bo/pages/` — one module per screen: `user.js` (user management, maintains the `usernames` index), `dashboard.js` (Chart.js charts), `financial.js` (transaction/category CRUD)
- `bo/documents/` — `doc-common.js` (auto numbering, no-overwrite save, edit mode), `script-*.js` (form logic) and `*-template.js` (A4 renderers) for quotation, invoice, receipt, voucher (PR/PO/EXP/PV), certificate and letter (store raw text; escape only at render time); `document-record.js` and `script-document-viewer.js` for the register and re-print viewer

Import paths inside `bo/` are relative: `../core/...` from `bo/pages/` and `bo/documents/`.

### CSS (`assets/css/`)

`main.css` serves the public site and `login.html`. The back office uses `assets/css/bo/`, loaded in this order:
1. `tokens.css` — all colours, type, radius, shadows and motion for light and dark (`:root[data-theme="dark"]`). Change the look here.
2. `base.css` — reset, page frame (`body.bo-page`), helpers
3. `components.css` — buttons, fields, cards, tables, badges, tabs, modal, toast, floating button
4. `shell.css` — sidebar, header, bottom dock, profile menu (only `back-office.html`)
5. `paper.css` — the printed A4 documents; colours here are deliberately fixed and must not use tokens
6. `pages/*.css` — styles for one screen only (`calendar`, `dashboard`, `finance`, `editor`, `profile`, `qr`, `viewer`)

Rules: use `--kc-*` tokens, never raw hex colours, outside `paper.css`; put page-specific rules in `pages/`, not inline; the only inline `style` left in pages are display toggles written by scripts.

Back-office pages are loaded inside the `back-office/back-office.html` shell via an iframe and hash routes (`routeMap`). Each page guards itself with `onAuthStateChanged` and redirects to `login.html`.

### Firestore Security Model

`firestore.rules` enforces role-based access:
- **admin** role: full access to financial data, user management
- **user** role: read-only or scoped write access; may edit own profile but not `role`/`uid`/`email`/`username`
- All operations require authentication, except single-document `get` on `usernames/{name}` (login lookup)

### Firestore Collections

Key collections: `users`, `usernames` (public username → `{ uid, email }` index used by login; get-only, no list), `fin_categories`, `fin_transactions`, `quotations`, `invoices`, `receipts`, `vouchers`, `certificates`, `letters`, `calendar_events`, `staff_directory`.

### Data Connect Schema (`dataconnect/schema/schema.gql`)

PostgreSQL tables via Firebase Data Connect: `User`, `Collection`, `Entry`.

### Multilingual Support

Public pages support th, en, zh, ja and ko. All user-facing strings are keyed in `assets/i18n/<lang>.json`; English is the source of truth and any key missing from another language falls back to English. Markup: `data-i18n="<key>"` (text), `data-i18n-alt` (image alt), `data-i18n-list` (a `<ul>` rebuilt from a string array, optional `data-i18n-icon`), and `<body data-i18n-title="<key>">` for the page title. Add a new key to all five files. Scripts can call `window.KCi18n.t(key)` and listen for the `kc:langchange` event.

The back office is Thai with an English switch (Profile → System Language, kept by `bo-theme.js`). `assets/js/bo/core/bo-en.js` (loaded right after `bo-theme.js` on every back-office page) holds the English: `EN` maps each Thai phrase exactly as shown on screen to English, and `PATTERNS` covers phrases with a value inside (`{}`). In English it swaps Thai on screen, including text scripts add later, alerts and confirms; switching back restores the Thai. When you add Thai text to a back-office page or script, add its English line there. Printed-document previews (`#preview-panel`, `#pf-preview`), text boxes, the handbook content and `[data-no-translate]` stay Thai on purpose; text drawn on canvas (charts) goes through `KCLang.t('…')`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
