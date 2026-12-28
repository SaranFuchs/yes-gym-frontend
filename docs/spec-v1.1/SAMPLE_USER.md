# Yes Gym | Sample user and test data

Version 1.1 | 28 December 2026 | GYM-08

## 1. Owner login for testing

Create one standard, verified, fictional adult account in the separate testing environment. Make it accessible with the regular sign-in form. Give the owner the test URL and a private way to retrieve the credentials. No test role, public demo login or production seed. See DEPLOYMENT.md §10 for the commands.

| Field | Initial value |
|---|---|
| Display name | Sample User |
| Age and calculation parameter | 25, male |
| Height and starting weight | 175 cm, 75 kg |
| Activity and goal | Moderately active, maintain |
| Preferences | Metric, Asia/Bangkok |
| Eligibility and profile | Fictional eligible adult, tracking enabled, setup complete |
| Maintenance, calorie and protein targets | Use the normal calculation and confirmation services on this synthetic profile |
| Gyms | Gym 1, Gym 2 and Gym 3, all active |
| Last selected gym | Gym 1. Workout still opens the gym chooser |
| State of each gym | Plan revision 1, structure 1, cycle 1, no completed days, suggested Day 1 |

Create only the normal initial 75 kg onboarding measurement dated today in the profile time zone. Do not generate earlier bodyweight records. Leave workout sessions, drafts, progression results, personal records, food logs and templates empty. Test first-login onboarding separately with a new invitation.

## 2. Gym 1 | Fixed three-day split

Use these exact names, positions, targets and notes. The three day names are Day 1, Day 2 and Day 3. Weights are numerical kg. Empty target cells mean null. Empty notes mean no note. The equipment column is metadata and does not change the exercise name. The plan contains 29 slots and 28 distinct library IDs. Both warm-ups share one ID.

### Day 1

| Exercise | Sets | Reps | kg | Equipment | Notes |
|---|---:|---:|---:|---|---|
| Shoulder warm up | | | | Unmeasured | Warm-up |
| Incline bench press | 3 | 12 | 42.5 | Bar | |
| Incline DB press | 3 | 12 | 15 | Pair | Maybe increase; alternative to bench press if taken |
| Chest flies | 3 | 12 | 36 | Machine | +1 increment; maybe increase |
| Mid cable chest flies | 3 | 12 | 7.9 | Machine | Alternative to chest flies |
| High to low cable fly | 3 | 12 | 14.7 | Machine | |
| Lateral raises | 3 | 12 | 8 | Pair | |
| Seated biceps curl | 3 | 12 | 8 | Pair | |
| Seated hammer curl | 3 | 12 | 8 | Pair | |
| Cable lateral raises | 2 | | 9 | Machine | Until failure; increase |

### Day 2

| Exercise | Sets | Reps | kg | Equipment | Notes |
|---|---:|---:|---:|---|---|
| Squat | 2 | 12 | 52.5 | Bar | Increase |
| Leg curl | 3 | 12 | 29 | Machine | +1 increment; increase |
| Leg extension | 3 | 12 | 50 | Machine | Increase |
| Leg press upstairs | 3 | 12 | 80 | Machine | Alternative to squat or leg press |
| Leg press | 3 | 12 | 30 | Plates | Alternative to squat |
| Hip adduction | 3 | 12 | 50 | Machine | Increase |
| Hip abduction | 3 | 12 | 50 | Machine | +1 increment |
| Back extension | 3 | 12 | 50 | Machine | Increase |
| Calves raises | 2 | | 86 | Machine | Until failure; increase |

### Day 3

| Exercise | Sets | Reps | kg | Equipment | Notes |
|---|---:|---:|---:|---|---|
| Shoulder warm up | | | | Unmeasured | Warm-up |
| Lat pulldown | 2 | | 52 | Machine | Until failure; increase |
| Cable row | 3 | 12 | 39 | Machine | +2 increments; increase |
| Shoulder press | 3 | 12 | 17.5 | Pair | |
| Rear delt flies | 3 | 12 | 36 | Machine | +1 increment; increase |
| Tricep pushdown | 3 | 12 | 45 | Machine | |
| Tricep extension single arm | 3 | 12 | 14 | Machine | Increase |
| Abs crunch | 3 | 12 | 50 | Machine | |
| Face pull | 3 | 12 | 18 | Machine | Alternative to rear delt flies |
| Chest supported row | 2 | | 43 | Machine | Until failure |

### Load conventions and blank cells

- Bar means weighted / barbell_total, including the bar. Incline bench press is 22.5 kg in plates plus a 20 kg bar. The squat starts from 50 kg including the bar plus two 1.25 kg plates. Never add another bar.
- Pair means weighted / dumbbell_pair. Store and show kg per dumbbell. Count one paired movement as one rep. For alternating curls the target is per arm. Count one left and right pair once. Shoulder press uses paired dumbbells as a test-data assumption because only its 17.5 kg target was specified.
- Machine means weighted / machine_display. Use the displayed base value as given. Machine increments stay in notes with their count. Do not guess their mass. Single-arm repetitions are per arm. Keep the machine convention for cables.
- Plates means weighted / external_total. The 30 kg leg press uses two 15 kg plates and excludes the unloaded machine. Leg press upstairs is a separate 80 kg entry.
- Unmeasured uses bodyweight / none with all targets unset. Record a performed warm-up with a note or skip it. A warm-up note does not create a measured set.
- All four “Until failure” entries have two target sets, blank target reps and Not applicable progression. Users record actual reps per set. Alternatives are separate skippable slots. Notes such as “increase” are plain text and never trigger changes.

## 3. Gym 2 and Gym 3 | Randomized test plans

Use a four-day split for Gym 2 and a two-day split for Gym 3. Randomize only synthetic plan data. These values are for testing account behavior. Never modify Gym 1 to create variety.

1. On first creation, persist a separate immutable test fixture containing the generated plans, their generation version and the fixed plan. Keep it outside user-editable data, in test storage only. Use a reproducible generator with independent seeds for Gyms 2 and 3. Permit fixed seeds in automated tests. No credential in the fixture.
2. Name days Day 1 through Day N. Put four distinct exercises on each day. Use the existing Gym 1 library IDs and conventions. Pick without replacement within each gym from the measured exercises in §2. Reserve Incline bench press as the first slot of Day 1 in both gyms. Randomly shuffle the remaining candidate list and draw in order. Library size at setup stays 28.
3. For the reserved slot use 2 sets of 10 at 35 kg in Gym 2 and 3 sets of 8 at 40 kg in Gym 3. This shared exercise tests independent targets. For the other slots draw sets from 2 or 3, reps from 8, 10 or 12, and a load from the Gym 1 base weight or 80 percent of it rounded to one decimal kg. Clear the notes in both generated plans. Save the resulting targets independently.
4. Each gym starts with its own unused day IDs and slot IDs. No cloned sessions, drafts, history or progression values. Re-running create preserves the current account. Reset restores the original generated values and exact Gym 1. Recreating a removed test account may generate new plans.

## 4. Acceptance checks

Execute against an isolated test installation. Use disposable copies for destructive cases. Leave the account delivered to the owner in the initial state. Record results against GYM-08 in the release report.

| ID | Expected result |
|---|---|
| SU-01 | Owner can sign in with standard credentials at the test URL. |
| SU-02 | Initial profile, calculated targets and one starting weigh-in match §1. Setup is complete. |
| SU-03 | Workout opens the chooser with three gyms. Selecting each reveals 3, 4 and 2 days respectively. |
| SU-04 | Gym 1 Day 1 matches all 10 ordered rows in §2, including 42.5 kg and cable decimals. |
| SU-05 | Gym 1 Day 2 matches all 9 ordered rows, including 52.5 kg, 30 kg and confirmed 50 kg back extension. |
| SU-06 | Gym 1 Day 3 matches all 10 ordered rows, including 52 kg for two sets with no rep target and 17.5 kg for 3 × 12. |
| SU-07 | 29 fixed slots reference 28 unique IDs. The warm-up ID is shared. All three gyms reference the same bench press ID. |
| SU-08 | Compare every stored position, name, convention, numerical field and note against §2 independently of the seed implementation. |
| SU-09 | All four failure entries have unset rep targets. Both warm-ups have no numerical targets. No false zero or automatic increment. |
| SU-10 | Change a plan, record and correct a session in Gym 2. Its prior performance and personal records stay separate from both other gyms. |
| SU-11 | The randomized plans satisfy §3. Two chosen deterministic test seeds produce different random slots. Gym 1 is identical. |
| SU-12 | Exercise all three drafts, switch and resume. All workout histories start empty. Shared account logs appear once. |
| SU-13 | Repeated and concurrent create calls produce no duplicate account, gym, plan, exercise or log, and preserve user changes. |
| SU-14 | After edits, gym deletion and new sessions, a confirmed reset restores all three original plans, profile and empty activity. |
| SU-15 | Reset and removal affect only the known sample identity. Refuse a matching email owned by any other user. Cancel leaves all data intact. |
| SU-16 | Create, reset and remove refuse production, missing configuration and mismatched test database identifiers before any write. |
