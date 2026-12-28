# Yes Gym | UI, UX and mobile specification

## 1. Visual reference

Use the owner's FitTrack frontend as the design reference: existing CSS Modules, global stylesheet, responsive layout, button/input styles, cards and icon set. Retain the visual appearance of equivalent pages; do not redesign the application. Adapt layouts only where requirements change or where accessibility/mobile bugs demand adjustment. No new hero imagery, stock photos, decorative dashboards, trainer information, filler status badges or theme selection. Replace FitTrack Coach labels with Yes Gym, use a simple red YG lettermark and a consistent favicon/PWA icon; use user-owned reference assets if suitable, no third-party proprietary logo. Brand mark is a proposed design default rather than a separate approved drawing.

Reference CSS tokens:
- Page #f4f4f4, content text #171717, cards #ffffff, primary #e52b35, hover #c9202a, dark navigation #171717, dark surface #242424, muted #6b7280, border #d7d7d7.
- Inter/system fallback; existing upper-case headings and button labels, modest 2-3px rounding, light card shadows, strong border accents. Preserve typography hierarchy; check contrast and adapt label colors when needed.
- Existing desktop left sticky sidebar ~250px, responsive content max 1280px, mobile sticky header and fixed bottom navigation (<768px reference). Preserve general spacing/grid structure. At narrow widths use single-column forms, full-width actions, stacked row details.
- New screens and charts use the same visual system. Chart colors distinguish metrics plus different line/point styles; do not rely on red/green alone or treat intake under target as success.

## 2. Routes and navigation

Canonical frontend routes (implementation may use nested React Router routes with same labels):

| Screen | Route | Notes |
|---|---|---|
| Login | /login | Public |
| Register | /register | Invitation token required |
| Verify | /verify-email | explicit confirm; token handling |
| Forgot/reset | /forgot-password, /reset-password | public |
| Onboarding | /onboarding/profile, /onboarding/gym, /onboarding/plan, /onboarding/review | protected until complete |
| Dashboard | /dashboard | default after setup |
| Workout | /workout | choose gym first, then show its day cards inline at /workout/:gymId. Gym management and archives on this page |
| Plan editor | /workout/:gymId/plan | reusable editor |
| Exercise library | /workout/exercises | personal library |
| Record/resume | /workout/:gymId/record | one draft per gym |
| Workout history | /workout/:gymId/history | expandable/filterable list |
| Exercise progress | /workout/:gymId/history/progress | chart nested within history |
| Nutrition | /nutrition | date selector, totals, entries, completion |
| Saved meals | /nutrition/templates | personal templates |
| Bodyweight | /bodyweight | weigh-in, history and aligned charts |
| Settings | /settings | section navigation for profile, targets, units, account, data |

Primary adult navigation: Dashboard, Workout, Nutrition, Bodyweight, Settings. Mobile bottom bar same order, icons + text. Workout is active for nested history and progression. No "History" primary tab; no owner/admin tab. Restricted account: Dashboard, Workout, Settings only; omit bodyweight/nutrition/settings target links, backend rejects attempts to access. Show a concise capability explanation if a disabled deep link is opened. Browser Back and reload work for all valid routes. Unknown route shows accessible not-found with return; unauthenticated private route redirects to login with validated internal return path (not open redirect).

## 3. Login, signup and recovery

- Reference login form layout, Yes Gym brand, email/password show-hide, submit, forgot password link. No public Register button leading to unrestricted signup. Direct /register without valid invite shows "You'll need an invitation to register."
- Registration displays valid/expired/used/revoked states without revealing personal data. Name, email, password+confirm, manually entered age; notices and guardian permission if restricted minor invite. Never present age-restricted functionality or diet fields to minors. Neutral error summaries and field errors. Password manager autofill and paste permitted. Submit disabled while saving.
- Verification pending screen explains check inbox/spam, resend after cooldown, correct typo by restarting pending form. No login until activation. Token links open page with explicit confirmation; expired/invalid gives generic recovery instructions.
- Forgot password email field; same generic response whether account exists; no enumeration. Reset new password+confirm. On success return login. Email-change verification follows same explicit confirm and sign-in after revocation.
- Account expiration or revoked session: show sign-in again, allow pending workout inputs to be recovered only by the same account in the original gym; do not flash prior private screen to new account.

## 4. Onboarding and Settings

Onboarding sequence: (1) required profile appropriate to account capabilities, units and time zone; (2) show the explanation below, enter a gym name and open the workout plan editor with 1-7 days, >=1 exercise per day; (3) review and confirm. Require the profile and first gym with valid plan for initial dashboard access. User can return to prior step and retain saved progress; do not force target selection when suggestions unavailable or nutrition unsuitable. Suitable adult profile fields match the original age, height, weight, biological-sex calculation parameter, activity factor and fitness goal. Clearly explain sex parameter used only for estimate; permit skip/unsure and no estimate. No default fake numerical body data. Initial bodyweight date today. Display estimated BMR/TDEE, nullable suggested calorie and protein, and separate selected target. Require explicit confirmation on targets. Youth/declined profile only necessary age/units/zone fields and nature of available workout-only features.

Settings sections:
- Account: name/email, separate change-email and change-password forms (current password), session management, sign out.
- Fitness profile: editable permitted fields; initial/current weight references Bodyweight page rather than a duplicate unsynced input. Manual recalculation button.
- Goals/targets: accepted estimated maintenance, current goal, candidate suggestion if available, active calorie target and protein target; explicit review and apply/keep/custom. When maintenance changes, two explicit choices: Apply new maintenance or Keep current maintenance. Clearly show previous/new estimates; saved weigh-in remains saved. If unsafe target disabled, show neutral review info. When goal changes, separate target confirmation. No automatic target adjustments.
- Preferences: metric/imperial and editable IANA time zone, persists to account.
- Data & privacy: export CSV ZIP, eligible history deletion option, account deletion with typed DELETE and password; explain irreversible live deletion and finite backup retention. Owner technical access disclosed.
- Restricted accounts exclude nutrition/bodyweight settings, offer adult eligibility transition through owner procedure, not a hidden role switch.

**First-login prompt** (once before the first gym form)

> Give each gym its own workout plan. You can do the days in any order. Each gym tracks your workouts and progress separately. You can reuse exercises anywhere. Your nutrition and bodyweight stay the same across gyms.

Use “Create my first gym” to continue. Omit the last sentence for workout-only accounts. Closing the explanation leaves the setup form available. Keep entered data if the user goes back.

## 5. Dashboard

Replicate reference client's dashboard layout, not trainer dashboard. Label the summary with the last selected active gym, its cycle number, completed-day count and suggested day. Link to /workout. Place the gym selector only in Workout. Show today's recorded calories and protein summary when permitted; link to Nutrition. No bodyweight card, quick weight logging, graph, recent workouts card, admin panel or surprise features. If no target, just totals/no entries. Route incomplete first setup to onboarding. After setup, an empty selection shows Choose a gym or Create or restore a gym. For restricted accounts workout only.

## 6. Workout screens

### Choose and manage gyms

- Each visit through the Workout tab or dashboard opens the gym list. Highlight the last selection without bypassing the choice. Selecting a gym reveals its split on the same page. Keep the name visible above every day, record, history, progress and final confirmation view. Use Change gym to return to the choices. Deep links validate their own gym.
- On phones stack full-width gym choices and day cards. Keep day and gym actions reachable by touch, keyboard and screen reader. Announce selection and cycle changes. Do not add a sixth navigation item.
- Provide Create gym, Rename, Archive, Archived gyms, Restore and Delete permanently. Show archived history and charts read-only. Explain the effect of archiving on unfinished work. Offer export and show the gym name, session count, draft presence and scope of loss before permanent deletion. Require exact name and separate confirmation. Keep Cancel available. Show pending cleanup until the operation succeeds. On another device's deletion, clear stale views and return to choices.
- During creation and editing, use the same personal exercise picker. Offer Enter targets or Copy targets from another gym with gym, day and slot selection. Show copied values before saving. Explain that subsequent edits are independent and that renaming the shared exercise affects every gym.

### Split and editor
- Current cycle status in ordered day cards (Completed, Next suggested, Pending). Day names editable. Keep every day selectable in any order, including already completed while cycle open. Show cycle and day position, not weekday.
- Reuse WorkoutPlanEditor layout; 1-7 days, add/remove/reorder exercise rows; each custom name searchable library; allow new typed name with explicit Create and select existing. Type/convention field at creation, immutable after referenced; clearly label kg/lb per dumbbell, machine display, total external or assistance. Archive instead of erase history. Single numeric target values or blank. Plan notes optional.
- Confirm structural plan change resets only this gym’s cycle (days/exercises/order). Target/name/notes changes do not reset. Preview validation and save; version conflict preserves input and reload/review choices.

### Workout recording
- Use original exercise cards, target snapshot and each set's label, weight/assistance and reps fields; add/remove set buttons; optional notes. Bodyweight-only no load field. Show this gym’s prior completed values and target separately; prefill prior actual otherwise target. Blank when unknown.
- Add extra exercise from library or create new one; already present -> add sets. Extra not inserted into plan. For skipped exercise remove unperformed sets, optional note. Do not claim prefilled sets were performed. User reviews all recorded sets at one final save confirmation.
- Autosave draft visible status, pending connection retained, resume from account across devices after sync. Starting another day in the same gym prompts resume/discard. Switching gyms keeps the current draft. Offer Resume with gym and day on return. Save button prominent and reachable; not obscured by fixed nav or keyboard. Show stale plan snapshot warning and explicit historical continuation/discard. When server conflict, present safe review choice, not invisible overwrite.
- On successful complete navigate to history and show success. Failed save does not discard draft. Editing completed session uses clear Edit mode, original targets read-only, confirmation before update; delete confirmation states history/graphs will change. No mandatory per-set complete indicator.
- Progression status informational only, distinct text and color; show Not applicable when no suitable targets. Minor account no recommendation status or personal best/e1RM.

### History and progression
- Show only the chosen gym’s history, records and graphs. If empty, explain that no results exist at this gym yet. Expandable cards with completed date/day/cycle/revision, exercise name snapshot, sets, reps/load and notes. Filter exercise using library ID (include archived historical). Paginate newest-first. Date filter aligned with progress range. Show edit/delete only for each own session.
- Within history add exercise progression view (tab or clearly labeled section/link). Selector for exercise, date filter and metric control (weight, estimated 1RM, volume, reps). For assistance change weight label to minimum assistance. Inapplicable metrics state reason, not 0. Display all-time bests for adult applicable metrics with date and link to underlying session, separate from selected range. Tooltips show actual recorded sets, unit, date and source session. 1RM tooltip "Estimate from recorded sets; not a tested maximum." Restricted UI hides unsafe/prescriptive metrics.
- Charts use chronological actual dates and gaps, allow tap point inspection, keyboard focus/list equivalent. Same-day sessions distinct in data and selectable. Avoid huge scroll width, display accessible table/summary. Recharts responsive container with explicit min-height, resize handling/orientation. No estimates from unmeasured sets.

## 7. Nutrition screens (eligible adult only)

Follow original selected-date page and progress summary. Inputs food name, date, calories, protein g, notes; no meal categories. Log from templates, create template from entry, manage templates. Copy entry to another date using date picker; destination copy is independent. Create/edit/delete confirmation and feedback. Totals from server; date selected in user zone; no future dates. Historical target effective that date shown with date label; no-target state valid. Completion toggle "Mark log complete" / "Mark incomplete", explains edits clear completion. Show partial intake as incomplete regardless of amount; no zero for unknown; no judgment, deficit reward or over-target warnings that encourage restriction. Neutral recorded/target difference, optional meter only when actual and target exist. On an incomplete log show recorded totals not whole-day estimate. Hide unavailable settings, no target generation on logging page. Forms preserve unsaved inputs when network fails.

## 8. Bodyweight page (eligible adult only)

Only location for measurement quick logging and bodyweight graphs. Header latest logged date/weight. Form date today, weight in selected kg/lb, optional notes, save. Duplicate same date prompt Replace or Cancel, do not silently overwrite. Allow history edit/delete; display candidate maintenance prompt on latest weight change, not on non-latest correction. History list paginated. Two stacked graphs with shared range control (7d, 30d, 90d, 1y, all). Chart 1 actual weight and seven-day mean, own kg/lb scale; count/sample tooltip; no measurement point on missing day. Chart 2 recorded intake kcal/day, historical step maintenance and chosen target; incomplete days hollow markers or separate series and excluded from complete-day mean. Missing data null/gap; lines not extrapolated. Target changes visible as steps. Summaries first/latest actual in range, change if >=2, complete log count and average if available. No predictive weight chart. On restricted accounts route redirects with explanatory state.

## 9. Responsive and accessibility acceptance

- Viewports 320, 375, 390, 402/430, 768, 1024, 1440+ CSS px and landscape; test actual current iPhone size instead of assuming model dimensions. No unintended horizontal scroll; no clipped dialogs/navigation; content padding includes fixed bottom bar + env(safe-area-inset-bottom); sticky header safe area; use dynamic viewport sizing with fallback.
- Forms and buttons usable at >=44 CSS px hit targets where possible, contrast suitable for AA, text legible, focus visible, explicit labels and error association, keyboard and screen-reader interaction, dialog focus trap/restore and Escape. Use color plus label for status. Prefer native input types/inputMode numeric/decimal, mobile font >=16px to avoid iOS auto-zoom, decimal-friendly editing, wheel guard from reference on desktop. Show units in labels, honor system text zoom and reduced motion.
- Numeric editing must preserve blank while typing, support decimal point/locale normalization, reject invalid safely; no automatic value changes on scroll. Confirmation dialogs are accessible and not dependent on mouse hover.
- Use touchable chart legends/point selection and a textual data alternative; no chart-only information, responsive date labels without clipping. Loading/error/empty/save states avoid layout jumps and duplicate submissions.
- PWA: name Yes Gym, short_name Yes Gym, standalone display where supported, start_url /, scope /, theme_color #171717, background_color #f4f4f4, maskable 192/512 icons and Apple touch icon. Register versioned worker after app load. Cache versioned public static assets and optional nonpersonal shell only; never cache API, authenticated data, token routes, credential submissions or user-generated exports. Bypass all /api and token-bearing routes. Offline landing explains connection required; pending input queue protected by current account scope; clear on logout and guard restored pages. Do not claim full offline or guaranteed browser-storage survival. Install prompt where supported; for iOS provide concise Add to Home Screen instructions using browser-supported action, not a fake programmatic install button.
- Prioritize Safari/iOS and Brave/iOS, Brave/macOS and Safari/macOS; test Firefox and Chromium equivalents including Edge/Chrome/Opera/Opera GX. Desktop and phone physical checks listed in TEST_PLAN.md. Engine emulation cannot prove all branded browsers, report actual coverage.
