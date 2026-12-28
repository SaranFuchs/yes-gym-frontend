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

## Checkpoint 0.2.0 — profile and gym plans (28 December 2026)

Owner reported that both initial GitHub pushes succeeded (local tracking branches confirmed). Owner started Docker Desktop, created the isolated MongoDB replica set, initialized yesgym_test, and ran the original integration suite: **2/2 passed**. Verified by owner-provided terminal output: competing invitation verification produces exactly one user; normal login, reset-token one-use behavior, credential revocation and account deletion passed. No real email was used. Mongoose warned that new:true is deprecated; changed to returnDocument:'after' in all updated source.

New work (not yet real-DB accepted):
- Profile suitability and age gate, initial weight measurement, manual/explicit maintenance review and target events, goal selection and target history, canonical metric values, tracking-history deletion for currently implemented collections. Candidate versions are bound to server-signed input state. A target-accept request includes optional cutSuitabilityConfirmed (transient, not persisted) so the server can independently verify the professional-confirmation gate.
- Exercise library, weighted/bodyweight/assisted types and conventions, stable IDs, idempotent creation, named gyms, chooser, archive/restore/delete for existing plan data, independent plan snapshots/cycles, shared exercise identity and one-time target copy. Dashboard displays the selected active gym. Workout sessions/drafts, actual cycle completion, histories/progress and export are not implemented and remain gated.
- React onboarding forms, profile and goal settings, library, gym cards and plan editor (including unit conversion). Recording, nutrition and bodyweight pages remain explicitly incomplete.
- Account deletion now includes the newly introduced owner-scoped models. Deletion must be extended again when future record and nutrition collections are added.
- Current UI loads the first 100 exercises/gyms; full pagination and browser/mobile visual acceptance remain outstanding. Owner age-transition CLI, sample account, draft-resume and workout/session lifecycle tests, and full deployment/SMTP acceptance remain outstanding.

**Checks:** On the available Node 26.8.2 runtime, frontend lint/build and 4 unit tests passed; backend lint/build and 21 unit tests passed. New profile/gym integration tests are present but not executed in agent due Docker socket/network sandbox restrictions. Owner must rerun npm run test:db:init to create the additive collection indexes (test data preserved), followed by YESGYM_RUN_INTEGRATION=true npm run test:integration. Do not interpret the earlier two passed account tests as evidence for the new profile/gym routes. No production release authorized.

## Checkpoint 0.3.0 — workout recording and history (28 December 2026)

**Prior gate:** Owner-provided terminal output at 0.2.0 shows both account and profile/gym suites passed (4/4 tests), and successful GitHub pushes of backend dfc704d and frontend 579c8fd to main. These are the accepted baseline, not evidence that the new workout changes have passed integration.

**Implemented:**
- WR-01–WR-07 / M06–M10: owner/gym-scoped single drafts, target/history snapshots and previous measured-set prefill, bounded actual sets and extras, optimistic version checks, explicit stale structure handling, idempotent transactional completion, distinct-day cycle credit, editable history and cycle correction. Adult-only progression indicators compare saved targets; minors receive neutral actual sets without these indicators.
- GYM-06: immediate deletion tombstone, inaccessible deleting state, bounded transactional child cleanup, owner-only operation status and guarded resume CLI. Account deletion now includes the added workout collections and deletion operations.
- Frontend: gym-specific recording/history, 750 ms idle autosave, explicit manual sync, short-lived owner/gym/draft-scoped pending edits in IndexedDB, conflict review, logout warning, historical save confirmation and archive read-only state.

**Evidence:** Backend lint, build and 27 unit tests passed; frontend lint, build and 6 unit tests passed on the available Node 26.8.2 runtime. Added three guarded real MongoDB integration tests covering independent drafts and prefill, version and idempotency, cycle closure/corrections, archived/stale snapshots, deletion/sibling isolation and minor indicator exclusion. The agent's attempt at test:db:init failed (generic database availability/configuration error); new replica-set integration tests have NOT run in the agent. Owner must run `npm run test:db:init && YESGYM_RUN_INTEGRATION=true npm run test:integration` against the existing local synthetic test DB (expected seven total tests).

**Open gates/limitations:** This is an implementation checkpoint, not full phase acceptance. Browser/E2E and physical-device testing, IndexedDB and conflict/reconnect/logout behavior in real browsers (including multiple browser tabs), blur-triggered sync, persistent completion retry across reload, full library/gym pagination, deletion interruption/backup reconciliation and end-to-end account deletion with new collections remain to be tested or completed. No progress charts/PRs, nutrition or weight logging UI, sample user, export/PWA or production deployment. Production configuration remains blocked. No third-party services or real accounts were provisioned.

Paired 0.3.0 implementation commits:
- Backend: 0472d18e54a0d4866bee20870f2b0a649eb074cf
- Frontend: 50babe0f994dd9995fdb3f5c389f6da814fa87b9

Both implementation commits were made locally on main. Agent push attempts returned exit 128 (Could not resolve host: github.com). Owner push is outstanding.

## Checkpoint 0.4.0 — nutrition and bodyweight logging (28 December 2026)

**Prior gate:** Owner-provided terminal transcript verifies all 10 integration tests (4 files) passed at 0.3.1. Backend commit 460014f and frontend commit 7478384 were pushed successfully. The owner created the isolated sample account, safely received the local credential handoff, and verified normal login; the temporary verification session was removed. No owner sample credentials or data were accessed by the agent.

**Implementation (Phase 6, NUT-01–06 / BW-01–04 / PROF-05):** eligible-adult-only food entry CRUD, dated daily totals, historical targets, independent saved templates and entry copies, idempotency and transactional completion invalidation on mutations/moves; explicit complete/unmark with day revision; bodyweight CRUD with dated unique records, duplicate confirmation and versioned replacement (including move), latest-by-date selection, optional maintenance preview after a changed latest measurement, stale estimate and target safety review, and unit-preserving edits. Tracking deletion and account deletion include new collections; sample reset purges nutrition logs/templates. Frontend uses existing authenticated layout and no automatic dieting recommendations or invented missing totals. Removed development placeholders for these two routes. Added test:dev launcher to load the isolated local test config without passing unsupported --env-file into Next child NODE_OPTIONS.

**Evidence:** Backend lint/build + 34 unit tests, frontend lint/build + 9 unit tests passed using available Node 26.8.2/npm 11.19.1. No new dependencies; locks unchanged except checkpoint versions. Added three guarded MongoDB integration cases (N01–03/N05/P03/P05/B01–02) and extended the sample fixture acceptance suite with tracking reset. New integration cases have NOT run in agent: docker compose -f compose.test.yml up -d --wait returned "permission denied while trying to connect to the docker API at unix:///Users/saranfuchs/.docker/run/docker.sock"; npm run test:setup preserved the existing isolated config; npm run test:db:init returned "Operation failed. Check environment, configuration, confirmation and database availability." Independent TCP probe to 127.0.0.1:27018 returned EPERM. Sandbox approval is unavailable. npm run test:dev and frontend npm run dev both failed to bind localhost with listen EPERM. Owner must run npm run test:db:init && YESGYM_RUN_INTEGRATION=true npm run test:integration in the backend terminal (expected 5 files / 13 tests). Integration guards require the local marked yesgym_test database and synthetic scoped account IDs; no production or owner sample data writes attempted.

**Open gates:** No interactive browser/physical-device/E2E visual inspection, real-DB integration of new routes, or deployment check claimed. Complete/incomplete calorie analytics, aligned bodyweight/calorie graphs, exercise progress/PRs, dashboard nutrition summary, CSV export and remaining release requirements are Phase 7+. No automated dietary adjustment, prediction, or target change based on graphs. Production remains blocked.

Paired implementation commits: backend 1a346ad4aaa72bff3ea6ef3453c61951833e8ad4; frontend 9c5da77e8735e43d0757c90ddad4d9ae25e857d9. Authorized git push -u origin main attempted in both repos, each failed exit 128: Could not resolve host: github.com. Commits are saved locally.

## 0.6.0 — dependency security remediation (2026-12-29)

**Release gate: blocked until the new frontend and backend CI runs both pass.** Frontend CI run [52358352510](https://github.com/SaranFuchs/yes-gym-frontend/actions/runs/52358352510) failed its npm audit at commit `7d644c6`. Owner-generated full npm audit JSON confirmed 10 findings (2 critical, 4 high, 4 moderate). Backend run 52358358175 also failed audit and the encrypted-backup job; refer to the paired backend release report for backup investigation.

- Selected exact patched versions from the audit ranges: react-router-dom 7.18.4 → 7.18.8 (with react-router), ESLint 10.10.0 → 10.17.0, Vite 8.3.0 → 8.4.6. Targeted transitive lockfile updates include cross-spawn, source-map-js, semver, zod, minimatch and @eslint/config-array. No forced audit fix, overrides, audit exclusions or changes to the existing `npm audit --audit-level=high` CI gate. All application, UI and sample-data source files unchanged.
- Owner's network-enabled terminal regenerated the lock, performed `npm ci` and obtained full audit JSON: **0 total vulnerabilities (0 at every severity)**. Agent checked the resulting lock/manifest agreement and the installed dependency tree. Audit was not restricted to production dependencies. Lock SHA-256: `f9d6176819ddb24d0f09d5be57f1f60e2dd8fc8bf45bba093445766ec4b6900b`. Audit report SHA-256: `2ae090b7a602d1a9795c9c4f60c7ea92461fd6682e8e28ad7ee902320143e6ef`. Raw reports are local evidence, not committed. Agent network retry failed with `getaddrinfo ENOTFOUND registry.npmjs.org`.
- Agent executed lint, all 16 frontend unit tests, optimized Vite build, dependency-tree check and Playwright discovery (4 cases) successfully with the installed patched packages (Node 26.8.2 / npm 11.19.1). Node 22 CI remains the target-runtime gate. Actual browser runner must use the isolated backend and disposable sample identity; the agent's localhost bind attempt failed with `EPERM`. The local Playwright last-run file was refreshed after dependency installation and reports status passed with no failed tests; request the owner's terminal summary to confirm the full paired runner result.
- No production deployment/configuration, existing sample-account data or design changes. The owner has also confirmed the paired backend native encrypted roundtrip (D04) passed with age 1.4.0 and Database Tools 100.16.1 on the dedicated Docker restore replica set. Older failed CI history is retained. New workflow success and all outstanding owner acceptance gates are required before deployment.
