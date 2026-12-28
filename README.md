# Yes Gym — frontend

React + Vite client for the paired Yes Gym API. Uses the owner's approved FitTrack CSS design tokens and responsive page/layout patterns, without trainer roles, public sign-up, demo credentials or coaching screens.

**Implementation milestone 0.6.0 — release candidate.** All Phase 7 application features plus installable PWA manifest/icons, versioned public-only static service worker, offline landing, auth restore/return navigation, responsive and accessibility improvements are implemented. The charts use responsive native SVG because Recharts was inaccessible; Playwright is now pinned at 1.66.1 for browser acceptance; physical browser/device checks and production acceptance remain outstanding.

The normative requirements package is at [docs/spec-v1.1/README.md](docs/spec-v1.1/README.md).

## Start locally

Use Node 22 LTS (22.13+ within 22.x); dependencies are pinned in package-lock.json.

```bash
npm ci
npm run dev
```

Open http://localhost:5173. Start the sibling backend on localhost:3000 following its README. Browser requests use relative `/api/v1` via the Vite proxy. No credentials, private database URI or SMTP settings belong in frontend environment variables.

```bash
npm run lint
npm test
npm run build
```

The tested local Node version is 26.8.2; Node 22 and browser/device testing are still pending. For production configuration, use an exact API rewrite and SPA fallback as specified in the v1.1 deployment guide. Do not deploy the initial incomplete build as a production web app.

See the backend RELEASE_REPORT.md for the paired implementation progress and blockers.

## PWA and deployment

Run `npm run build && npm run preview` (with the local test backend) to test the generated service worker; development intentionally never registers it. The worker caches exact public allowlisted files, never navigation HTML, API responses, token routes or exports. The user can install where the browser supports it. No full offline logging is promised.

See the backend `deployment/OWNER_RUNBOOK.md` for browser acceptance, isolated staging, Vercel rewrite generation with `npm run configure:vercel`, and production gates. The Playwright suite is provided but its test-only dependency/browser install is blocked in the agent shell; install in the normal owner terminal as documented, then run the backend fixture wrapper. Production/physical-device verification remains pending.
