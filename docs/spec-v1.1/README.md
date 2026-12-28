# Yes Gym | Requirements package

**Version:** 1.1 (implementation baseline)  
**Date:** 28 December 2026  
**Product:** Yes Gym  
**Audience:** Project owner and autonomous development agents

This package defines a private, self-managed workout and nutrition tracker for approximately 5 to 10 people. It is a specification, not a completed application. No repository, database, account, or deployment was changed while preparing it.

## What changed in 1.1

Use this folder as a complete replacement for the 1.0 specification and the separate sample-account instructions. No manual merging is needed. API paths still begin with /api/v1. This revision covers documentation only.

**Workout → choose a gym → choose any day.** A split is the list of days for one gym. Each gym tracks completed days, the current cycle, one unfinished workout and exercise progress independently. Users can reuse exercises across gyms and optionally copy targets once. Nutrition and bodyweight remain account-wide.

For a quick review, read the Gym profiles table in REQUIREMENTS.md and Gym 1 in SAMPLE_USER.md. For the exact behavior of switching, archiving and permanent deletion, see BUSINESS_RULES.md §6. The test plan uses the same exercise at different gyms to catch accidental mixing.

Implementation defaults chosen for open details include a dashboard summary for the last active selection, read-only archives that can be restored, and an empty Workout page after the last gym is removed. The sample uses four and two days for Gyms 2 and 3. Their randomized splits repeat on reset. Gym 1 uses paired dumbbells for shoulder press as a sample equipment assumption.

## Start here

1. Read `AGENTS.md`, `REQUIREMENTS.md` and `SAMPLE_USER.md` completely.
2. Read `BUSINESS_RULES.md` before implementing any calculations, user capabilities, or state changes.
3. Read `ARCHITECTURE.md`, `API_SPECIFICATION.md`, and `UI_UX_SPECIFICATION.md` before coding.
4. Follow `IMPLEMENTATION_PLAN.md` in order.
5. Use `TEST_PLAN.md` and `DEPLOYMENT.md` as release gates.
6. Consult `REFERENCES.md` for the original code and authoritative implementation guidance.

## File index

| File | Contents |
|---|---|
| REQUIREMENTS.md | Scope, functional and non-functional requirements, priorities and decisions |
| BUSINESS_RULES.md | Deterministic rules for accounts, dates, targets, workouts, graphs and edge cases |
| ARCHITECTURE.md | Stack, code structure, data model, state, security and portability |
| API_SPECIFICATION.md | API contract, endpoint inventory and examples |
| UI_UX_SPECIFICATION.md | Reference styling, screen layouts, mobile, PWA and accessibility |
| TEST_PLAN.md | Test cases and release acceptance criteria |
| DEPLOYMENT.md | Owner setup, Vercel, Gmail, backups and Ubuntu migration |
| AGENTS.md | Implementation instructions and constraints for coding agents |
| IMPLEMENTATION_PLAN.md | Ordered implementation phases and definition of done |
| SAMPLE_USER.md | Exact Gym 1 data, two randomized splits, account setup, reset and 16 acceptance checks |
| REFERENCES.md | Reference repositories, technical sources and evidence limitations |

## Quick acceptance check

Sign in to the separate test site with the sample credentials. Open Workout and choose Gym 1. Complete Day 3, then Day 1. Start a draft in Gym 2, switch back and finish Day 2 in Gym 1. Only Gym 1 should advance to cycle 2. Gym 2 should still have its draft and Gym 3 should be untouched.

## Status of decisions

The product decisions in this package follow the requirements interviews. Technical details not explicitly selected by the owner are specified as implementation defaults, not as claims that the owner separately approved them. In particular:

- Minor accounts: engineering default is age 13 to 17 with guardian permission, a restricted workout-only feature set, and an owner-controlled launch flag. Under-13 registration is not supported. Adults are age 18 or older. The age input is self-reported; the product does not claim to verify age or parental consent. Obtain the necessary jurisdiction-specific review and owner approval before enabling minor invitations.
- Adult estimates: conservative, opt-in reference calculations with eligibility gating. Automatic cutting recommendations are not available to anyone under 18, anyone for whom self-directed nutrition targets are unsuitable, or outside the conservative eligibility criteria in BUSINESS_RULES.md. Adult target selection is not automatic or a clinical prescription.
- Invitation tokens are anonymous until a successful verified registration; seven-day expiration applies. Normal invitations are adult-only, while owner-issued eligible minor invitations use a separate permission flag without tying the token to an email.
- Sessions expire after 30 days; credential changes and deletion revoke all existing sessions. The backend uses opaque, revocable cookie sessions rather than carrying over the original JWT stored in localStorage.
- Existing FitTrack repositories are references only. Begin with new private repositories and a separate empty database.
- The proposed Vercel hostname is conditional on availability. Gmail SMTP app-password availability and actual production deliverability must be verified. No paid service may be enabled without approval.
- Vercel Hobby dynamically assigns outbound IPs. Atlas may require a publicly reachable network access list; the owner must approve that exposure before production. A narrowly scoped database credential, strong authentication and TLS remain mandatory. See DEPLOYMENT.md.
- Backup retention is 30 days by default. An encrypted backup can contain deleted records until it expires; restoration must preserve deletions. See DEPLOYMENT.md.
- Browser/device compatibility must be tested rather than assumed from the source. The reference app was inspected but not executed on physical devices during requirements engineering.

If the owner changes a product decision, update the affected requirements, business rules, API, UI and tests together. The most specific business rule governs its domain; requirements-level scope takes precedence over implementation examples. Do not silently resolve a contradiction.
