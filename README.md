# KITTEN CODE — Next.js

The public site and back office run through the Next.js App Router. Existing Firebase Auth, Firestore collections, security rules, and document flows are retained.

## Local development

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. `npm run dev` and `npm run build` copy the existing public assets into `public/assets` and create the Firebase web configuration file. The Firebase web configuration is public by design; access control remains in Firebase Authentication and Firestore rules. Never put a service account key in a `NEXT_PUBLIC_*` variable.

## Build and run

```bash
npm run build
npm start
```

The application uses a Node.js Next.js server. It is not configured for GitHub Pages static export because clean routes, server redirects, and response security headers need a server-capable host.

## Deploy to Vercel

1. Import the `Kitten-Code` GitHub repository into Vercel and select the repository root as the project root.
2. Select Next.js as the framework and Node.js 22 as the runtime. Use `npm ci` for installation and `npm run build` for the build command; leave the output directory at its default.
3. Add the existing Firebase web settings as `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, and `NEXT_PUBLIC_FIREBASE_APP_ID` for each environment. These are browser-visible Firebase client settings, not privileged server credentials.
4. Attach the existing `kitten-code.com` domain after the first deployment and confirm Firebase Auth authorized domains include the production hostname.

The GitHub Actions workflow builds the app on pushes to `main`; Vercel handles preview and production deployments through its repository integration. The previous GitHub Pages publishing job was removed because it cannot run this server-rendered Next.js app.

## Routes and compatibility

Routes are served without `.html`, for example `/`, `/trust/`, `/services/service-web-app/`, `/team-profile/profile-ceo/`, and `/back-office/login/`. Existing `.html` URLs receive permanent redirects to the matching clean route. The former pages are held in `src/content/legacy-pages.json` and rendered through a React compatibility component so existing styles, scripts, Firebase calls, and document workflows remain intact while the URL and delivery architecture move to Next.js. Old design-preview pages are retained in `src/content/design-preview-archive.json` but are not published as public routes.

Images above the fold are preloaded. `/sw.js` caches local images with stale-while-revalidate; image responses also receive browser caching headers on the production host.
