# Yes Gym | Technical architecture

## 1. Technology decisions

Preserve React + Vite, React Router, CSS Modules, Lucide icons, Next.js App Router API, Node.js, Mongoose/MongoDB, Zod and bcrypt from FitTrack. Add Recharts for graphs, Vitest for domain/integration tests, Playwright for E2E, Nodemailer for dedicated Gmail SMTP, and Vite PWA tooling with an explicit service-worker cache allowlist. Default to ESM JavaScript with JSDoc and maintained tooling as in the reference. Pin one mutually supported Node LTS (Node 22 if compatible and supported by Vercel and the selected dependencies; otherwise document the supported choice), dependencies and lockfiles. Verify officially supported versions before installation.

Use modular API/service/repository design. Computations and validation independent of framework, SMTP implementation and hosting platform. No microservices or proprietary Vercel database, KV, auth or queue dependencies; MongoDB persists state. Node runtime for Mongoose/bcrypt/Nodemailer, not Edge. Explicit no-cache behavior.

## 2. Topology

    Browser/PWA (single public origin)
        | HTTPS /api/v1/* (cookies + CSRF)
    Vercel frontend: React/Vite
        | same-origin API rewrite BEFORE SPA fallback
    Vercel backend: Next.js API
        | MongoDB TLS           | SMTP TLS, awaited
    Atlas Free             Dedicated Gmail

Backend exposes /api/v1/* with no required /backend basePath (update original paths). Browser uses relative API URL. In development use Vite proxy; on Ubuntu use Nginx proxy. Never expose MongoDB or SMTP to browser.

Two private Git repos:
- yes-gym-frontend: UI, PWA, API client, browser tests and Vercel frontend config.
- yes-gym-backend: API, models, services, domain tests, local CLI, deployment, machine-readable contract and Compose recipe referencing sibling frontend.
Cross-repo contract changes update both projects and tests; record paired release commits.

## 3. Directory structure

Frontend:

    src/api/                 HTTP wrapper, schema, errors, CSRF, no-cache
    src/auth/                AuthContext, ProtectedRoute, CapabilityRoute
    src/components/common/   input, modal, loading/error/empty, charts
    src/components/workout/  gym chooser and management, split editor, exercise picker, recorder, history
    src/components/nutrition/ food forms, templates, summary
    src/hooks/               server data, local draft sync, units
    src/layouts/             AppLayout and responsive navigation
    src/pages/               login, signup, verify, reset, onboarding,
                             dashboard, workout, nutrition, bodyweight, settings
    src/styles/              reference design tokens plus CSS Modules
    src/utils/               dates, unit conversions, display
    src/pwa/                 service worker, pending input store, install help
    tests/                   unit/component and Playwright E2E
    public/                  manifest/icons
    vercel.json, Dockerfile, nginx.conf, .env.example, README.md, AGENTS.md

Backend:

    src/app/api/v1/          thin Next App Router handlers
    src/lib/                 db, auth/session, CSRF, errors, validation,
                             time, units, rateLimit, tokens, privacy
    src/domain/              pure calculations, cycle, progress, nutrition,
                             eligibility and timeline functions
    src/models/              Mongoose definitions and indexes
    src/repositories/        scoped persistence and transaction helpers
    src/services/            registration, recovery, profiles, targets,
                             plans, records, drafts, nutrition, analytics, export
    src/services/email/      interface and SMTP implementation
    scripts/                 invite, account age, backups, health/smoke
    tests/                   domain, API, security and persistence integration
    docs/                    OpenAPI contract and deployment
    Dockerfile, compose.yaml, .env.example, README.md, AGENTS.md

Do not copy trainer UI/routes, role checks or ClientProfile naming as-is. Reuse calculation, plan editor concepts, styling and component structure. See REFERENCES.md.

## 4. Data model

MongoDB replica set in production and portable local deployment; transactions for multi-document state changes. ObjectId IDs except opaque request UUIDs and date keys. Serialize IDs to strings. All user-owned collections include ownerId and scoped indexes. Unique constraints enforced by DB. Schema validators plus Zod, timestamps, integer revisions for optimistic concurrency; reject mass assignment.

| Collection | Key fields/constraints | Indexes (besides _id) |
|---|---|---|
| users | verified emailNormalized, name, passwordHash (select false), age, capabilityBand adult/minor, suitability enum, notice version/time, status active/deleting/disabled, units, timeZone, lastGymId nullable, onboarding state (including firstPlanCompletedAt), version, timestamps | unique emailNormalized, status |
| fitnessProfiles | ownerId, adult heightCm, sexParameter nullable, activityLevel nullable, cached timeline revision pointers if needed, version; latest weight derived from bodyweights; no youth diet fields | unique ownerId |
| invitations | tokenHash, createdAt, expiresAt, allowMinor, state unused/used/revoked, usedAt/revokedAt, consumedUserId only for atomic linkage; remove link on deletion | unique tokenHash, state+expiresAt |
| pendingRegistrations | invitationId, emailNormalized, name, passwordHash, age, notice/guardian acknowledgment, verification tokenHash, expiry, timestamps | unique tokenHash, invitationId+expiry, TTL expiry |
| sessions | ownerId, tokenHash, issuedAt, expiresAt, lastSeenAt, revokedAt, deviceLabel | unique tokenHash, ownerId+revokedAt, TTL expiry |
| accountTokens | ownerId, kind reset/emailChange, tokenHash, pending email if applicable, issuedAt, expiresAt, consumedAt | unique tokenHash, ownerId+kind, TTL expiry |
| rateLimits | scoped hashed key, action, windowStart, count, expireAt | unique key+action+windowStart, TTL expireAt |
| exercises | ownerId, normalizedName, displayName, type, loadConvention, archived, version | unique ownerId+normalizedName+type+loadConvention, ownerId+archived |
| gyms | ownerId, name, normalizedName, status active/archived/deleting, version, writeSequence, createdAt, archivedAt | unique ownerId+normalizedName for active/archived, ownerId+status+createdAt |
| workoutPlans | ownerId, gymId, revision, structureVersion, ordered days with stable dayId, dayNumber, name, ordered slots with slotId/exercise ID/target sets/reps/load/notes, current cycle, version | unique ownerId+gymId |
| workoutPlanRevisions | ownerId, gymId, planRevision, structureVersion, full historical snapshot, createdAt | unique ownerId+gymId+planRevision |
| workoutCycles | ownerId, gymId, structureVersion, cycleNumber, status open/closed/abandoned, requiredDayIds, completedDayIds, start/close/correction times, version | unique ownerId+gymId+structureVersion+cycleNumber, ownerId+gymId+status |
| workoutDrafts | ownerId, gymId, version, start plan/day/structure/cycle, target snapshots, actual results, completionDate, startedAt, updatedAt | unique ownerId+gymId |
| workoutSessions | ownerId, gymId, plan day/name/number snapshot, completionDate, zone, planRevision, structureVersion, cycleNumber, result snapshots identity/name/type/target/slots, numbered sets, notes, computed indicator or derived on read, timestamps, version, request reference | ownerId+gymId+completionDate+createdAt, ownerId+gymId+structureVersion+cycleNumber, ownerId+gymId+exercises.exerciseId+completionDate+createdAt |
| nutritionEntries | ownerId, logDate, zone, foodName, calories, proteinGrams, notes, version | ownerId+logDate+createdAt |
| nutritionTemplates | ownerId, name, calories, proteinGrams, notes, version | ownerId+name |
| nutritionDays | ownerId, logDate, complete, completedAt, dayRevision | unique ownerId+logDate |
| bodyweights | ownerId, logDate, zone, weightKg, note, version | unique ownerId+logDate |
| targetEvents | ownerId, kind maintenance/calories/protein/goal, effectiveDate, nullable value, revision, acceptedAt, source, calculation snapshot | ownerId+kind+effectiveDate+acceptedAt, unique ownerId+kind+revision |
| candidateEstimates | ownerId, profile + latest measurement revisions, formula version, token/ID, status, short expiry or stateless derivation | ownerId+expiry; TTL if persisted |
| idempotencyKeys | ownerId or scoped public hashed key, method/path, requestId, requestHash, result ID/status, expiry | unique scope+method+path+requestId, TTL expiresAt |
| deletionLedger | scope account/gym, opaque owner ID, object ID, deletedAt, expiresAt after oldest backup, no identifying text or fitness data | unique scope+ownerId+objectId, TTL expiresAt |
| operationalEvents | event type, safe opaque ID, timestamp, result, minimal trace for consent transition/recovery, short retention | timestamp |

A pending registration is not a user; use pending collection and users with active/deleting/disabled states. TTL expiry checks in application; Mongo TTL cleanup is asynchronous.

Timeline is authoritative; any current pointer is derived/transactional. Snapshots preserve historical plan names/targets/types. Metrics computed from source records for this scale, or cached only with invalidation tests. Enforce one plan and at most one draft per (ownerId, gymId). Exercise identities stay owner-scoped. Workout sessions store a gym ID fixed at creation. Scope all workout indexes, graph aggregation and previous performance queries to the authorized pair. Filter by exercise ID before applying date/metric calculations. The user preference lastGymId only supplies display context.

Every gym mutation checks current ownership and state inside the transaction and conditionally increments the gym writeSequence to serialize concurrent writes with archive/delete. Maintain a separate gym version for metadata changes. Use transactions and one open cycle per gym via a partial unique index on (ownerId,gymId) where status=open. Abandon the old open cycle on structural change. Key local state, in-flight requests, retries and cached selectors by owner, gym and applicable resource ID. Invalidate cached views on archive, deletion and account changes. Pause unsynced draft edits on archive. Discard them on confirmed deletion and apply the logout rules in BUSINESS_RULES.md. Ignore late responses after selection changes.

For fresh databases build the composite indexes from the outset. If an earlier Yes Gym development schema exists, back it up, create one Gym 1 per owner with a plan, backfill the existing workout records and validate references and counts before retiring owner-only plan/draft uniqueness constraints. Stop on orphaned data. Never import FitTrack data. Index creation/migrations run outside request hot paths.

## 5. Required transactions / consistency

- Verified registration: conditional invitation consume + unique user insert + cleanup.
- Gym create commits gym, plan, revision 1, cycle 1, selection and first-plan milestone together. Archive or delete clears a matching preference. Archive keeps all child data. Gym deletion records an opaque tombstone and marks the gym deleting atomically. Purge in bounded owner+gym batches, resume after interrupted cleanup, remove the gym last and retain the ledger separately. Provide a retry command in the operations guide. Check live authorization before returning any previous idempotency result.
- Plan edit: revision snapshot + compare-and-swap active plan + structural cycle state.
- Final draft completion: draft version, request ID, session create, cycle update, draft retirement.
- Session edit/delete: revision, open-cycle recompute; closed history corrected but not renumbered.
- Food changes: entry mutation + invalidate affected day completion, including source and destination of date move. Complete day checks revision.
- Bodyweight create/replace/date move: unique date and revision. Candidate acceptance checks input snapshot version.
- Maintenance, targets, goal: append timeline event, update summary revision and any required safety-disable event atomically.
- Credential mutation + revocation + token consumption.
- Deletion: mark inactive and revoke, remove associated records via transaction or durable retryable cleanup; no access while pending. Owner cleanup is idempotent.
- Mongoose connection promise reuse per warm instance; small bounded pool (e.g. max 5, min 0), timeout and monitor Atlas limits. On DB unavailable return 503 and retry state, no blind retry of writes without idempotency.

## 6. Security

- No trainer/client/admin routes, production demo accounts, public dashboards, arbitrary ownerId paths or owner-only HTTP bypass. Resolve caller from session. For reads/mutations query by both resource ID and session owner ID. Return 404 for absent or other's resource. Enforce age/suitability capability on every affected endpoint server-side.
- Session cookie per BUSINESS_RULES.md. CSRF: issue session-bound HMAC-based token via GET /auth/session, held in memory; verify constant-time via X-CSRF-Token on all private mutations. Check exact Origin and JSON content types on all mutations including public ones; reject absent Origin for browser mutations. Owner CLI talks to DB, not bypass API. No permissive credentialed CORS. Allow exact configured localhost origins only in nonproduction. Test same-origin Vercel rewrite cookie propagation; if incompatible, implement safe same-origin server proxy, never cross-site insecure fallback.
- Cache-Control: no-store, private on all private/auth API/export responses. No public CDN or service worker caching personalized content. Security headers: CSP self-only scripts as feasible (no eval), HSTS production, frame-ancestors none, nosniff, no-referrer on token pages. React escaped text, no raw user HTML. Body bounds: ordinary JSON 256 KB; workout plan/draft/session max 1 MB. Bound pagination. No user tokens in logs, source, query telemetry or localStorage.
- Persistent Mongo-backed fixed-window rate limiting via atomic counters. Hash email/token/IP keys; use documented trusted provider IP header only, never arbitrary request forwarding chain. Defaults: login 5 failed attempts/normalized email/15min and 30/IP/15min; resets/resends 3/email/hour, 20/IP/hour; registration 5/invite/hour, 20/IP/hour; redemption 10/IP/15min; authenticated mutations 120/user/min, reads 240/user/min; export 3/user/hour. Use global public auth limit 100/hour if no trusted IP, with per-token/account safeguards. Generic login/reset and registration responses; 429 Retry-After where safe. No permanent lockout. Test and tune config only on evidence.
- SMTP send only verified canonical templates for account actions. Reset/verification URLs based on configured frontend origin, not Host; await completion or bounded error. No arbitrary send endpoint; safe generic public error and owner diagnostics. Do not log credentials or recipients' health data.
- TLS database connection, dedicated Atlas project/db, separate dev/prod, narrowly scoped readWrite credential, randomized secrets. Owner backup/invite credential separate if possible. Dynamic IP network exposure explicitly approved first; do not silently allow all IP addresses. No broad readWriteAnyDatabase by default.
- Encrypt backups, restrict file permissions, no public storage. PWA caches public shell/assets only. Clear local private queue on logout/deletion after explicit handling of unsynced user inputs; prevent another account reading it. No personal data in URL or notifications.
- Strict production env validation; reject sample seeding flags, localhost origin, missing secrets. Use secrets in Vercel env or ignored local files. Rotate if leaked, revoke sessions; dependency audit and threat tests. No accounts or payment authorization guessed.

## 7. Portability

Docker Compose includes frontend (Nginx), backend (Next.js standalone Node), MongoDB single-node replica set for transaction compatibility with persistent volume and no public DB port, and reverse proxy/TLS entry for later self-hosting. Same relative API URLs, configurable frontend origin, SMTP settings and DB connection. Local dev HTTP cookie exception applies to localhost only. Actual public Ubuntu hosting needs secured TLS/reverse proxy/firewall/DNS or approved VPN strategy; no public direct Mongo port. No GPU use.

Use a real Mongo replica set in integration tests. No production release until automated tests, owner network consent, real SMTP test, production smoke and physical-device checks as documented. Do not claim real device tests from emulation alone.
