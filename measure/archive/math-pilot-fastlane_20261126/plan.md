# Implementation Plan: Math Pilot Fast Lane

Track: `math-pilot-fastlane_20261126`. Type: feature. Lane: light. Priority: PM top priority.
Specification: [spec.md](./spec.md).
Workflow: `measure/workflow.md`.

## Start and scope rules

- Track creation does not start implementation.
- Apply the PM-approved gates in `spec.md`. Skip spec review and strategy.
- Mark each task in progress before work. Record its commit SHA when it is complete.
- Use Red then Green for authentication, accounts, passwords, grading, deletion, seeds, glossary lookup, and lesson-term matching.
- Commit the failing tests before Green.
- Use Green only for other tasks. Green writes applicable tests.
- Use synthetic students until Daniel approves school terms and the school class day.
- The orchestrator runs each cloud command. Roles never deploy.
- Do not install dependencies or change `measure/gates.json`. Only workspace path changes to the lockfile are in scope.
- Keep JWT authentication. Base stories S2 and S3 wait.
- Skip README changes.
- Keep unrelated dirty files and `graph.db` outside commits.
- Use the IM2 Lesson 10.1 teacher rehearsal only if IM3 cannot meet the school date. Report this decision to the PM.

### Stage order and dependencies

Stage A: P1, P2, P3, P4, then the IM3 portions of P6, P7, and P8.
P3 can start after the P2 move. Observe the directive's two-session cap.
Run T4.4 before T4.1. Run T7.1, T7.2, and T7.4 before the initial production seed and deploy.
If P4 needs student records for its smoke test, use a synthetic class and the existing operator interfaces.
If those interfaces cannot set up the class safely, execute the necessary P6 tasks early.
Complete the IM3 portions of P6 and P7. Deploy their checked build before the P8 live checks.
Complete T8.4, the "Teacher-ready live URL (IM3)" milestone, before P5.

Stage B: P5, then the Precalculus portions of P6, P7, and P8.
Use the same production backend and URL. Preserve the IM3 records during the Precalculus import.
Complete the P6 and P7 combined reviews before their checkpoints.
Deploy the checked build before the final P8 live checks.
Complete T8.7, the "Both courses live" milestone, before P9.

Record early task SHAs in their owning phases. Do not claim a phase checkpoint until every non-deferred task in that phase is complete.
Repeat the RSC marker check for each deploy. Do not invite real students before Daniel's human gates.

## Gate commands

The orchestrator sets these environment variables for role-gates:

```bash
export PROJECT_LINT='bash measure/archive/math-pilot-fastlane_20261126/gates.sh lint green'
export PROJECT_CHECKS='bash measure/archive/math-pilot-fastlane_20261126/gates.sh checks-all green'
export PROJECT_TESTS='bash measure/archive/math-pilot-fastlane_20261126/gates.sh test green'
```

Set `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` to the task's targeted test commands.
Supply `GATES_WORKSPACES` with the paths of all additional workspaces that the task touches.
For phase gates, supply the full union of workspaces that the phase touches.
For final track acceptance, include all workspaces that the track touches.
The runner always includes IM3 before the move and `apps/math` after the move.
Include every affected app when shared code changes.
For T7.2, include every app with a font change.
For T6.5 and T7.3, include the affected shared packages and their app consumers.
The runner uses the historical S4 baseline for IM3 and the D2 baseline for other workspaces.
Keep these logs available. A missing baseline is a stop condition, not a new allowance.
Record the exact workspace list, log paths, commands, and exits.
Use the accepted P1 IM3 test and typecheck log keys as the IM3 baseline for later phases.
Copy the accepted P1 test and typecheck logs and their exit files into one baseline directory under `measure/runs/`.
Set `GATES_IM3_BASE` to that directory.
After the move, compare the unified app with the P1 IM3 baseline using the original workspace key.
After P5, migrated Precalculus tests must pass. Do not allow their old failures in `apps/math`.
Map moved IM3 failure keys to the new paths only if the evidence proves they are the same failure.
If necessary, resolve the remaining IM3 keys before the move instead.
Do not enlarge an allowed baseline to accept a new failure.
The test and typecheck gates compare diagnostic keys rather than totals.
The P1 evidence must show that no pilot-path failure or runtime type error remains.
Later gates must preserve that result.
Run the gate runner directly. Run the doctor and the generated file check at each phase checkpoint.

### Light checkpoints

At each phase end, run the applicable gates and record their results.
Check the generated files and run the doctor. Keep unrelated generated changes unstaged.
Commit the phase checkpoint with its verification note. Record its SHA in the heading.
Commit the plan and registry update. Do not push until closeout.
The P6 and P7 checkpoints follow their combined reviews.
P9 acceptance verifies the whole track at immutable HEAD after the checkpoint and plan update.

## Phase P1: IM3 master green [checkpoint: b5990865a]

- [x] Task: T1.1 — Resolve the quadratic-formula backend mismatch (Red then Green). Commit: `e74a71b6`.
    - Inspect seeded student lesson references to the quadratic-formula activity.
    - If any seeded student lesson uses it, restore the backend from `8142bd70^`.
    - Use `e4c9f688`, `360e2c02`, and related commits as reference.
    - Otherwise remove the orphan routes, tests, and registry reference. Record the restore work as a debt row.
    - Check `apps/integrated-math-3/convex/activities.ts` and `app/api/activities/quadratic-formula/attempt/route.ts:141-142`.
    - Check `app/api/activities/quadratic-formula/check/route.ts:30`.
    - Reconcile `lib/activities/registry.ts` with `__tests__/lib/activities/registry.test.ts:94`.
    - Done when the routes and registry agree with the backend and tests prove the selected behavior.
    - Green records the branch of the decision rule and the seed evidence.
    - Red commit: `e362e70e`.
    - Red command: `npm test -- --run __tests__/convex/quadratic-formula-registered-functions.test.ts __tests__/lib/activities/registry.test.ts` (exit 1; expected missing Convex exports and activity registration).
    - Green commit: `e74a71b6`.
    - Green command: `npm test -- --run __tests__/convex/quadratic-formula-registered-functions.test.ts __tests__/lib/activities/registry.test.ts` (exit 0; 12 checks passed).
    - Green gates: `lint`, `test`, and `checks-all` each reported `NEWFAIL=0` against the S4 baseline.
- [x] Task: T1.2 — Classify and fix IM3 test failures (Red then Green for sensitive changes). Commit: `c70c2c099`.
    - Start with `measure/runs/openrouter-sdk-ai-layer_20261114/gates/s4/test-integrated-math-3.log`.
    - Classify each failure key as pilot-path, non-pilot, or stale-test.
    - Pilot paths: login, session, student lessons, quiz, step solver, daily queue, teacher dashboard, gradebook, classes, lesson assignment, and CSV export.
    - Fix every pilot-path failure. Fix other failures that need small corrections.
    - Keep valid behavior assertions. Change stale tests only after proving that their old contract no longer applies.
    - Record remaining failure keys and reasons in `evidence.md` and `measure/tech-debt.md`.
    - Keep the debt registry at or below 50 lines. Merge related rows if necessary.
    - Exclude the known UTC-day queue session flake from the failure classification between 00:00 and 01:00 UTC.
    - Done when all pilot-path tests pass and each remaining failure has a documented disposition.
    - T1.2c done `0633453b`.
    - T1.2a done `ab6fd19c`.
    - All 37 files from the S4 failures passed. The three suites from T1.2c passed 67 checks. The validator checks both helpers and all 52 lessons.
- [x] Task: T1.3 — Fix IM3 runtime type errors (Green, or Red then Green for sensitive behavior). Commit: `96aa23b87`.
    - Start with `measure/runs/openrouter-sdk-ai-layer_20261114/gates/s4/typecheck-integrated-math-3.log`.
    - The Worker type check passed before the first build. No diagnostic remains.
    - Fix runtime errors in `app/`, `convex/`, `lib/`, and `components/`.
    - Done when the typecheck log has no runtime diagnostic. Record any remaining test-file keys as debt.
- [x] Task: T1.4 — Fix the IM2 CI invocation (Green). Commit: `30981a80`.
    - Inspect `.github/workflows/ci.yml` and the IM2 `curriculum:check` script.
    - Use the workspace command if a one-line change suffices. Otherwise record the reason in debt.
    - Done when the CI step calls the IM2 script correctly or the evidence records why a one-line correction is insufficient.

See the [P1 logs and checks](./evidence.md#p1-verification-on-23-december). Set `GATES_IM3_BASE=measure/runs/math-pilot-fastlane_20261126/gates/p1-96aa23b87` for later comparisons.
Resolve the missing D2 logs before changing the two shared package tests that use the IM3 path.

## Phase P2: Unified base [checkpoint: 89e55ee89]

Source: `math-app-base_20261114/plan.md`, stories S1, S4, S5, and S6.
The task labels below identify the pulled work. The authentication migration stays out of scope.
The light checkpoints replace the S1, S4, S5, and S6 user manual verification tasks.

- [x] Task: T2.1 — Record move references and move IM3 (Green; base S1 Contract, S1 Test, S1 Implement — move the app folder). `2a7898ead`
    - [x] Record the [references and exceptions](./im3-move-references.md) at `52870dccc`. See the [check results](./evidence.md#im3-move-checks-on-23-december).
    - [x] Rehearse the two path tests and all six course graph scripts on isolated inputs. Compare the actual files. `c8ad2408d`
    - [x] Preserve reviewed links and queues when checking the standards generator. Report invalid proposals before any course file changes. Separate keyword matches from standards evidence. Verify each IM1 exception against its source. `c8ad2408d`
    - [x] Repeat both shared package checks at the D2 revision in a separate checkout. Keep the original record separate. Require clean results on the moving branch. The two original D2 math content failures already pass at `6a0c469a5`.
    - [x] Verify the live path guard and post-move checks. The layout history includes `dec3be20f`. All five shared workspaces passed 2,889 tests.
    - [x] Protect stored links during generation. Verify practice targets and the archived tool paths. `32d67fb7e` `72b9803d5` `a224ac174`
    - [x] Repair the local IM3 test launcher. Reject cloud settings. Report early exits and release the test ports. `647a80baa`
    - [x] Fix the contrast of the header and course figures. Check all three public IM3 pages in Chrome. `237f0d7f8`
    - [x] Check all seven signed-in pages with the IM3 demonstration accounts. Verify each page before scanning it. `05331e2d1`
    - [x] Fix the contrast of the lesson controls and standards legend. Check the home page headings and lesson landmarks. `bf39979b0`
    - [x] Keep the Worker bindings out of the local IM3 browser tests. Check that the production build still uses the Worker. `10820866f`
    - [x] Open the correct student and lesson from each gradebook score. Check the response panel. `2daf7c2c5`
    - [x] Link the dashboard to the standards heatmap. Open the selected standard in the student record by keyboard or mouse. `05331e2d1`
    - [x] Verify the Business Math development preview. `cc7d74791` passed 65 preview tests on the renamed workspace. All 28 curriculum tests passed on the original layout, the renamed workspace, the IM3 course folder and all four course folders. The tests checked 15 graph paths and 31 PDF redirects. The source PDFs were absent. Check the pages when the files are available. The 17 separate Precalculus test references still need the original app during the copy. Formatting, Business Math lint, type checks and build passed in the isolated checkout.
    - Inventory live references and kept historical references. Use `git mv apps/integrated-math-3 apps/math`.
    - Update workspace scripts, CI, architecture manifest, audit fixtures, and live paths. Change only workspace paths in the lockfile.
    - Keep the JWT auth and existing data paths. Do not change lesson content.
    - Done when `apps/math` builds and `git log --follow` shows pre-move history. Tests verify the live path references.
- [x] Task: T2.2 — Move IM3 curriculum (Green; base S1 Implement — move the IM3 curriculum into its course folder). `96e06e253`
    - Move each curriculum entry to `apps/math/curriculum/im3/`. Add `scripts/lib/course-paths.ts`.
    - Update generators, loaders, and source path strings to use the new location. Keep all other graph values.
    - Done when the path tests pass and cross-course edge generation produces no semantic change.
- [x] Task: T2.3 — Add the course data model (Red then Green; base S4 Contract, S4 Test, S4 Implement — the schema and the registry). Red `3281c2ce6`. Green `5ece6d17c`.
    - Use `MATH_COURSES` keys. Add the `im3` registry entry, course table, canonical CCSS helper, and academic year validation.
    - Add `courseKey` to lessons, variants, and classes. Use indexed course-and-slug lookup. Enrollment reads the class course.
    - Keep competencies course-neutral. Preserve existing records through additive schema changes and verified mappings.
    - Done when tests verify course validation, slug isolation, and preservation of existing student records.
- [x] Task: T2.4 — Scope seeds, reads, and graph (Red then Green; base S4 Implement — the seeds, the read sites, and the graph loader).
    - [x] Seed IM3 lessons and policies. Scope assignments and reads. Red `85146862d`. Green `c61449f05`.
    - [x] Check edits, review cards and shared standard evidence. Red `72490f2ff`. Green `555dd8d5a`.
    - Seed IM3 with `courseKey: "im3"`. Canonicalize CCSS standards, objective IDs, and policy codes.
    - Use course indexes and policies for lessons, enrollment, practice, progress, and queues.
    - Implement `loadMathGraph`, `courseView`, and `objectiveNodeIds` from the existing graph files.
    - Use one graph with course views and shared CCSS evidence. Do not author new graph data.
    - Show canonical CCSS codes in teacher reports and the CCSS notice where the app shows CCSS text.
    - Use AP codes without College Board text for AP graph nodes.
    - Done when seed and handler tests prove course isolation and shared competency evidence without changing the IM3 lesson content.
- [x] Task: T2.5 — Move course pages and navigation (Red then Green; base S5 Contract, S5 Test, S5 Implement — move the course pages).
    - [x] Move course pages. Check navigation, themes and role restrictions. Red `f5ea6435b`. 651 tests passed.
    - Apply the S5 route table with `[course]` segments and `coursePath`. Keep non-course pages and shared API paths.
    - Use JWT server guards and course enrollment checks. Reject unknown keys and unauthorized course access.
    - Show course cards, a teacher course switcher, and the unit label from the registry.
    - Done when tests and a browser check prove the IM3 student and teacher course paths work. Existing progress and attempts remain accessible.
- [x] Task: T2.6 — Add course themes (Green; base S6 Contract, S6 Test, S6 Implement — add the course themes).
    - Add `app/themes/courses.css` and course layout wrappers with `data-course`. Retain IM3 as the default theme.
    - Done when the IM3 course uses its theme and the contrast and layout tests pass.
- [x] Task: T2.7 — Verify the move and update live documents (Green). `f84373a42`
    - [x] Check the [P2 results](./evidence.md#p2-local-checkpoint-on-28-december) against `b5990865a`. Keep the school release separate.
    - [x] Show the Common Core notice with IM1 and IM2 student lesson standards and the shared teacher practice report. Keep one notice on each teacher page. `409b9398a`
    - [x] Resolve the IM2 standard references with existing source nodes. Preserve other courses and all review decisions. `1b954b2c2`
    - [x] Prevent the inventory extractor from overwriting saved curriculum work. Check each supported course in a separate directory. `bf7755b93`
    - Apply base S1 Implement — update the live documents, S1 Verify, and S1 Docs & Doctor.
    - Apply S4 Verify and Docs & Doctor, S5 Verify and Docs & Doctor, and S6 Verify and Docs & Doctor.
    - Update live project documents for the move and JWT auth. Skip README.
    - Verify all P1 pilot tests still pass. Preserve the original lesson content and test coverage.
    - Done when the tests, build, generated check, and doctor pass under the light gate policy. Record the path and baseline evidence.

## Phase P3: Glossary [checkpoint: d1396923f]

- [x] Task: T3.1 — Extend the shared glossary contract (Red then Green).
    - Update `packages/math-content/src/glossary/{helpers.ts,im3.ts,index.ts,types.ts}`.
    - Each term has a short English definition, `zhHans`, and `zhStatus: "unchecked" | "checked"`.
    - Done when lookup tests verify course keys, search, and both review statuses.
- [x] Task: T3.2 — Add the IM3 glossary terms (Green).
    - Use all 76 records from the 708 lines of the original `apps/math/lib/study/glossary.ts`.
    - Preserve each English term. Add a short English definition and a Simplified Chinese term.
    - Mark each Chinese term unchecked. Use the shared source instead of duplicate entries.
    - Done when the source inventory matches the glossary entries and every new Chinese term is unchecked.
- [x] Task: T3.3 — Show glossary terms in lessons (Red then Green).
    - Match terms in actual lesson content. Show the English definition and Chinese term in a popover or inline note.
    - Done when matching tests prove word boundaries and correct course lookup. A student can read the definition and term in a lesson.
- [x] Task: T3.4 — Add the shared glossary page (Green).
    - Add one glossary page for the app with search and a course filter.
    - Done when a student can find an IM3 term by search or course, including its English definition and Chinese term.
- [x] Task: T3.5 — Export glossary review data (Green).
    - Write `glossary-review.csv` or `glossary-review.json` in this track directory. Include English term, Chinese term, and status.
    - Send the file to the PM for a Chinese speaker. The pilot does not wait for review.
    - Done when the file matches the glossary and the PM has its path. P5 adds the Precalculus entries.

## Phase P4: Production backend and live URL (Stage A) [checkpoint: a89e8f5e0]

The [P4 verification](./evidence.md#p4-live-release-verification-on-28-december) covers the first live lesson and score. The [P8 results](./evidence.md#four-live-classes) cover all four classes.

The orchestrator runs all deployment and live smoke commands. Roles write configuration and scripts only.

- [x] Task: T4.1 — Prepare IM3 production configuration and the runbook (Green). `9a6dd4e02`
    - [x] Keep the [original default check](./evidence.md#school-deployment-selection-on-28-december) for the earlier plan only. The new school release checks the named reference, deployment key and regional URL. Stop on a mismatch.
    - [x] Check the production URL and private Worker. Reject public routes. Accept only the approved origin at the Pages site and forward requests through the MATH binding.
    - [x] Document the Sydney deployment, Pages project, custom hostname and recovery steps.
    - Disable `workers.dev` and preview URLs. Reject development and loopback backend configuration.
    - Complete the secret names and deploy procedure in `deploy-runbook.md`.
    - Done when the config validates, the runbook names the target, and the secret list contains names only.
- [x] Task: T4.2 — Create the production backend (orchestrator; Red then Green for seeds). `9a6dd4e02` and `8465972c1`
    - Created `school` in Sydney in `bodangren/integrated-math-3`. Target `reliable-bullfrog-377` explicitly. Leave the original project default unchanged.
    - Check the RSC build markers before the backend deploy. Set the actual production URL in the Worker config before the Worker deploy.
    - [x] The [Sydney release](./evidence.md#sydney-release-on-28-december) has 299 lessons and topics. All 388 current IM3 assignments matched. The account tables were empty after the seed.
    - [x] Check [published practice](./evidence.md#published-practice-on-28-december) in Sydney. All 3,475 phases have content. The 388 assigned IM3 exercises and 88 practice exercises link to the correct phases.
    - [x] The [first synthetic teacher](./evidence.md#first-synthetic-teacher-on-28-december) was the only active account before the rehearsals. The operator removed all three setup settings.
    - Done when production `public:getCurriculum` returns 52 IM3 lessons and the default demo account does not exist.
- [x] Task: T4.3 — Deploy the unified math Worker (orchestrator; Green). `5b63592d4`
    - Use a checked master build at `472fd719` or later.
    - Find the RSC server chunk per D13 in `prod-deploy-pipeline_20261114/spec.md`.
    - Require both fixed markers before a deploy command. Stop if a marker is missing.
    - [x] Deploy `ra-hsmath-app` and bind the Pages site `ra-hsmath`. Verify both alternate addresses return 404. `9a6dd4e02`
    - [x] Cloudflare confirmed the hostname and certificate. Chrome loaded the sign-in form. The alias and release checks passed.
    - [x] The owner completed verification. The custom records had no explicit `hsmath` entry before setup.
    - [x] The four authoritative servers returned `ra-hsmath.pages.dev` for the new alias. The wildcard still points to `www.reading-advantage.com`.
    - [x] The `pages` folder enabled the Pages Router in the generated types. The move to `cloudflare-pages` fixed the type check after the build. `5b63592d4`
    - Done when the custom URL serves the checked release with `workers.dev` and previews off. Record the version and marker result.
- [x] Task: T4.4 — Daniel selected `hsmath.reading-advantage.com` with the existing DNS provider. Use Cloudflare Pages and a private Worker.
    - The [local test](./evidence.md#local-pages-test-on-28-december) verified the design. Register the hostname in Pages before adding its alias. Keep the wildcard, main site, mail and nameservers unchanged.
- [x] Task: T4.4a — Daniel selected an existing domain. No purchase is needed.
- [x] Task: T4.5 — Run the first live smoke test (orchestrator; Green). `da62dcca8`
    - [x] Identify the failed operation without logging input, account values or exceptions. The live Worker reported the iteration limit. Red `925706fd7`, Green `ba3101c50`.
    - [x] Keep the existing 120,000 iterations. Red `b431658f8`. Green `da62dcca8`. Run the existing password operations on the private school backend for sign-in, account creation, changes and resets. Check single and bulk enrollment. Preserve the existing access checks and session requirements.
    - [x] The [live student and teacher views](./evidence.md#live-im3-on-28-december) showed the same practice answers. The teacher saw 7/7 for guided work and 8/8 for independent work. The gradebook showed In Progress.
    - Sign in as a synthetic student. Complete a phase of Lesson 1-1.
    - Reload the lesson. Check the teacher gradebook against the saved result.
    - Done when the student and teacher see the same result after reload on the custom URL. Record the proof in `evidence.md`.

### Local migration for all four courses

- [x] Restore the shared course paths for the isolated IM2 inventory test. The command refused both IM2 and all-course extraction. `a226c1f5d`

The user requested the full migration on 28 December. Prepare and verify all four imports locally in parallel. Retain the earlier apps. Keep the production stages in order.

- [x] Import the IM1, IM2 and AP Precalculus lessons, checkpoints and scoring functions. Test repeated seeds and course access.
- [x] Join the four graph sources. Check course membership, practice links and the student dashboard.
- [x] Connect class reports, assessment forms and optional prerequisite practice. Check course access and feedback.
- [x] Resolve remaining saved submission checks and verify teacher setup on a new installation.
- [x] Check grading, sign-in limits and shared terms for the unified app.
- [x] Link missed IM3 skill questions to the exact prerequisite check and return form.
- [x] Check print copies, teacher guidance and the AP gradebook against the course sources.
- [x] Use the enrolled course for My skills. Keep IM3 examples in IM3. Give teachers the answer keys for the 138 prerequisite sets.
- [x] Restore the IM1 and IM2 practice paths. Keep experimental credit disabled.
- [x] Reduce AP lesson reads and repeat the full class check.
- [x] Remove duplicate activity reads from IM3 lesson loads. Check the timeout with 40 students.
- [x] Repeat an IM3 lesson read once on a server timeout. `9becf602d` Preserve the student identity and all access checks.
- [x] Verify the combined app with synthetic students and teachers. `ff3bcca9a`

- [x] Supply three checked questions for each of the 87 IM3 practice families. Use the exact family key. Save student answers. Show a specific earlier step after a miss. Verify recovery and return. Keep unsupported legacy activity links out of mastery. `76e0076d7`
- [x] Test all 261 questions against separate answer vectors. Verify the student path and server grading with synthetic data. `76e0076d7`
- [x] Prevent input until the browser can save answers. Verify that a change of account stops a submission. `00bcdb5a1`
- [x] Show the teacher recent topic errors, prerequisite checks and corrections. Restrict the data to the authorized student and course. Keep practice separate from grades. `00bcdb5a1`

- [x] Add scored diagnostic steps to all 138 prerequisite sets. Check the prior skill, independent practice and return. Retain paper work for explanations and proofs. Save the results for the student and the authorized teacher. Do not convert diagnostic results into grades or mastery. `6244236cd`

- [x] Show saved answers without submission controls when a learner has completed the target course. Keep the active course available after a change of course. `86483711f`

- [x] Correct the four course guides. Check the AP Precalculus control styles and content. Preserve course selection. `3f77e5d7b`
- [x] Select the linked student’s course for the parent graph. Check access to each course. `75d41cfb8`
- [x] Include an AP Precalculus class in the optional demo seed. Preserve shared users. Keep demo accounts off by default. `5f927b5fc`
- [x] Restore teacher withdrawal and reactivation for the selected class. Preserve saved attempts. Check the scale for the earlier AP teacher ratings. `e98f2ca6f`

- [x] Apply the AP activity history limit within the course. Recheck correction and review after work in another course. `b309f33b1`

- [x] Keep AP teacher ratings separate from percentages and mastery. Check data export and deletion. `f00acae16`
- [x] Check the former AP student lesson, dashboard and teacher review scenarios in the unified app. Retain tests for the current interactions and fix missing behavior. `f191ffaaa` and `370cc21ef`

- [x] Check each AP storage contract for the new course field. Accept existing Topic 1.6 worked rows and the AP label. Reject other labels and extra fields. `488ee2de1` and `0ad986faa`

- [x] Restore access after the teacher links a parent again. Use the same current link for graph and checkpoint access. Check school and user access. Show each available student once if another report is unavailable. `619e66fb9` and `9a35e8fc8`
- [x] Keep due AP reviews visible after 100 earlier Integrated Math reviews. Preserve delivery rules and due dates. `7067048c4`

- [x] Skip ambiguous card identities when reading AP readiness. Keep valid older cards. Never award credit from an invalid record. `9d03a72a2`

- [x] Preserve the return to AP practice after sign-in. Check the lesson and the separate prerequisite page. Keep the IM3 review step after sign-in. Reject unrelated or incomplete return values. `370cc21ef`

### Direct entry and correction in the unified app

- [x] Check the [draft Common Core links](./evidence.md#common-core-evidence-on-28-december) against the unified lesson tasks. Mastery Advantage commits `d999e1a` and `db93f2d` correct the evidence. Keep draft decisions out of student results.

- [x] Add IM3 Lesson 7.4 item 12 and Lesson 9.4 items 13 and 16 as optional scored graphs. Keep the required phases and saved answers. Check the student and teacher records. `dd2ed0d9a`
- [x] Show the latest missed fields for each saved prerequisite step in all four courses. Open the matching question from My skills and prerequisite practice. Keep corrections separate from mastery. `5239f419c`
- [x] Link IM3 standard errors to the matching IM1 and IM2 teacher checks. Show only courses the teacher can open. Preserve the IM3 score and return path. `51bdd0707`
- [x] Open the matching optional check for general checkpoint reviews in IM1 Lessons 5.3 and 14.3 and IM2 Lesson 11.2. Keep unmatched errors on the lesson list. `7e091a5b8`
- [x] Give IM3 optional questions the matching earlier check from their original example. Return to the saved question. Keep the original score. `377a3d3d1`
- [x] Open the published IM1 lessons on the dashboard and My skills. Keep lesson and assignment rules for the other courses. `1beb41e5b`
- [x] Keep fresh IM3 practice available after unrelated work. Use the latest eligible exercise. Stop on an error in that exercise. `e011ff265`
- [x] Keep the AP Precalculus teacher check after successful alternate practice. Show both scores until the student passes the regular Independent check. `3bae8de5d`
- [x] Open IM3 skill practice from My skills. Link recent errors to the exact question. Keep practice results separate from readiness and mastery. `5f7629a11`
- [x] Distinguish a correct first checkpoint from a later correct answer in IM1 and IM2. Show the difference in the teacher view and the private report. Keep the score and dates. `355da65c6`
- [x] Let teachers exclude unresolved mastery concerns from matched MAP Growth results. Recalculate correlations and strand totals for the same students. Keep each decision visible for review. `ae6436444`
- [x] Copy the valid AP Precalculus written grade rows for one student on the current page in one action. Keep the option to copy one response. `f714de455`
- [x] Compare each Common Core strand with the selected point score for the same matched group. Keep range results, missing values and small groups separate. `be69b3c29`
- [x] Check the active IM2 target assignment before returning a student to a checkpoint. Keep optional prerequisite practice open when no assignment is available. `c336c6929`
- [x] After a missed prerequisite, offer the next earlier operation from the graph. Preserve the original task, course access and saved evidence at every step. `ab9ce28a4`
- [x] Show the student's last matching prerequisite check in another accessible course. Match the operation, prompt and answer fields. Keep the original course, date and result separate from credit. `9798ddcf4`
- [x] Match Common Core evidence to graph codes that have the additional mathematics marker (+). Keep levels, dates, standard parts and skill decisions separate. `61f6f0fe4`
- [x] Link the IM1 and IM2 conditional group reviews to the matching denominator exercises. Check each branch after reload and preserve the checkpoint. `72b330d18`
- [x] Connect the IM3 complex factor and polynomial end behavior examples to their earlier checks. Include the matching optional questions. Keep the student on the same exercise after review. `f40c7aa44`
- [x] Keep the AP Precalculus student review for a regular Independent miss after a correct alternate question. Keep the next form, score and later correction separate. `f1aed8578`
- [x] Show the teacher which step to check for the latest unresolved IM1 or IM2 checkpoint. Keep each review tied to the saved result. Remove the suggestion on correction and preserve the export. `413898044`
- [x] Use the IM3 Lesson 1.5 imaginary root check when only the imaginary coefficients are wrong. Keep the original completing the square check for earlier errors. Preserve each saved exercise and its score. `bcc329c84`
- [x] Limit simultaneous AP Precalculus teacher queries for large rosters. Keep every student in order. Retain the roster check and all pages of pending responses. `14d249d29`
- [x] Enable the teacher strand and Common Core filters when the page can apply the first selection. Check the visible attempts and the export after reload. `9dff7f41a`
- [x] Enable **Mark Complete** and **Skip** when the page can save the click. Verify the first action on three lessons. `152aab05a`
- [x] Compare plotted points with table values and vertical asymptotes in Guided practice. Keep server grading separate. `3bd1ad0ae`
- [x] Check the student’s period, midline and amplitude during Guided practice. Accept landmarks in any order. Verify six saved scores. `3bd1ad0ae`
- [x] Retain the course on dashboard returns from My skills, practice and IM3 lessons. Check one student in four courses. `805b9e2c0`
- [x] Show the correct module or unit in each teacher report. Use the IM3 title list only in IM3. `c69849e7b`
- [x] Ask for both standard deviations on paper in IM3 Lesson 8.3. Offer a separate scored population question. Keep all four saved answer fields. `961e893cd`
- [x] Restore the latest IM3 miss by student, skill and question after 24 other attempts. A later correction takes precedence. `d7c34a8f8`
- [x] Link the IM2 Lesson 10.6 coefficient error to signed addition. Check all 15 matched IM1 and IM2 checkpoint returns. `7a6312520`
- [x] Keep the original IM3 question open during reference angle practice. Check the three saved questions before and after correction. `c7daee7ce`
- [x] Link all five teacher exports to the private report. Name each review section. Keep student details out of the address. `ad3e0f5a9`
- [x] Wait for the temporary key control before showing export rows. Test the first edit and check each prefix in Chrome. `cdeb21ac5`
- [x] Open a blank MAP Growth comparison in another tab. Check that each tab clears only its own entries. `c5f6b4580`
- [x] Match the teacher report overview to candidate `839f814`. Check all 385 IM3 assignments and 139 prerequisite links. `c5f6b4580`
- [x] Keep the latest result for each prerequisite step after 24 newer attempts. Separate the graded checkpoint from optional practice. `afd9d3973`
- [x] Keep the current course on teacher reports. Link scores to their course checks. Verify all 120 IM1 and IM2 reviews without changing scores. `c6dad5ca6`

- [x] Keep the IM3 strand and standard when a teacher opens earlier or recent work. Check a correction and its first attempt across pages. `22c90c0fd`
- [x] Read long IM1 and IM2 checkpoint histories in batches. Preserve the sequence across batches. Reject incomplete or inconsistent records. `650bea0b8`
- [x] Prevent an older AP Precalculus practice result from appearing current in the offline report if the latest result cannot be verified. Keep valid history visible. `1443daba4` See [teacher exports](./evidence.md#teacher-exports-across-pages-on-28-december).

- [x] Guide students to the first unconfirmed step in each practice set. If both earlier steps are correct, help the student edit the missed answer. Keep review optional. `901fd5b24`
- [x] Show when the app saved each practice answer. Let an active student try the question again with blank fields. Keep past answers and scores. `901fd5b24`
- [x] Show the latest missed IM3 answer in recent history when a student returns to that question. Exclude other questions and corrected attempts. `66be56748` See the [local Chrome checks](./evidence.md#one-student-in-four-courses-on-28-december).

- [x] Add the IM3 Lesson 9.2 reference angle prerequisite for the full two-part task. Separate an angle error from a sign error. Keep direct attempts open. `fb8648b04`
- [x] Remove the duplicate main region from prerequisite practice. Check the return to the selected example. `fb8648b04`
- [x] Offer the matching practice after a specific IM1 or IM2 checkpoint error. Prevent input before the page can read it. Verify the saved question, new question and original checkpoint. `93d821334`
- [x] Offer a [saved check](./evidence.md#saved-practice-after-a-retry-on-28-december) after a missed optional retry in the same course. Preserve the original work and exclude unrelated steps. `251d6b14e`
- [x] Give students a direct route to the target for all 138 sets. Link a missed step to its own example and the independent check. Restore the correct lesson or question. Keep all stages optional. `ac15e659b`
- [x] Show a teacher the recent steps that still need review. Link each step to the correct course key. Keep corrections in the history. `8746b3908`
- [x] Keep the practice destination after sign-in. Check the target and the course before showing it. `e94348e51`
- [x] Connect scored errors to relevant practice in the four courses. Do not infer mastery or a missing prerequisite from a single error. `398c48606` `ad42c6540` `b4efb453c`
- [x] Connect each supported checkpoint standard to the teacher review for that standard. Keep unmapped codes visible. `3b77ad526`
- [x] Show saved AP skill checks in completed courses without offering a submission the server will reject. `2e6b1575a`
- [x] In teacher review, distinguish a guided response from an independent checkpoint score. `a6d909286`
- [x] Show the IM3 lesson help form only when the student can use it. Check the assignment without calling a model. `d26451352`
- [x] Keep the exact IM3 question if the session ends before the page loads. Check access before linking the student to an earlier IM2 lesson. `ae203765b`

- [x] Give teachers access to the offline standards and MAP Growth report. Test the role and the download before release. Keep the report out of public assets. `70d0a2941` `d4c364030`
- [x] Merge the 16 remote commits through `aabd3e6b7` with the unified app. Daniel approved this local merge only. All 266 checks passed. Wait for track closeout before the push. `151859144`
- [x] Check IM3 access on every Study Hub request. Keep each retry with the original student. Use separate labels for polynomial degree and angle measure. `9c15ed31f` `0f77d853a` `0adc230e8` `a4b08866e`
- [x] Prevent the first click from failing while IM3 study controls load. Verify immediate use in Chrome. `822d7a301` `b7ea1b019`
- [x] Show dated IM1 and IM2 checkpoint attempts for one authorized student. Keep follow-up answers separate. Export anonymous rows to the offline report. Check both courses in Chrome. `814524176` `48db682e0` `145b5ebf9` `c061abfc5` `105260aae` `e8785efee`
- [x] Cover IM1 and IM2 in the classroom rehearsal. Verify assignment, save, reload and class results locally. See T8.1 for the live checks. `d0746b239` `62562f8c8`

## Phase P5: AP Precalculus import and Stage B deployment [checkpoint: 8bf49fb72]

Start after the Stage A milestone. Use `math-app-course-precalc_20261114` FR-1 through FR-7 for the import.
Keep `apps/pre-calculus` intact. Do not apply its old app removal or cloud cleanup tasks.

- [x] Task: T5.1 — Inventory and import the Precalculus curriculum (Green; import FR-1 and FR-2).
    - [x] Record the local [inventory and mappings](./evidence.md#p5-precalculus-and-stage-b-deployment). Preserve the original app.
    - [x] Copy curriculum to `apps/math/curriculum/precalc/`. Preserve content and the old app. All 192 files match.
    - Add the `precalc` registry entry with `unitLabel: "Unit"` and `graphCourseNodeId: "math.precalc"`.
    - Change the canonical course path and live curriculum readers to the new location.
    - Done when the inventory and path tests prove all lesson content remains available in both locations.
- [x] Task: T5.2 — Merge the Convex schemas (Red then Green).
    - Compare the two schemas and indexes. Reuse shared identity, class, enrollment, and curriculum tables.
    - Preserve existing IM3 fields and rows. Add Precalculus fields or tables only where its behavior requires them.
    - Rehearse additive schema changes on synthetic records. Do not clear the Stage A production data.
    - Done when schema and handler tests preserve IM3 records and support Precalculus records with course isolation.
- [x] Task: T5.3 — Import the Precalculus seeds (Red then Green; import FR-3).
    - Copy seeds into `apps/math/convex/seed/precalc/`. Scope lesson slugs, variants, and policies to `precalc`.
    - Reuse shared canonical CCSS standard rows without overwriting their values. Retain the demo switch from T7.1.
    - Add the seed to the unified seed procedure. Record the source lesson and policy inventory.
    - Done when repeated seeds preserve existing IM3 data and produce the same Precalculus curriculum and policy rows as the source.
- [x] Task: T5.4 — Merge activity and backend functions (Red then Green).
    - Map the exports and callers of both `activities.ts` files and other Precalculus Convex functions.
    - Reuse shared behavior. Preserve course-specific grading, written responses, practice, attempts, progress, and receipt behavior.
    - Use the existing JWT identity and organization checks. Scope curriculum and student operations to the correct course.
    - Done when actual handler tests prove both courses grade and restore their saved results. IM3 functions retain their behavior.
- [x] Task: T5.5 — Import routes, components, graph view, and theme (Red then Green; import FR-4 through FR-6).
    - Add Precalculus course pages under `[course]`. Reuse shared routes and components where their behavior matches.
    - Copy required practice and activity components under the new app. Preserve Precalculus lesson and teacher data paths.
    - Add `precalc` to `GRAPH_SOURCES` and `app/themes/courses.css`. Preserve its dark theme and use local fonts.
    - Done when enrolled students and teachers can open the correct course pages. Course views, practice, and contrast tests pass.
- [x] Task: T5.6 — Port and verify Precalculus tests (Red then Green for sensitive fixes; import FR-7).
    - [x] Verify AP practice, sign-in, the teacher ratings and parent reports. See [the local test results](./evidence.md#practice-after-sign-in-on-28-december).
    - [x] Compare the 39 suites that lacked direct ports. Add five direct ports. Check [the shared tests and retired behavior](./evidence.md#ap-test-mapping-on-28-december). `38470cc2c`
    - [x] Verify the 58 public links, current grade export and the full Topic 1.1 practice sequence with a simulated approval. `a89d5e1c8`
    - [x] Check the school record before a password change. `2dc58bfce`
    - [x] Clear local lesson answers when the learner changes. Check the original learner’s draft, practice returns, dashboard and written history. `4f67731f0` and `e98443385`
    - Copy existing tests to the new app. Adapt paths and real contracts without removing valid behavior assertions.
    - Reconcile stale fixtures against the current Precalculus code. Fix existing failures in the new place.
    - Done when existing Precalculus tests pass in the unified app and all P1 pilot tests still pass.
- [x] Task: T5.7 — Extend the glossary for Precalculus (Red then Green for lookup and lesson matching).
    - Add the existing Precalculus terms and definitions to the shared glossary. Mark all Chinese terms unchecked.
    - Extend the existing glossary page course filter and lesson matching.
    - Update the review file and send its path to the PM.
    - Done when the page and lesson lookup tests work for both courses and the review file matches both term inventories.
- [x] Task: T5.8 — Deploy Stage B on the same URL (orchestrator; Green). [Verified release](./evidence.md#school-release-on-workers-paid) at `da62dcca8`.
    - Verify the Stage A data before schema deployment. Record the recovery procedure and preserve the data during the update.
    - Check the new RSC build markers. Deploy the schema and seed Precalculus in the same production backend.
    - Deploy the unified Worker with the build commit tag on the existing custom domain.
    - Done when both courses load on the same URL and both student and teacher paths preserve the correct records after reload.

## Phase P6: Teacher path [checkpoint: 67f65f818]

Execute T6.1 through T6.6 for IM3 during Stage A. Reuse the same course-aware code for Precalculus.

- [x] Task: T6.1 — Correct the teacher assignment result shape (Green). `26caf0a89` `64bd242c2`
    - Fix `apps/math/app/teacher/[course]/lessons/page.tsx (old IM3 lines 44-72)`.
    - Use the actual `ClassWithLessons[]` result of `convex/teacher/lessonAssignment.ts:60-102`, not `data.classes[0]`.
    - Done when a test uses the real handler shape and the page renders the correct class and lessons.
- [x] Task: T6.2 — Add teacher class creation (Red then Green). `5ece6d17c`
    - Inspect the existing class tables and mutations in `apps/math/convex/`. Reuse a mutation if it exists.
    - Add the required route and teacher interface.
    - Done when a teacher can create a class in the teacher's organization and selected course. Tests verify the organization boundary and unauthorized access rejection.
- [x] Task: T6.3 — Create and enroll student accounts in bulk (Red then Green). `e34ca8133`
    - Reuse the `lib/roster/` CSV parser and `convex/auth.ts` `bulkCreateStudentAccounts` near line 530.
    - Model the route on `apps/bus-math-v2/app/api/users/*`.
    - Accept pasted lines or CSV. Require only a student code or alias, not a real name or email.
    - Create the accounts and enroll them in the selected class in one operation.
    - Done when both input forms create enrolled students who can sign in. Tests verify atomicity, duplicate rejection, and organization scope.
- [x] Task: T6.4 — Add teacher password reset (Red then Green). `e34ca8133` `da62dcca8`
    - Use `convex/auth.ts` `resetStudentPassword` near line 711. Add the route and interface.
    - Correct the forgot-password page text to describe the actual teacher reset procedure.
    - Done when the teacher can reset an authorized student's password. Tests verify the old password fails and unauthorized resets fail.
- [x] Task: T6.5 — Correct login rate limiting (Red then Green). `10e627f3a`
    - Inspect `apps/math/convex/rateLimits.ts:152-171` and `packages/rate-limiter/src/configs.ts:20-23`.
    - Reset the failed-attempt count on successful sign-in. Set the limit to ten attempts in 15 minutes.
    - Done when tests verify the reset and the limit. A successful sign-in does not consume the next failed-attempt allowance.
- [x] Task: T6.6 — Prove assignment and score delivery (Red then Green). `64bd242c2` `62562f8c8`
    - Use real handler shapes for assignment and grading tests.
    - Assign a lesson to a class. Check the student assignment view and submit an answer.
    - Done when the student sees the assigned lesson and the teacher sees the same saved score. Reject access by an unrelated class.
- [x] Task: T6.7 — Verify the teacher path in both courses (Red then Green; Stage B). `14d249d29` `da62dcca8`
    - Repeat class creation, bulk account creation and enrollment, password reset, assignment, and gradebook tests for `precalc`.
    - Verify the shared login limit and session behavior. Verify teacher assignment against the real Precalculus handler result.
    - Done when both courses use the same teacher and account paths. The class course controls the assignments and gradebook.

The combined Review A+B passed at `e06a1d761`. The Chrome assignment checks passed at `ff3bcca9a`. The [live teacher checks](./evidence.md#live-teacher-checks) passed in all four courses at `da62dcca8`.

## Phase P7: Hardening [checkpoint: f8d79789e]

Complete T7.1 through T7.4 for Stage A. T7.5 closes the remaining Precalculus work in Stage B.

- [x] Task: T7.1 — Make production seeding safe (Red then Green). `10e627f3a` `da62dcca8`
    - Fix `getDemoEnvironment()` in `apps/math/convex/seed.ts` near line 1889 and `convex/seed/seed_demo_env.ts`.
    - Require an explicit environment switch for demo accounts, including `teacher@demo` with the public demo password. The default is off.
    - Add an operator script or internal mutation for the first teacher. Read the password from an environment variable.
    - Done when a test proves `seedAll` creates no demo account by default. Test the explicit demo switch and the operator creation path.
    - The orchestrator executes the operator path during T4.2. Never record a password.
- [x] Task: T7.2 — Remove blocked external font and video dependencies from the unified app (Green). `ff3bcca9a`
    - [x] The unified app passed the local network checks at `ff3bcca9a`. The Business Math session owns the separate font import.
    - Remove the Google Fonts imports in every `apps/*/app/globals.css`.
    - Use local font files in `public/` or a local system font stack with the same look.
    - Inspect `apps/math/components/lesson/VideoPlayer.tsx` and the BM2 video player for `youtube-nocookie` embeds.
    - Hide the embeds or show a link note. Keep the lesson usable without the embed.
    - Inspect other content delivery network scripts, image hosts, and analytics. Record the dependency list in `evidence.md`.
    - Done when the network log has no request to `googleapis.com` or `gstatic.com`. Required pilot content renders without remote video.
- [x] Task: T7.3 — Normalize common Chinese keyboard input (Red then Green). `d2e5187b4`
    - Trace IM3 grading through `packages/activity-components` StepByStepper and `apps/math/lib/`.
    - Update the shared normalizer used by grading. Also fix `apps/integrated-math-2/lib/practice/question.ts:29-45`.
    - Accept full-width digits 0-9, minus, plus, period, slash, and comma. Accept Unicode minus and Chinese comma.
    - Accept `lg` as base-ten logarithm and slanted inequality signs.
    - Done when tests confirm equivalent input grades equally on the actual grading paths. Incorrect answers must still fail.
- [x] Task: T7.4 — Keep AI tutoring off for the pilot (Green). `1b63761b1`
    - Hide the tutor button in `apps/math/components/student/LessonChatbot.tsx` if the lesson role lacks a model or key.
    - Keep the pilot role disabled. Do not expose provider keys to the browser.
    - Done when the lesson renders without the tutor button or configuration error with AI off. No provider request occurs.
- [x] Task: T7.5 — Verify imported Precalculus hardening (Red then Green for seeds and grading). `1b63761b1` `5f927b5fc` `38470cc2c`
    - Verify the imported seeds obey the default demo switch. Check the Precalculus grading paths against the Chinese keyboard cases.
    - Check the imported theme and lesson dependencies for remote fonts, video, analytics, and other blocked services. Verify AI stays off.
    - Done when the seed, grading, and network evidence meets the same conditions as Stage A.

The unified app passed the combined Review A+B at `ff3bcca9a`. Business Math is outside the user scope.
The [school release](./evidence.md#school-release-on-workers-paid) used the checked build for the live classes.

## Phase P8: Class load and data [checkpoint: 367d19c5a]

Complete T8.1 through T8.4 for Stage A. Complete T8.5 through T8.7 after P5.

- [x] Restore the IM3 text fallback for an approved skill with incomplete lesson data. Block links to other courses. `ff3bcca9a`
- [x] Read the ordered course index in batches. `21d84487e` Check next-lesson suggestions under class load.
- [x] Task: T8.1 — Measure class load (Green; orchestrator runs the script). `62562f8c8` `da62dcca8`
    - [x] IM3 passed the live run with 40 students. The 95th percentile was 1,302 ms.
    - [x] Repeat IM1 and IM2 after the assignment failure. Both classes passed on Workers Paid.
    - All [four local classes](./evidence.md#four-local-classes-on-28-december) and [four live classes](./evidence.md#four-live-classes) passed.
    - Write a script in `apps/math/scripts/pilot/` with Node `fetch`. Add no dependency.
    - Use 40 synthetic students on one network. Sign in, answer, and reload on the live URL.
    - Use a Hong Kong route if one exists on this machine. Otherwise run direct. Record the route in `evidence.md`.
    - Use staging for the initial check only if the live URL is not ready. State the target in `evidence.md`.
    - Record p95 save time and any HTTP 429 or provider limit error.
    - Done when the live gradebook shows all 40 saved results and no limit error remains.
- [x] Task: T8.2 — Export and delete a student record (Red then Green). `a0f2a0634`
    - Add an operator export script for one student. Exclude credentials and secrets from the export.
    - Add an operator script or internal mutation to delete the student account and all associated rows.
    - Include profile, credential, enrollments, attempts, progress, queue, spaced repetition system (SRS), and receipts.
    - Done when synthetic data tests prove the export is scoped and deletion leaves no student rows. Other students' rows remain intact.
- [x] Task: T8.3 — Write the [data note](./data-note.md) (Green). `4c6682514`
    - [x] Check the [school data procedure](./evidence.md#school-data-procedure-on-28-december) against the Sydney release. Separate offline MAP Growth entries from the app export and deletion paths.
    - Write the one-page `data-note.md` in this track directory.
    - State the verified Convex region, Cloudflare, stored aliases, answers, scores, retention rule, and deletion procedure.
    - State that AI is off. Do not claim legal compliance.
    - Attribute the school terms to Daniel. Mark terms that Daniel has not supplied as pending.
    - Done when the note contains each required item and distinguishes verified facts from pending school terms.
- [b] Task: T8.3a — Approve the school privacy terms. Done when Daniel supplies the school terms, retention rule, and approval for real records. deferred:daniel
- [x] Task: T8.4 — Teacher-ready live URL (IM3) (orchestrator; Stage A milestone). [Signed check](./evidence.md#live-im3-on-28-december) at `da62dcca8`.
    - Verify the Stage A teacher rehearsal with synthetic data on the checked release. Include class creation, enrollment, assignment, grading, reload, and password reset.
    - Verify the IM3 capacity and data evidence from T8.1 through T8.3.
    - Done when the orchestrator signs the rehearsal checklist and records the teacher-ready IM3 URL and build commit. Report the URL to the PM.
- [x] Task: T8.5 — Verify class capacity for Precalculus (Green; orchestrator runs the script). `14d249d29` `da62dcca8`
    - [x] The teacher and student saw the same grade and feedback on the saved AP response.
    - [x] Verify Workers Paid. Deploy the new Worker and Pages versions. Repeat the IM3 and AP checks. Complete the IM1 and IM2 runs under T8.1.
    - [x] Repeat the [failed runs](./evidence.md#worker-capacity-on-28-december). AP Precalculus passed with 40 students. The separate IM3 check passed.
    - Repeat T8.1 for `precalc` on the live Stage B release. Include a separate IM3 smoke check.
    - Use the Hong Kong route if available. Otherwise record the direct route.
    - Done when the gradebook displays each saved result for the synthetic class with no limit error. Record p95 and route.
- [x] Task: T8.6 — Verify export and deletion on the merged schema (Red then Green). `6244236cd` `f00acae16`
    - Include the imported Precalculus tables and shared records in the export and deletion paths.
    - Update the data note to cover both courses.
    - Done when the synthetic export and deletion tests cover both courses without loss of other students' records.
- [x] Task: T8.7 — Both courses live (orchestrator; Stage B milestone). `da62dcca8`
    - Verify the P5 release, P6 and P7 reviews and checkpoints, and the P8 capacity and data evidence.
    - Run the synthetic teacher and student rehearsal in both courses on the checked release.
    - Done when both course flows pass on the same live URL. Record the build commit and report the URL to the PM.

## Phase P9: Repository and close [checkpoint: fa8d33e7d]

- [x] Task: T9.1 — Stop tracking publisher PDFs (Green). Commit: `434f4929`.
    - Inventory publisher files with `git ls-files "*.pdf"`, including files outside curriculum directories.
    - Search code and tests for references to those paths before removing them from Git.
    - Fix CI dependencies on tracked publisher PDFs or record a justified skip of the affected test.
    - Use `git rm --cached` for the publisher files. Add the applicable pattern to `.gitignore`.
    - Keep the files on disk. Do not rewrite history.
    - Done when the publisher PDFs remain on disk but Git does not track them. CI does not require those tracked paths.
- [x] Task: T9.2 — Compute repository CI cost (Green). `fa8d33e7d`
    - Inspect `.github/workflows` for jobs, matrix dimensions, and triggers.
    - Use `gh run list` for typical runtime. Calculate monthly Actions minutes for the current workload.
    - Record the calculation and applicable free Actions allowance in `evidence.md`.
    - Done when the evidence shows whether private repository CI fits the free allowance.
- [x] Task: T9.2a — Change repository visibility only if the free allowance covers the expected workload. `fa8d33e7d`
    - [x] Keep the repository public. The [busy month estimate](./evidence.md#repository-visibility-on-28-december) exceeds the GitHub Free allowance.
- [x] Task: T9.3 — Rehearse the class on the live URL (orchestrator; Green). `fa8d33e7d`
    - Use a synthetic class in each course. Sign in as the teacher, create a class, create students, and assign a lesson.
    - Sign in as a student. Finish a phase and reload. Verify the gradebook score.
    - Reset a student password as the teacher. Verify the student can sign in with the new password.
    - Check access through the school's Hong Kong VPN when available. Check direct access for home users. Record the devices and networks.
    - [x] The [signed checklist](./evidence.md#signed-class-rehearsal-on-28-december) records the result of each action on the school site at `da62dcca8`.
- [b] Task: T9.3a — Approve the real school class day. Done when Daniel authorizes the class after school privacy and access checks. deferred:daniel
- [x] Task: T9.4 — Prepare whole-track phase acceptance and closeout (Green; orchestrator). `fa8d33e7d`
    - Complete the checkpoint protocol and commit all acceptance inputs.
    - Verify that the deployed code matches the accepted release commit. Record any later record-only commits.
    - Done when the evidence and checkpoint identify the immutable HEAD for whole-track acceptance.

After the P9 checkpoint, run the independent phase acceptance for the whole track against immutable HEAD.
Do not mark acceptance as passed before the role returns its result.
Resolve any blocking finding and repeat acceptance on the new immutable HEAD.
Do not run final acceptance. The light lane does not require it.
After acceptance, closeout archives the track and updates the registry. Retain any human-gated items with their owners.
Record the pulled scope and remaining work for the original base, Precalculus, and deployment tracks. Do not repeat completed work.
The orchestrator follows the closeout sync rule in `AGENTS.md`.

### Closeout on 28 December 2026

The [independent review](./evidence.md#independent-phase-acceptance) passed at `31ee28b72`. The [scope record](./evidence.md#release-scope-for-acceptance) identifies the work for the other tracks. Daniel owns T8.3a and T9.3a. Keep real records out of this pilot until he approves those steps.
