# Yes Gym | Source and decision references

Accessed during requirements engineering, 26 December 2026, unless prior repository review in this project. These links provide implementation context; check current official instructions during deployment. Do not reproduce protected or unrelated material. Product-default choices in the spec are not claims that an external source recommends a specific diet, medical workflow or exact architecture.

## 1. Original project

| Reference | Reviewed source paths / reuse |
|---|---|
| https://github.com/SaranFuchs/fittrack-frontend | Original React/Vite app. Tree identifier seen in repository review: fb19139b9bf82871e3ddd7f657b2689e0bedb47d (tree, not commit). |
| https://github.com/SaranFuchs/fittrack-backend | Original Next.js API. Tree identifier seen: bb633d41ecf58b7cdf8df3b6fcb0807ca0cc8a00 (tree, not commit). |

Frontend reference paths:
- README.md, package.json, src/App.jsx: role-based route map, workflow, dependencies. Remove trainer/client paths and replace single-user scope.
- src/styles/global.css, src/layouts/AppLayout.jsx, src/layouts/AppLayout.module.css: palette, typography, inputs and responsive sidebar/bottom nav. Preserve styling.
- src/components/workout/WorkoutPlanEditor.jsx and CSS: split plan editing layout.
- src/pages/client/ClientDashboard.jsx and WorkoutSplitPage.jsx: dashboard and cycle interaction, refactor for self-management.
- src/pages/shared/WorkoutRecordPage.jsx, WorkoutHistoryPage.jsx, Workout.module.css: set-level entry, expandable history. Reference records are immutable and target-prefilled; replace with approved corrections, prior-performance prefills and drafts.
- src/pages/shared/NutritionPage.jsx and Nutrition.module.css: date selector, totals, add/edit/delete. Extend templates, copy and completion.
- src/pages/AccountPage.jsx, LoginPage.jsx, src/auth/AuthContext.jsx, src/api/http.js: email/password account flow. Preserve change-with-current-password UX; replace JWT/localStorage with safer revocable sessions and recovery.
- Dockerfile, nginx.conf, .env.example: portability baseline.

Backend reference paths:
- README.md, package.json, next.config.mjs: Next.js Node App Router, MongoDB Atlas, existing /backend basePath, standalone Docker.
- src/lib/calculations.js: Mifflin-St Jeor and activity factors retained for eligible adult estimates. src/lib/progression.js and workoutCycle.js: original target matching and cycle completion concepts.
- src/models/User.js, ClientProfile.js, WorkoutSession.js, NutritionEntry.js: modeling and snapshot concepts; remove role/trainerId and replace ownership.
- src/services/clientService.js, nutritionService.js, workoutService.js: plan revisions, totals, immutable workouts; expand with own editing, drafts, effective histories, calorie/bodyweight charts.
- src/app/api/auth/login/route.js, src/app/api/me/password/route.js, src/app/api/me/account/route.js, src/lib/auth.js and permissions.js: login and credential changes, original no forgotten password recovery; replace role guards and token storage.
- src/lib/dates.js and src/lib/validation/index.js: reference local server date validation needs user-zone-aware replacement.
- src/lib/businessRules.test.js, scripts/smokeApi.js, Dockerfile: existing tests/smoke/container reference. Rewrite trainer-specific seed/smoke scripts; do not use old credentials.
- Repository files inspected for requirements, not executed in original repo or verified on physical device. Implementation agent should fetch current sources read-only, record actual commit SHA and verify baseline before adapting.

## 2. Technical and security references

- Vercel Hobby plans and personal/noncommercial terms: https://vercel.com/docs/plans/hobby and https://vercel.com/legal/terms
- Vite on Vercel and external rewrites: https://vercel.com/docs/frameworks/frontend/vite and https://vercel.com/docs/routing/rewrites
- Vercel email guide, SMTP latency/serverless behavior and port limitations: https://vercel.com/kb/guide/sending-emails-from-an-application-on-vercel
- Vercel static egress IP limitation/pricing: https://vercel.com/docs/networking/static-ips
- Atlas Vercel integration and dynamic-IP network access issue: https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/
- Atlas Free cluster limitations: https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/
- Atlas Free backup availability/private preview may be paid: https://www.mongodb.com/docs/atlas/backup/cloud-backup/free-cluster-backup/
- MongoDB connection pools: https://www.mongodb.com/docs/drivers/node/current/connect/connection-options/connection-pools/
- Gmail app passwords (2-Step Verification prerequisite, availability and security caveats): https://support.google.com/accounts/answer/185833
- Gmail SMTP ports/auth: https://developers.google.com/workspace/gmail/imap/imap-smtp
- Gmail personal sending limits: https://support.google.com/mail/answer/22839
- Potential fallback Resend pricing (verify domain/eligibility before selecting): https://resend.com/pricing
- OWASP authentication: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP session management and password recovery: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html and https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
- OWASP email validation/verification: https://cheatsheetseries.owasp.org/cheatsheets/Email_Validation_and_Verification_Cheat_Sheet.html
- Playwright browser engines/test support, not proof of physical Safari/device compatibility: https://playwright.dev/docs/browsers

## 3. Nutrition and exercise safety evidence

- NIDDK Body Weight Planner is intended for adults 18+, not younger people or pregnant/breastfeeding people. It is not medical advice. https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner
- NIDDK guidance for teenagers emphasizes growth and avoiding harmful weight-control approaches. https://www.niddk.nih.gov/health-information/weight-management/take-charge-health-guide-teenagers
- American Academy of Pediatrics, Promotion of Healthy Weight-Control Practices in Young Athletes, Pediatrics 2017;140(3):e20171871. https://publications.aap.org/pediatrics/article/140/3/e20171871/38384/
- CDC healthy weight guidance discusses gradual change and the influence of medical conditions/medications. https://www.cdc.gov/healthy-weight-growth/losing-weight/
- NHS healthy weight gain emphasizes gradual changes and seeking professional advice when appropriate. https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/healthy-ways-to-gain-weight/
- ISSN position stand (2017): protein and exercise; protein range for most healthy exercising individuals. https://link.springer.com/article/10.1186/S12970-017-0177-8
- Epley formula is an estimation method, not measured strength; product limits it to weighted sets up to 10 reps, no attempt prescription. See RCP National Respiratory Audit Programme assessment resource, page 16, for context on estimation near 10 reps and Epley/Brzycki alternatives: https://www.rcplondon.ac.uk/media/23wls3sp/nrap-pr_clinical-audit-dataset-v5-april-2025.pdf

The selected small goal offsets, suitability bounds, product cap/manual guardrails and age-band implementation are deliberately conservative engineering defaults. The cited sources inform safeguards, not a claim that the exact Yes Gym formula is medically validated or recommended for everyone. This app must not provide a diagnosis, clinical diet, restricted-minor recommendations or automated weight adjustment. Owner must review minor access and applicable local privacy/consent obligations before enabling youth invitations; this document does not assert legal compliance.
