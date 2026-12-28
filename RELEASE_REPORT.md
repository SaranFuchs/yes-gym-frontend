# Yes Gym implementation checkpoint — 0.1.0

Status: **in progress; not production-ready**. This is the initial repository and account/security milestone, not the v1.1 product release. The exact specifications are in docs/spec-v1.1.

## Reference provenance

- Owner-provided FitTrack frontend clone: fb19139b9bf82871e3ddd7f657b2689e0bedb47d — reference global CSS, login panel/layout and responsive navigation (adapted for Yes Gym).
- Owner-provided FitTrack backend clone: bb633d41ecf58b7cdf8df3b6fcb0807ca0cc8a00 — reference stack, schema/service structure, validation and workout patterns inspected; no trainer or JWT routes copied.
- No original repository changes, demo accounts, database imports, repo dumps or credentials copied. Owner requested reuse of original project; no third-party license was identified in the cloned repository root.

## Implementation

| Area | Status |
|---|---|
| Phase 0 | Separate repositories, exact source IDs, reference style, locked packages and independent builds. Node 22 execution and deployment config remain outstanding. |
| Phase 1 | API response/error wrapper, bounded bodies, strict validation, environment/replica-set marker and indexes, origin and CSRF, opaque sessions, owner scoping, capability derivation, persistent fixed-window counters. DB tests outstanding. |
| Phase 2 | Initial local invite create/list/revoke, staged registration/atomic verification, Gmail adapter, password recovery, credential changes, device sessions, account settings and deletion for current account collections. Frontend public forms and settings wired to APIs. Integration, real email, age-transition CLI, export and full data deletion coverage outstanding. |
| Phases 3–10 | Profile/target rules, gym plans, draft sync, recording, progress, nutrition/weight, export, PWA, sample account, release and backup/restore not implemented. UI shows explicit incomplete states rather than invented data. |

## Evidence (28 December 2026, local execution)

- macOS Darwin; Node 26.8.2, npm 11.19.1. Node 22.x/npm 10.9.4 target matches declared package engine bounds, actual target-runtime check remains outstanding.
- Frontend: Vite 8.3.0; offline install passed; lint passed; build passed; 3 API/link unit tests passed.
- Backend: Next 16.3.5, Mongoose 9.10.1, Zod 4.6.5, bcrypt 6.0.0, Nodemailer 11.4.1; offline install passed; lint passed; build passed; 15 unit tests passed (configuration, capabilities, cookie/token/CSRF, input/zone boundaries, age gate, mock mail, HTTP denial without DB).
- User cached Nodemailer. Registry tarball integrity retained in lock; reinstall with npm ci --offline succeeded. No live email sent.
- Local invitation CLI refuses missing environment (exit 1).
- Docker Compose test file syntax validated. Integration command intentionally refused missing explicit test configuration; Docker daemon not running. No replica-set tests executed, no real account created.
- HTTP smoke: Next could not listen at loopback (sandbox EPERM). No actual browser, HTTP proxy, PWA, real device, live hosting or database check claimed.
- GitHub/npm DNS unresolved in agent shell. Registry cache workaround limited to cached dependencies. Dependency audit and latest maintained-version verification outstanding; backend reference ESLint 9 emits unsupported-version notice, to update after confirming compatibility. Git push must be confirmed from actual remote response.

## Requirement/test map and open gates

A01–A07/A12: implementation and integration tests drafted, not passed on real DB. A08/A11: owner-scoped session routes/counters implemented, cross-account and concurrency tests still needed. A09/A10/A14/A15/A17: partial pure unit coverage; endpoint/DB regression required. A13/A16/A18, P*, N*, B*, W*, G*, M*, SU*, U*, D*: not accepted. No acceptance case is marked fully passed solely on unit tests.

Conservative public fallback rate limiting uses one shared counter (no trusted client IP); login admission counts attempts, not solely failed logins. Provider-specific trusted IP, recovery timing review and delivery diagnostics tests remain required. Account deletion currently covers the schema introduced in this checkpoint; extend and test against all future data collections before release. No backup/restore implementation yet.

Production is intentionally blocked by configuration code until the complete release gates are satisfied. No Vercel/MongoDB Atlas settings, real invite, secrets or paid resources were changed.

## Next step

Start a disposable local Mongo replica set using the backend README. Run both repositories' tests, plus the guarded integration command in a normal terminal. Verify transaction/revocation/rate-limit behavior before advancing to profile and multi-gym recording. Do not send credential values in chat.

## Paired implementation commits

- Frontend implementation: d423ddb5b62c4177daaf6a2a64c1c59632706c3c
- Backend implementation: f3ffb00a1cc1b4bbcd37b482d0eec73194b95a67

Both initial commits created locally on main. Both attempted pushes returned exit 128: Could not resolve host: github.com. Owner can run git push -u origin main within each repository; no remote delivery has been verified.
