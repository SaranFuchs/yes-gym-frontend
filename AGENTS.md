# AGENTS.md | Yes Gym

This file governs implementation. Read README.md, REQUIREMENTS.md, BUSINESS_RULES.md, ARCHITECTURE.md, API_SPECIFICATION.md, UI_UX_SPECIFICATION.md, TEST_PLAN.md, DEPLOYMENT.md, IMPLEMENTATION_PLAN.md SAMPLE_USER.md and REFERENCES.md completely before changes. In each repo include a copy or reference to this exact versioned package and a repo-specific README. Use the paired API contract, not assumptions.

## Product and scope

- Yes Gym; independent users only. No trainer/client/admin application roles, coaching features, trainer URLs, or admin dashboard.
- User owns their own data, no other account access. Implement anonymous single-use invitation generation via owner local CLI, not a public signup.
- Original FitTrack repos are read-only references; create two private new repos, fresh production database, no data migration. Preserve existing recognizable UI, component and workout format with explicitly requested improvements. No copyrighted third-party visual copying beyond owner-authorized reference.
- Do not introduce unrequested social features, paid services, custom domain, AI training or dieting plans, native app, full offline logging or provider-specific persistence.
- Owner is nontechnical; use simple technical documentation and concrete commands. Do not ask owner about framework internals; follow specified defaults. Ask only for unresolved product/security/cost decisions, credentials authorization or irreversible operations. Do not fabricate verification or state of external resources.

## Workout boundaries and sample data

- Implement Workout → choose gym → choose any day. Apply BUSINESS_RULES.md §6 to every workflow. A selected gym is a display preference. All workout operations include the session owner and an explicit gym ID. Never join performance by exercise name or aggregate across gyms.
- Reuse library identities across a user's gyms. Keep plan targets, drafts, progress and history separate. Nutrition and bodyweight stay shared across gyms.
- Implement SAMPLE_USER.md in the test environment. Keep the fixed split exactly as supplied in Gym 1. Generate only the other two splits. Run M01 through M13 and SU-01 through SU-16. Provide the test link and secure credential retrieval steps. Do not hard-code a password or display it in reports.

## Safety and security

- Apply age/suitability capability restrictions server-side everywhere, including export/graphs. Minor path developed/tested but off by default until explicit owner approval and applicable permission review. No calorie/protein targets, bodyweight management, or nutrition tracking for minors. No hidden unrestricted endpoint.
- Adult nutrition targets are conservative optional estimates under BUSINESS_RULES.md; do not relax checks, provide dangerous restriction advice, default numeric targets blindly, suggest compensatory changes or treat missing intake as zero. Do not turn charts into clinical conclusions. If outside eligibility, suppress suggestions. Do not auto-progress lift weights.
- Authorization ownerId derived from session, scoped queries, validated request shapes, bcrypt, opaque hashed tokens, revocable cookie sessions, CSRF, strict origin, rate limits, no private caches. Never bypass safeguards for convenience or expose auth token to JS storage.
- No secrets in source, build artifacts, browser variables, screenshots, logs, demo seeds, issue text or chat. Owner inputs secrets into approved dashboards/ignored local environment files. Never enable paid resources or widen Atlas network without specific owner approval. Use least privilege, explicit production env guards.
- No destructive migration/deletion of existing repos, real database or owner backup files without permission. For restore, isolate and verify deletion ledger; don't resurrect deleted accounts. Use synthetic test DBs/accounts and safe SMTP mock, real delivery only authorized tests.

## Engineering workflow

- Pin reference commit IDs and dependency lockfiles. Use stack in ARCHITECTURE.md; no gratuitous rewrites or dependencies. Pure functions for calculations, shared validation and stable exercise identity. Keep server authoritative; no duplicated calculations in frontend. Document any unavoidable divergence and get approval for product scope changes.
- Follow implementation phases, maintain checklist mapping IDs to changes/test cases. Keep PRs/commits atomic, readable, tests alongside code. Run lint/test/build in both repos, integration on replica-set DB, Playwright E2E. Don't claim tests that weren't run; report blockers and exact commands.
- On conflicts between docs, resolve with author/owner if material; BUSINESS_RULES governs domain-specific detail, REQUIREMENTS governs scope. API example is not authorization; update all affected docs/tests with changes.
- API same origin, secure cookies and CSRF, no secret public env. Vercel preview/dev isolated from production. Verify actual route rewrites and email in deployed environment.
- Build mobile-first and desktop responsive as reference. Inspect actual rendered layouts at narrow/large widths; no overlaps or unusable controls. Confirm iOS Safari/Brave physical device or report that test outstanding. PWA install only where supported; public shell cache only; explicitly handle unsynced pending inputs and session expiration.

## Definition of done

All MUST requirements implemented and mapped to tests; unit/integration/E2E/build/lint pass; manual and provider-dependent checks actually completed or marked blocked with responsible next step; no unresolved critical privacy/safety issues; backup/restore and compose validation documented; fresh checkout and owner CLI instructions work. Record paired commits, tested browser versions, release evidence and limitations in RELEASE_REPORT.md. Do not deploy production if security, required owner approvals, SMTP delivery, free-tier configuration or data integrity gates fail.

## Repository location
The exact versioned requirements package is available under `docs/spec-v1.1/`. Read the files there before implementation. See the root README for this repository.
