# Yes Gym | Acceptance and test plan

## 1. Strategy and execution

Implement tests before or alongside each feature. Use synthetic users and a disposable MongoDB replica set; mock email transport for deterministic tests, real SMTP only with consenting test addresses. Tests must refuse production URI/account by default. Use Vitest pure domain/validation tests, integration tests against a real Mongo replica set for transactions, frontend component tests, Playwright E2E (Chromium, Firefox, WebKit and phone viewports). Pin dependencies and scripts; CI runs lint, unit/integration, both builds and E2E on a clean checkout. Include fault injection for 503/network interruption/retries and concurrent requests. No seeds or sample accounts in production.

All MUST cases below must pass for release unless the explicit owner/device/network gate is pending and release is reported blocked. Each test records requirement ID, automated/manual method, result, evidence and date. Re-run relevant regressions for changes. No screenshots containing private/credential data. Use local synthetic fixtures only. Physical device and real delivery checks cannot be claimed from mocks.

## 2. Account, privacy and security

| Case | Requirements | Procedure / expected |
|---|---|---|
| A01 | AUTH-01/AUTH-02 | Create invite without email, list masked record, inspect/open multiple times; remains unused. Revoke or expire via controllable clock; reject registration. |
| A02 | AUTH-02/AUTH-03 | Two friends start pending registration with same invite; concurrently verify both; exactly one active user, invite consumed once, second fails; no partial user after transaction failure. |
| A03 | AUTH-03 | Incorrect/expired invite, invalid email/age/password, duplicate email; no active account until verified; no public signup. GET link scanner never consumes. |
| A04 | AUTH-03/AUTH-06 | Mail token expires/used twice/wrong kind; rejected; resend replaces previous token; reset cannot serve as verification/session. |
| A05 | AUTH-04/SEC-01 | Login valid/invalid, password manager paste, 30-day absolute expiry clock; cookie attributes verified through deployed same-origin rewrite, no token stored in localStorage or URL. Logout revokes server-side. |
| A06 | AUTH-05/AUTH-06/AUTH-10 | Change password/email requires current password; unverified email not active; valid reset/credential change revokes every session across devices, new login only. Revoke separate device session. |
| A07 | AUTH-06/SEC-02 | Recovery requests for known and unknown addresses generic equivalent response, throttled; actual reset token one use 30 min; expired token cannot mutate. Timing behavior not an obvious enumeration channel. |
| A08 | SEC-03/DATA-01 | User A and B create resources. For each endpoint attempt B ID from A (read/write/delete/export/draft/template/plan/progress), forged ownerId, token manipulation. No cross-account data, 404/403 appropriately. |
| A09 | SEC-01/SEC-03 | Missing/incorrect CSRF, hostile Origin, invalid content type, direct backend unauthorized requests, spoofed session; mutations denied. Cookie not accessible to JS. Public cross-origin form cannot mutate. |
| A10 | SEC-02/SEC-05 | Oversized strings/body, NaN, Infinity, object injection, invalid dates, unknown fields, malicious HTML/CSV text; safe reject or escaped output. Secrets not in built frontend, Git, logs, responses. |
| A11 | SEC-01 | Exhaust persistent rate-limit counters from concurrent instances; 429 and Retry-After as appropriate, no permanent lockout; spoofed IP header cannot bypass; recovery response stays generic. |
| A12 | AUTH-07/DATA-01 | Export then delete with wrong password/confirmation (no deletion), correct deletion removes associated live data incl drafts, templates, targets, logs and sessions, old session inaccessible. Simulate cleanup failure and retry; no restored access. |
| A13 | AUTH-08 | Fresh account cannot log workouts until profile + first gym with valid plan saved. Interrupt onboarding and reload; resume. Successful setup dashboard. Eligible adult can decline targets without fabricating values. |
| A14 | AUTH-09 | Under-13 reject before diet details. Ordinary invitation cannot activate minor; flag disabled rejects minor permission path. With synthetic test enable + consent, minor registration succeeds, no calorie/bodyweight forms, API denies direct protected routes, no e1RM, PR, progression guidance. |
| A15 | AUTH-09/PROF-04 | Minor self-edits age to adult via raw API; reject. Owner confirmed band transition revokes old sessions and requires eligible profile setup; no auto-enabling. Adult suitability declined or changed disables calorie/weight routes and suggestions. |
| A16 | SEC-03/UI-04 | Logout then use Back, worker/cache inspection, browser account switch and PWA offline; no previous user's data or queue shown; no personal API cached. |
| A17 | SEC-05 | Production startup with demo flag, missing secrets or invalid frontend URL fails safely; dev DB separate; backend logs safe. |
| A18 | SEC-04 | Review registration privacy notice for data scope, owner access, storage, retention and restricted youth access. Confirm acknowledgment before registration; inspect network activity for unnecessary tracking/marketing and stored fields for unnecessary sensitive data. |

## 3. Profile, target calculations, dates and nutrition

| Case | Requirements | Procedure / expected |
|---|---|---|
| P01 | PROF-01/PROF-02 | Pure Mifflin fixture: synthetic age 30, 175 cm, 75 kg, male, moderate => BMR raw 1698.75, displayed 1699, maintenance round(1698.75*1.55)=2633. Validate five factors and female case, rounding order. |
| P02 | PROF-04/PROF-08 | Gate suggestions for youth, suitability declined/unknown, missing formula parameter, unsuitable inputs, cut confirmation missing, cut below safety envelope; no restricted targets sent even via raw API. Test conservative offset/floors, explicit accept, manual bounds and null target. No recommendation for an actual person. |
| P03 | PROF-03/PROF-05 | Log latest weight; prompt only when candidate integer changes. Keep old accepted maintenance; new weight persists. Apply on another new entry; separate maintenance timeline revision, active targets unchanged unless safety disables; no historical backfill. |
| P04 | PROF-06/PROF-07 | Change goal, get suggestion separately, dismiss keeps target, explicit apply appends; manual adjustment validates; stale profile/weight revision candidate rejected/repreview. |
| P05 | PROF-07/NUT-06 | Record target changes on different dates and same date; oldest date has null before first event, last same-day event resolves; previous logged days retain previous target and old estimate regardless current. |
| P06 | PROF-01/DATA-03 | Set metric/imperial then switch repeatedly; canonical database values unchanged, 1 lb=0.45359237kg, per-dumbbell load labels; no rounding drift. Time zone midnight/DST/Asia/Bangkok tests; invalid/future dates rejected, preference change does not shift old dates. |
| N01 | NUT-01/NUT-02 | Add/edit/delete multi-entry meal, total integer kcal/decimal protein accurate; no entries -> null total/no data, no fake meter if target null. Backdate allowed; future reject. |
| N02 | NUT-03/NUT-04 | Create template manually/from entry, edit template then old entry unchanged, copy/insert creates new ID, date correct, review duplicate actions-idempotency. |
| N03 | NUT-05/NUT-06 | Mark complete with entries, edit/add/delete/copy resets flag, moving date resets both. Concurrent complete and add changes revision; no stale complete flag. Empty day complete rejected. |
| N04 | NUT-07/BW-06 | Range with completed, incomplete and no-entry days: average only complete dates, count displayed, zero not assigned missing, incomplete marker, historical maintenance/target steps with no invented values. |
| N05 | PROF-08/UI-01 | No warnings praising eating below target or encouraging skipped meals; no automatic diet change after chart/weight trend. Restricted accounts cannot call any nutrition or weight route, including export of never-authorized data. |

## 4. Bodyweight and graph tests

| Case | Requirements | Procedure / expected |
|---|---|---|
| B01 | BW-01/BW-02 | Onboarding creates one measurement; duplicate date gives 409 and explicit confirm. Replacement correct revision succeeds, stale fails. Add/edit/delete past dates, date collision without confirm blocked. |
| B02 | BW-03/PROF-05 | Backdate older record not changing latest => no prompt; edit/delete latest changes basis => preview; all deleted => no current measurement, accepted old labeled stale, no forced new target. |
| B03 | BW-05 | Seven-calendar-day rolling average includes 6 days before filter start; two readings separated by gaps use observed count only; no points for unlogged actuals; null rolling window if none, sample count tooltip. Single reading no change metric. |
| B04 | BW-04/DASH-01 | Bodyweight only on dedicated page, dashboard no weigh-in or weight data. |
| B05 | BW-05/BW-06/PR-03 | All ranges 7/30/90/365/all inclusive, shared date range for two charts, chronological spacing and separate units. Edit historical data updates chart without refreshing confidential caches. No actual line through unknown dates. |

## 5. Workout and exercise progression

| Case | Requirements | Procedure / expected |
|---|---|---|
| W01 | WP-01/WP-02 | Create 1 and 7 day valid split; reject 0/8, empty day, invalid numeric target, duplicate exercise within day, foreign exercise ID. Day sequence independent of calendar. |
| W02 | WP-03/WP-04 | Create custom weighted, paired dumbbell, bodyweight and assisted exercises; reuse personal ID, rename preserves history; archive still in history; cannot change referenced type or merge unrelated exercises. |
| W03 | WP-05/WP-06 | 3-day split finish Day 2 first, then Day 1, Day 3 next; repeat Day 1 allowed; target/name change preserves cycle, structural add/remove/reorder starts new structure cycle 1; original sessions/snapshots intact. Complete all advances next cycle once under concurrency. |
| W04 | WR-01/WR-02/WR-03 | First draft defaults planned targets or blank; subsequent uses previous actual sets from completed record, target shown independently. Add/remove sets, skip exercise, extra library exercise, failed zero-rep set, per-dumbbell/assistance labels, only one final confirmation. Invalid incomplete rows fix/remove; empty session rejected. |
| W05 | WR-04 | Autosave draft after edits, reload, second device resume after server sync, drafts excluded history/cycle/graphs/records. Starting another day in that gym prompts. A different gym preserves the draft. Discard requires confirm. |
| W06 | WR-04/WR-08/UI-04 | Disconnect during recording, preserve pending data scoped account, reconnect/retry without duplicate. Unsynced inputs not represented as stored. Conflict between devices offers latest or reviewed overwrite; no silent overwrite. Expired session same user's login can recover pending input; other account cannot. |
| W07 | WR-03/WR-08 | Double click final save or timeout then retry same idempotency key; exactly one session and cycle update; different payload same key 409. Partial transaction failure leaves draft, no session. |
| W08 | WR-05/WR-06 | Edit past date/sets/notes/extra and delete with confirmation; snapshot unchanged (target/name/type/context), version conflict safe; active cycle recompute when applicable, closed cycle stays historically corrected (not renumbered); graph changes. |
| W09 | WR-07 | Ready if first N sets match reps/load, Maintain fewer or missed, Not applicable missing targets/extra; bodyweight checks reps only, assistance lower/equal; minor not shown. No automatic load update. |
| W10 | WP-05/WR-04 | Plan changes structure mid-draft: confirm historical completion or discard; no new cycle credit; original snapshot intact. Target-only edit does not overwrite draft target snapshot. |
| G01 | PR-01/PR-02 | Weighted sets 3x8 at 60kg yield max load 60, max reps 8, volume1440, estimated 1RM76. Single-rep uses actual; >10 reps omitted from 1RM; absent eligible sets null not zero. |
| G02 | PR-02 | Two 20kg dumbbells 10 reps => recorded max weight 20kg per dumbbell, volume400 kg-reps; single dumbbell 10 reps => 200; no assumption of body mass. Distinct equipment variants not combined. |
| G03 | PR-02/PR-05 | Bodyweight 10 reps => reps only; assisted select minimum assistance, no 1RM or volume, lower assistance meaningful; failed 0-rep excluded. |
| G04 | PR-01/PR-03/PR-04 | One point/session, multiple same-date distinct metadata/order, archived exercises selectable, time range changes graph not all-time PR, ties earliest, edits/deletion recompute immediately. |
| G05 | DATA-02 | Export linked session/exercise/set CSVs and nutrition/bodyweight/target timeline with canonical units and dates; check UTF-8/quotes, comma and formula injection neutralized; no other user's rows or tokens; minor gets only workout files. |

## 6. UI, PWA, compatibility and performance

| Case | Requirements | Procedure / expected |
|---|---|---|
| U01 | UI-01/UI-03/UI-05 | Compare source reference equivalent desktop and mobile pages; original red/light/dark-nav tokens, recognizable component layout; changes only functional/accessibility. Screenshots at 320/375/390/430/768/1024/1440 CSS px in portrait and phone landscape, no overflow or obscured actions. |
| U02 | UI-02/DASH-01 | Five adult navigation routes, history nested, no trainer/admin routes, restricted three tabs, dashboard labels the last active selection and links to the gym chooser. Direct URL and reload each route via SPA rewrite. |
| U03 | UI-06/UI-07 | Keyboard navigation, dialogs focus, screen reader labels, contrast check, zoom, reduced motion, loading/error/empty/retry, numeric keyboard/decimal and no scroll-wheel change. Charts via touch and keyboard/text fallback. |
| U04 | UI-04/SEC-03 | Valid install manifest/icons/start scope and worker on HTTPS; launch installed if browser supports. Private API, reset links, exports not in CacheStorage. Offline landing, pending input retry/resume safely, no full offline claim. |
| U05 | COMP-01 | Playwright Chromium, Firefox, WebKit desktop and mobile emulations, branded Chrome/Edge when installed; screenshots/logs; tests of iOS viewport safe areas/keyboard interaction as possible. |
| U06 | COMP-01 | Owner or authorized tester on real iPhone 17 Pro: Safari and Brave signup/login, PWA install (where supported), form keyboard/scroll, draft resume after switching apps, graph taps, logout. MacBook Brave and Safari same basic flows; test or report availability of Chrome/Firefox/Opera/Opera GX/Edge. Do not claim unavailable devices tested. |
| U07 | PERF-01/PERF-02 | 10 synthetic concurrent normal users, representative years of data, time warm read/write, pagination, no query explosion. Report p95 and cold first load; target 2s API, 3s usable page under stable network. Diagnose failure, document environment; no fabricated performance numbers. |

## 7. Deployment, real email, backup and portability

| Case | Requirements | Procedure / expected |
|---|---|---|
| D01 | DEP-01/DEP-04 | Fresh private repos, lockfiles, builds, versioned Vercel config, dev/prod separate empty DB, no default demo/admin/paid plan. Owner explicitly confirms Atlas public network exposure if necessary. |
| D02 | DEP-03/AUTH-06 | Dedicated Gmail access with consent, actual verification/reset/email-change mail to independent recipient from deployed Vercel, expiration/one-use, spam check, failed provider handling no token leakage. If app password unavailable or sender delivery fails, mark blocked and resolve with owner. |
| D03 | SEC-01/DEP-01 | Live frontend route/rewrite, cookie/CSRF, no public cache headers or direct unauthorized access, invitation workflow, smoke both test users. Remove test accounts via authorized cleanup. |
| D04 | REL-02 | Create encrypted backup using safe credential mechanism, archive nonplaintext, verify decrypt/dump, restore to isolated replica set and compare counts/sample synthetic records. Test deletion ledger reconciliation and token invalidation. |
| D05 | DEP-02 | Build both containers, compose local replica set with transaction support, persistent volumes, proxy browser API; complete end-to-end synthetic flow. Restart persists state. No public MongoDB port. |
| D06 | REL-01 | Fresh-checkout run docs with separate env; agent can run lint/test/build/smoke from commands; no unreported errors. |

## 7A. Gym isolation and lifecycle

Use two separate accounts. Give one three gyms with distinct 3/4/2-day plans. Reuse one exercise ID with different targets. Assert both the displayed result and the persisted data after each action. Repeat the selection and draft scenarios on a phone-sized viewport.

| Case | Requirements | Procedure and expected result |
|---|---|---|
| M01 | GYM-01, GYM-02, AUTH-08 | Fresh invitation, see short setup explanation, dismiss it, interrupt setup and resume. Dashboard stays locked until profile and first valid gym plan are saved. Create a fourth gym. Reject blank or duplicate names. |
| M02 | GYM-02, DASH-01, UI-02 | Workout opens choices, selecting one reveals day buttons on the same page. Return to see last choice highlighted. Dashboard shows the selected gym with no selector. Archived and deleted selections fall back safely. |
| M03 | GYM-03, WP-06 | Run all six permutations of days 1, 2, 3 with fresh state. Check completion after each save. Interleave another gym, repeat a day, then retry final completion concurrently. Exactly one new cycle opens in the right gym. |
| M04 | GYM-03, WP-05 | Change targets, reorder days, edit and delete open and closed cycle sessions in one gym. Check structural reset, stale draft and correction rules there. Compare untouched gyms before and after. |
| M05 | GYM-04, WP-03 | In create and edit flows select an existing exercise. Test blank targets and copy from a specific gym/day. Change each copy independently. Confirm shared ID, distinct slots, preserved historical names and no cloned results. |
| M06 | GYM-05, WR-02, PR-04 | Record the shared press at 42.5 kg in Gym 1. Gym 2 first prefill uses 35 kg from its plan and has no PR. Record 37.5 kg there. Verify separate subsequent prefills, status, histories, graph points, records and range filters. |
| M07 | GYM-05, WR-04, WR-08 | Start three drafts. Lose connectivity during an edit. Switch, reconnect, reload and resume on a second device. Deliver stale responses in reverse order. A change of selection in another tab never redirects a write. No lost updates, duplicate saves or cross-gym data. |
| M08 | GYM-06, GYM-07 | Rename then archive with draft. Archived history, graph and CSV remain readable. Writes fail. Restore and verify exact plan, draft, records and cycle. Archive the last gym and confirm setup remains complete. |
| M09 | GYM-06, GYM-07, DATA-02 | Test cancel, mistyped name and stale version. Confirm permanent deletion from active and archived states. Verify purge including drafts, history, metrics and export. Recreate the name with a new ID and zero history. Delete last gym and create another. |
| M10 | GYM-06, SEC-03, REL-02 | Race a delayed completion against delete, interrupt cleanup and retry. Validate no writes or stale replay after deletion. Restore an older backup in isolation. Apply ledger so the deleted gym remains absent while its owner and other gyms survive. |
| M11 | GYM-07, SEC-03 | Try foreign gym IDs and same-owner mismatched gym/session, gym/draft, slot and cursor pairs for every workout route. Reject without disclosure or mutation. Verify the minor feature limits in every gym. |
| M12 | GYM-07, DATA-02 | Switch gyms, rename, archive, delete. Verify one common nutrition log, weight history, profile and library. Export has proper gym IDs, active and archived sessions, no duplicated shared rows. Delete the account and check all gyms removed. |
| M13 | GYM-08 | Run all SU-01 through SU-16 in SAMPLE_USER.md, attach individual results and verify the final clean test account through normal login. Use a disposable copy for destructive checks. |

## 7B. Sample account handoff

Run non-destructive smoke checks on the isolated testing site. Give the owner its URL and private credential retrieval instructions. For manual acceptance, choose Gym 1 and check Day 3, begin a draft, switch to Gym 2 and verify a different day list and empty history, then return and resume. Record the owner's result separately from automated evidence.

## 8. Release report

Create RELEASE_REPORT.md with exact source and new repo commits, dependency/node versions, tested environment and browser versions, coverage per case, free-tier configuration, owner approvals, real email results, known defects and deferred/manual cases. Gate production if critical privacy/auth/safety/data consistency, backups/restore, deployment, email or required network consent fails. If physical device verification unavailable, label mobile compatibility provisional and ask owner to complete documented checklist; do not represent emulation as physical validation. Enable minor registration only after separate owner approval and jurisdiction-specific review; automated tests for minor feature flag and safeguards are required regardless.
