# KITTEN CODE Project Guide

## Overview

KITTEN CODE Co.,Ltd. company website and authenticated financial back office. The application uses Next.js App Router, React, TypeScript, and the existing Firebase client SDK.

## Local commands

```bash
npm ci
npm run dev
npm run build
npm start
```

Read the installed Next.js guides under `node_modules/next/dist/docs/01-app/` before changing routing, rendering, metadata, caching, or deployment behavior. This repo's Next.js release may differ from earlier conventions.

## Architecture

- `src/app/` — Next.js layouts, clean URL routes, page metadata, and the React compatibility renderer.
- `src/content/legacy-pages.json` — transformed source content for active public and back-office pages. Internal references use clean routes and assets use absolute `/assets/...` paths.
- `src/content/design-preview-archive.json` — preserves non-production design preview source without publishing those prototypes.
- `assets/` — existing CSS, images, icons, localization JSON, and browser JavaScript. `scripts/sync-public-assets.mjs` copies it to `public/assets/` for Next.js serving.
- `assets/js/bo/` — existing Firebase Auth/Firestore pages, documents, and back-office utilities. Keep Firebase collections, field names, and role checks compatible.
- `firestore.rules`, `firestore.indexes.json`, `database.rules.json`, and `dataconnect/` — existing Firebase access controls and data schema. Do not weaken them to make a page work.
- `scripts/` — asset sync and route-aware sitemap generation.

The page compatibility renderer keeps the existing DOM, CSS, and browser scripts functioning while Next.js owns server rendering, route handling, metadata, old-route redirects, and response headers. Preserve script order where pages depend on it. Avoid moving privileged credentials into browser configuration; `NEXT_PUBLIC_FIREBASE_*` values are public client settings only.

## Routes

The catch-all App Router page resolves the explicit route manifest and returns not-found for unknown paths. Old `.html` paths redirect permanently to their clean equivalent. Keep links, Firebase login redirects, iframe route maps, document links, canonical metadata, and sitemap paths free of `.html` suffixes.

Production pages use paths such as `/services/service-web-app/`, `/team-profile/profile-ceo/`, and `/back-office/login/`. Back-office pages remain `noindex`; design previews and member archival content must not be added to the public sitemap.

## Security and deployment

Next.js response headers set frame policy, MIME sniffing protection, referrer policy, permissions policy, HSTS, and a restrictive object/base/form CSP. Keep same-origin framing enabled because the back-office shell embeds its routes. Firebase security remains enforced by the existing Auth and Firestore rules.

Production uses the Next.js Node server, not static export. CI builds on `main`; Vercel's GitHub integration performs preview and production deployments. Do not restore the GitHub Pages upload job for this app.
