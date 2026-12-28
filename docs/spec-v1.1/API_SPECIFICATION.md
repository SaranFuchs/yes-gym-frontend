# Yes Gym | API specification

## 1. Contract conventions

Base path /api/v1. Browser calls frontend origin; API rewrite forwards to backend. JSON request/response except ZIP export. Backend owns validation, authorization, dates, formulas, IDs and state transitions. Session-derived owner only; no caller-provided account ID for personal endpoints. Resource IDs are strings. Private output includes user's permitted fields only, never passwords or token hashes.

Success HTTP 200/201 with {"data": ...}; DELETE can return 200 {"data":{"deleted":true}}. Empty list data {"items":[],"nextCursor":null}. Errors:

    {"error":{"code":"VALIDATION_ERROR","message":"Review the highlighted fields.","fields":{"weightKg":"Enter a valid measurement."},"requestId":"opaque-id"}}

400 malformed/invalid field, 401 missing/expired/revoked session, 403 capability/CSRF/origin violation, 404 absent or unowned resource, 409 conflict/duplicate/stale candidate, 413 too large, 429 throttled with Retry-After when safe, 503 unavailable. Generic login/recovery errors and duplicate email response; no account enumeration. Reset request and resend success means request received, not email delivery confirmed. Request ID in error/header, not PII. 405 disallowed methods. Explicit no-store.

All mutations: exact configured Origin and JSON content type (empty POST body {}). Authenticated mutation also requires session cookie and X-CSRF-Token from /auth/session. PATCH/PUT/DELETE of versioned existing resources uses If-Match: "7" with integer current version. Stale returns 409 VERSION_CONFLICT with safe latestVersion; frontend retrieves newest and prompts. Initial upsert uses absent version or explicit 0. Nutrition completion also compares dayRevision. Workout completion checks the gym, draft ID and expectedDraftVersion, with idempotent retries checked before requiring the retired draft. POST create, copy and complete require Idempotency-Key: UUID; persist request hash/result scoped to user/method/path for >=24h; identical retry returns original result if present, differing payload same key => 409, deleted original => 409 no recreation. Token consumption itself transactional. No client-supplied ID establishes ownership.

List endpoints: cursor, limit default 25/max 100; stable sort keys; invalid/cross-user cursor rejected. Graph range 7d|30d|90d|1y|all (default 30d). Dates YYYY-MM-DD, valid IANA zone, UTC timestamps. Canonical kg/cm/kcal/g values; frontend converts. Null for unavailable numbers. No fabricated zeros.

## 2. Public account routes

| Method & path | Input | Behavior/data |
|---|---|---|
| GET /health | none | Minimal ready status, no secrets/DB names; 503 if unavailable |
| POST /auth/invite/inspect | invitationToken | valid boolean, expiry or unavailable, allowMinor; never consumes |
| POST /auth/register | invitationToken,name,email,password,age,noticeVersion,guardianPermission if relevant | stage pending and send verification; generic 202 next step; no active account/session |
| POST /auth/verify-email | verificationToken | explicit POST; atomically activate registration and consume invite or verify email change; 200 sign-in required |
| POST /auth/resend-verification | email,invitationToken for registration; authenticated change flow if relevant | generic 202, throttle, replace older token |
| POST /auth/login | email,password | set cookie, return user/capabilities/onboarding or generic 401 |
| POST /auth/forgot-password | email | generic 202; attempt email for verified active user |
| POST /auth/reset-password | token,newPassword,confirmPassword | consume once, change hash, revoke sessions; login required |

Frontend registration/reset/verification URLs receive opaque tokens via query or fragment with no-referrer, no logs, no caching. Remove token from address/history after capture when feasible. GET link never mutates; explicit POST confirmation prevents link scanners consuming it.

## 3. Account, profile and targets

| Method & path | Input/query | Return/logic |
|---|---|---|
| GET /auth/session | none | user data, capabilities, csrfToken, onboarding, expiresAt or 401 |
| POST /auth/logout | {} | revoke current session, clear cookie |
| GET /me/account | none | name,email,age,units,zone,version |
| PATCH /me/account | name | versioned display name change |
| PATCH /me/preferences | units metric/imperial,timeZone | no historical date or measurement conversion writes |
| GET /me/sessions | none | safe own session IDs, issued/lastSeen/expiry,current marker |
| DELETE /me/sessions/:id | none | revoke own session |
| POST /me/sessions/revoke-others | {} | leave current only |
| POST /me/account/change-email | newEmail,currentPassword | pending verified change; original remains until verification |
| POST /me/account/change-password | currentPassword,newPassword,confirmPassword | revoke all sessions including current |
| POST /me/account/delete | currentPassword,confirmation="DELETE" | delete or pending; revoke |
| GET /me/profile | none | applicable profile, eligibility, onboarding, latest weight, accepted maintenance/target/goal summary, revision |
| PUT /me/profile | age if permitted,heightCm,sexParameter,activityLevel,initialWeightKg only eligible initial setup | versioned upsert; initial weigh-in transaction; candidate if changed; no target mutation |
| POST /me/profile/suitability | status eligible/declined/unknown,noticeVersion | gates, clears pending suggestions; returns capabilities |
| POST /me/profile/delete-tracking-history | currentPassword,confirmation="DELETE TRACKING DATA" | explicitly delete own nutrition/bodyweight history for adult including declined; keep workout data |
| POST /me/calculations/preview | {} | use saved profile/latest weight; candidate or unavailable |
| POST /me/calculations/accept | candidateId,expectedInputsVersion | recompute/check input revisions; append accepted maintenance; target review state |
| POST /me/calculations/dismiss | candidateId | no accepted value/timeline change |
| PUT /me/goal | goal cut/maintain/bulk,cutSuitabilityConfirmed where applicable | save goal event; optional candidate; no silent target change |
| GET /me/targets | date optional | effective maintenance/calories/protein/goal and source dates, nullable |
| PUT /me/targets | calorieTarget optional nullable,proteinTarget optional nullable,basisRevision,source suggested/manual/cleared | explicitly accepted values only, safety checks, null clears, revision |
| GET /me/targets/history | kind optional,cursor,limit | timeline |
| GET /me/dashboard | today by server | last active selection {gymId,name,cycleNumber,completedDayIds,suggestedDayId} or null, permitted nutrition summary, no bodyweight data |

Synthetic session example:

    {"data":{"user":{"id":"u1","name":"Sample","email":"sample@example.test","age":25,"units":"metric","timeZone":"Asia/Bangkok"},
      "capabilities":{"workout":true,"nutrition":true,"bodyweight":true,"adultProgression":true},
      "onboarding":{"profileComplete":true,"firstPlanCompleted":true,"complete":true},
      "csrfToken":"opaque","sessionExpiresAt":"2027-01-25T01:00:00Z"}}

User capability fields are server-derived, never writable. Profile preview returns current accepted estimate, candidate nullable, comparison changed, input revision and opaque candidateId bound to input revisions. Weigh-in mutation can return maintenancePreview after saving. Workout/profile onboarding endpoints and account settings available before completion; first dashboard access requires the profile and first gym with valid plan. Preserve the firstPlanCompleted milestone after gym deletion. Workout writes require a current active gym. Restricted profile update does not accept weight/sex/height input. Public routes not exposed for admin age/invite creation.

## 4. Nutrition

| Method & path | Input/query | Return/logic |
|---|---|---|
| GET /me/nutrition/day | date optional today | entries, totals or null if none, targets as-of date, complete, dayRevision |
| POST /me/nutrition/entries | logDate,foodName,calories,proteinGrams,notes | create, invalidate completion |
| PATCH /me/nutrition/entries/:id | editable fields | versioned edit; reset both dates if moved |
| DELETE /me/nutrition/entries/:id | none | versioned deletion after UI confirmation, reset date |
| POST /me/nutrition/entries/:id/copy | targetDate | independent snapshot new ID, resets target day |
| PUT /me/nutrition/day/:date/completion | complete boolean,dayRevision | compare revision, explicit mark/unmark; no-entry day cannot complete |
| GET /me/nutrition/templates | cursor,limit,search | own templates |
| POST /me/nutrition/templates | name,calories,proteinGrams,notes OR fromEntryId | new template or source copy |
| PATCH /me/nutrition/templates/:id | name,calories,proteinGrams,notes | versioned edit |
| DELETE /me/nutrition/templates/:id | none | versioned deletion, no historical mutation |
| POST /me/nutrition/templates/:id/log | date,optional overrides | independent entry snapshot |

Example: {"logDate":"2026-12-26","foodName":"Example meal","calories":500,"proteinGrams":25,"notes":""}. Day response includes entries, totals {calories,proteinGrams} or null, targets {calories,proteinGrams,maintenance,goal} nullable members, effective target dates, complete, dayRevision, date. No fake zero for no entries; incomplete totals tagged. Capability required.

## 5. Bodyweight and calorie analytics

| Method & path | Input/query | Return/logic |
|---|---|---|
| GET /me/bodyweight | cursor,limit,range optional | measurements sorted descending, latest |
| POST /me/bodyweight | logDate,weightKg,note | one per day; duplicate 409 existing ID/version |
| PATCH /me/bodyweight/:id | logDate,weightKg,note | versioned edit; occupied date 409 |
| PUT /me/bodyweight/day/:date/replace | existingId,expectedVersion,weightKg,note,confirmation=true; optional sourceId/sourceVersion if moving | confirmed replacement transaction |
| DELETE /me/bodyweight/:id | none | versioned delete; latest and preview if applicable |
| GET /me/progress/bodyweight | range | aligned dates, actual kg/null, rollingMeanKg/null, rollingCount, first/last/change |
| GET /me/progress/calories | range | same start/end, actual kcal/null, complete, maintenance kcal/null, target kcal/null, summary completeDays and average/null |

Abbreviated synthetic graph response:

    {"data":{"range":"7d","start":"2026-12-20","end":"2026-12-26","points":[
    {"date":"2026-12-20","weightKg":78.4,"rollingMeanKg":78.4,"rollingCount":1},
    {"date":"2026-12-21","weightKg":null,"rollingMeanKg":78.4,"rollingCount":1},
    {"date":"2026-12-22","weightKg":79,"rollingMeanKg":78.7,"rollingCount":2}]}}

Actual full range emitted (or sparse explicit gaps for lengthy all-time range with identical semantics). Calorie points incomplete with entries actual numeric+complete=false, missing actual=null, complete=false. Include source dates for step-line targets. No causal inference. Query six days pre-range for rolling mean.

## 6. Gyms, library and workouts

### 6.1 Gym operations

| Method and path | Input | Result |
|---|---|---|
| GET /me/gyms | status active (default), archived or all, cursor, limit | owned gym summaries including id, name, status, version, day count, cycle, session count and hasDraft. Include lastGymId or null in page metadata |
| POST /me/gyms | name, plan containing days as below | 201, new active gym, first plan, initial cycle and updated onboarding state |
| GET /me/gyms/:gymId | none | owned gym summary, version and confirmation counts |
| PATCH /me/gyms/:gymId | name or status active/archived, confirm=true on archive | updated summary. Enforce version, unique name and archive rules |
| PUT /me/last-gym | gymId | save active selection and return gymId. Last successful selection wins. No existing draft changes |
| DELETE /me/gyms/:gymId | confirm=true, confirmationName exact, If-Match header | 200 deleted or 202 deleting with operationId for pending cleanup |
| GET /me/gym-deletions/:operationId | none | owner-only status deleting, retrying or deleted, no workout content |

Reject foreign, deleted and mismatched resources with 404. Return 409 GYM_ARCHIVED for workout writes to an archived gym, 409 GYM_NAME_TAKEN for a duplicate owned name, 400 for invalid deletion confirmation and 409 for stale versions. Read-only archive access includes plan, history, draft snapshot and progress. No unscoped workout route or implicit fallback to lastGymId. Never move a session, draft or slot between gyms by request. An operation ID is an opaque reference to a scoped deletion record.

### 6.2 Shared library and gym-specific workout routes

Exercise routes are account-wide. All other routes in this table resolve the parent gym from the path, authenticate its owner and check child membership on every request. Return gymId in workout responses. Restrict history cursors and idempotency lookups to their original scope. To copy a target, read the source plan and submit reviewed values and the shared exercise ID to the destination as a new slot without a source slot ID. The source may be archived.

| Method & path | Input/query | Return/logic |
|---|---|---|
| GET /me/exercises | search,includeArchived,cursor,limit | personal library |
| POST /me/exercises | displayName,type,loadConvention | create, or duplicate 409 existing ID to select |
| PATCH /me/exercises/:id | displayName,archived | type/convention immutable after reference; no historical reset |
| DELETE /me/exercises/:id | none | archive when referenced, otherwise delete |
| GET /me/gyms/:gymId/workout-plan | none | gym plan, revisions, cycle state, latest indicators |
| PUT /me/gyms/:gymId/workout-plan | days[{dayId?,name,exercises[{slotId?,exerciseId,targetSets,targetReps,targetLoadKg,notes}]}] | validate 1..7, server assigns new IDs; structural revision logic |
| GET /me/gyms/:gymId/workout-draft | none | gym draft with draftId or null, revision/snapshot |
| POST /me/gyms/:gymId/workout-draft | workoutDayId,completionDate | validate gym plan, reject existing draft here (409), prefill from this gym only |
| PATCH /me/gyms/:gymId/workout-draft | draftId,completionDate,exercises actual results,notes if supported | versioned autosave, preserve snapshots |
| DELETE /me/gyms/:gymId/workout-draft | draftId | confirmed discard/version |
| POST /me/gyms/:gymId/workout-draft/complete | draftId,expectedDraftVersion,confirm=true,allowHistoricalSnapshot where needed | atomic finalize and idempotency |
| GET /me/gyms/:gymId/workouts | cursor,limit,exerciseId,range | completed, paginated newest history |
| GET /me/gyms/:gymId/workouts/:id | none | own session detail |
| PATCH /me/gyms/:gymId/workouts/:id | completionDate,exercises,notes,confirm=true | versioned, preserve plan/cycle/day/target snapshots |
| DELETE /me/gyms/:gymId/workouts/:id | none | confirmed versioned delete |
| GET /me/gyms/:gymId/progress/exercises/:id | range | this gym’s per-session points, applicable metrics, all-time records, type and convention |

Reject stale or mismatched draftId even if versions match. Filter by gym before all workout metrics and prefill. With no matching results return empty points and no records.

Type enums weighted (barbell_total, machine_display, external_total, dumbbell_pair, dumbbell_single), bodyweight (none), assisted (assistance_kg). targetLoadKg null for bodyweight, assistance magnitude for assisted. dayNumber derived by order. Example plan:

    {"days":[{"name":"Push","exercises":[{"exerciseId":"exercise-id","targetSets":3,"targetReps":8,"targetLoadKg":60,"notes":"Example"}]}]}

Draft/session edits: exercises:[{exerciseId,slotId?,sets:[{reps,loadKg}],notes}]. Server derives setNumber and snapshots from owned plan/library, not supplied request. Extra exercise omits slotId (null planned targets); if already in session, add sets to same exercise result. Reject duplicate exercise IDs, forged snapshot fields, unknown/cross-user IDs or slot mismatches, invalid load types. Bodyweight loadKg=null; assistance type denotes assistance. Response session ID, version, completionDate, day snapshot, revision, structureVersion/cycleNumber, snapshots+sets+indicators, createdAt/updatedAt. Metrics list {sessionId,completionDate,createdAt,maxLoadKg,estimated1RMKg,volumeKgReps,maxReps,minAssistanceKg} applicable values/null; return metric availability, all-time PRs and load convention. Minor response omits computed 1RM, PR and indicators.

## 7. Export

GET /me/export: application/zip filename yes-gym-data-YYYY-MM-DD.zip. Own authorized data only, no shared cache. CSV headers:

- workouts.csv: gym_id,gym_name,gym_status,session_id,completed_date,time_zone,day_id,day_number,day_name,plan_revision,structure_version,cycle_number,created_at,updated_at
- workout_exercises.csv: gym_id,session_id,exercise_id,slot_id,exercise_name_snapshot,type,load_convention,target_sets,target_reps,target_load_kg,result_notes,progression_status
- workout_sets.csv: gym_id,session_id,exercise_id,set_number,reps,load_kg
- nutrition_entries.csv: entry_id,log_date,time_zone,food_name,calories_kcal,protein_g,notes,created_at,updated_at
- nutrition_days.csv: log_date,complete,total_calories_kcal,total_protein_g,effective_calorie_target_kcal,effective_protein_target_g,effective_maintenance_kcal
- nutrition_targets.csv: kind,effective_date,value,source,accepted_at,revision,formula_version
- bodyweight.csv: measurement_id,log_date,time_zone,weight_kg,notes,created_at,updated_at

Export workouts from all active and archived gyms, excluding deleting and deleted gyms. Include shared logs once. Null as empty field, never invented zero. Minor gets first three files only. Restricted adult may export prior adult data as neutral file, no interactive charts. Bound export via stream or paginated assembly; no public persisted archive. Escape CSV (RFC 4180) and neutralize formula-control text, preserve numeric fields. No email credentials/security tokens or unrelated user data.

## 8. Owner utilities and contract

Local invite create/list/revoke, age confirmation, deletion cleanup, backup/restore use authorized local credentials and explicit environment selection; never expose HTTP owner endpoints. DEPLOYMENT.md defines commands. Implement and maintain OpenAPI 3.1 or equivalent machine-readable typed contract, verify frontend wrapper via contract tests. Examples are synthetic.
