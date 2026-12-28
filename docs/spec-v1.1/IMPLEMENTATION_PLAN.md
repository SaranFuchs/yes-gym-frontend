# Yes Gym | Implementation sequence

The development agent should follow the ordered phases below. Every phase is complete only when its tests pass and docs reflect the implementation. No estimating release dates or guessing credentials. Keep both repos independently buildable. Prefer vertical slices that include backend contract, tests and frontend implementation.

| Phase | Deliverables | Exit criteria |
|---|---|---|
| 0. Baseline and repository setup | Inspect reference repos, record actual commits and license/owner permissions; new private repos/README/AGENTS; create fresh project configs, lockfiles; reuse reference styling and component patterns, remove trainer scopes | Fresh both-repo builds; no old credentials, role endpoints or data migration; source mapping documented |
| 1. Foundation and security | API v1 response/errors, Zod validation, Mongo replica-set setup/indexes, session/CSRF/origin/rate limits, env validation, account/permissions, synthetic fixtures, API wrapper | Health, no-cache, scope checks; tests A08-A11/A17 using placeholder test users only |
| 2. Registration/account lifecycle | Owner CLI invites, pending registration, SMTP adapter mock, verify/reset/change email/password, logout/revocation, account deletion and export groundwork, age gating/profile capability | A01-A18 pass as applicable; atomic concurrent invite redemption; restricted paths off/default |
| 3. Profile and onboarding | Units/date/timezone, age+suitability, profile/BMR/TDEE and target timeline, optional suggestions/confirmation, gym explanation, first gym and plan setup UI | P01-P06 + A13-A15, explicit gates, no default fabricated nutrition numbers |
| 4. Exercise library/workout plans | gym management, chooser, one split per gym, stable exercise IDs, copy targets, three exercise types/load conventions, split editor, snapshots, plan revision & structure/cycle rules | M01-M05, W01-W03, reusable custom exercise, reference-style flow |
| 5. Recording/history | one active draft per gym, gym-specific prefill, autosave + local pending input, conflicts, final confirmation, extras, history corrections/indicators | M06-M07, W04-W10, transaction/idempotency and cross-device sync |
| 5A. Test fixture | Implement guarded test-only create/reset/remove commands, exact Gym 1 and independent randomized plans from SAMPLE_USER.md | Creation and reset tests run locally once profile/plan services are ready. Verify analytics in phase 7 |
| 6. Nutrition and bodyweight | CRUD/templates/copy/completion, weight replacement/date edits, latest candidate preview/confirmation, target as-of dates | N01-N05/P03-P05/B01-B04, cap/safety tests, no fake missing intake |
| 7. Progress graphs/dashboard/export | two aligned graphs, per-gym exercise progress/PR, date filters, dashboard and CSV ZIP | M08-M12, B05/G01-G05, dashboard exactly approved, tests for histories and units |
| 8. Responsive UX/PWA | Workout gym selection then day cards, five tabs adult, restricted three, reference theme, install manifest/icons, offline shell/pending input, accessible charts/forms/mobile | U01-U05 automated and visual inspect; no private cache; physical checks planned |
| 9. Release preparation | CI, security/dependency audit, compose files, backup/restore CLI, production config and docs | D04-D06, restore synthetic tests; backup retention and privacy verified |
| 9A. Owner testing | Deploy isolated testing frontend and backend, create sample account, test all three gyms, deliver private sign-in and test URL | M13, SU-01 through SU-16, record owner test result separately. Keep owner fixture available for testing |
| 10. Owner-authorized deployment and acceptance | Vercel Hobby/Atlas Free, actual domain, SMTP, owner invite test, physical browser checks, final smoke and release report | D01-D03 and U06-U07; owner gate satisfied; only report tests actually run |

## Owner-only checkpoints

1. Repo creation and access authorization; source assets owned/permitted to reuse.
2. Cloud account/secret setup and Atlas dynamic-IP network decision.
3. Gmail 2-step/app-password approval and test recipient permissions. If blocked, choose a supported alternative with owner.
4. Actual URL availability and production deployment. No paid charges approved without explicit direction.
5. Physical MacBook/iPhone browser acceptance if agent lacks those devices.
6. Minor registration: default OFF in production; enable only after owner confirms guardian permission procedure and jurisdiction-specific privacy/consent review. Implement and test restricted capability even when flag is off.

## Final deliverables from implementation agent

- Two functioning repos, pinned current dependencies, documented source refs and paired commits.
- Test URL, private credential handoff, fixture scripts and results by gym.
- API contract/OpenAPI and tests, fixtures (test only), environment templates, README instructions.
- Production deployment URLs if authorized; otherwise reproducible deployment instructions and exactly stated blocker.
- Local invitation commands, manual encrypted backup/verification/restore/prune scripts, Compose/Nginx self-hosting recipe.
- RELEASE_REPORT.md with actual test results, limitations, PWA/device verification, SMTP delivery status and owner actions. Do not label complete solely from generated code.
