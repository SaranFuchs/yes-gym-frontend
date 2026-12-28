# Yes Gym | Deployment, owner operations and migration guide

This document is an implementation target and reproducible runbook. Commands are to be implemented and tested by the development agent. They are not claims that infrastructure exists. Owner-only actions are labeled OWNER. Do not request credentials in chat or commit them. Never enable paid products without approval.

## 1. Initial prerequisites and repository setup

OWNER:
1. Confirm ownership and permission to reuse both original FitTrack repositories and assets. Use personal GitHub account.
2. Authorize agent to create two new private repositories, yes-gym-frontend and yes-gym-backend. Do not overwrite original repositories. Do not reuse old production database or demo data.
3. Authorize Vercel Hobby personal/noncommercial setup, a new Atlas Free project/cluster, and a dedicated Gmail mailbox for Yes Gym.
4. Confirm Atlas network access tradeoff (section 4), and review notice/minor consent policy before allowing any under-18 registration. Default production minor flag false.

AGENT:
- Fetch reference repos read-only, pin actual inspected commit IDs, copy/rework reusable code into new repos. Record reference snapshot, dependency versions and paired release commits. Avoid committing repomix dumps, existing cached credentials, demo accounts or sensitive history.
- Implement and test fresh setup:
  - Backend: npm ci, copy .env.example to .env.local (ignored; owner inserts secrets), npm run db:init, npm run dev.
  - Frontend: npm ci, .env.local if needed, npm run dev; Vite proxy /api/v1 to backend at http://localhost:3000.
  - npm run lint / npm test / npm run build in both; npm run test:integration and npm run test:e2e where documented; npm run smoke against local test env.
- Choose supported Node LTS and pin package manager/lockfile, CI and Vercel settings. Provide .gitignore for .env*, allow only examples. No shared prod DB in tests. Fail closed on invalid config.

## 2. Environment variables

All values are placeholders. Backend .env.example documents without secrets:

| Variable | Purpose |
|---|---|
| APP_ORIGIN | canonical frontend https://yes-gym.vercel.app if available; localhost in local config |
| MONGODB_URI | user-specific connection string, secret |
| MONGODB_DB | yesgym_prod / yesgym_dev / yesgym_test, never share |
| CSRF_SECRET | >=32 random bytes, server secret |
| SMTP_HOST | smtp.gmail.com |
| SMTP_PORT | 465 |
| SMTP_SECURE | true |
| SMTP_USER | dedicated sender Gmail address |
| SMTP_APP_PASSWORD | dedicated Gmail app password, secret |
| SMTP_FROM | Yes Gym <dedicated sender address>, sender only |
| ENABLE_MINOR_INVITES | false in prod unless explicit owner approval; test override |
| MAINTENANCE_MODE | false; owner can enable for coherent backup/import, reads account status only and blocks all mutation including invite/token completion |
| NODE_ENV | development/test/production as platform supports |
| RATE_LIMIT_HASH_SECRET | >=32 random bytes for privacy-conscious keys |
| LOG_LEVEL | info in production, safe redaction |
| BACKEND_PORT | local container convention 3000 |

Frontend uses relative /api/v1. Set BACKEND_ORIGIN for the Vercel rewrite at config/build time, never as an arbitrary user parameter. No SMTP, DB, cookie/CSRF secret or owner credentials in VITE_* variables. Use a single canonical public origin for cookies/CSRF, exact preview/dev origins only with isolated test backend. Vercel production/preview/dev env separate. Production flag checks reject placeholder secrets, missing vars, wrong environment/database and localhost APP_ORIGIN. No secret printed in build output. Local owner ops use separate ignored .env.owner.local with restrictive permissions (chmod 600), explicit --environment production, dev or test. Use password manager or environment secret UI, not shell command history; don't paste credentials into conversation or repo.

## 3. Vercel Hobby setup

Vercel Hobby is free for personal/non-commercial use and subject to current usage/plan limits; check official limits at deploy time. Use the free Vercel-provided address, no purchased domain; actual names subject to availability.

OWNER authorizes Vercel/GitHub integration and deployment. AGENT:
1. Deploy backend repository first as Next.js Node runtime, matching pinned Node version and production MONGODB_URI/DB, SMTP and origin settings. Do not expose sensitive root page; minimal health endpoint /api/v1/health. Verify 200 health and 401 private API directly.
2. Deploy frontend repository as Vite static project. API rewrite from /api/v1/:path* to actual backend project URL /api/v1/:path* before SPA fallback; ensure static assets/manifest/service worker served normally, frontend direct route deep-linking works. Canonical frontend URL is configurable and used for email/invite links.
3. Verify frontend-origin authenticated cookie set/clear via reverse proxy, same-origin CSRF, 401/403 on unauthorized direct access, no cache. Production preview builds must not access production data or send production email; link only to isolated dev/test services or disable sensitive flows. No test seed on prod.
4. Monitor free quotas, cold starts, error logs and Mongo pool usage. No automated upgrades to paid tier. If quota exceeded show clear temporary error, owner can decide changes.
5. Smoke test account registration, real email, login, profile/first gym, selection, recording, eligible adult nutrition/weight, export and deletion using consented separate test accounts/data. Remove synthetic accounts afterward. Record deploy URLs and exact paired commits.

## 4. MongoDB Atlas Free network and setup

OWNER creates dedicated Atlas account/project, new free cluster in appropriate supported region near expected backend users/runtime, no paid backup add-on unless separately authorized. Create a strong randomly generated database user scoped readWrite to yesgym_prod only; separate dev/test database/credential, owner backup/ops credential if supported. Enable TLS and secure password storage. Set exact names/URI in backend secrets. Never reuse the old FitTrack DB/credential.

Important network decision: Vercel Hobby outbound IPs are dynamic; Atlas official integration guidance says its IP access list may need all IPv4 addresses (0.0.0.0/0). Static Vercel outbound IP is a paid feature. This means direct database connection attempts can originate from public networks, even though authentication and TLS still apply. Do not describe this as a private network or use a broad admin DB role.

OWNER must explicitly approve this configuration before AGENT adds 0.0.0.0/0. If approved: dedicated DB/project only, narrow DB privileges, strong unique secret, TLS, monitoring, rotation, minimal health endpoint, no public connection strings; confirm no passwordless access. If not approved, do not create unrestricted allowlist; stop deployment and present alternative hosting/network architecture for approval. For local operation restrict temporary owner IP access when feasible. On future self-hosting, keep DB on private Docker network and remove broad Atlas ingress after migration. Do not accept paid static IPs automatically.

Initialize indexes and required seed-free schema with npm run db:init using explicit environment and DB name guard. Integration tests use replica-set local Mongo not production Atlas. Keep connection pool bounded and reuse warm instance. For production, no default demo or trainer accounts. Review free cluster inactivity and backup limits (see REFERENCES).

## 5. Dedicated Gmail SMTP

OWNER creates separate Gmail mailbox used only for Yes Gym mail; do not use personal primary mailbox. Enable 2-Step Verification. If available, create dedicated app password via Google Account's supported App Passwords setting; Google recommends newer auth methods where feasible. Enter secret only into backend Vercel secret settings/local ignored config. Account or security configuration can make app passwords unavailable; do not try to weaken Google account protections. Never use ordinary Gmail password in app.

AGENT implements EmailSender interface with sendVerification, sendPasswordReset, sendEmailChange/notification. Nodemailer Node transport smtp.gmail.com:465 implicit TLS, verified server cert, bounded connection/send timeout (e.g. 10-15s), no fail-open TLS, await sendMail before response; no arbitrary send route. SMTP send can fail/time out even on supported ports in serverless deployments. Keep owner diagnostic distinct from generic account existence protection; rate limit resend. Redact all link/token/recipient secrets from logs. Mail contains app name, clear action, expiry, ignore-if-unrequested text, canonical HTTPS link; no weight/health data.

Verify from deployed backend, not just local: send registration verification and reset links to dedicated test recipients at Gmail and another provider, check inbox/spam and successful one-use flow. Test email-change flow and sender failures. If app password or real mail delivery not available, mark release blocked and ask owner whether to choose a verified-domain email HTTP service (e.g. Resend) or another secure supported option. Do not substitute provider silently or purchase domain. Google and Vercel limits can change. Expected cost $0 under free usage; no guarantee of indefinite availability.

## 6. Owner invitation workflow

After the agent implements and deploys the CLI, owner uses the MacBook Terminal:

1. Open backend repository. Example: cd ~/Projects/yes-gym-backend (actual clone location can differ).
2. npm ci if dependencies not installed; owner config points to intended DB and canonical app origin. For prod select explicit environment; CLI prints environment/database and prompts for confirmation before modifying production. Do not print URI.
3. npm run invite:create -- --environment production
4. Terminal outputs invitation ID, expiry, one-time URL. Copy link to any friend; no email needed. Keep link private. Example placeholder: https://yes-gym.vercel.app/register?token=EXAMPLE_ONLY.
5. Friend enters their own email/password and age, verifies the email, then completes profile and plan. First verified successful account consumes token.
6. npm run invite:list -- --environment production
7. npm run invite:revoke -- --environment production --id INVITE_ID
8. Minor invitation option is only enabled after owner confirms guardian permission and applicable review: npm run invite:create -- --environment production --allow-minor. Token remains anonymous until registration; minors ages 13-17 only, restricted workout capability. No ordinary invite activates a minor; no admin UI role.
9. Owner age-confirmation command when needed: npm run account:confirm-age -- --environment production --id USER_ID --age AGE. Explicit owner confirmation, notice/audit and session revocation; no automatic age-band promotion.

List states unused/used/expired/revoked and safe IDs/dates, not raw tokens/passwords. Regenerate a new invitation if lost/expired; revoke old. Repeated revoke safe. All production CLI mutations prompt explicit environment confirmation and fail with nonzero exit on invalid input; no guess-based destructive operations. CLI updates respect MAINTENANCE_MODE; do not issue/consume invite during backup.

## 7. Manual encrypted backups and restoration

Free database backups may be limited; do not assume automatic backups. Manual owner-owned backup scripts:
- npm run backup:create -- --environment production --output /path/to/private-backups
- npm run backup:verify -- --file /path/to/archive.age
- npm run backup:restore -- --file /path/to/archive.age --environment restore-test
- npm run backup:prune -- --output /path/to/private-backups --retention-days 30

AGENT implements scripts, docs and synthetic verification. Use supported MongoDB Database Tools mongodump/mongorestore, archive compression, reputable authenticated encryption (age passphrase or recipient encryption; prompt securely and do not pass password via command-line args/logs); use safe pipe with pipefail and atomically rename completed encrypted archive, never persist plaintext backup on shared disk. If tooling requires temporary file, use owner-approved restricted private directory, secure cleanup; verify both tools available and actual Atlas Free dump/restore support. Protect URI via temporary chmod 600 tools config or supported secure env file, not process arguments; remove after. Do not put backups in Git, public cloud folder or unencrypted disk. Protect decryption credential separately; owner retains it. Output UTC timestamp, database environment, schema/release manifest, checksum of encrypted archive; no secrets in manifest.

Consistency: owner selects brief maintenance window (no writes including invite/token mutations and CLI, wait in-flight transactions drain); implement a centrally enforced maintenance guard with documented on/off process and health check. Run dump, check exit statuses, verify/encrypt, restore validation; return service to normal even on backup failure with owner informed. If cannot establish coherent snapshot, do not claim verified backup. Recommend manual weekly and before migrations/releases; no automated online backup purchased, no timer unless owner requests. Default retention 30 days; list/prune explicitly, never silent deletion of owner files.

Privacy: backups may contain deleted data until aged out. Deletion ledger keeps opaque account and gym deletion identifiers with scope and expiry, stored separately/securely for restore reconciliation; before replacing active database, capture current deletion ledger and known post-backup deletion decisions independently from backup. Restore only to isolated dev/restore database first, never overwrite active production without explicit owner approval and pre-restore backup. Reconcile deleted accounts and individually deleted gyms with all related rows, clear invalid lastGymId values and refuse promotion if cannot verify deletion ledger or reconcile privacy; don't resurrect accounts removed since snapshot. Purge sessions, pending invitations/registration/reset/email-change tokens and unsafe pending operations after disaster restore; require new login/invitations. SMTP disabled in restore-test. Validate schema version, indexes, counts, selected records, auth isolation. Verify a synthetic restore case in CI; production restore run requires owner approval and documented rollback plan. A user CSV export is not a full DB backup. Do not promise deletion of files exported by a user.

## 8. Ubuntu self-hosting migration (future)

Target machine Ryzen 5 3600, 16GB RAM, GTX 1060 6GB, Ubuntu. GPU unused. Agent provides both Dockerfiles in their repos, compose.yaml and reverse proxy config in backend deployment directory. Compose references sibling frontend. Typical local protected setup:
- Install supported Docker Engine and Compose plugin using official instructions.
- Create separate ignored env file and persistent volumes. Build static React frontend served by Nginx, backend Next.js standalone Node. Run MongoDB compatible version as private single-node replica set, authenticated with proper keyfile/init and health checks. Do not publish database port externally. Persist DB volume and mount backup path protected.
- Nginx (or equivalent documented proxy) routes /api/v1 to backend and serves SPA fallback. HTTP localhost development only; HTTPS required for remote/PWA and cookie production. Reverse-proxy canonical origin config, CSRF exact allowed origin. Use properly configured TLS, firewall and approved DNS/VPN/tunnel for remote friends. Do not expose Mongo directly or assume router/IP access.
- Run docker compose up -d --build; check health and run disposable smoke. Restore from verified encrypted Atlas backup with privacy reconciliation into private local replica set, regenerate session/token secrets and invalidate old sessions, configure new canonical origin and SMTP. Update invite links and docs. Test actual before migration.
- Schedule owner-approved maintenance, freeze writes, final backup, restore/verify counts and functional checks, switch host only after success, keep old service offline/read-only until rollback decision. Remove public Atlas ingress after successful migration and owner-approved cleanup; don't delete old database until approved. Backups remain required.
- If running LAN-only, document availability limits (friends cannot reach server remotely). Remote access setup requires separate owner decision. Self-hosting removes need for Vercel; app logic/db schemas do not change.

## 9. Release checklist

Owner approval of infrastructure/network, mailbox verification, optional minors gate only after review; agent records actual URLs/configuration, builds/test matrix, health, production smoke, real email results, backup/restore dry run and portability test, physical browser coverage, costs and known blockers. No full release claim for unperformed work. Free-tier services may change; revisit official docs at implementation.

## 10. Owner test login and gym data operations

Implement these commands in the backend. They are deliverables for the development agent. No credentials or services come with this document.

### Prepare the test site

1. Use separate test frontend and backend deployments with a stable test URL and dedicated test credentials. Point the frontend rewrite to the test API. Configure the exact test origin, isolated cookies and secret keys. The backend credential can reach only yesgym_test. Use a mock mail service by default. Never point preview builds at production.
2. In the local, ignored owner environment configure APP_ENV=test, MONGODB_DB=yesgym_test, a test-only connection and SAMPLE_USER_EMAIL for a dedicated test identity. Allow only an explicitly designated test host/database and verify a matching environment marker before seeding. Refuse production targets, missing proof, mixed credentials and environment mismatches. Do not rely on NODE_ENV alone. Keep the owner command outside deployed HTTP routes and production startup.
3. From the backend folder install locked dependencies with npm ci and run the guarded database initialization for test. Execute the following owner commands separately as needed.

| Action | Local command | Expected behavior |
|---|---|---|
| Create | `npm run seed:sample-user -- --environment test` | Create once from SAMPLE_USER.md and verify normal login. If already present report existing with no changes. |
| Reset | `npm run seed:sample-user:reset -- --environment test` | Show test identity and loss summary. Require typed RESET. Revoke sessions, restore all three original splits, initial profile and baseline data. |
| Remove | `npm run seed:sample-user:remove -- --environment test` | Require typed REMOVE. Delete only the sample account, all its data and its test-only fixture. Missing sample returns safely. |

### Sign in and hand over

- Use normal models, validation, hashing, transactions and session checks. Mark email verified and setup completed only through the local fixture script. No live invitation is consumed. Use an opaque, unique fixture marker mapped to the test account ID and stored original plan set. Refuse collisions with unrelated accounts. Enforce uniqueness under concurrent runs. Do not identify a reset target by email alone.
- Generate an initial random password and deliver it once to a private owner-controlled password manager or a local file readable only by the owner. If a secure destination is unavailable, accept an owner-entered hidden password via local prompt. Store only the application password hash in the account. No password in repository, logs, chat, URLs, API responses or screenshots. On confirmed reset rotate credentials with the same handoff.
- Provide the owner the test URL, login email and instructions for finding the private password. Confirm the visible three-gym state. Use disposable copies for destructive tests. Keep the owner's test login available until removal is requested.

### Interrupted gym deletion

Provide `npm run gyms:resume-deletions -- --environment test` and an equivalent explicitly targeted production invocation for authorized operators. Process only already-confirmed pending deletion IDs, with owner and gym predicates on each batch. Report counts without member content. Re-run safely after partial failure. Do not initiate new deletions through this command. Test backup reconciliation with a deleted gym and a surviving sibling gym.
