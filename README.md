# Yes Gym — frontend

React + Vite client for the paired Yes Gym API. Uses the owner's approved FitTrack CSS design tokens and responsive page/layout patterns, without trainer roles, public sign-up, demo credentials or coaching screens.

**Implementation milestone 0.2.0 — not a complete application.** Login, invitation registration, verification, recovery, settings and device-session UI are wired to the backend. Profile onboarding, exercise library, gym selection and plan editing now connect to the backend. Actual workout recording/history/progress, nutrition and bodyweight are still incomplete. No fabricated workout or tracking data.

The normative requirements package is at [docs/spec-v1.1/README.md](docs/spec-v1.1/README.md).

## Start locally

Use Node 22 LTS (22.12+ within 22.x); dependencies are pinned in package-lock.json.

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
