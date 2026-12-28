# Pilot Evidence

Planning base: `9be40b4b`. The PM amendment of 2026-11-26 establishes the unified-app pilot scope.
The [school release](#school-release-on-workers-paid) passed [four class tests](#four-live-classes) with synthetic data. Daniel must approve school terms and real classes. Earlier records describe the status at each check.

## P1: IM3 readiness

See the [23 December results](#p1-results-on-23-december) for the current status. The November records below describe earlier revisions.

### T1.1 decision

Decision: restore the quadratic-formula backend. `convex/seed/seed_lesson_1_6.ts:127,160,193`
seeds three Lesson 1.6 activities with `componentKey: "step-by-step-solver"` and
`problemType: "quadratic-formula"`. Its `buildIm3QuadraticFormulaDraftDocuments` helper
also creates draft activity and practice-variant records with `componentKey: "quadratic-formula"`.
`__tests__/convex/seed/seed-lesson-1-6.test.ts:313-322` verifies those records and their
private generator metadata. The seeded student lesson therefore depends on the quadratic-formula
activity path. The route handlers call `startQuadraticFormulaAttempt`,
`getQuadraticFormulaAttempt`, and `checkQuadraticFormulaDiscriminant`, but the current
`convex/activities.ts` exports none of these functions. The registry also lacks the
`quadratic-formula` registration, while `__tests__/lib/activities/registry.test.ts:94-95`
requires it.

Red test evidence: from `apps/integrated-math-3`, run
`npm test -- --run __tests__/convex/quadratic-formula-registered-functions.test.ts __tests__/lib/activities/registry.test.ts`
through `/home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh`. The command exited 1.
The three Convex export checks failed because each function export was undefined. The registry
check failed because `"quadratic-formula"` was absent. The other 8 checks passed.
The failing-first test commit is `e362e70e`.

#### T1.1 Green result

Branch: restore. Green restored the quadratic-formula backend from `8142bd70^`.

Restored code:

- `convex/activities.ts` exports `getQuadraticFormulaAttempt`, `startQuadraticFormulaAttempt`, and
  `checkQuadraticFormulaDiscriminant`. Each function declares the arguments and the return value
  that the two route handlers call.
- `lib/activities/server-grading.ts` exports `IM3_QF_NODE`, `IM3_QF_DRAFT_MAPPINGS`,
  `IM3_QF_VARIANT_SCHEDULES`, `quadraticFormulaVariantKey`, `quadraticFormulaPublicProps`, and
  `checkServerOwnedQuadraticDiscriminant`. The function `gradeServerOwnedSubmission` now grades a
  quadratic-formula activity from its private generator seed.
- `convex/schema.ts` adds the optional field `allocatedVariantKey` to `activity_submissions`.
- `lib/activities/registry.ts` registers `quadratic-formula` with the shared
  `QuadraticFormulaActivity` component.

The Convex runtime keeps the declared validators private. The helper
`withDeclaredValidators` keeps them on the export, so a test can read the declared contract.

Green command: from `apps/integrated-math-3`, run
`npm test -- --run __tests__/convex/quadratic-formula-registered-functions.test.ts __tests__/lib/activities/registry.test.ts`
through `/home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh`. The command exited 0 with
12 passing checks. The implementation commit is `e74a71b6`.

Seed evidence: the restore branch holds because Lesson 1.6 seeds three activities with
`problemType: "quadratic-formula"` at `convex/seed/seed_lesson_1_6.ts:127,160,193`. The graph node
`math.im3.skill.1.6.use-the-quadratic-formula-to-solve-equations` declares the renderer
`step-by-step-solver` in `curriculum/skill-graph/nodes.json`. The test
`__tests__/curriculum/lesson-1-6-binding-projection.test.ts:30` expects the renderer
`math.im3.renderer.quadratic-formula`.

Typecheck comparison: the baseline log
`measure/runs/openrouter-sdk-ai-layer_20261114/gates/s4/typecheck-integrated-math-3.log` holds 51
diagnostic keys. The new log holds 32 keys, and every key is in a test file. The three runtime
route keys and 16 test keys are fixed. No new key exists.

Gate results: `gates.sh lint green`, `gates.sh test green`, and `gates.sh checks-all green` each
reported `NEWFAIL=0` against the S4 baseline. The gate logs are under
`measure/runs/math-pilot-fastlane_20261126/gates/green/`.

Remaining known failures: Green did not restore the seed helper `upsertIm3QuadraticFormulaDrafts`
and did not restore the server-owned writer branch for quadratic-formula submissions. Both change
seeds or answer grading, so each one needs its own Red then Green pair in task T1.2. Because of
that, the seed creates no `quadratic-formula` activity and no practice-variant records. The tests
`__tests__/convex/quadratic-formula-allocation.test.ts` and
`__tests__/convex/quadratic-formula-server-writer.test.ts` fail on that missing seed data. The
tests `__tests__/lib/activities/server-grading-quadratic-formula.test.ts` build an equation without
the ` = 0` suffix that the production props carry, so two of its three checks fail. Every one of
these failures also exists in the S4 baseline.

### T1.2 classification

The full classification is in `measure/tracks/math-pilot-fastlane_20261126/t12-classification.md`.

The IM3 test suite ran once at HEAD `344e6569b2b468a53e9511eaa6e54424932e321b` through
`/home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh`. The command was
`CI=true npm run test --workspace=apps/integrated-math-3`. The command exited 1. The log is
`measure/runs/math-pilot-fastlane_20261126/gates/p1-classify/test-integrated-math-3.log`. The run
held 36 failed test files and 215 failed tests. The S4 baseline log holds 37 failed test files and
218 failed tests. The key comparison holds 0 new failure keys and 3 fixed keys. The three fixed
keys come from the T1.1 restore commit `e74a71b6`. The run took place from 02:37 UTC to 02:45 UTC,
so the known UTC-day queue session flake did not occur.

The classification holds 36 failing test files. Each file has a failure count, a root cause, and
one class. The classes are pilot-path (18 files, 159 tests), stale-test (15 files, 51 tests), and
non-pilot (3 files, 5 tests). The file holds 8 fix groups. The T1.2a restore fixes 132 failing
tests in 11 files. The stale-test class names the commit that changed each contract.

The IM3 typecheck ran once through `heavy-run.sh`. The command was
`npm run typecheck --workspace=apps/integrated-math-3`. The command exited 1. The log is
`measure/runs/math-pilot-fastlane_20261126/gates/p1-classify/typecheck-integrated-math-3.log`. The
log holds 30 diagnostic lines and 27 unique diagnostic keys. Every key sits in a test file.

The T1.2a role wrote `apps/integrated-math-3/convex/seed/seed_lesson_1_6.ts` at 09:45:20. The
typecheck ran from 09:45:19 to 09:45:34. That write landed inside the run, so the stored log does
not hold the 5 seed helper keys. The clean HEAD set holds 32 keys. The T1.1 Green log at
`measure/runs/math-pilot-fastlane_20261126/gates/green/checks-all/run.n9SmcXfe/typecheck-apps-integrated-math-3.log`
holds the same 32 keys and ran the same committed code.

The S4 baseline log holds 51 keys, and 3 of them sit in runtime route files. No runtime diagnostic
remains at this HEAD. The key comparison holds 0 new keys. The T1.1 restore commit `e74a71b6`
fixed the 3 runtime keys and 16 test keys.

The test log of this role is clean at HEAD. The test run ended at 09:45:18, and the log reports
the seed helper as absent.

T1.2 and T1.3 stay open. This section records no task closure.

### T1.2a

Scope: restore the quadratic-formula seed helper and the server-owned writer branch for IM3.
The phase base is `7732f580c5421ce185ffae035922dc3d8a207e0c`.
The role base is `344e6569b2b468a53e9511eaa6e54424932e321b`.
The committed Red tests are unchanged. The source is `8142bd70^`, the same DRAFT state.

The first targeted command failed with 95 failing tests and 4 passing tests.
The final targeted command passed three files and 99 tests.
The expanded targeted command passed six files and 347 tests.
`npm run validate:seeds --workspace=apps/integrated-math-3` passed with 52 seed files.
The seed file and the other quadratic-formula tests passed.

The full IM3 test suite ran once at HEAD `ab6fd19c` through `heavy-run.sh`.
It exited 1 with 84 failing tests. The S4 baseline holds 218 failing tests.
The key comparison found 0 new failure keys. The gate reported `NEWFAIL=0`.

The implementation commits are `0ffe015b`, `099b0423`, `d8920cca`, `77b59fc1`, and `ab6fd19c`.
Gate logs: lint `run.eOEa79YX`, checks-all `run.gCPeBxmf`, test `run.GrTttyfJ`.
The files changed are `convex/activities.ts`, `convex/seed/seed_lesson_1_6.ts`,
`convex/student.ts`, `convex/student/knowledge_state.ts`,
`lib/activities/server-grading.ts`, and `lib/activities/schemas/index.ts`.
No lesson content was invented. No record was published. T1.2 stays open.

### T1.2c

Scope: G6 stale component tests and the test-only part of G5. No production file changed.
The phase base is `7732f580c5421ce185ffae035922dc3d8a207e0c`.
The role base is `3ea6f7ea6ed288528c7142243a676db09b56284c`.
No Red test applies to this low-risk scope.

The implementation commits are `e603d65c`, `45c5b3ee`, `bc332916`, and `0633453b`.
The targeted command passed with 12 files and 229 tests.
The separate G6 command passed with 9 files and 208 tests.
The separate G5 command passed with 3 files and 21 tests.

The full IM3 test gate ran once through `heavy-run.sh`.
It exited 1 and reported four new failure keys:
`graph-readiness-boundary-consumers.test.ts` (two checks),
`seed/all-lesson-contracts.test.ts` (one check), and
`studentVisualizationMultiModule.test.ts` (one check).
The log is `measure/runs/math-pilot-fastlane_20261126/gates/green/test/run.2LJC9jeG`.

The lint gate exited 1. It reported three pre-existing `no-explicit-any` errors in the
concurrent `convex/activities.ts` change. It also reported two test warnings that this role fixed
in `0633453b`. The log is
`measure/runs/math-pilot-fastlane_20261126/gates/green/lint/run.q4msckNV`.

The checks-all gate exited 1. Format checking found changes in four concurrent production files
and `StepByStepper.test.tsx`. This role fixed the test formatting in `0633453b`.
Typecheck found new `TS2339` keys in the concurrent quadratic-formula server-writer test.
It also found a `TS2790` key in this role's seed fixture test, fixed in `0633453b`.
The build passed. The log is
`measure/runs/math-pilot-fastlane_20261126/gates/green/checks-all/run.y7Sh0J8T`.

T1.2c targeted tests pass. The P1 full-suite gate does not pass. Keep T1.2 open until the four
new full-suite failure keys and the concurrent typecheck and lint failures receive owners.

### T1.4 IM2 CI invocation

The root command `npm run curriculum:check` failed because the script exists only in the IM2 workspace.
The CI step now calls `npm run curriculum:check --workspace=apps/integrated-math-2`.
`node scripts/validate-ci.mjs` exited 0.
`npm run curriculum:check --workspace=apps/integrated-math-2` exited 0 after it checked 96 source lessons and 180 class periods.

### P1 results on 23 December

The isolated checkout used commit `96aa23b87` and the locked packages. Only `apps/integrated-math-3` changed in this phase at the app level. T1.4 changed the root workflow. The IM2 curriculum check passed for 96 lessons and 180 periods.

- **T1.2** All 37 files that failed in the original S4 run passed 1,082 tests. All 36 files in the [later classification](./t12-classification.md) ran. There are no remaining pilot or other failure keys. Commit `d8920cca2` restored the graph checks and the quadratic formula schema. The three suites with four failures in the T1.2c record passed 67 checks. These include all 52 lesson seeds. The current tests use the revised contracts. The earlier results above describe the original failures.
- **Lesson check** The validator treated two practice helpers as separate lessons. The new regression failed for both helpers. Commit `c70c2c099` checks their component keys under their own file names. The validator found 52 lesson identifiers and 52 curriculum directories. Separate local checks rejected a missing component and a helper without a parent. No seed or grading rule changed.
- **T1.3** The clean type check at `cd553e493` found TS2307 in the Worker before the first build. Commit `96aa23b87` declares the generated module. Its export stays unknown until the Worker checks it. The type check passed with no build output or incremental cache. No runtime or test file diagnostic remains.
- **Test limits** Five older tests remain skipped. Two cover algebraic equivalence. Three cover the viewport guard. The parent portal caller check reached its time limit during a concurrent build in `test/run.O839f19V`. The separate run used the same test and time limit. No skip or threshold changed.

The original per-workspace D2 logs are missing from `measure/runs/dependency-refresh_20261121/gates/d2-green`. The summary files lack the required logs and exit records. The move affects file checks in `packages/activity-components` and `packages/math-content`. Resolve this before the move. The P1 comparison uses only the IM3 S4 logs.

## P2: Unified base

### IM3 move checks on 23 December

The [reference list](./im3-move-references.md) records the three Git searches at `52870dccc`. They found 1,239 distinct files. Two more files join separate folder names. No app or curriculum folder moved.

**Stored matches.** The original generator would replace 4,787 saved drafts with 5,559 proposals. The lists share 2,528 endpoint pairs. The proposals omit 2,259 stored pairs and add 3,031. They assign 4,781 existing identifiers to other pairs. They also reuse all 28 identifiers in the [retired rate check](../../../packages/math-content/src/knowledge-space/__tests__/cross-course-rate-cleanup.test.ts). The earlier script did this before any change to the paths.

Commit `32d67fb7e` stops the default command before it writes different links. The existing audit stays intact. The default command exited 1 on this checkout because of the differences. Resolve the graph differences separately. Do not count this as a successful regeneration of the saved file.

Use a new directory to inspect the proposals. Run `node --import tsx scripts/generate-cross-course-edges.ts --review-dir <new-directory>` from the repo root. The review output contains drafts. Compare the source and target identifiers together. A row number cannot identify a match across two runs.

**Path rehearsal.** The review command exited 0 with copies of all four node and edge files. A second copy used `apps/math/curriculum/im3/`. Only two generator paths and 1,570 source references changed. The two proposal files matched byte for byte. The two review reports also matched. This check covers the generator inputs. It does not verify an app move, the student interface or stored credit.

**Practice.** Commit `72b9803d5` checks the course and Module 1 IM3 projections. The previous test requested a retired activity map. The tests now check the direct target against each course's skill nodes. They preserve the separate IM1, IM2 and AP lesson maps. A test fixture with a concept target failed before the change. The script now requires a new projection from the corrected source. It leaves linked teacher evidence intact. The command `node --import tsx scripts/remediate-concept-blueprints.ts --dry-run` checked 23 files. It found no direct concept targets.

**Local checks.** The isolated copy used the existing locked packages. The pre-move checks started at `52870dccc`. Commit `a224ac174` restored the actual path to the archived tool tests. It removed four obsolete lint exceptions. The root format, lint, type check, build and doctor passed. Run lint separately from the script tests. One earlier concurrent run read a temporary test file during its removal.

| Check | Result before the move |
|---|---|
| IM3 tests, type check and build | See [P1](#p1-verification-on-23-december). Only planning and verification documents changed between that build and the start of T2.1. |
| Bundle, repo boundaries and workflow check | All exited 0. The bundle check reported the server rendering file only. |
| Activity components and math content | 316 and 951 tests passed. |
| Script tests | Before the fixes, 100 passed and 30 failed. After the fixes, 134 passed and two failed. Two cases remain marked for later work. Both failures flag a provider setting in the Business Math development guide. |
| Focused script tests | 43 passed across the generator, practice scan and archived tool tests. The practice scan reached 91% line coverage. |
| Audit tests | 187 passed and five failed. The expected workspace and dependency counts and the expected Vitest version differ from the current checkout. |
| Business Math | 3,251 passed and three failed. Check schema expectations and the two rate preview tests separately. |

**IM3 local server.** Both `npm run test:a11y --workspace=apps/integrated-math-3` and `npm run test:e2e --workspace=apps/integrated-math-3` reached the 120 second limit. The installed Convex command rejected `dev --local`. The front end used port 5173. Playwright expected 3000.

Commit `647a80baa` checks the local settings and starts the installed tools. It requires port 3000 and reports an early exit. Playwright sends `SIGTERM` at shutdown. The local check used an anonymous backend. Ports 3000, 3210 and 3211 were free after the run.

**IM3 public pages.** The installed Chrome browser ran the accessibility tests. The Playwright Chromium shell for revision 1255 was absent. A temporary configuration in the isolated app selected the Chrome channel. It kept the other project settings. The command was `../../node_modules/.bin/playwright test --config playwright.local-189.ts --project=chromium e2e/accessibility.spec.ts --retries=0 --reporter=line`.

All three pages first failed the contrast check. The subtitle had a contrast ratio of 3.73 to 1. Two figures on the home page had a ratio of 1.36 to 1. Commit `237f0d7f8` changed the subtitle color in IM3 and the colors of the three course cards. The second run found no critical or serious issues on `/`, `/auth/login` or `/auth/forgot-password`. Seven checks skipped because the run lacked test account settings. The full browser suite and school accounts remain unverified.

**IM3 checks after the server change.** The isolated checkout started at `a224ac174`. It included the IM3 files from the two commits above. Run these commands from the root. All commands exited 0. Each pilot check reported `NEWFAIL=0`.

```bash
export CI=true GATES_WORKSPACES=apps/integrated-math-3
export GATES_IM3_BASE="$PWD/measure/runs/math-pilot-fastlane_20261126/gates/p1-96aa23b87"
bash measure/tracks/math-pilot-fastlane_20261126/gates.sh test green
bash measure/tracks/math-pilot-fastlane_20261126/gates.sh lint green
bash measure/tracks/math-pilot-fastlane_20261126/gates.sh checks-all green
npm run test --workspace=apps/integrated-math-3 -- __tests__/app/layout.test.tsx __tests__/app/page.test.tsx __tests__/a11y __tests__/setup/dev-stack-script.test.ts
```

The logs are under `measure/runs/math-pilot-fastlane_20261126/gates/green/`.

| Run | Result |
|---|---|
| `test/run.FK6jbH8f` | Before the color change, 686 files passed. The suite passed 8,567 tests and skipped five. |
| `lint/run.yzYTIHJq` | Lint passed after the color change. |
| `checks-all/run.EBRX4EQE` | Format, type check and build passed after the color change. |

All 56 focused tests passed after the color change. The root format, lint, type check, build and doctor also passed.

**Next requirement.** The activity component tests, math content tests and Business Math preview use live IM3 paths. The pilot runner requires historical D2 logs for these workspaces. The local records contain only summaries. The original logs were absent from both working trees and Git history. These pre-move results do not replace the D2 logs.

### Standards and course path rehearsal on 23 December

**Standards.** The previous command exited 0 on copies after it reported validation failures for IM1, IM3 and AP Precalculus. It replaced all four standards files and review queues in that copy. The originals did not change. Commit `3abf12d92` checks for existing files before writing any course file. It preserves rejected decisions. The audit alone prints its result. Select a new review directory to save proposals separately.

```sh
node --import tsx scripts/align-standards.ts --all --review-dir <new-directory>
```

The first run exited 1. It identified eleven IM1 records without links. A second check found 332 keyword suggestions for another 40 records. Commit `c8ad2408d` keeps these suggestions in the review queue only. The [51 exceptions](../../tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md#standards-proposals-before-the-app-move-on-23-december) cite the mathematical practice or the two reasons for withholding content credit. The final command exited 0. All four draft graphs passed structural validation. They still require review. The check gives no mastery credit.

- IM1 now uses `seed_standards.ts`. The previous file exported no definitions. All 72 referenced codes now resolve.
- The IM3 validation reads the course generator links. Removing them in the fixture produced the expected error.
- AP Precalculus uses unit and lesson numbers. Topics 1.1 and 1.10 select different standards. The draft inventory already includes standard nodes. The check keeps each existing node once.
- The tests verify that the course files, review queues and saved audit stay intact. The first focused script checks passed 44 tests. The final run with the toolchain tests passed 100 tests. Two tests await implementation. The full script run passed 135 tests. Two checks still flag the Business Math development guide.

**Paths.** The rehearsal used tracked copies from `81c6bd065` and the revised standards script. It used the locked tools. The two directory tests failed before the change and passed on the copies after the change. A temporary course path table selected `apps/math/curriculum/im3`. The check changed 3,902 path occurrences in copied graph files. It kept course identifiers. The Git search excluded only the base story keep list. It still found 5,590 lines in 209 files in the live checkout. The move and the repository path test remain open.

| Script in the isolated copies | Result |
|---|---|
| `generate-cross-course-edges.ts --review-dir <new-directory>` | Exit 0. The 5,559 proposed links and the accompanying report matched byte for byte. |
| `align-standards.ts --all --review-dir <new-directory>` | Exit 0 before and after the path change. All four proposals and their queues matched after allowing for the source paths and generation times. The two review reports matched. |
| `remediate-concept-blueprints.ts --dry-run` | Exit 0. Both scans found 23 files and zero direct concept targets. |
| `generate-course-edges.ts` | Exit 1. Both copies reported the same 400 missing IM1 alignments. This command stopped at IM1. |
| `validate-skill-inventory.ts` | Exit 1. Both copies retained the six rejected IM1 source records. The other three inventories passed. |
| `extract-skill-inventory.ts --all` | Exit 1. The legacy reader refuses to replace the reviewed IM2 inventory. |

These tests used temporary fixtures. The application and the course folders remain in place. The missing D2 comparisons still prevent the shared workspace changes.

### Signed-in IM3 checks on 23 December

**Local setup.** The first sign-in failed with an unavailable authentication service. Commit `10820866f` uses Node for the explicit `im3-local` development server. The build still uses the Worker. The tests reject cloud settings. The isolated database used the existing demonstration accounts, 52 lessons, 62 standards and 97 lesson links. It contained no school records.

The run used two terminals in `apps/integrated-math-3`. The first terminal ran `CI=true npm run dev:stack`. The second terminal used the local seed and the installed Chrome browser. The expected Chromium executable was absent. The temporary configuration used the running local server. It disabled traces and screenshots. The account values stayed in memory.

```sh
../../node_modules/.bin/convex run seed:seedAll '{}'
../../node_modules/.bin/playwright test --config playwright.local-190.ts --project=chromium e2e/accessibility.spec.ts e2e/teacher-flow.spec.ts --grep='Accessibility|FR5.drilldown' --max-failures=1 --retries=0 --reporter=line
```

**Browser results.** All 12 checks passed. Each role used the sign-in form. The tests checked the destination and the page content before each scan. The ten automated scans found zero critical, serious, moderate or minor violations. The pages included three public pages, four student pages and three teacher pages. See [the browser tests](../../../apps/math/e2e/accessibility.spec.ts).

- `bf39979b0` corrects the heading order, lesson navigation labels, main landmark and contrast. The student opened the dashboard, practice, study and Lesson 1.1.
- `2daf7c2c5` passes the lesson identifier to the student report. The teacher selected a Unit 5 gradebook cell. The test checked the student name, lesson title and response panel together.
- `05331e2d1` links the dashboard to the heatmap. Pressing Enter originally left the teacher on the heatmap. A direct link now opens the selected student and brings the target standard into view. Component tests check both missing and recorded scores, the tablet touch area and sorting.

**Local checks.** All 188 focused tests passed in 22 files. The selected pages and components had 92.92% line coverage. The full IM3 run passed 8,570 tests in 687 files. Five tests skipped. The gradebook and heatmap tests do not grant credit.

The pilot runner used `GATES_WORKSPACES=apps/integrated-math-3` and the IM3 baseline `p1-96aa23b87`. All three commands exited 0 and reported `NEWFAIL=0`. The local logs are under `measure/runs/math-pilot-fastlane_20261126/gates/green/`.

| Command from the repository root | Local run |
|---|---|
| `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh lint green` | `lint/run.POVgefzB` |
| `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh checks-all green` | `checks-all/run.3LrcTUGk` |
| `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh test green` | `test/run.MpdefrN9` |

One root lint run overlapped the tests that create temporary lint fixtures. Lint tried to read removed files. The separate root runs of `format:check`, `lint`, `typecheck`, `build` and `doctor` all passed. Keep these runs separate. No dependencies changed in the active workspace. School sign-in and the deployed Worker still require verification. The D2 requirement remains open.

## P3: Glossary

The [review sheet](./glossary-review.csv) from `d2e5187b4` contains 1,236 unchecked Chinese translations. The four course totals are 408, 367, 228 and 233. Give the sheet to a Chinese reader before changing the review status.

## P4: Stage A deployment

See the [Sydney release](#sydney-release-on-28-december), [live IM3 checks](#live-im3-on-28-december) and [current versions](#school-release-on-workers-paid).

## P5: Precalculus and Stage B deployment

The local import keeps the original AP Precalculus app. The check compared all 192 tracked curriculum files. All files match. The nine lesson diagrams also match. The shared glossary includes 233 AP entries. The language review remains open.

| Original path under `apps/pre-calculus/` | Destination under `apps/math/` | Local check |
| --- | --- | --- |
| `curriculum/` | `curriculum/precalc/` | 58 lessons in four units. The course path reader uses the new folder. |
| `convex/seed/` | `convex/seed/precalc/` and the shared demo seed | 58 lesson seeds, 406 phases, 56 standards, 109 lesson links, 36 policies, 41 variants and 112 transfer checks. |
| `convex/schema.ts` | `convex/schema.ts` | 36 table names match. Login attempts use `login_attempts`. Problem families use `practice_variants`. AP shared steps use `precalcSharedSteps`. |
| `convex/activities.ts` and course functions | `convex/precalc/` | All 142 activity exports remain. Shared modules handle accounts, classes, permissions and teacher reports. |
| `components/` and `lib/` | `components/precalc/` and `lib/precalc/` | 49 AP components and 88 library modules. The common app provides the shell, theme, sign-in and server helpers. |
| `app/api/` | `app/api/precalc/` and shared routes | 41 AP routes and five shared account routes. Teachers enroll students. There is no public registration. |
| `__tests__/` | `__tests__/precalc/` and shared test folders | 330 of 367 test files keep their relative path under `precalc/`. See [the other 37 suites](#ap-test-mapping-on-28-december). |

The AP practice page is `/student/precalc/practice`. The AP teacher review page is `/teacher/precalc/review`. A lesson uses `/student/precalc/lesson/[slug]`. The class, grades, competency detail and parent pages use shared controls. The original curriculum contains historical source paths. The unified app uses its own copy at runtime.

The tests in `__tests__/convex/precalc/import.test.ts` check repeated seeds and course isolation. The [live check](#school-release-on-workers-paid) verified the common school address and the earlier IM3 records.

## P6: Teacher path

The independent combined Review A+B at `e06a1d761` found no blocker. It checked class ownership, enrollment, password reset, sign-in limits, course selection, roster filters and score delivery. The reviewer identified the teacher button as a remaining rehearsal step.

On 28 December, Chrome used a local synthetic teacher at `ff3bcca9a`. The teacher created four new classes through the class endpoint. The assignment pages listed 93 IM1 lessons, 96 IM2 lessons, 52 IM3 lessons and 58 AP topics. Chrome selected Assign for the first lesson of each class. All four pages showed Unassign for that lesson after reload. The selected class stayed the same. See [the score checks](#ordered-lessons-and-teacher-scores-on-28-december). The [live teacher checks](#live-teacher-checks) cover the school release.

## P7: Hardening

The independent combined Review A+B passed for the unified app at `ff3bcca9a`. The demo switch defaults to off. The first teacher needs an empty school database. Keep the tutor key and model unset for the pilot. The 24 focused suites passed all 825 tests. They covered seeding, assignment, enrollment, sign-in, reset, video, the tutor and keyboard input. The AP tests checked full-width input on replay and in teacher review. The suite overlaps with the dashboard checks. Do not add the totals.

Chrome used the anonymous local server at `http://localhost:3000`. Chrome blocked external page requests. A student opened each course dashboard, first lesson and practice page. All 12 pages returned HTTP 200. None loaded a remote video frame. The student run made 2,714 local requests. The teacher run made 1,981. Neither run requested an external host. This includes Google Fonts, video, analytics and external scripts. This sample does not cover every lesson or the school network. Business Math has a separate font import. The user assigned that app to another session.

**P7 release check.** P7 follows `67f65f818`. The 12-page network sample above used Chrome locally. The [school release](#school-release-on-workers-paid) used the same components. The later [AP seed tests](#ap-test-mapping-on-28-december) include the optional class at `5f927b5fc`. The [first teacher check](#first-synthetic-teacher-on-28-december) verified that setup was off after use. The school runs the password operations on the private backend at `da62dcca8`. The [live teacher checks](#live-teacher-checks) passed after that change. The [workspace results](#p4-live-release-verification-on-28-december) cover these changes. The operator enabled no model or demo accounts.

## P8: Class load and data

See the [first IM3 milestone](#live-im3-on-28-december), [class tests](#four-live-classes), [record tests](#student-data-and-ap-class-follow-up-on-28-december) and [data procedure](#school-data-procedure-on-28-december).

## P9: Repository and release

### T9.1 Publisher PDF tracking

Green-only phase base: `7732f580c5421ce185ffae035922dc3d8a207e0c`. Role base: `7732f580c5421ce185ffae035922dc3d8a207e0c`. No Red commit applies to T1.4 or T9.1.

The inventory held 147 tracked PDFs. Git removed 33 publisher PDFs from tracking. Git kept 114 runtime PDFs.
The exact-path search found provenance references in curriculum graph data. It found no build or validation script that opens a publisher PDF.
The AP Precalculus source-inventory test checked three local Passwater PDFs. It now skips that check when any source PDF is absent.
The root `.gitignore` rule `/apps/*/curriculum/**/*.pdf` covers each removed publisher PDF. It does not cover runtime PDFs under `public/`.

Removed publisher PDFs (33):

- `apps/integrated-math-1/curriculum/reveal-math-2020-integrated-i.pdf`
- `apps/integrated-math-2/curriculum/Module 1 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 10-1 to 10-4 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 10-5 to 10-7 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 11 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 12-1 to 12-4 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 12-15 to 12-10 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 13 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 2 PRoblem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 3 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 4 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 5 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 6-1 to 6-5 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 6-6 to 6-9 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 7 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 8-1 to 8-4 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 8-5 to 8-7 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 9-1 to 9-2 Problem Types.pdf`
- `apps/integrated-math-2/curriculum/Module 9-3 to 9-8 Problem Types.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-1.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-2.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-3.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-4.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-5.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-6.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-7.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-8.pdf`
- `apps/integrated-math-3/curriculum/IM3-reveal-module-9.pdf`
- `apps/pre-calculus/curriculum/APPC  Unit 1 Passwater.pdf`
- `apps/pre-calculus/curriculum/APPC  Unit 2 Passwater.pdf`
- `apps/pre-calculus/curriculum/APPC  Unit 3 Passwater.pdf`
- `apps/pre-calculus/curriculum/source/originals/ap-precalculus-ced-clarification-and-guidance.pdf`
- `apps/pre-calculus/curriculum/source/originals/ap-precalculus-course-and-exam-description.pdf`

Kept runtime PDFs (114):

BM2 public PDFs (18): `apps/bus-math-v2/lib/server/lesson-assets.ts` imports these files into the server bundle. `apps/bus-math-v2/app/api/pdfs/[pdfName]/route.ts` serves them to signed-in users.

- `apps/bus-math-v2/public/pdfs/capstone_business_plan_guide.pdf`
- `apps/bus-math-v2/public/pdfs/capstone_model_tour_checklist.pdf`
- `apps/bus-math-v2/public/pdfs/capstone_pitch_rubric.pdf`
- `apps/bus-math-v2/public/pdfs/unit_01_foundational_build_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_01_polish_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_01_presentation_rubric.pdf`
- `apps/bus-math-v2/public/pdfs/unit_05_foundation_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_05_polish_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_05_presentation_rubric.pdf`
- `apps/bus-math-v2/public/pdfs/unit_06_foundation_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_06_polish_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_06_presentation_rubric.pdf`
- `apps/bus-math-v2/public/pdfs/unit_07_foundation_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_07_polish_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_07_presentation_rubric.pdf`
- `apps/bus-math-v2/public/pdfs/unit_08_foundation_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_08_polish_guide.pdf`
- `apps/bus-math-v2/public/pdfs/unit_08_presentation_rubric.pdf`

IM2 worksheet PDFs (96): `apps/integrated-math-2/app/student/lessons/[slug]/page.tsx` links each lesson to its worksheet. `apps/integrated-math-2/__tests__/curriculum/curriculum-depth.test.ts` requires each worksheet.

- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0101_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0102_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0103_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0104_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0105_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0106_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0107_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0201_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0202_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0203_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0204_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0205_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0206_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0301_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0302_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0303_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0304_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0305_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0306_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0401_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0402_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0403_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0404_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0405_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0406_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0407_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0408_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0501_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0502_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0503_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0504_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0505_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0506_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0507_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0508_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0601_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0602_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0603_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0604_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0605_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0606_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0607_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0608_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0609_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0701_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0702_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0703_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0704_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0705_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0706_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0707_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0708_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0801_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0802_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0803_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0804_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0805_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0806_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0807_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0901_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0902_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0903_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0904_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0905_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0906_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0907_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0908_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_0909_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1001_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1002_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1003_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1004_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1005_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1006_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1007_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1101_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1102_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1103_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1104_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1105_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1106_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1107_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1201_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1202_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1203_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1204_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1205_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1206_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1207_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1208_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1209_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1301_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1302_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1303_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1304_practice.pdf`
- `apps/integrated-math-2/public/curriculum/worksheets/Int2_1305_practice.pdf`

Verification after `git rm --cached`:

- `git ls-files "*.pdf"` returned 114 paths.
- All 147 inventory paths existed on disk.
- None of the 33 removed paths remained tracked.
- `git check-ignore -v` matched the new root rule for root-level and nested curriculum PDFs.
- The targeted AP Precalculus source-inventory test passed 4 tests.

The scripts suite ran because T9.1 changes a test. It exited 1 with 27 pre-existing failures in two files. `vinext-oxc-gates-script.test.ts` expects an archived gates script. `remediate-concept-blueprints.test.ts` expects an IM3 activity-map file absent at the phase base.

Record PDF tracking and CI checks, CI minutes, and the visibility decision.
Record the signed synthetic rehearsal checklist, the release URL, and the acceptance result.
Record Daniel's real class decision separately.
Record the pulled scope and remaining work for the original set and deployment tracks.

## Gate logs and checkpoints

### P1 verification on 23 December

Use the [plan](./plan.md) for the task and checkpoint commits. The phase base was `7732f580`. The verification used `96aa23b87`. Run the commands from the repo root. Set `CI=true` and `GATES_WORKSPACES=apps/integrated-math-3`. The runner removes the duplicate entry. This avoids an empty array error in Bash 3.2.

The comparison used `measure/runs/openrouter-sdk-ai-layer_20261114/gates/s4`. The local run directories below start at `measure/runs/math-pilot-fastlane_20261126/gates/green/`. All three commands reported `NEWFAIL=0`. Each underlying command exited 0.

| Command | Run | Result |
|---|---|---|
| `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh lint green` | `lint/run.iwK4GDmF` | Lint passed. |
| `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh checks-all green` | `checks-all/run.ewCFdZF4` | Format, type check and build passed. |
| `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh test green` | `test/run.l3yf5glQ` | 686 files passed. 8,565 tests passed. Five tests were skipped. |

Set `GATES_IM3_BASE=measure/runs/math-pilot-fastlane_20261126/gates/p1-96aa23b87` for later comparisons. The directory holds the two accepted logs and both exit files. Keep the original workspace key after the move.

The following checks also exited 0.

- `npm run doctor` and `node scripts/architecture/generate-architecture-reports.mjs --check`
- `node scripts/validate-ci.mjs` and `npm run curriculum:check --workspace=apps/integrated-math-2`
- `npm run validate:seeds --workspace=apps/integrated-math-3` and 80 focused tests across six files
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build` and `CI=true npm run test`. The package tests needed access to the local pipe for the generator.

Generated path changes stayed in the isolated checkout. No production data or service changed.

### Unified workspace on 28 December

Task T2.1 moved 2,198 tracked files into `apps/math`. The Worker name and stored course keys did not change. The lockfile changed only for the six workspace references. The Business Math session changed its own preview in `cc7d74791`.

The original D2 logs remain unavailable. A separate checkout of `db7b4bb30` used `npm ci --offline --no-audit --no-fund` and the original lockfile. It repeated lint, type checks, builds and tests in `packages/activity-components`, `packages/math-content`, `packages/knowledge-space-core`, `packages/knowledge-space-practice` and `packages/practice-core`. The gate logs are under `/tmp/hs-review.HYJ8fm/d2-unified/measure/runs/dependency-refresh_20261121/gates/d2-green`. These are repeat runs. They do not replace the missing records in Git. The original code failed two math content tests. Both passed with all 973 tests at `6a0c469a5`. The first D2 core run hit local pipe and time limits. Do not accept a current failure from those results.

The move checks used an isolated locked installation in `/tmp/hs-review.HYJ8fm/unified`. The pilot used the P1 IM3 comparison and the five packages above. The gate directories are under `measure/runs/math-pilot-fastlane_20261126/gates/green` there.

- `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh lint green` passed in `lint/run.NcA6loUG`.
- `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh checks-all green` passed in `checks-all/run.i0671tpX`. The root lint, type checks and build passed.
- The first test run stopped because of memory pressure. The next run used `VITEST_MAX_WORKERS=2` and the original time limits. In `test/run.CzWiz9Xk`, 10,421 app tests passed. Five existing tests stayed skipped. One test still looked up the archived accessibility findings at the old app path. The updated test checks all 12 file references in the moved workspace. All 58 tests in the four affected suites passed on repeat. The final format, app lint, app type and doctor checks passed.
- All 193 dependency audit tests, 63 architecture checks, 19 graph script tests and two workspace checks passed. The audit keeps the June counts separate from the D2 workspace inventory.
- The root TypeScript project lists one script. A separate route scan used all 301 tracked page and route files. All 314 generated paths resolve. The architecture generator verified all five manifest reports.

### Course folder on 28 December

Task T2.2 moved 880 files to `apps/math/curriculum/im3`. All 43 graph JSON files matched the prior revision after the source path substitution. The trial generation produced the same 10,196 proposed links. It did not change approved links.

The locked checkout used the P1 baseline and the repeated D2 logs for `packages/math-content`. Lint passed in `lint/run.TjrCQhLE`. Formatting, type checks and builds passed in `checks-all/run.hiJ0qG24`. The doctor and seed validator passed. All 52 lessons have source folders. All 26 script checks and 973 content tests passed. The first curriculum run exposed an old folder lookup for Lesson 3.5. After the path correction, 712 tests passed in 75 files. The logs are under `/tmp/hs-review.HYJ8fm/live22*`.

The inventory validator flagged six inactive IM1 records without a source. The reviews rejected those records. Keep them out of practice and credit. Resolve the historical record rule before using the validator to approve a graph release.

### Course model on 28 December

T2.3 uses the four course keys from the shared math package. The IM3 seed registers IM3 only. The teacher must choose an active course and supply consecutive school years. A repeat seed preserves a disabled course. Only IM3 reads a lesson or class without a course key. Leave the columns optional until the existing records have a verified course.

The Red tests at `3281c2ce6` found missing modules and nine failures. All 101 checks in nine suites passed after the change. The macOS shell rejected an empty list of extra workspaces. The repeat named `apps/math` explicitly. The runner removes the duplicate. The lint and combined checks passed in `lint/run.laotmrqs` and `checks-all/run.SsmsVb3O` under the same isolated pilot directory.

### Course reads and seed records on 28 December

T2.4 Red `85146862d` found 81 failures and a missing graph helper. The public catalog returned IM3 lessons for IM2. Teacher previews, assignment lists and student dashboards also needed course checks. Repeating an IM3 seed with matching keys from another course could hide 88 practice entries. The new lookups use the course with the slug or variant key. Existing IM3 records keep their IDs.

The shared standard seed expands the six legacy number codes in place. It stops on a duplicate. Each of the 62 seeded standards now has a policy. Of the 14 additions, six use essential priority, one uses supporting priority and seven use extension priority. Check those priorities with the course team before launch. They do not establish mastery.

The isolated app passed 569 focused checks and 1,262 seed and grading checks. The suites overlap. Formatting, lint, type checks and the build passed. See `t24green-*.log`, `t24seeds.log` and `t24checks.log` in `/tmp/hs-review.HYJ8fm`. The graph loader currently includes IM3 data. The four-course release remains open.

Red `72490f2ff` found that an assignment could refer to a class in another course. Teacher edits now check the course. A lesson link can establish the source of a graded activity. A review card with a shared key cannot identify a single course. The queue omits that card. The knowledge state uses the same dated score for exact matches to a Common Core code. It gives no extra credit for related skills.

The first run found that the number of database reads changed with the card list. The corrected version reads the catalogs in batches. All 897 tests in 24 suites passed. See `green381b.log`, `lint/run.FqoLhr01` and `checks-all/run.9fQEogDx` in the isolated pilot checkout. The build and type checks passed.

### Course routes on 28 December

Red `f5ea6435b` found a missing route helper and a wrong navigation link. The shared dashboard accepts a class filter. Only the course pages accept the course path parameter. The teacher layout uses the Common Core notice from the released graph. All 651 tests passed in 44 suites. Formatting, lint, type checks and build passed in `lint/run.f043IAPq` and `checks-all/run.RVtfpx7R`.

The isolated anonymous database loaded 52 IM3 lessons, 97 standard links and 62 policies. The older practice item seed reported 87 skips. Check each reason before counting those items. Chrome returned status 200 for the home page, sign-in and IM3 curriculum.

### Four courses in one local app on 28 December

Red `f9f6f2258` exposed three missing course sources. The unified seed now loads 93 IM1 lessons, 96 IM2 lessons, 52 IM3 lessons and 58 AP Precalculus topics. The old source apps remain intact. The source comparison found existing whitespace in 47 files. Each file matches its source byte for byte.

A local anonymous Convex database held all four courses at once. Chrome opened each course from one student account. It counted all 299 public lessons. IM1 and IM2 used the same slug for different lessons. Both checkpoints returned a correct score and stayed complete after reload. Chrome also opened the IM3 skills page, AP practice, two teacher checkpoint reports, the IM3 standards report and AP teacher review. These checks used synthetic data. The standards report needed a separate synthetic score. The default demo creates progress only. A later run reached the sign-in limit. Repeat the gradebook check after the limit expires.

The AP file has 59 topic nodes. Topic 1.15 is a review placeholder. Four topic nodes lacked their container links. The app uses the existing course, unit and lesson metadata for missing containment. This gives the AP view 59 topics and 87 non-rejected skills. It adds no prerequisite or mastery credit. The IM1 source gives eight lessons a mathematical practice indicator without a content standard.

IM3 has 385 existing independent questions for 126 skills. Three new questions for each of the remaining 105 skills bring the total to 700 questions for 231 skills. All 1,425 new answer fields matched separate solution vectors. The new practice saves attempt history. It does not set grades or mastery. The 87 generic families skipped by the old seed are separate. Of these, 59 have ambiguous mappings. The other 28 lack an eligible activity with a recorded standard. Do not assign them based on a component name alone.

The isolated checkout passed 516 tests in 29 suites and 88 checks in eight suites. The suites overlap. The checks include a replay of 189 IM1 and IM2 checkpoints and 112 AP transfer links. The app and both changed packages passed formatting, lint, type checks and builds. See `lint/run.zCanj06S` and `checks-all/run.0nrvSCP3`. The app shell reference run used the same locked D2 copy. The curriculum scripts passed 24 tests. The math content package passed 973 tests. The app shell passed 23 tests. See `all382.log`, `ap382.log` and `pack382*.log` under `/tmp/hs-review.HYJ8fm`.

### Reports and prerequisite practice on 28 December

Red `bb403493b` exposed lost class filters, missing assessments and absent review paths. IM1 and IM2 have 18 assessment blocks, 189 main questions, 189 retake questions and 120 standards with three checks each. Teacher previews return to the selected class. The checkpoint date records the latest attempt in that course.

The four catalogs link to optional practice in 92 lessons. All 138 prerequisite pairs have a check, an example, an independent question and a return question. Of the 138 pairs, 44 cross courses and 111 have draft status. No draft link decides mastery or blocks progression. The separate Mastery Advantage candidate at `75d1129` passed all 89 tests. Its validator still flags 187 standard links for review.

The IM3 saved answer test used a two-record lookup limit. It now models the four-course index and checks for a fifth record. All 111 replay tests passed. The focused run passed 964 tests across 52 suites and the app shell passed 23 tests. Lint, formatting, type checks and builds passed in `lint/run.TggRUern` and `checks-all/run.iD7H9bcc`. Wrangler measured 3,633.45 KiB compressed before the last formatting change. The account was signed out. No publication occurred. The full run identified separate checks for the brand heading, a submission and the selected quadratic exercise.

### Sign-in and teacher setup on 28 December

Red `acf799af7` showed that the app needed a separate sign-in limit, a reset on success and a first teacher operation. Each Math username has ten attempts per 15 minutes. Success clears attempts through that request. It preserves failures that arrived later. The prior limit still applies to other apps. The first teacher operation requires an empty school database and uses the existing account password functions. The curriculum seed does not call this operation.

The first full run found 89 failures in seven suites. It also passed 10,682 tests and skipped five. The run included the new sign-in boundary test before the implementation. The seven suites now pass in focused runs. The tests use the shared brand, course indexes and complete grading settings for the original IM3 questions. Both the ungraded submission case and grade replay still check their original outcomes. The latest run passed 344 app tests in eight suites and 16 rate limiter tests. Lint, format, types and builds passed. See `lint/run.0nKq82JT` and `checks-all/run.lpy3mGMk`. Repeat the full run on the combined checkout.

### Practice returns and language support on 28 December

All 14 signed-in and public Chrome checks passed after the sign-in change. These checks covered the teacher gradebook, the standards report and contrast in each course. They used the isolated anonymous backend. A later Chrome run opened each of the four prerequisite lists. It submitted a wrong answer on IM3 radicals question 3. The link opened the matching check. The return link opened the original question with empty inputs. Chrome also matched 自变量 to Independent variable and opened the IM1, IM2 and AP teacher assessment pages.

The 105 supplemental IM3 skills match the teacher report by ID. Fifteen have 17 exact prerequisite links for 45 forms. The other 270 forms retain their step feedback. No lesson-level guess assigns a prerequisite. The keyboard comparison covered 3,529 IM3 inputs and 3,463 altered values without new false positives. Earlier saved grades use the original rule.

The original IM3 study file at `0124b38a2^` had 708 lines and 76 records. All 76 remain. The [glossary review file](./glossary-review.csv) has 408 IM1, 367 IM2, 228 IM3 and 233 AP Precalculus entries. The 1,236 translations need review by a fluent reader. All 298 vocabulary sections matched a term.

Red `ca3a5a0f8` had 21 failing tests and a missing glossary module. The corrected app passed 223 focused tests. Math content passed 973 tests. Practice core passed 293 tests. Activity components passed 340 tests. Format, lint, types and builds passed. See `lint/run.HA4bm4PX` and `checks-all/run.2e6asSA8`.

### Unified app and route verification on 28 December

The isolated app at `d2e5187b4` passed all 762 suites. The full run passed 10,817 tests and skipped five existing tests. See `test/run.H4Cx6S7x`. These results precede the next AP test import.

The generator scanned 358 tracked route and page files in a clean copy. It listed 371 routes. All referenced files exist. The unified app has 118 routes. The change did not affect Business Math routes. The doctor verified five architecture reports, 26 workspaces and 1,021 imports. The document check covered eight files. The live documents describe the current four courses and JSON Web Token sessions. The production, graph review and school acceptance tasks remain open.

### Print, account data and classroom checks on 28 December

Red `bd53c6d3a` covers the paper questions, teacher guidance, AP topic progress, class load and record operations. The unified app passed 159 tests in 11 suites. This includes all five suites that timed out in the concurrent run `test/run.xbQl4I8A`. All six shared packages passed that run. The focused run used one worker and a 60-second test limit. The app format, lint, TypeScript and build checks ran in the isolated copy.

The local anonymous server used the direct loopback address `localhost:3000`. The numeric IPv4 address could not reach this IPv6 listener. Both single-student checks then passed. All 40 IM3 students saved work and saw their answers after reload. The gradebook showed progress for all 40. The 95th percentile save time was 477 ms. AP saved 39 of 40 responses. The gradebook showed 39. Only 36 students saw the work after reload. The server returned one 400 and three 500 responses. Neither class reached a reported rate limit. The [data note](./data-note.md) records pending school terms.

### Student data and AP class follow-up on 28 December

The local operator queried one synthetic student from each of the two small classes. Each export included enrollment, progress and the saved course answer. After deletion, neither profile was present. A second student's export in each course remained identical. The six database fixture checks cover private fields, all owned rows, shared rosters and transaction limits. This test used the internal functions. The named production deployment remains pending.

AP lesson loads requested the complete dashboard. The lesson now requests its own recent errors and prerequisite checks. The first repeat lost 11 opens. The next full run passed for all 40 AP accounts on the same local server. All 40 submissions survived reload. The teacher saw 40 progress entries. The 95th percentile save time was 1,845 ms. A further change will combine the separate Topic 1.1 reads. Repeat the test before release.

The port at `6d2162699` adds 325 suites. It leaves obsolete standalone authentication, branding and seed dispatch tests in the old app. The unified course uses shared accounts and enrollment. The new tests found two incorrect vector descriptions. The correction applies only to those exact older descriptions. It preserves custom descriptions, activity flags and IDs.

### Course practice and classroom checks on 28 December

The full run before the next course changes passed 20,148 tests in 1,090 suites. It skipped six tests. The command used two workers and a 60-second test limit. The new tests at `8ddb6db1c` and `afe2630a7` cover the remaining course controls and prerequisite answers. The focused tests passed after the release fixture stopped reading local overrides. The 219 AP checks also passed after validation of the graph fields.

All four synthetic classes passed bulk creation, both account and class enrollment, assignment, rejection of the prior password, sign-in with the new password, practice and My skills. These checks used the local school server and the internal assignment mutation. IM1 showed 93 checkpoints. IM2 showed one assigned checkpoint. The IM1 and IM2 grade views matched the students' first attempts. AP showed 3/4 to both roles. The student received the teacher feedback. All 414 prerequisite answers matched the original report. No student page displayed those answers.

The AP query now combines five lesson requests. Two consecutive runs passed all 40 accounts at 958 ms and 1,034 ms for the 95th percentile save. A separate run had four sign-in failures. IM3 had 18 failed lesson opens on one run. A second run recorded 38 timeouts in `student:getLessonProgress`. These were server failures. No HTTP 429 occurred.

The locked copy passed repository formatting, app lint, TypeScript and the release build. A synthetic target passed the offline Worker, browser URL and both React Server Components checks. No domain, online resources or credentials were used for the release build.

### IM3 lesson load on 28 December

The test at `4afc03289` observed four reads for two activities. The query now reuses the checked activity and reads independent phases together. The 176 affected tests passed. The first 40-person class had one server timeout. The second passed all 40 with a 95th percentile save time of 430 ms. TypeScript, the build, formatting, lint and the doctor passed. The remaining timeout needs a separate read recovery check.

The tests at `e8cb88a85` cover a single retry for a lesson read after a server timeout. The page preserves the same user, course and lesson. The change does not repeat writes. The 605 focused tests passed. Formatting, lint, TypeScript, the offline release build, release checks and the doctor passed. Two local IM3 classes produced no new lesson read timeouts. The optional next-lesson query timed out 24 times. This query reads each lesson separately.

### Ordered lessons and teacher scores on 28 December

Red `17b2b36f4` failed six tests. The app now reads each course index range in one batch. IM3 also reads the earlier rows without a course key. The two ranges use the same lesson order. The IM1 and IM2 test database needed the batch method. All ten import checks passed after that change.

The local IM3 classes `c98407736` and `c98407753` each created 40 students. All 80 signed in, saved, reloaded and appeared in the gradebook. The 95th percentile save times were 525 ms and 417 ms. Neither run recorded a provider limit or an HTTP error. Server traces counted 13 recovered lesson read timeouts and one optional next-lesson timeout. The class script does not test that suggestion. These checks used the anonymous local server. Repeat them on the live URL.

The separate teacher check created an IM3 class, added two aliases, assigned Lesson 1.1 and reset one password. The previous password failed. The new password worked. The assignment appeared in practice. The student submitted all three values in Example 4. The response, saved receipt and teacher submission panel each showed 3/3. The roster tests exclude other classes. The earlier IM1, IM2 and AP tests used the same account procedure.

The release build, offline target check, doctor, formatting, lint and TypeScript passed. Of 1,134 tests, the only failures were two dashboard text cases. They concern the skill display after `e34ca8133`. The tests for course queries passed.

### Dashboard regression on 28 December

Red `e06a1d761` showed a skill in the wrong domain. Two valid IM3 skills had no text. The app now checks the graph domain before it displays an approved skill. It checks the lesson metadata separately before it makes a link. Only an accessible lesson in the selected course can supply that link.

The isolated run passed 1,226 tests in 43 suites. This includes the earlier failures, the new domain test, lesson reads and saved responses. Formatting, lint, TypeScript, the release build, the offline Worker check and the doctor passed. The latest local Wrangler check still reported no sign-in.

### IM3 practice by topic on 28 December

The four tests at `26945e4f9` failed before the change. The 87 earlier records identify topics. They do not identify unique graded activities. At `76e0076d7` each full topic key has three questions and three earlier checks. A learner can use Practice by topic from daily practice. These results stay separate from grade and mastery decisions. The earlier seed still rejects ambiguous activity matches.

The 181 tests include all 261 questions and 261 earlier checks. The tests compare separate answers and change each field in turn. The server checked all 1,320 fields correctly. An anonymous local class used one synthetic account to submit the 522 complete responses through the practice route. The operator read the stored results in groups of 24. All IDs, forms, answers and scores matched. TypeScript, formatting, lint, the offline build, release checks and the doctor passed.

Chrome showed nine modules at a width of 390 pixels. A fresh student made a mistake, answered an earlier question, returned to the saved work, corrected it and reloaded. All nine responses across quadratics, logarithms and reference angles passed. The early browser run could enter an answer before the controls were ready. One request returned 400. Check this case again without a delay.

### IM3 teacher view on 28 December

Three tests failed at `010067585`. The form now waits for the browser to attach its input controls. The report checks enrollment and course access before it reads the last 24 attempts. A teacher can see the submitted answer and the result of each step.

The final Chrome run used no delay before input. All three paths passed on a fresh local account. The selected teacher saw nine results, including the three earlier checks and the original incorrect answer. The page fit the 390 pixel viewport. The 349 focused tests passed. The selected practice files reached 99.59% line coverage and 96.19% branch coverage. TypeScript, formatting, lint, the offline build, the release check and the doctor passed.

### Prerequisite checks in four courses on 28 December

The tests at `bfc775d2d` require separate checks of the earlier skill, practice and return to the lesson. The tests at `0eff00688` distinguish a repeated zero from a solution boundary. They also require the question to identify the parabola. The answer key stays on the server. Students show their proofs and explanations to the teacher on paper.

All 494 focused tests passed in the isolated copy. The tests changed one field at a time. They checked access, duplicate requests, saved results, the paper keys and the student record. The selected form, route and field files reached 96.61% line coverage. Formatting, lint, TypeScript, the release build, the offline Worker check and the doctor passed. The route generator added the prerequisite submission route.

Chrome used an anonymous local database and a new synthetic class in each course. The test submitted answers from the field keys and read them back on 92 lesson pages at 390 pixels. It checked all 1,221 fields across 414 forms. It also submitted an error and a correction through the controls in each course. Each student saw the correction after reload. The authorized teacher saw the most recent 24 results. The export included all 422 attempts. The test removed its four accounts and checked the teacher pages again. No page requested an external resource.

| Course | Forms | Additional attempts |
| --- | ---: | ---: |
| Integrated Math 1 | 183 | 2 |
| Integrated Math 2 | 69 | 2 |
| Integrated Math 3 | 105 | 2 |
| AP Precalculus | 57 | 2 |

These checks verify scoring and storage against the supplied answers. They do not approve any graph link. The results do not change grades or mastery. A learner who has completed the course can read the answers. The server refuses new submissions from that course. The first interface still offered the submit button in this case.

The tests at `3a87945d5` required an enrollment check before the page offered a submit button. The read now returns the access decision with the saved work. A learner can review a completed course. An active learner can repeat a failed save with the same request ID. The 496 focused tests, formatting, lint, TypeScript, release build, offline check and doctor passed. In a concurrent run, one IM1 submission returned HTTP 500 during the build and full test suite. Repeat the browser check without a concurrent build.

The local check after `86483711f` completed all 414 forms without an automatic retry. A previous repeat confirmed IM1 and stopped during IM3 class setup. The last run confirmed all 422 results, including eight extra attempts. Each export contained the expected attempts. The four temporary accounts were removed.

### Course migration checks on 28 December

- `3f77e5d7b` uses published lessons in each course guide. Chrome checked 14, 13 and 9 modules and four AP units at 390 pixels. Each guide returned to the selected course. The AP button used the course color and a 44 pixel minimum height.
- `e98f2ca6f` restores withdrawal and reactivation. Chrome canceled a withdrawal, then confirmed one. The learner lost read and write access. Reactivation restored the same enrollment and all three submissions.
- `5f927b5fc` adds an optional AP class. Two local seed runs kept one AP class, five shared students and the same 14 Unit 1 assignments. The second run added no completions. Demo accounts remain off by default.
- `75d41cfb8` checks the parent link, school, roles and enrollment before selecting course graphs. The parent tests cover student and course changes, including completed courses. The parent check used test fixtures.
- `b309f33b1` keeps AP corrections in the student and teacher views after 100 newer Integrated Math submissions. All 37 AP submission paths set the course key. Earlier rows without the key remain visible only within the latest 100 submissions. No production records changed.
- The isolated full run used two workers and a 60 second test limit. It passed 20,290 tests and skipped six. It read five new course guide and theme tests before the implementation reached that copy. Those five failed. All five passed on the integrated rerun. The combined migration check passed 1,735 tests in 67 suites. These counts overlap.
- `f00acae16` keeps the AP teacher rating separate from the shared percentage. Chrome listed 44 available standards for the test student. The teacher saved 0, reloaded, saved 4 and reloaded. The export had one rating and no competency or learning evidence record. The test removed the temporary student. The 698 focused tests and the final type, lint, format, build, offline release and doctor checks passed. The generated types at `a328d8aaf` include the new practice route.

### AP review and correction tests on 28 December

The second full run found a problem with the new course field. Topic 1.6 rejected new worked examples on replay and review. The storage tests at `488ee2de1` require the AP value in each new record. They also check older unmarked records and reject incorrect course values.

The three added page suites cover 43 scenarios from the earlier AP app. The dashboard tests cover 18 independent practice cards and 16 routes to earlier work. The lesson tests use published seed data from Topics 1.2, 1.8 and 3.8. The teacher tests cover practice introduction, written feedback, corrections, version selection and withdrawal. These tests use simulated accounts and local data.

The focused AP run passed 3,393 checks. Two checks also compared the entire grade record with an expected object that lacked the new field. The corrected test verifies the course in that object. All 123 checks in that suite passed on repeat. The type check passed. The counts overlap.

The full run passed 20,275 tests and skipped six. It found 41 failures in 29 suites. The repeat included all 29 suites and passed 2,246 tests in 40 suites. These counts overlap. The change at `0ad986faa` fixed Topic 1.6 replay. The three page suites at `f191ffaaa` test the new course paths.

### Due reviews and parent reports on 28 December

The tests at `cd07ebe20` reproduced the loss of parent access after a teacher linked the student again. The queries at `619e66fb9` now check the active links, user roles and school. A teacher can revoke duplicate active links in one step. The test at `93f526009` showed a second failure. One inaccessible student could prevent a parent from seeing another report. The page at `9a35e8fc8` now shows each available report once and displays a warning if another query fails.

An AP review could disappear behind 100 older Integrated Math reviews. The fix at `7067048c4` reads the AP objectives separately when the first list is full. The tests at `ff19dd837` also found missing and conflicting review IDs. The read at `9d03a72a2` excludes these cards from mastery and prerequisite evidence. It keeps valid earlier cards. The change does not edit a saved review.

The combined run passed all 4,052 tests in 116 suites. Formatting, lint, TypeScript, the release build, the offline release checks and the repository doctor passed. No live deployment was used.

Mastery Advantage commit `209c7a4` rejects draft exceptions and blank review details. Five bad proposals passed the earlier check. All 98 course tests now pass. The change gives no credit. The 187 draft links and 22 new exception proposals still need independent review.

### Practice after sign-in on 28 December

The tests at `f524f4a82` found 12 failures. The earlier local Worker lost the intended return on six of seven requests. The Worker at `370cc21ef` passed all seven. The checks covered a return from Topic 3.13, two exercises, an earlier question, an IM3 review and two invalid selections. The login page test used a simulated student. The Worker check verified the redirect before sign-in. It did not use a school account.

All 537 tests in 29 focused suites passed. Formatting, lint, TypeScript, the release build, the offline release checks and the repository doctor passed. A separate full run at `370cc21ef` passed all 1,104 suites. It passed 20,399 tests and skipped six. It used four workers and a 60 second limit for each test. The run took 694 seconds. It preceded the last account and lesson changes. Two algebra tests and three viewport tests were already disabled. The source inventory test skips a missing publisher document.

All four courses share the local app. The school site still needs a production deployment and a class rehearsal. Before importing earlier AP data, check for submissions without a course key. The dashboard can miss these after 100 later submissions. Teachers can use the full practice history to check older attempts. No school data changed.

### AP test mapping on 28 December

The 367 source suites include 330 with matching paths under `apps/math/__tests__/precalc/`. The first comparison found 325 direct ports and three teacher suites in a different folder. Five more direct ports brought the count to 330. The following table accounts for the other 37 suites, including the three teacher suites. A shared test can cover several earlier tests. The counts refer to source files. They do not measure assertion coverage.

| Original scope | Files | Unified checks and changes |
| --- | ---: | --- |
| Student dashboard, practice sequence and saved practice | 3 | `app/precalc/dashboard`, `precalc/convex/dashboard-recovery` and `practice-new-attempt` cover practice links, corrections and review priority. |
| Student lessons, earlier practice, written history and topic checks | 9 | `app/precalc/lessons`, `lesson-recovery`, `topic11-full-sequence` and the transfer tests use the shared course routes. The Topic 1.1 test uses simulated sessions and an approved test fixture. It tests teacher confirmation, two practice modes, replay, saved evidence and one review card. It does not approve a graph node. |
| Teacher forms, modeling and skill checks | 3 | The same three suites now use `app/precalc/`. |
| Teacher candidates, dashboard and written responses | 3 | `app/precalc/teacher-review`, `app/teacher/precalc-ratings`, candidate queries and teacher component tests cover review, enrollment, grading and exports. A teacher can change the student or page without retaining another selection. |
| Accounts and permission checks | 9 | Shared login, password change, password reset, teacher enrollment, class management, permission and settings tests replace the standalone account pages. The app shell checks teacher password confirmation. Teachers create accounts. The app has no public registration. The shared settings page omits the school name. |
| Database modules, seed dispatch and pilot evidence | 3 | `precalc/convex/function-names`, the production route tests, `convex/precalc/import`, `convex/seed/seed` and `precalc/lib/learning-evidence/precalc-pilot` check deployment names, required seed steps and the current 18 pilot skills. The former single-skill fixture is obsolete. |
| Public curriculum and home | 2 | `app/precalc/catalog` checks all 58 published lessons against the source index. Seven published titles expand the source titles. `app/page` checks the shared home page. |
| Local setup, hosting and theme | 5 | The shared `setup/` checks cover the client, release target, development script and local runtime. `app/layout` and `app/globals-css` check the system theme and local fonts. |

The AP tests for source extraction, planning and regeneration use the original authoring tools in `apps/pre-calculus`. Regeneration uses a temporary copy of the unified curriculum. It preserved the activity map and all four class period packages. The negative check removed Topic 1.1 in the temporary data. The audit refused the incomplete curriculum. Keep the original app for these tools.

The earlier shared password change could continue if the school record was missing. The test at `b597e5e4d` failed before the correction. The shared operation at `2dc58bfce` now checks the school before saving. The 321 focused tests in 19 suites passed. They include the AP catalog, grade exports, login limits, pilot evidence and failed AP imports.

### Shared devices and AP practice on 28 December

The two tests at `b9240ed9d` showed that a second learner could see an earlier radio selection in Topics 1.8 and 3.8. The app at `4f67731f0` clears local selections, feedback and written drafts when the learner changes. The same learner keeps the draft when the component renders again. The tests used two synthetic profiles. They did not use school records.

The checks at `e98443385` covered 58 topics in four groups, assignment priority, submitted and reviewed reflections, withdrawal and completed courses. Two additional tests opened a second question after an error. Each kept the link to the original question. The Topic 1.5 test kept the current activity available when its optional companion failed. The 863 tests in 46 focused suites passed with all of the final changes. This count overlaps the full run. Formatting, lint and TypeScript passed.

The final production build, offline release checks and repository doctor passed. The local Worker passed all seven sign-in requests again. The local checks used a synthetic target. No school site changed.

### Direct entry and correction on 28 December

The tests at `942b2a6a2`, `6dc9ae238`, `dec3f9338`, `e1117c0a6` and `a6625c6bb` exposed missing routes, lost selections, stale account state and incorrect review controls. The fixes through `ae203765b` preserve the student's course, question and return path. The app checks IM2 lesson assignments before it offers an earlier lesson. The student can use the example without access to the earlier course.

A new local database loaded 93 IM1, 96 IM2, 52 IM3 and 58 AP Precalculus lessons. The first load skipped demo accounts and progress. The operator then loaded synthetic accounts and removed the demo setting. Chrome used a 390 pixel student viewport. Each course had its own class and student.

| Course | Sets | Forms saved and reloaded | Fields | Lessons with checks |
| --- | ---: | ---: | ---: | ---: |
| IM1 | 61 | 183 | 465 | 36 |
| IM2 | 23 | 69 | 216 | 16 |
| IM3 | 35 | 105 | 350 | 25 |
| AP Precalculus | 19 | 57 | 190 | 15 |
| Total | 138 | 414 | 1,221 | 92 |

Chrome opened each set from its own address. It submitted the supplied answers and checked each field result. It then read the saved scores from the lesson pages. This tests scoring against the keys. It does not certify the mathematics of the keys.

A separate Chrome run checked IM1 Lesson 1.5, IM2 Lesson 9.4, IM3 radicals question 3 and AP Topic 1.2 check 860. The teacher assigned IM2 Lesson 9.4. A missed response opened one relevant set in each course. The student tried the target first, missed an earlier step and opened the matching example. The teacher saw the field and opened its answer key. The student corrected the answer, completed the next two steps and reloaded. The return opened the original checkpoint, question or AP skill check. The teacher retained all four attempts. The corrected field left the review list.

Only six IM1 and IM2 checkpoint cases match a specific earlier skill and target lesson. Other misses can offer lesson practice. IM3 keeps the general link for ambiguous errors. Of 88 fields in the 18 linked AP checks, 34 can offer an earlier question. Two real-zero fields offer a broader question after the factoring check. A suggestion cannot decide mastery. The teacher report uses the latest response per pair and stage within the last 24 course attempts.

The last run at `ae203765b` passed 970 focused tests in 53 suites. The release build, type check, format, lint, doctor and offline release checks passed. The local Worker preserved the intended sign-in destination in all 14 cases. The test used a synthetic production configuration. No school service changed.

### Graph and inventory verification on 28 December

The graph tests at `9dcabcc0d` detected 312 missing IM2 alignment targets. The loader at `1b954b2c2` supplies the 46 referenced standards from the existing IM2 edge file. It preserves the original inventory nodes. All 8,287 edges have both endpoints. The source records and draft decisions stay unchanged. The 138 prerequisite pairs match the Mastery Advantage candidate. Of these, 44 cross courses and 111 remain drafts.

The tests at `2ff71b84f` require canonical high school codes and the Common Core notice. The student lesson and shared teacher report now use the same notice as teacher course pages. The isolated run passed 505 tests. Two curriculum tests could not read the course objectives file in that copy. After the operator copied the missing file, all four tests in that suite passed.

The tests at `0b2a5c3a2` reproduced replacement of saved IM1, IM3 and AP draft inventories in temporary directories. The extractor at `bf7755b93` now requires a new review directory for proposals. Run `node --import tsx scripts/extract-skill-inventory.ts im3 --review-dir <new-directory>` to inspect an IM3 proposal. Use `--audit-only` for a report. The older extractor still cannot process IM2. Its AP proposal omits 34 reviewed standards and four topics. Keep the saved inventory. All four saved drafts and the original audit stayed intact. The script checks passed 12 tests in four suites.

The separate Mastery Advantage candidate at `209c7a4` passed all 98 course checks. The 187 proposed standards links and 22 exception proposals still need independent review. No candidate was published. No real MAP Growth results were used.

The generated route list omits the GET and POST methods for the quadratic formula attempt. The test at `apps/math/__tests__/app/api/activities/quadratic-formula/attempt-route.test.ts` covers both methods. This is a documentation gap.

### P2 local checkpoint on 28 December

The phase comparison starts at `b5990865a`. Of 686 original IM3 test files, 684 remain in the unified suite. Commit `2f823db5f` removed the other two with the retired account pages before the move. The browser suite specifies a 404 response for those paths. All 18 pilot suites remain.

The isolated checkout used Node 24 and the locked packages. At `ae203765b`, `CI=true npm run test --workspace=apps/math -- --maxWorkers=4 --testTimeout=60000` passed all 1,116 files. It passed 20,506 tests and skipped six. See `full473.log` under `/tmp/hs-review.HYJ8fm`. The five IM3 skips remain. The sixth skip concerns AP source inventory.

The subsequent graph, notice and inventory changes through `bf7755b93` passed the separate checks above. The final type check, formatting, lint, release build, offline Worker checks and doctor passed. The architecture check verified five reports. The continuous integration configuration and all 52 IM3 seed references passed. See `g477test`, `ts477`, `audit479`, `g479t`, `arch479`, `ci479`, `seed479`, `b480.log`, `s480.log` and `doctor480` in the same directory.

To verify locally, use the [disposable test setup](../../../apps/math/e2e/CONVENTIONS.md). Assign IM2 Lesson 9.4. Enter 3 at the checkpoint. Open the suggested check. Miss a field and confirm the teacher can open its key. Correct the response. Confirm that the review list clears and the history remains.

This checkpoint covers the local migration. The production backend, school domain and live class checks remain open.

### P3 glossary checkpoint on 28 December

The glossary shipped in the shared local build before the P2 checkpoint. The comparison with the P1 baseline includes 15 glossary paths. No glossary code changed after the full run. All six interface tests and 15 study tests passed. All 76 original IM3 entries retain their original fields in order. The [review sheet](./glossary-review.csv) at `d2e5187b4` matches the current export. The 1,236 entries have unique slugs. IM1 has 408 entries, IM2 has 367, IM3 has 228 and AP Precalculus has 233. All Chinese terms have status `unchecked`.

Open the glossary. Select a course and search for a term. Compare its English definition and Chinese term with the sheet. A Chinese speaker must check the translations before the team changes their status.

### Teacher download on 28 December

All four teacher dashboards now offer **Standards and MAP Growth**. Download the file. Open it in a browser. Use **Student progress** for individual standards and strands. Use **Score comparison** for dated, anonymous decisions and the matching Integrated Math course test. The report contains teacher keys. Keep it private.

Tests at `70d0a2941` failed for a missing route and four missing links. At `d4c364030`, all 166 focused tests passed. Formatting, lint, the type check, the release build and the project checks passed. The report was in the Worker only. The local Worker returned 401 without a login. All 14 student sign-in destinations passed.

In local Chrome, a synthetic teacher downloaded a byte-identical file and opened both views offline. A student received 403. Five report tests covered all 12 Integrated Math test areas, overall results, dates, exclusions and strand summaries. The report shows the curriculum review candidate. It does not synchronize class records. No school records were used. The checks establish no school correlation.

### Local merge and study results on 28 December

Daniel approved one local merge. Commit `151859144` joins `059f7261a` and `aabd3e6b7`. All 16 remote commits are in the local history. Both blocker tracks and the archived review remain intact. The unified app contains the lesson exit and progress changes. No standalone IM3 app returned. All 266 tests in 11 suites passed. The merge preserved the verified runtime. No push occurred.

The tests at `9c15ed31f` and `0f77d853a` found 16 failures. Each study read, rating and result now requires the student who opened the page and access to IM3. A new student starts a fresh session. Mixed games distinguish polynomial degree from angle measure. Card identifiers and translations stay the same. All 201 tests in 17 suites passed at `a4b08866e`.

Chrome initially ignored a click on **Start Flashcard Session** before the page attached its controls. Three tests at `822d7a301` reproduced the issue. At `b7ea1b019`, Chrome opened Matching, Speed Round and Flashcards on the first click. The synthetic student saved a rating and reloaded the review list. The final 204 tests in 17 suites passed. Formatting, lint, the type check, the release build, the local Worker checks and the project checks passed. These runs overlap. Do not add their totals.

Wrangler confirmed access. The account had no active or pending zone. The signed-in Convex command line found the existing IM3 project and no deployment with the reference `school`. The browser requires a separate sign-in. No purchase, production change or school data transfer occurred.

### Four local classes on 28 December

The script at `62562f8c8` ran in the locked copy on Node 24. It used an isolated Convex backend and a direct localhost connection. Each course first passed a one-student check. Each class below then used 40 new synthetic accounts. The script ran one course at a time.

| Course | Run | Students signed in | Saved | Reloaded | Teacher results | 95th percentile save time |
|---|---|---:|---:|---:|---:|---:|
| IM1 | sy6j19zk | 40 | 40 | 40 | 40 | 809 ms |
| IM2 | sy6j1mwb | 40 | 40 | 40 | 40 | 769 ms |
| IM3 | sy6j21g0 | 40 | 40 | 40 | 40 | 424 ms |
| AP Precalculus | sy6j2anj | 40 | 40 | 40 | 40 | 649 ms |

No request failed. No run reported HTTP 429 or a provider limit. For IM1 and IM2 the teacher assigned Lesson 1.1 before the students opened it. The script read the selected class and the first checkpoint column. For IM3 it checked the saved skill and the lesson gradebook. For AP it checked the written response and the lesson gradebook. The results do not measure the school network or a remote deployment.

In separate local classes, two synthetic students missed Lesson 1.1 and corrected it. The IM1 student needed a hint on the earlier step. The IM2 student needed a hint on the retry. Chrome exported both histories from **Checkpoint results** and imported them in **Student progress**. Each report showed two checkpoint attempts and the correct follow-up dates. Neither report created a mastery decision or a MAP Growth comparison. No name, user identifier or class identifier appeared in either export.

The class filter controls which students the teacher can select. A saved attempt identifies the course activity and the student. It does not identify the class. The export covers the selected student's work across classes in the course. The app blocks a module export if it cannot verify the sequence or if any lesson exceeds 100 saved answers, including guided answers.

The four initial history checks, four teacher checks, eleven rehearsal checks and two offline instructions checks failed before their fixes. The final 126 focused tests in 11 suites passed. All three offline Chrome tests passed. Formatting, lint, the type check, the build, the release markers and the project checks passed. The local Worker denied a signed-out report request. It preserved the 14 checked sign-in destinations.

### One student in four courses on 28 December

Chrome used one synthetic student account and one teacher on the local app. The teacher added the same account to each new class. The student went directly to the lesson skill in each row. The first answer had one error. The student corrected that field. The two earlier questions stayed blank. The teacher saw the missed step before the correction.

| Active course | Earlier work | Target | Result after correction |
|---|---|---|---|
| IM1 | IM1 Lesson 1.1 | IM1 Lesson 1.2 | 3 of 3 |
| IM2 | IM1 Lesson 11.1 | IM2 Lesson 1.2 | 4 of 4 |
| IM3 | IM2 Lesson 8.1 | IM3 Lesson 1.1 | 4 of 4 |
| AP Precalculus | IM3 Lesson 3.5 | AP Topic 1.5 | 3 of 3 |

After the last course, the student opened each set again. All four corrections were present. Each teacher report showed the error and the correction for its own course. No corrected field remained in **Steps to review**. These results count answer fields. They do not establish mastery or grant credit for an earlier course.

Two other Chrome checks passed. In IM2 the student passed both earlier questions, then missed the whole angle. **Correct the marked answer** focused that field before and after a reload. The student corrected the value and started a blank attempt. A reload restored the saved correction. In IM3 the student missed the difference of two radicals twice. After the earlier practice, Question 3 showed the second error. The student corrected it. The next visit opened a blank question. The IM3 return uses the 24 most recent skill attempts.

One IM3 test and three prerequisite tests failed before the fixes at `66be56748` and `901fd5b24`. All 107 focused tests in 12 suites passed. Formatting, lint, the type check, the build, the release markers and project checks passed. The local Worker preserved the 14 sign-in destinations and denied the signed-out report request. The build used test settings. No school records or production services were used in these checks.

The only affected workspace was `apps/math`. The local logs are in `/tmp/hs-review.HYJ8fm/`. All commands below exited 0 in the locked copy.

| Log | Command |
|---|---|
| `g497test` | `npm run test --workspace=apps/math -- --maxWorkers=2 --testTimeout=60000 __tests__/lib/courses/prerequisites.test.tsx __tests__/components/student/Im3SkillPractice.test.tsx __tests__/courses/im3-targeted-prerequisites.test.tsx __tests__/courses/ __tests__/convex/im3-skill-history.test.ts __tests__/convex/prerequisite-attempts.test.ts __tests__/app/api/practice/ __tests__/scripts/pilot` |
| `ts497` | `npm run typecheck --workspace=apps/math` |
| `f497` | `npm run format:check` |
| `l497` | `npm run lint --workspace=apps/math` |
| `b497.log` | `npm run build` in `apps/math` |
| `s497.log` | `node scripts/pilot/release.ts` in `apps/math` |
| `d497` | `npm run doctor` |

### Teacher exports across pages on 28 December

All four checks used synthetic accounts or test records. No school data was used.

- **IM1 and IM2.** Before `650bea0b8`, a lesson with more than 100 saved answers blocked the entire module export. Both regression tests failed. The query now reads batches of 100 answers in one transaction. It checks the next attempt number before it advances. Missing and duplicate attempts still block the export. Chrome submitted 105 answers in each course. Each offline import retained all 105 dates and all 22 checkpoints. It showed the 21 retry solutions and the final correction. It added no mastery decision.
- **IM3.** Two tests lost the strand or standard across pages before `22c90c0fd`. The tests now follow a correction through an unrelated page to the first attempt for N-CN.C.7. The offline report flagged the mixed filters. It accepted the two matching rows without the warning. In a separate Chrome check, a student with only IM1 submissions had no IM3 results. The teacher selected Algebra and A-APR.A.1. Both settings and the class stayed selected through two older pages and the return. No IM1 row appeared in the IM3 export.
- **AP Precalculus.** Before `1443daba4`, the export could present an old error as current when a newer submission failed verification. The tests cover an incorrect stored score, missing labels and a missing attempt number. The teacher can read verified history. The export excludes the affected skill and keeps other verified skills. The teacher must remove any earlier copies of that skill from a separate report. In Chrome, 51 IM1 answers moved two valid AP attempts to the next page. The later export matched both original rows for skill 874. The first attempt scored 3 of 4. The correction scored 4 of 4.

The locked copy used `GATES_WORKSPACES=apps/math`. All 1,061 tests in 31 suites passed. The following commands exited 0. The logs are under `/tmp/hs-review.HYJ8fm/`. The build used test settings. The local Worker refused the signed-out report request and preserved 14 sign-in destinations.

| Log | Command |
|---|---|
| `g501test` | `npm run test --workspace=apps/math -- --maxWorkers=2 --testTimeout=60000 __tests__/courses/ __tests__/app/teacher/student-competency.test.tsx __tests__/components/teacher/StudentCompetencyDetailGrid.test.tsx __tests__/convex/teacher/gradebook-queries.test.ts __tests__/app/precalc/teacher-review.test.tsx __tests__/precalc/convex/transfer-practice.test.ts __tests__/app/api/teacher/curriculum-review.test.ts __tests__/app/teacher/standard-checks.test.tsx __tests__/scripts/pilot __tests__/app/precalc/topic11-full-sequence.test.tsx __tests__/app/precalc/completed-skill-check.test.tsx __tests__/precalc/components/student/PrecalculusMasteryAdvantagePilot-real-flow.test.tsx __tests__/precalc/convex/course-written-responses.test.ts __tests__/precalc/convex/topic11-real-production-flow.test.ts __tests__/precalc/convex/selected-topic11-writer-evidence-flow.test.ts __tests__/precalc/convex/topic11-pilot-publication-boundary.test.ts __tests__/precalc/convex/assigned-reflections.test.ts __tests__/precalc/convex/activities-server-owned-submission.acceptance.test.ts __tests__/precalc/convex/selected-topic11-submission-writer.test.ts __tests__/precalc/convex/topic11-teacher-publication-authorization.test.ts __tests__/precalc/convex/course-rational-review.test.ts __tests__/precalc/convex/learning-evidence-production-flow.red.test.ts __tests__/precalc/curriculum/topic18-source-repair.test.ts __tests__/precalc/convex/topic11-teacher-first-publication.test.ts __tests__/precalc/convex/dashboard-recovery.test.ts __tests__/precalc/convex/course-written-review.test.ts` |
| `ts501` | `npm run typecheck --workspace=apps/math` |
| `f501` | `npm run format:check` |
| `l501` | `npm run lint --workspace=apps/math` |
| `b501.log` | `npm run build` in `apps/math` |
| `s501.log` | `node scripts/pilot/release.ts` in `apps/math` |
| `d501` | `npm run doctor` |

### Reading Advantage subdomain on 28 December

Daniel selected a subdomain of `reading-advantage.com`. The proposed address is `math.reading-advantage.com`. No purchase is necessary.

Squarespace Domains II LLC is the registrar. The four nameservers use the `ns-cloud-e` group at `googledomains.com`. Domain Name System Security Extensions (DNSSEC) are active. The wildcard and the math address returned the same alias to `www.reading-advantage.com`. The signed answer for the math address had two labels in its signature. This confirms the wildcard match. The two Google Cloud projects for the site had no managed DNS zone. The current Wrangler login returned no matching Cloudflare zone.

The isolated build used the proposed site and parent domain with a synthetic Convex target. Its only route was the proposed hostname. Both public previews and `workers.dev` stayed off. The 44 tests, type check, formatting, lint, build, release check and project check passed. The local Worker preserved all 14 sign-in destinations and denied the signed-out report request. These checks do not verify an active Cloudflare zone or a live certificate.

The commands and log directory match the preceding check for `apps/math`. Use log suffix 503 instead of 501. The test command was `npm run test --workspace=apps/math -- --maxWorkers=2 --testTimeout=60000 __tests__/setup/pilot-release.test.ts __tests__/scripts/classroom.test.ts __tests__/app/api/teacher/curriculum-review.test.ts`. All commands exited 0. No DNS record, nameserver or cloud service changed.

### Local Pages test on 28 December

The current release requires a [Worker custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) in an active Cloudflare zone. Daniel wants to use the existing site. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/custom-domains/) supports a subdomain at an external DNS provider. A [service binding](https://developers.cloudflare.com/pages/functions/bindings/#service-bindings) lets the Pages site call the app Worker.

**Local result.** The first test put the server bundle in Pages. Static files returned 404. A static route restored the files. The second build step still caused a browser error in the theme script. Keep the existing application bundle in the Worker.

The next test ran the app Worker and a separate Pages site. The last run used an isolated Worker configuration with no routes. It kept `workers_dev` and `preview_urls` off. The Pages function accepted only the configured site origin. It sent the original request to the Worker through the service binding. The local origin used the loopback address. The app build used the proposed school address and a synthetic backend.

| Check | Local result |
|---|---|
| Worker upload estimate from `wrangler deploy --dry-run` | 25,271.00 KiB before compression and 4,814.25 KiB after compression for the first build |
| IM1 and IM2 prerequisites, IM3 lesson review and AP Precalculus prerequisites | Chrome showed the sign-in form at 390 pixels. Each return address retained its course and query fields. |
| Browser checks | No script errors or failed resources. The site icon returned 200. |
| Teacher report without sign-in | 401 |
| Alternate site name, Worker script and configuration paths | 404 |

The local test used Wrangler 4.116.0 and Chrome. Start the local Worker with the isolated configuration. Start Pages in a separate folder with `wrangler pages dev public --service MATH=integrated-math-3` and a site origin for the local port. Keep the Worker configuration outside the Pages folder and its parent configuration search. The final test used ports 18942 and 18944. The local files are in `/tmp/hs-review.HYJ8fm/bind513.p5G5er`. The command exited 0.

**Proposed deployment.** Wait for Daniel to approve the change to the release plan. Check the new site and the private Worker as separate targets. Refuse any public Worker route. Reject the default Pages hostname and all preview hosts before forwarding a request. Register the exact math hostname in Pages before creating its DNS alias. Use only the assigned Pages target. Keep the main site, wildcard, mail records, DNS security settings and nameservers. To restore the current wildcard behavior, remove only the new math alias before disconnecting the Pages hostname.

The test did not publish a site, verify a certificate, sign in to a live account or change DNS. The existing release check still requires a direct Worker route. The new production Convex deployment, school approval and live class checks remain open.

**Verification.** In the isolated copy at `/tmp/hs-review.HYJ8fm/unified`, the workspace was `apps/math`. The commands `npm run format:check`, `npm run lint` and the 44-test command above exited 0. The logs are `../f513`, `../l513` and `../g513`. The app type check, build, release markers and project check used the preceding commands with log suffix 504. Each exited 0. The original direct Worker passed all 14 sign-in paths.

### IM3 reference angle practice on 28 December

Commit `fb8648b04` connects the scored reference angle in IM3 Lesson 9.2 Examples 6, 10 and 11 to practice set 1005 → 840. A wrong quadrant, cosine magnitude or sign alone does not select this set. The lesson check has separate questions for magnitude and sign. The application keeps the original example through sign-in. A direct attempt needs no prior result.

The four courses have 139 sets, 417 forms and 1,229 scored fields across 92 lessons. The new IM3 set adds three forms and eight fields. The graph comparison checked every pair against Mastery Advantage draft `1d7877e`. Each weight and review status matched the offline report. The graph passed 103 checks twice. The report checks covered all 139 teaching examples, all 44 links between courses, 57 independent source checks, three questions for each of 1,012 skills and all 12 integrated math test areas.

The initial Chrome check found two main regions. The practice page now uses the main region from the app layout. A direct attempt with only a sign error also requested unnecessary angle practice. The app now directs the student to the incorrect field. At 390 pixels, Chrome checked an incorrect tangent sign, the saved angle, the correction, an incorrect earlier angle, the worked example, all three saved scores and the link back to Example 10. The component tests checked the selected phase for all three examples. Lesson access rules still apply.

A second run used one synthetic student across all four courses. In IM3, the teacher saw only the tangent sign in the list of steps to review. The link opened the correct answer key. The correction cleared the flag. The original attempt and correction stayed in the course history. Both local runs passed. The school site and real student records remain outside these tests.

The isolated copy was `/tmp/hs-review.HYJ8fm/unified`. The affected workspace was `apps/math`. The local Chrome tests used the anonymous development stack in `../browser381`. The logs are in its parent folder. The application tests passed 539 cases in 25 suites. Formatting, lint, type checks, the build, both release markers and the project check passed. The local Worker preserved or corrected 18 sign-in destinations. It denied the signed-out teacher download.

| Log | Command or test |
|---|---|
| `g516test` | `npm run test --workspace=apps/math -- --maxWorkers=2 --testTimeout=60000 __tests__/courses/ __tests__/app/prerequisite-keys.test.tsx __tests__/app/api/prerequisite-submit.test.ts __tests__/app/precalc/transfer-prerequisites.test.tsx __tests__/convex/prerequisite-attempts.test.ts __tests__/lib/courses/prerequisites.test.tsx __tests__/curriculum/lesson-checks.test.ts __tests__/curriculum/independent-extensions-angles.test.ts __tests__/lib/activities/server-grading-lesson-9-2.test.ts __tests__/components/lesson/Lesson11PracticeActivity-receipt.test.tsx __tests__/app/student/lesson __tests__/middleware.test.ts __tests__/lib/auth/review-regressions.test.ts __tests__/setup/pilot-release.test.ts __tests__/scripts/classroom.test.ts __tests__/app/api/teacher/curriculum-review.test.ts` |
| `ts516`, `f516`, `l516` | `npm run typecheck --workspace=apps/math`, `npm run format:check`, `npm run lint --workspace=apps/math` |
| `b516.log`, `s516.log`, `d516` | `npm run build` and `node scripts/pilot/release.ts` in the app. Run `npm run doctor` at the root. |
| `browser516.log`, `cross517.log` | Local Chrome checks in `angles-514.spec.ts` and `cross-517.spec.ts` |
| `report514`, `report515`, `report518`, `report519` | Selected `node --test` checks in `hs-report.test.mjs`. The first runs found two outdated counts, an old answer phrase and one missing substitution link. The direct check found the link. The repeated tests passed with the current strict inequality answer and counts. |

### Saved checkpoint practice on 28 December

Commit `93d821334` connects 14 specific questions to practice. Eight links are new. Chrome used one synthetic student in two new classes on the local app. A teacher assigned each lesson. The first run exposed a timing error. The form could show typed text before the app could read it. The app now waits for the input controls. The next test expected completion too soon. The student must solve the original question after the new question.

The final test at 390 pixels passed all 14 cases. Each incorrect answer opened its own review. Each practice link returned to the saved question. The question remained after reload. A correct step opened a new question. The student answered that question and then solved the original problem. The completed state remained after reload. An unknown error still offers general practice if available.

In the isolated copy, 560 tests in 26 files passed. The two lesson components had 87.67% line coverage. Formatting, lint, type checks, the build, both release markers and the project check passed. The local Worker preserved 26 sign-in destinations. The signed-out report request returned 401. See the logs with suffix 521 and the final browser run `pw522` in `/tmp/hs-review.HYJ8fm`. The build used a synthetic backend. The browser used local Convex. These checks do not verify the school site.

### Saved practice after a retry on 28 December

Commit `251d6b14e` offers a saved check after two incorrect answers on the same earlier step. Opening the link keeps the first tab available. The original answers remain local. The app does not send an answer when it shows the link. The link stays hidden for a correct retry, a different step, a teacher preview or a completed course.

At 390 pixels, Chrome checked IM1 Lesson 6.1, IM2 Lesson 7.7, IM3 Lesson 1.1 and AP Topics 1.5, 1.8, 2.13 and 3.3. The synthetic student had only AP access during the first four checks. Each link opened the correct task in a new tab. The original retry remained visible after that tab closed. The student could continue to a new problem.

Two local runs timed out at teacher sign-in during other checks. The final run passed after the build finished and the local development servers restarted. The cause of the timeouts is unconfirmed. Repeat sign-in under load on the school site.

The isolated app passed 727 tests in 41 files. The lesson renderer passed 57 tests in five files. The shared check component had 100% line coverage. A separate run of 469 tests covered 76.41% of lines in five app files, including the existing IM3 lesson renderer. These test sets overlap. The course test compared all 141 labels and destinations with the teacher report. Formatting, lint, types, builds, release markers and the project check passed. The local Worker preserved 29 sign-in paths. An unsigned report request returned 401. See logs `g523test`, `pack523`, `cov524` and `pw523` through `pw525` in `/tmp/hs-review.HYJ8fm`.

The school site is still pending. The current [Worker size limit](https://developers.cloudflare.com/workers/platform/limits/#worker-size) is 64 MiB before compression. The earlier dry run was below this limit. Verify startup and class load on the selected host. No public site or domain record changed.

### Teacher reports on 28 December

**Prerequisite errors.** Commit `afd9d3973` keeps the 24 recent attempts. For other steps, the teacher sees the latest saved answer under **Older results**. The student and teacher use the same query for the latest result. The first regression test returned zero of 182 older IM1 results. The corrected report shows each missed field until the student corrects that step. The IM1 and IM2 retry page identifies the checkpoint and explains how to resume optional practice in the original tab.

Chrome used a synthetic student in four local classes. The test saved all 417 steps through the practice endpoint. It submitted 24 more answers for another step before and after each correction. This gave 609 requests plus four corrections through the student form. The first script looked for the retry button in an earlier check. The corrected script selected **Review the worked example**. At 390 pixels, the teacher could identify the incorrect field, open the right key and check the result again. Each correction cleared the review list. The page fit the screen in all four courses.

| Course | Steps checked | Latest results outside the 24 recent attempts |
|---|---:|---:|
| IM1 | 183 | 182 |
| IM2 | 69 | 68 |
| IM3 | 108 | 107 |
| AP Precalculus | 57 | 56 |

**Common Core.** Commit `c6dad5ca6` links the IM1 and IM2 score rows to the correct teacher review. Three tests first showed a missing course on links to the dashboard. The report now uses the course in the authorized route. Chrome checked the dashboard link and opened lesson progress from each course without a class filter. It checked 37 different review links in IM1 and 37 in IM2. **All Common Core checks** opened the full list. All 58 IM1 and 62 IM2 reviews returned the teacher page with scoring instructions. F-IF.B.4 opened Lesson 3.4 in IM1 and Lesson 12.1 in IM2. Each student request for these two teacher keys returned a redirect. No review created a score.

**Local checks.** The isolated app passed 999 tests in 54 files. The selected files had 86.51% line coverage. Formatting, lint, type checks, the app build, release markers and the project check passed. The local Worker passed 29 sign-in redirect checks. The signed-out report request returned 401. The test used a synthetic backend address and the proposed subdomain. No cloud service or Domain Name System record changed.

The logs in `/tmp/hs-review.HYJ8fm` use suffix 530. The test command is in `../g530test`. The local Chrome runs used `e2e/optional-527.spec.ts` and `e2e/optional-530.spec.ts` in the browser copy. The school release, independent curriculum decisions and live class checks remain open.

### Practice and teacher exports on 28 December

**Scored errors.** IM2 Lesson 10.6 asks for the coefficient of the sum of like radicals. A saved response of 6 is consistent with multiplying the coefficients. Commit `7a6312520` offers a check on adding signed coefficients. It keeps the reference to IM1 Lesson 1.4. The response 999 still gives a general choice of practice. Chrome checked all 15 specific links across IM1 and IM2. The student returned from each link, reloaded the saved step, answered the follow-up question and completed the original checkpoint.

For each of the three IM3 questions on special angles, a student missed only the reference angle. The earlier link opened a ratio question. Commit `c7daee7ce` offers the matching reference angle question in a new tab. In Chrome, a student reopened the saved error, answered the angle question and returned to the original score of 3 out of 4. Only a correction on the original question gave 4 out of 4. The graph and grade rules did not change.

**Teacher exports.** The first browser run showed the temporary key in the field but omitted it from the rows. The test reproduced the problem before React attached the event handlers. Commit `cdeb21ac5` disables entry and copying until the form is ready. Commit `ad3e0f5a9` adds a private download link to the IM1 and IM2 checkpoint exports, IM3 history, AP practice and AP grades. The link has a fixed address and omits the referring page.

One browser script timed out while waiting for a request event during a download. The final script used the download event and checked its address. At 390 pixels, Chrome opened both the IM1 and IM2 downloads. Each file accepted the two rows for the selected module and temporary key. The comparison opened with blank test and decision fields. The student review kept its original rows. Only synthetic accounts and test values were used.

**Checks.** The isolated unified app passed 1,079 tests in 61 files. Line coverage for the selected files was 96.6%. The lesson renderer passed 58 tests in five files. Both type checks and builds passed. Formatting, lint, release markers and the project check passed. The local Worker passed 36 sign-in redirect checks. A report request without sign-in returned 401. Commit `c5f6b4580` passed 37 selected report checks, including all 12 Integrated Math areas. The app used a synthetic backend address. The school site and real class records remain outside these checks.

The local logs in `/tmp/hs-review.HYJ8fm` use suffix 537 for the app, 535 for the lesson renderer and 536 for the report. Chrome used `optional-536.spec.ts` for IM3 and `optional-537.spec.ts` for the checkpoint and export workflow in the isolated browser copy.

### Course selection and IM3 graphs on 28 December

**Course selection.** In local Chrome, one synthetic student enrolled in four courses opened **My skills** in each course. The dashboard kept the selected course after each return. Before `805b9e2c0`, the IM3 link could return the student to IM1. Commit `c69849e7b` corrected the teacher report. The report showed 14 IM1 modules, 13 IM2 modules, nine IM3 modules and four AP Precalculus units. Only IM3 used the IM3 module titles. When the source lacks a title, the report shows the number once.

**Corrections.** The IM3 student missed the coefficient of a radical difference on question 3. The student opened the prerequisite check, submitted 24 other answers and returned. The form restored the missed coefficient. The student corrected it and submitted 24 more answers. The form then opened blank. The teacher still saw 24 recent answers. Commit `d7c34a8f8` uses an index on the student, skill and question to find an older response. It reads the latest response only when the requested question is outside the recent list.

**Statistics.** In `961e893cd`, the student opened a separate population standard deviation exercise from IM3 Lesson 8.3. Chrome checked the mean, squared differences, divisor and final value of 1.633 for 1, 3 and 5. The student returned to the comparison and submitted the four answers. All four remained correct after reload. The teacher still checks the two population standard deviations on paper.

**Graph construction.** The first click on **Mark Complete** did not advance the student in three lessons. The initial page enabled both phase actions before the browser could handle them. Two tests reproduced the error. Commit `152aab05a` waits for the click handlers. The next Chrome run confirmed all 18 phase saves needed to reach the three Guided tasks. Commit `3bd1ad0ae` compares graph entries during Guided practice. The display accepts points in any order for the sinusoidal cycle. Earlier published prompts and server grades did not change.

| IM3 lesson | Guided score | Independent score | Browser check |
|---|---|---|---|
| 1.1, Example 1 | 7/7 | 8/8 | Plot five quadratic points with the keyboard. Edit the table and check the hint. |
| 7.4, Example 1 | 12/12 | 12/12 | Check a vertical asymptote. Plot four points with fractional coordinates on the two branches. |
| 9.4, Example 3 | 4/4 | 4/4 | Check the period and midline. Submit all five points from right to left. |

The student reloaded each of the six scored graphs. The teacher saw the same six scores at a width of 390 pixels. The first teacher test joined the date to the score when it read all text at once. The corrected test read each score separately.

**Local verification.** The first run passed 1,311 tests in 76 files. The second passed 1,119 tests in 81 files. The suites overlap. Line coverage for the selected files was 95.38% and 87.01%, respectively. Both runs passed formatting, lint, type checks, the production build, both release markers and the repository checks. The final local Worker sent 45 signed-out requests to the correct sign-in destinations. The teacher download returned HTTP 401 when signed out.

These checks used the isolated copy, a local database and synthetic accounts. The build used the proposed math subdomain and a synthetic production target. The school deployment, independent graph approval and live class checks remain open. No domain record changed.

### Three IM3 worksheet graphs on 28 December

Commit `dd2ed0d9a` adds [three optional graphs](../../tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md#three-im3-worksheet-graphs-on-28-december). The worksheet review checked the grouping of each exponent and fraction in the Word equations. The first tests found three missing prompts. Seven further failures identified missing skill links, questions and report entries. All 388 assignments now have matching checks for 2,911 scored fields. The report has 554 links from assignments to standards. Some link to one part of a standard.

**Local student.** Apply the imports for Lessons 7.4 and 9.4 to the local test database twice. Open the lessons with the same synthetic account. The original 9.4 Example 3 score stayed at 4/4. The student completed the intervening phases in 7.4. Chrome restored all three new results after reload at a width of 390 pixels.

| Lesson and optional example | First score | Result |
|---|---|---|
| 7.4, Example 11 | 12/12 | The student plotted points on both sides of x = 5. |
| 9.4, Example 10 | 3/4 | The student entered a period of 360° for sin(4θ). The app asked about consecutive peaks. |
| 9.4, Example 11 | 4/4 | The student used an interval of 135° between points. |

**Correction and teacher report.** The first teacher browser check exceeded the sign-in timeout. Chrome did not start on the next run. The installed Chromium test browser completed the check. The student first chose 60° for the distance from 20° to 140°. After a hint, the student chose 120°. The student then changed the original period to 90°. The teacher saw the 3/4 and 4/4 attempts separately.

The first selection of F-IF.C.7e after reload still showed the rational graph. Two tests confirmed that the controls accepted input before the page could filter the work. Commit `9dff7f41a` enables both filters when the page can apply the selection. After reload, F-IF.C.7e showed three distinct tasks and one repeat. All four exported rows matched. On the next reload, **Algebra** retained the rational graph with its A-APR.D.6 component link and excluded the sine work.

**Checks.** The isolated app passed 1,553 tests in 85 files. Fourteen focused report checks passed. The teacher change passed 245 tests in nine files. These runs overlap. Line coverage was 100% for the two changed question files and the teacher grid. The first format check found a long condition in the report. After formatting, the format check, lint, type check, build, release check and Measure Doctor passed. The local Worker kept all 48 sign-in destinations. The signed-out teacher download returned 401.

The local logs are in `/tmp/hs-review.HYJ8fm`. See `g549red`, `g550test`, `pw550`, `pw554`, `g555red`, `pw555`, `g556test`, `ts556`, `f556`, `l556`, `b556.log`, `s556.log`, `d556` and `worker556.log`. The build used the proposed subdomain and a synthetic backend. No production record, cloud deployment or domain setting changed. The independent graph review and the school rehearsal remain open.

### Saved steps and earlier checks on 28 December

The student and teacher checks used the anonymous local database, Chromium and synthetic accounts. The browser width was 390 pixels. See the [teacher and student instructions](../../tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md#resume-a-saved-step-in-any-course-on-28-december).

**Student review.** At `5239f419c`, both **My skills** and **Prerequisite practice** show the latest missed fields for each question. The course index receives the pair, part and correctness flags. It does not receive student answers. The student can still attempt the target first. Eight tests failed before the change. The final tests matched all 417 questions and 1,229 field labels to their destinations. They included older work beyond 24 recent attempts, a second student, course access, corrected work and unavailable history.

One student account used all four courses. The student entered a wrong value on the target, opened the saved question from both pages and changed only the marked answer. Both pages cleared the reminder. The teacher saw the original and corrected attempts after reload. No earlier answer was required or awarded.

| Earlier lesson | Target | First score | Correction |
|---|---|---|---|
| IM1 1.1 | IM1 1.2 | 2/3 | 3/3 |
| IM1 11.1 | IM2 1.2 | 3/4 | 4/4 |
| IM3 9.2 | IM3 9.2 | 3/4 | 4/4 |
| IM3 3.5 | AP Precalculus 1.5 | 2/3 | 3/3 |

**Teacher links.** Four initial failures showed that some IM3 standards lacked an available earlier review. At `51bdd0707`, 21 codes link to authorized IM1 or IM2 teacher checks. Of 103 affected assignments, 72 link directly to at least one of these standards. The existing 41 IM3 checks retain priority. The teacher opened both F-IF.C.7a keys in separate tabs. The IM3 filter and attempt count stayed unchanged.

**Checkpoint return.** Three initial tests reproduced a return to the full lesson list. At `7e091a5b8`, 18 prompts use 17 distinct pairs. The student opened the new checks from IM1 Lessons 5.3 and 14.3 and IM2 Lesson 11.2. Each link returned to the correct saved prompt. The student completed the review, the new question and the original checkpoint. Completion survived reload.

**IM3 optional questions.** Four initial tests found no button for the matched check. At `377a3d3d1`, 28 exercises reuse an explicit earlier check. Of these, 26 have a saved practice link and 16 connect different courses. In Lesson 7.4, Example 11, the student opened the long division check. The return link restored the original exercise with its score of 12/12. The other 159 optional questions retain their existing field checks.

**Verification.** The combined run passed 1,263 tests in 62 files. The type check then found that the optional exercise lookup assumed every key existed. The corrected lookup checks the key first. The final run passed 430 tests in 23 files. The suites overlap. Line coverage for the four selected components was 94%. Formatting, lint, type checks, the release build, both server markers and Measure Doctor passed. The local Worker preserved all 51 sign-in destinations. An unsigned report request returned 401. See `g558r`, `g558g`, `pw560`, `pw561`, `g562test`, `ts562`, `g564test`, `ts564`, `f564`, `l564`, `b564.log`, `s564.log`, `d564`, `worker564.log` and `pw565` in `/tmp/hs-review.HYJ8fm`.

The local build used a synthetic production target. These checks do not verify the school site, approve a draft prerequisite or establish mastery.

### Direct entry and practice review on 28 December

| Change | Problem and check |
|---|---|
| IM1 access `1beb41e5b` | Practice allowed access to published checkpoints. The dashboard locked 92 of 93 lessons for a new student. The same test now opens all 93. It records zero completions. IM2 still requires assignments. |
| IM3 next question `e011ff265` | A separate practice result or a long AP history could hide the next IM3 question. The query now reads up to 40 submissions in the IM3 course. Lesson 1.5 Example 7 remains available after a correct Example 5 and a separate Example 6. An assigned miss or an invalid result stops the offer. The tests also checked 40 intervening AP submissions. |
| AP Precalculus teacher review `3bae8de5d` | A correct alternate response hid a regular Independent miss. The teacher can now see the earlier check after successful Guided practice and Form B. A later regular success clears the check. |
| IM3 skill practice `5f7629a11` | Students can open a skill from **My skills**. The page can also reopen one unresolved question from the latest 24 practice answers. It names the missed fields. It skips topic practice and corrected questions. This link does not change the grade or mastery. |

**Checks in the isolated copy**

- The new tests first failed on the previous code. All 1,383 tests passed in 57 suites after the changes. The five selected files had 88.17% line coverage. The root format check found one test file. After formatting that file, the format and lint checks passed. All 155 tests in that suite passed again.
- The unified app passed the type check and the production build. The release check verified both markers. The repository check passed. The local Worker kept the correct sign-in return address for 54 paths. The teacher report returned 401 without sign-in.
- The first browser run timed out during sign-in while other checks ran. The local login page took 71 seconds to load. The three signed-in Chromium tests passed in sequence after the build. They used a local database and synthetic accounts.
- IM1 at 390 pixels. A new student opened Lesson 1.2 from the dashboard and the ready skill. Lesson 1.1 stayed unfinished. The checkpoint stayed blank. The completion count stayed at zero.
- IM3 at 390 pixels. The student opened skill practice and missed different fields on Questions 1 and 3 of the profit model. The student opened Question 3 from **My skills** and corrected coefficient b. A reload exposed the remaining error on Question 1. The student corrected c. The mastery count stayed the same.
- AP Precalculus Topic 1.5. The test submitted three student answers through the local app. The teacher opened the gradebook. The regular 0/1 kept its earlier check after a Form B score of 1/1. A regular 1/1 cleared the check. All three scores remained visible.

The checks used the proposed site name and a synthetic production target. No public site or school data was used. The school deployment, live checks and graph approvals remain open.

### Teacher reports and matched strands on 28 December

| Report | Check |
|---|---|
| IM1 and IM2 | The teacher history separates a first correct answer from a correction. The downloaded file uses the attempt number. The file does not assume that missing work was correct or that the student saw a solution. |
| AP Precalculus | The teacher can copy the valid written grades on one page for one student. The report retains both dates, the earned score, the possible score and any current recommendation. The temporary key clears on a selection, page or student change. |
| MAP Growth | The teacher can exclude a test when the latest decision on a related standard or part still requires a mastery check. Each test has one result. Reasons for exclusion can overlap. The report keeps the student record visible. It never restores a superseded decision. |
| Common Core strands | The comparison keeps the same students in each strand. It uses each student's percentage of mastered standards in that strand. Missing decisions and scores exclude the student from every strand in that comparison. The report does not calculate a correlation for score ranges. |

**Local verification**

The focused tests first reproduced the missing controls and labels. In the isolated copy, 480 app tests passed in 34 suites. The selected files had 85.71% line coverage. The two changed components had 100% line coverage. All 52 focused report tests passed in Chrome. The report tests covered 12 instructional areas and three course totals. Formatting, lint, type checks, the build, release markers and repository checks passed. The local Worker passed 54 return paths. The report returned 401 without sign-in.

With synthetic scores for three matched students, the overall percentage was constant. The report withheld the overall correlation. The Algebra and Functions coefficients were +0.866 and −0.866 for the same students on each course test. A fourth student had no Functions decision. Selecting Algebra alone included that student and changed the coefficient to +0.258. This example checks the calculation. It gives no estimate for a school.

**Signed-in Chromium checks**

- A student completed the earlier step, retry and original checkpoint in IM1 Lessons 5.3 and 14.3 and IM2 Lesson 11.2. The teacher exported the IM1 Module 5 and IM2 Module 11 histories. Each module retained both attempts in the downloaded report. Neither correction awarded mastery.
- In the downloaded report, the IM3 comparison excluded one unresolved case on request. The same three students remained for both strands. The display fit a 390-pixel screen. The print view included both coefficients and omitted student keys.
- The AP Precalculus test used the local student and teacher interfaces to save and grade two Topic 1.1 responses. The teacher copied the two rows together. The report retained the Guided score of 2/2 and Independent score of 1.5/2, the original dates, the grade dates and the recommendation. Changing the selection cleared the key.

The checks used the local app and synthetic records. The school deployment and matched school comparison remain open. The isolated test logs are in `/tmp/hs-review.HYJ8fm`. See `report575`, `g577test`, `pw575-576`, `ts577`, `f577`, `l577`, `b577.log`, `s577.log`, `d577` and `worker577.log`.

### Earlier practice on 28 December

| Change | Result |
|---|---|
| IM2 return | The student can practice without a lesson assignment. If the lesson is unavailable, both return links open the dashboard. An assigned lesson retains its checkpoint link. |
| Earlier steps | There are 15 links to earlier practice from 14 pairs. Four links cross courses. An error on a check or practice question makes the earlier example available. The student needs active course access to open the earlier practice in a separate tab. |
| Previous result | Six checks match across courses. They occur in 14 sets. The app checks the skill, prompt and all answer fields. It shows only the latest valid result for that student in another accessible course. A malformed latest attempt suppresses the notice. The saved record lacks a prompt version. The app keeps the date, result and course separate from current credit. |
| Common Core | The course views have 14 distinct standards with a printed ` (+)` suffix. IM3 and AP Precalculus each have 10. They share six. School codes now match these nodes. Parts of a standard remain separate. The change does not approve a draft or change placement. |

**Signed-in Chrome checks.** Two tests passed at 390 pixels with synthetic students on local Convex. In IM2, a student completed the retry for rows 1012 and 630. Both dashboard links worked after reload. The same student corrected the intersection from (2, 0) to (2, 4) in IM1. After reload, IM2 showed the change from one to two correct coordinates. The current answer fields stayed empty.

A second student had IM1 and IM3 access. The student saw the worked radical example without an IM2 link. The student followed [IM3 Lesson 3.4](../../tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md#follow-an-error-to-an-earlier-step-on-28-december) back through two earlier IM1 checks. The student completed the earliest check, practice and retry. Each original tab retained its own errors until the student corrected them. The IM3 result stayed correct after reload.

**Local verification.** The tests first reproduced all four gaps. Then 846 tests passed in 53 suites. Line coverage was 86.38% for the five selected files. All 65 changed lines with statement starts ran. Formatting, lint, type checking, the release build, the release check and the project check passed. The local Worker preserved 61 sign-in destinations and returned 401 for the private report. The build used the proposed subdomain and a synthetic production target. No deployment, school record or domain setting changed.

The isolated logs are in `/tmp/hs-review.HYJ8fm`. See `g582test`, `pw580-581`, `ts582`, `f582`, `l582`, `b582.log`, `s582.log`, `d582` and `worker582.log`.

### School deployment selection on 28 December

The installed Convex command line tool is version 1.51.0. With a local login, [deploy](https://docs.convex.dev/cli/reference/deploy) selects the default production deployment of the project. A configured name can identify the project even if the default differs. The [release steps](./deploy-runbook.md#build-and-deploy) now check the default against the name in the verified build. Run the lookup only after the school deployment and region are confirmed. Do not change an existing default during release.

The local test used the real build check and simulated the cloud commands in an isolated shell. The old instructions allowed five unsafe cases to reach the simulated deployment. Seven later calls used the project default. All four test groups passed after the change.

- Only an exact dashboard address and a successful lookup reached the simulated deployment. A different name, an extra character, an extra path, empty output and a lookup error each stopped the command. A changed build target also stopped it.
- The seed, four course reads, first teacher and Worker key commands used the checked deployment name. A changed target stopped all three command groups before the simulated calls.

The test used a synthetic target. No cloud command ran. No key was issued. The production deployment, domain and certificate checks remain open. The isolated test is in `/tmp/hs-review.HYJ8fm/test-school-target584.py`. See `runbook-red584` and `runbook-final584`.

### Checkpoint and lesson review on 28 December

| Change | Local result |
|---|---|
| IM1 and IM2, `72b330d18` and `413898044` | Chrome opened practice sets 399 → 405 and 634 → 631. The student returned to the saved step after a reload. The teacher saw each question and the matching key. A correction removed the suggestion. The tests checked 386 review choices across 189 lessons. |
| IM3 Lessons 1.4 and 2.1, `f40c7aa44` | The six examples use sets 750 → 754 and 868 → 867. Chrome returned to Example 8 in Lesson 1.4 and Example 7 in Lesson 2.1. Each kept the score of 5 out of 6. |
| IM3 Lesson 1.5, `bcc329c84` | Examples 8, 15 and 16 use set 750 → 755 for an isolated error in an imaginary coefficient. Earlier errors still lead to completing the square. Chrome restored all seven answers and 6 out of 7 points for Example 15. |
| AP Precalculus, `f1aed8578` | After a miss in Topic 1.5 and a correct Form B answer, the student opened check 776. The return link opened the regular question. A correct regular answer closed the review for the student and teacher. The gradebook kept all three attempts. |
| AP gradebook, `14d249d29` | The signed-in teacher page reached the local Convex limit of 16 simultaneous requests. A test with 41 active students reproduced 41 simultaneous reads. The review now uses at most four at once. The page also requests Topic 1.1 candidates. The test checked duplicate enrollment, an inactive student, roster order and two pages of pending responses per student. The signed-in test then passed. |

**Verification.** The isolated copy used the locked dependencies. The first four changes passed 4,783 tests in 171 suites. After all six changes, 748 tests passed in 24 selected suites. The final run covered 54 of 56 changed lines that start statements. Line coverage for the six selected files was 62.59%. Formatting, lint, type checking, the release build, both release markers and the project check passed. The local Worker preserved 66 sign-in destinations. The signed-out teacher report returned 401.

The logs are in `/tmp/hs-review.HYJ8fm`. See `g589test`, `g597red`, `g597green`, `g598test`, `ts598`, `f598`, `l598`, `b598.log`, `s598.log`, `d598` and `worker598.log`. Two of the five first browser cases passed in `pw585-586-587-590`. The IM3 checks then completed the opening activity and waited for the answer fields. Both passed in `pw595b`. The AP test opened the practice page and reproduced the gradebook failure. The corrected test passed in `pw593`.

The [teacher steps](../../tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md#use-a-missed-step-to-select-practice-on-28-december) use synthetic examples. These checks used local accounts. They did not verify the school domain, production capacity, curriculum approval or an actual MAP Growth correlation.

### Sydney release on 28 December

Daniel approved `hsmath.reading-advantage.com`, Cloudflare Pages with a private Worker and a separate Sydney production deployment. The [runbook](./deploy-runbook.md) supersedes the earlier direct Worker and default deployment instructions. The project already had a different production default. The original Worker had credentials. The release used separate targets and left both unchanged.

| Resource | Verified result |
|---|---|
| App | Clean local master checkout of `9a6dd4e0298b0e8fd6f907ae19df90325bf64e0a` with Node 24.18.0 and the locked dependencies |
| Convex | The IM3 project reference `school` resolved to [reliable-bullfrog-377](https://dashboard.convex.dev/d/reliable-bullfrog-377) in `aws-ap-southeast-2`. The deployment command checked the Sydney origin before upload. Convex confirmed deployment and revocation of the temporary key. |
| Worker | `ra-hsmath-app` started in 53 ms. The upload was 28,197.48 KiB before compression. The code version was `00d67cea-dd87-41c1-9d41-77956486d8c3`. The active version after secret setup was `91fedf6e-76f0-4180-ac5d-b9a77da04c8c`. No Worker domain, preview or public address was active. |
| Pages | `ra-hsmath` deployment `423581bc-ab00-40e1-874f-3b71c8fe551a` reported the exact commit and the `MATH` service binding to `ra-hsmath-app`. The default and deployment addresses returned 404 for `/auth/login`. |
| Hostname | Cloudflare registered the school address. The first DNS check returned the existing wildcard alias to `www.reading-advantage.com`. The target for the explicit `hsmath` alias is `ra-hsmath.pages.dev`. |

**Curriculum.** The deployment had no environment variables before the seed. The seed skipped demo users and progress. A separate read confirmed empty profile and credential tables. The production curriculum query returned the following unique lesson identifiers and slugs.

| Course | Modules or units | Lessons or topics | Practice variants |
|---|---:|---:|---:|
| Integrated Math 1 | 14 | 93 | 6 |
| Integrated Math 2 | 13 | 96 | 71 |
| Integrated Math 3 | 9 | 52 | 501 |
| AP Precalculus | 4 | 58 | 41 |

All 62 IM3 standards, 97 lesson links, 62 objective policies and 87 problem families succeeded. The first verification stopped on 87 failed legacy item matches. A separate read found 59 ambiguous matches and 28 without an eligible activity. No standard was missing. This matches the [original exclusions](../../tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md#check-the-im3-curriculum-load-on-27-december). The release retained all 414 practice items. Each of the 388 current IM3 assignments had one linked item and the exact expected objective. No legacy match earned credit. The 619 variant records do not count every exercise in the four courses.

**Checks.** Tests first failed for the old host, Worker and deployment. Then 1,228 tests passed in 133 suites. The unit coverage report counted 67.44% of lines across the release command and Pages entry. The actual build and command also exercised the file checks outside the test runner. Formatting, lint, type checks, the project check, both React Server Components markers and the dry run passed. Nine isolated command checks verified the release destination and key cleanup. The build and Convex generated local declarations in the isolated checkout. No generated files changed in the main workspace.

The isolated logs are in `/tmp/hs-review.HYJ8fm`. See `ts604`, `g604`, `f604`, `l604`, `d604`, `b604.log`, `w604.log`, `ts606`, `b606.log` and `w606.log`. The checked release used `school.h0A13S8W`. The first live class, privacy approval and matched school assessments remain open.

### Published practice on 28 December

The operator read the shared curriculum from `reliable-bullfrog-377` for release `9a6dd4e02`. The check used the latest published version of each lesson. It checked phase order, section order numbers, text, activity references and active standards. No phase was empty. No section referred to a missing activity.

| Course | Lessons | Phases | Text sections | Activity sections | Standard links | Primary links |
|---|---:|---:|---:|---:|---:|---:|
| Integrated Math 1 | 93 | 918 | 825 | 93 | 150 | 79 |
| Integrated Math 2 | 96 | 978 | 882 | 96 | 168 | 89 |
| Integrated Math 3 | 52 | 1,173 | 631 | 969 | 97 | 70 |
| AP Precalculus | 58 | 406 | 406 | 1 | 109 | 57 |

**Integrated Math 1 and 2.** Each final assessment matched its checkpoint prompt, course and lesson. The standard codes and primary flags matched the course catalogs. A checkpoint alone gives no mastery credit.

**Integrated Math 3.** All 52 lessons used version 2. The 289 Independent phases had 289 initial exercises and 187 additional exercises. Each of the 388 exercises with a skill assignment had one matching practice item. The remaining 88 matched the [written checks](../../../apps/math/curriculum/im3/exercise-checks.json). None had an active mastery assignment. This includes all five exercises in Lesson 7.5 and all six in Lesson 9.1.

**AP Precalculus.** One Worked example appears in the phase sections. The lesson page lists skill checks separately. All 166 activity records matched the release seed. The check compared the component, parameters, grading settings, approval and review eligibility. The local generator returned a problem for each of 12 attempts on each of 112 skills.

The local [lesson handler](../../../apps/math/convex/precalc/course.ts) used a copy of the published curriculum with the test accounts in memory. It returned 113 links to 112 checks across all 58 topics. Topic 3.13 opens the coordinate check in Topic 3.3. One local submission produced one entry in the teacher report. The next attempt was 2. The check gave no automatic mastery credit or scheduled review. The [written assessment](../../../apps/math/curriculum/precalc/assessment-forms.json) covers negative radii and complex numbers separately.

These reads created no records in Sydney. The checks verify links and delivery logic. The [class checks](#four-live-classes) later verified access, saving, reload and teacher results on the school site.

### First synthetic teacher on 28 December

The operator checked the Sydney reference, production target and both release markers at `9a6dd4e02`. The school had no organization, profile, sign-in record, class or enrollment. The deployment had no environment settings.

Daniel selected macOS Keychain for the test login. The operator generated the password in memory and checked the new Keychain entry before setup. The password went to the named Convex deployment through standard input. The operator ran `seed:createFirstTeacher` once and removed all three setup settings.

A separate read confirmed one synthetic school and one active teacher credential for the same profile. There was no demo account, class or enrollment. The environment list was empty. The public Integrated Math 3 query still returned nine modules. The school sign-in and class test remain open.

### School data procedure on 28 December

The [data note](./data-note.md) covers the school deployment at `9a6dd4e02`. Cloudflare reported both required Worker settings. The tutor key, tutor model and demo setting were absent. The [teacher view](../../../apps/math/app/teacher/students/page.tsx) shows 24 recent prerequisite attempts at most. It also shows the latest older result for each step missing from that list.

The [operator functions](../../../apps/math/convex/studentData.ts) cover work across all four courses. The limit counts all roster imports before filtering for the selected student. The export can include other people’s identifiers. School approval, retention and handling of copies remain open under T8.3a.

Four offline browser tests passed with synthetic input. They checked the 12 Integrated Math test areas, the dates of evidence, the same temporary key across courses and separate clearing of student and group tabs. Clearing one tab left the other open with its own entries. No school test results were used. The report does not send these entries to the app.

The note fit on one page on both A4 and US Letter paper in an offline print check with 11-point text and 16 mm margins. No production student export or deletion ran.

### School domain and sign-in on 28 December

The owner completed the domain verification. The operator used the existing Squarespace account to add only the `hsmath` CNAME. The alias points to `ra-hsmath.pages.dev` with a four-hour lifetime. All four authoritative servers and the public resolver returned the new alias. The existing wildcard still points to `www.reading-advantage.com`. Cloudflare confirmed the certificate. The [school sign-in page](https://hsmath.reading-advantage.com/auth/login) returned HTTP 200. Chrome displayed both fields and the sign-in button.

The first live IM3 run `my6wdax7` stopped at teacher sign-in with HTTP 500. It created no class or student. The private diagnostic tests failed four cases at `925706fd7`. The route at `ba3101c50` records only fixed operation names. The test run passed 99 tests. The type check after the build found 14 navigation errors. The build treated the Pages configuration directory as a second router. Moving the files to `cloudflare-pages` fixed the error at `5b63592d4`. All 100 tests in 12 suites passed. The clean build passed the type check, both server marker checks and the Worker dry run. The diagnostic Worker version `bcd45cfe-1b55-44ff-a4df-d1fab69d9b7e` reported an iteration limit at password verification.

The existing password checks require 120,000 iterations. Release `da62dcca8` runs the same functions in two private school actions. The Worker still checks access and issues sessions. It validates the full batch before it requests account creation. No algorithm, iteration count, stored credential or database schema changed. The other apps keep their existing defaults.

The isolated copy used the locked dependencies. The seven test files at `b431658f8` reported two missing modules, 16 failures and 28 passes. The corrected version passed 153 tests in 17 school suites and 69 tests in five shared authentication suites. Root formatting and lint passed before each commit. Both workspace type checks passed. The logs in `/tmp/hs-review.HYJ8fm` are `f630`, `l630`, `r630`, `f631`, `l631`, `t631`, `u631` and `ts631`.

Before the update, the named Sydney deployment contained 299 lessons, one profile, no classes and no enrollments. Both Lesson 1.1 example activities existed. This code update requires no seed or data change. If a check fails, stop the class test. Follow the [recovery instructions](./deploy-runbook.md). Keep the data and the school target. The earlier Worker cannot complete sign-in.

### Live IM3 on 28 December

The operator verified release `da62dcca86e9fd1dbcc0fdfe49f8d580dbe4d5ae` on [the school site](https://hsmath.reading-advantage.com/auth/login). The clean build, type check, both server markers and Worker dry run passed. See `b632.log`, `ts632` and `w632.log` in the same log directory. The Sydney deployment accepted the actions. The operator confirmed removal of the temporary key. No seed ran.

The private Worker version is `709bfb82-e00b-4216-94fc-d47ae1ec32c0`. The upload was 4,831.12 KiB after compression. Startup took 50 ms. Pages deployment `f292101a-531c-495f-b117-303570649535` reported the release commit and the correct service binding. The custom hostname, verification and certificate were active. Both alternate addresses returned 404. The Worker had no public subdomain or preview.

The operator used Node on this Mac with the direct connection. No Hong Kong route was available. All accounts were synthetic. The [class script](../../../apps/math/scripts/pilot/classroom.mjs) created each class and used the same network for all students. The 95th percentile measures the save request. It excludes login, phase completion and reload.

| IM3 run | Signed in, saved, reloaded and shown in gradebook | 95th percentile | HTTP 429 | Provider limits |
| --- | --- | --- | --- | --- |
| `my6x3pwj` | 1 of 1 | 459 ms | 0 | 0 |
| `my6x4527` | 40 of 40 | 1,302 ms | 0 | 0 |
| `my6x5nq3` | 1 of 1 | 450 ms | 0 | 0 |

**Stage A operator sign-off, 28 December.** The last run used additional checks in memory. The teacher assigned Lesson 1.1. The student saw the assignment. The student and teacher saw the same three practice answers, time and 3/3 result. The student finished phases 1 through 5. The guided graph scored 7/7. The independent graph scored 8/8. The student reloaded all eight saved answers and their results. The teacher saw both scores for attempt 1. The gradebook showed In Progress.

The teacher reset the synthetic password. The student signed in, changed the password and signed in again. Two additional students joined through one bulk request. Both signed in and opened the lesson. No request failed. T8.2 and T8.3 cover the data procedure. This run passed the IM3 teacher test. The later capacity check found a [Worker limit](#worker-capacity-on-28-december). Real records still require the school decision in T8.3a.

### Worker capacity on 28 December

The AP Precalculus check `my6x7c3s` passed with one student. The teacher assigned Topic 1.1. The student saw it, saved a written response in 515 ms and reloaded the same work. The teacher saw the result and reset the password. The student signed in again.

The AP run `my6x822l` signed in all 40 students. Twelve lesson opens returned HTTP 500. All 28 submitted responses saved. Their 95th percentile was 625 ms. Ten reloads returned HTTP 500. The gradebook showed 28 saved results. The IM3 follow-up `my6xcn8r` saved and reloaded one response. Its gradebook request returned HTTP 500. Neither run passed. No HTTP 429 occurred.

The Sydney logs showed 68 successful AP lesson queries and 28 successful saves. A separate check opened one synthetic lesson 40 times. Fourteen reads returned HTTP 500. The Worker trace captured 11 `exceededCpu` outcomes. Pages reported a Worker exception. The script did not identify this response as a provider limit. Do not treat the zero counter as proof of capacity.

The teacher gave the first AP response 1/4 for the completed part. The first grade reload returned HTTP 500. A separate read verified the saved score and feedback in both views without a second grade submission. The Cloudflare dashboard showed Workers Free with a 10 ms CPU limit. See the [repeat on Workers Paid](#school-release-on-workers-paid).

IM1 run `my6xfrbx` and IM2 run `my6xgq3o` stopped during assignment with HTTP 500. Neither created a student. A separate check made six read requests to the three Integrated Math teacher pages. Four succeeded. The IM2 assignment page and the IM3 gradebook returned HTTP 500. The trace reported four successful invocations and two CPU limit errors. The first IM3 result above applies only to that run. The operator withheld the class release.

### Common Core evidence on 28 December

Three reviewers checked all 187 proposed Common Core links in the Mastery Advantage review sheet at `measure/tracks/hs_curriculum_coherence_20261215/standards-for-review.csv`. The sheet includes 16 IM1, 48 IM2, 57 IM3 and 66 AP Precalculus rows. The reviewers checked the task and the named standard. The IM1 and IM2 review used selected worksheet items. It did not verify every diagram. The IM3 review checked 62 independent exercises. The AP review compared 62 authored sections with the seed. It located 50 cited problems and their keys.

| Lesson | What the teacher can count |
| --- | --- |
| IM1 9.5 | Items 12, 16a and 23a require a histogram and a description. Check the drawing separately. |
| IM2 8.1 | In relation R, input 0 has two outputs. In S, two inputs share an output. Check the function rule before asking if the function is one-to-one. |
| IM3 8.5 | The normal approximation checks an estimate. Use the simulation task before recording evidence of the simulation method. |
| AP Precalculus 4.12 | Problem 1 checks a stretch and an area factor of 2. Problem 2 checks reflection across the line y = x. |

The operator also compared the 22 draft exception proposals with the candidate. No standard edge connected those tasks to a standard. The IM1 Lesson 13.5 worksheet asks for classification in Items 6–8. Item 22 asks for a definition. Mastery Advantage commit `d999e1a` corrected the source. For IM1 Lesson 1.1, [5.OA.A.2](https://www.thecorestandards.org/Math/Content/5/OA/A/2/) covers the writing of numerical expressions. Require the written expression for that evidence. The answer 47 alone cannot show the grouping or an exponent.

Mastery Advantage commit `db93f2d` corrected 31 draft explanations. All 187 reasons matched across the graph, crosswalk and review sheet. The 106 course tests passed twice. The structure check passed for 2,998 nodes and 7,135 edges. The corrections changed no credit, prerequisite or approval. The school still needs a curriculum decision before it can use the candidate for placement.

### P4 live release verification on 28 December

The phase starts after `d1396923f`. The [school site](https://hsmath.reading-advantage.com/auth/login) serves the [tested IM3 release](#live-im3-on-28-december). The school uses Sydney. The first teacher and student completed the sign-in and saved score checks. The first release failed the later class capacity check. Daniel approved Workers Paid at $5 per month plus applicable usage. The checkout required the owner to enter billing details. The [next release](#school-release-on-workers-paid) used the updated plan.

**Local checks.** The clean copies used Node 24 and the locked dependencies. The baseline came from the accepted P1 logs at `p1-96aa23b87`, the S4 logs and a repeat of D2 at `db7b4bb30`. The comparison included `apps/math`, `apps/integrated-math-1`, `apps/integrated-math-2`, `apps/pre-calculus` and these ten packages. They were `core-auth`, `core-convex`, `rate-limiter`, `lesson-renderer`, `activity-components`, `math-content`, `knowledge-space-core`, `knowledge-space-practice`, `practice-core` and `app-shell`.

The additional D2 results are in `/tmp/hs-review.HYJ8fm/baselines631` and `baselines633`. All four added packages passed all four commands. The earlier IM1 and AP apps had 54 and 52 test failures respectively. The earlier AP type check failed. The IM2 test needed local pipe access. Its permitted repeat passed all 362 tests. The comparator used the repeat. It did not allow the pipe error.

From the repository root, set `CI=true`, `GATES_IM3_BASE=measure/runs/math-pilot-fastlane_20261126/gates/p1-96aa23b87` and `GATES_WORKSPACES` to the named workspace paths. Run `bash measure/tracks/math-pilot-fastlane_20261126/gates.sh <gate> green`. The logs below use the path `measure/runs/math-pilot-fastlane_20261126/gates/green/` inside the specified copy.

| Copy under `/tmp/hs-review.HYJ8fm` | Gate and log | Result |
| --- | --- | --- |
| `live-gates.Mvop1sw0` at `da62dcca8` | `lint/run.EYJjIE28` | Exit 0 in all 14 workspaces. |
| Same | `checks-all/run.FBSzCAHP` | Formatting, type checks and builds passed. Exit 0. |
| Same | `test/run.iblhquyM` | Exit 1. The IM2 fixture omitted the shared course paths. The other 13 workspaces passed. |
| `im2-gates.apz0B5iQ` at `a226c1f5d` | `test/run.MoV33X9R` | Exit 0. The required unified app and the corrected IM2 workspace passed. |

The unified suite passed 20,772 tests in 1,124 files on both runs. It skipped six tests. The corrected IM2 fixture uses the real command and its imports. It leaves the original files intact. All 1,052 IM2 tests passed in 81 files. Five separate extractor tests passed. The IM2 lint, type check and build passed again. The logs are `im2g642`, `extr642` and `guard-*-644`.

The builds regenerated local route declarations. A test copy also rewrote the route list. The operator excluded these generated changes. The clean copy at `a226c1f5d` had no generated changes. The architecture check verified five files. The doctor passed all checks in both copies.

### School release on Workers Paid

On 28 December 2026 Daniel completed the purchase. The operator verified the current plan in Cloudflare. The [school login](https://hsmath.reading-advantage.com/auth/login) uses release `da62dcca86e9fd1dbcc0fdfe49f8d580dbe4d5ae`. The operator checked both D13 build markers and published the same app again.

| Target | Verified selection |
| --- | --- |
| Private Worker `ra-hsmath-app` | `cfad1833-f780-4eae-8559-f04744d01657` |
| Pages `ra-hsmath` on `master` | `fd4bb452-364e-4eed-8de3-a5fb3ee479bf` |
| Pages service binding | `MATH` to the private Worker |
| Convex | `reliable-bullfrog-377` in Sydney |

The school alias and certificate were active. Both alternate Pages addresses returned HTTP 404. The Worker had no public or preview address.

**P5 data check.** The [initial Sydney release](#sydney-release-on-28-december) already included all four courses before the first synthetic class. This update needed no schema change or seed. The operator kept the same backend and used the [recovery procedure](./deploy-runbook.md). A read of the original IM3 class `my6x4527` found all 40 active students and all 40 matching Lesson 1.1 gradebook entries. The check created no records.

The new IM3 run `my6y3dk0` restored the guided work and the independent score of 8/8. The teacher saw the same independent score. The student and teacher views matched on three skills. The AP Precalculus run `my6y4yq1` restored the written work. Both views showed the teacher score of 1/4 and the same feedback. The operator also verified a separate IM3 save, reload and gradebook read after the AP class run in `my6y6649`.

The [14-workspace checks](#p4-live-release-verification-on-28-december) cover the imported app, the teacher features, the pilot safeguards and the class test script. No app or test file changed after the IM2 test correction. The only changes since the P4 checkpoint are Measure records.

### Live teacher checks

P6 follows checkpoint `8bf49fb72`. The app and packages match `da62dcca8`. The [combined review](#p6-teacher-path) covers the original teacher flow. Later checks cover AP gradebook reads at `14d249d29` and private password actions at `da62dcca8`. The [workspace results](#p4-live-release-verification-on-28-december) include both changes.

On 28 December 2026 the operator used teacher and student sessions on the [school site](https://hsmath.reading-advantage.com/auth/login). Each teacher session created a class, assigned Lesson 1.1 or Topic 1.1 and enrolled a student. Each student saw the assignment, saved an answer and reloaded. Each teacher then reset the password. Each student signed in with the new password.

| Course | Single student run | Teacher result |
| --- | --- | --- |
| IM1 | `my6y6b4h` | Checkpoint results showed “Correct on first try”. |
| IM2 | `my6y7emr` | Checkpoint results showed “Correct on first try”. |
| IM3 | `my6y3dk0` | Guided Example 1 showed 7/7. Independent Example 1 showed 8/8. |
| AP Precalculus | `my6y4yq1` | Teacher and student saw 1/4 and matching feedback. |

The IM3 student also changed the password and signed in again. Two additional IM3 students signed in after bulk enrollment. The operator used the live forms and endpoints through Node 24. The earlier Chrome assignment check ran locally.

### Four live classes

On 28 December 2026 the operator ran [the rehearsal script](../../../apps/math/scripts/pilot/classroom.mjs) with Node 24 on one Mac. The Mac used a direct connection to [the school site](https://hsmath.reading-advantage.com/auth/login). No Hong Kong school virtual private network (VPN) was available. Each class ran separately. Within each class, 40 synthetic students completed each step as a group. Each line uses [the same release](#school-release-on-workers-paid) at `da62dcca8`.

| Course | Run | Signed in | Saved | Reloaded | Teacher saw | 95th percentile save | HTTP 429 | Other HTTP errors | Limit errors |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| IM3 | `my6y43nt` | 40 | 40 | 40 | 40 | 1,354 ms | 0 | 0 | 0 |
| AP Precalculus | `my6y5d9l` | 40 | 40 | 40 | 40 | 1,370 ms | 0 | 0 | 0 |
| IM1 | `my6y6kju` | 40 | 40 | 40 | 40 | 1,056 ms | 0 | 0 | 0 |
| IM2 | `my6y7ngr` | 40 | 40 | 40 | 40 | 577 ms | 0 | 0 | 0 |

For IM1 and IM2 the teacher checked each student in **Checkpoint results**. For IM3 and AP Precalculus the teacher checked each student's lesson status in the gradebook. The [separate teacher checks](#live-teacher-checks) verified score details. A separate IM3 student saved in 446 ms after the AP run. Reload and teacher verification passed. The [earlier failures](#worker-capacity-on-28-december) occurred on the previous version.

**Stage B sign-off.** Codex, release operator, 28 December 2026. IM3 and AP Precalculus passed on the same site. IM1 and IM2 also passed. P8 follows `f8d79789e` and uses the [same workspace gates](#p4-live-release-verification-on-28-december). The export and deletion tests used local synthetic records. No operator removed school data. The [data note](./data-note.md) lists the open school decisions. This rehearsal does not authorize use of real records.

### Repository visibility on 28 December

GitHub reports a public personal repository with default branch `master` at `aabd3e6b7`. The local branch was 1,247 commits ahead at `8eb970ecf` when this check began. The local math workflow paths use `apps/math`. The remote sample used the old Integrated Math 3 path.

All five workflows use `ubuntu-latest`.

- `ci.yml` has up to 28 jobs. They include 20 package checks, one boundary check, two app checks, one end-to-end check and four app matrix entries. It runs on pushes to `master` or `main`, on pull requests and on manual dispatch. It ignores changes to `.gitignore` alone.
- `jsdoc-typed-params.yml` has one job. It checks selected math paths, shared packages, the guard script and its workflow. It uses the same branch, pull request and manual triggers with path filters for pushes and pull requests.
- `scale-benchmarks.yml` has one job on Monday at 06:00 UTC or on manual dispatch. Each of the two deploy workflows has one manual job.

The reviewer used `gh run list` and the job times for each run. The calculation rounds each job up to the next full minute. It includes failed jobs and time spent on cancelled jobs. It excludes skipped jobs and ten cancelled entries with no positive elapsed time. All runs had one attempt. [Run 51519249178](https://github.com/bodangren/ra-math-advantage/actions/runs/51519249178) took 577 seconds of wall time. Its 28 jobs totalled 47 rounded minutes. The public billing API recorded zero billable milliseconds.

- 28 November through 27 December UTC, 30 full days. The five matrix runs used 42, 43, 44, 47 and 48 minutes. The mean was 44.8 minutes. The median wall time was 8 minutes 6 seconds. Two guard runs and four benchmark runs added one minute each. Total estimated use was 230 minutes ($1.38) at private Linux rates.
- 1 through 30 November UTC. The 46 matrix runs used 1,037 minutes. The 18 guard runs and two benchmark runs added 20 minutes. Total estimated use was 1,057 minutes ($6.34). The 44 failed matrices skipped 198 jobs. Each cancelled run used 21 minutes.
- November volume at the recent mean, keeping the two cancellations. The estimate is 44 × 44.8 + 42 + 18 + 2 = 2,033.2 Linux minutes ($12.20).

[GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) gives a personal GitHub Free account $12 of shared monthly compute. GitHub Pro includes $18. At the [Linux rate](https://docs.github.com/en/billing/reference/actions-runner-pricing) of $0.006 per rounded job minute, these cover 2,000 and 3,000 minutes respectively if the full amounts are available. Standard public runners remain free.

The repository remains public under T9.2a. Both historical samples fit $12, but the busy-month estimate exceeds it. The account API did not return the plan. Other compute use is unknown. Neither sample contains a successful matrix. The [private Ubuntu runner](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) has two cores and 8 GB of memory. The public runner has four cores and 16 GB. Private runtimes can differ. No manual deployment, rerun, pull request or storage costs are included in this estimate.

The current tree contains 214 PDFs. Each of the two IM2 worksheet folders under the app public directories contains 96. Another public folder contains 18. Four generated packets are under `output/pdf`. No tracked PDF remains under an app's source curriculum directory. The original inventory under T9.1 predates the move. Git history is unchanged.

### Signed class rehearsal on 28 December

**Release operator** Codex, 28 December 2026. The operator verified [the school login](https://hsmath.reading-advantage.com/auth/login) on one Mac over a direct connection. Chrome verified the login page. Node 24 used the forms and application endpoints for the [teacher and student checks](#live-teacher-checks) and [40-student classes](#four-live-classes). No school VPN was available. The operator did not test school devices or the school network.

| Check | IM1 | IM2 | IM3 | AP Precalculus |
| --- | --- | --- | --- | --- |
| The teacher signed in and created a class. | Pass | Pass | Pass | Pass |
| The teacher created an account and assigned the first lesson or topic. | Pass | Pass | Pass | Pass |
| The student signed in and saw the assignment. | Pass | Pass | Pass | Pass |
| The student submitted work and reloaded the saved answer. | Pass | Pass | Pass | Pass |
| The teacher verified the class result and score. | Pass | Pass | Pass | Pass |
| The teacher reset the password. The student signed in again. | Pass | Pass | Pass | Pass |

The tested code was `da62dcca86e9fd1dbcc0fdfe49f8d580dbe4d5ae`. Daniel must supply the privacy terms and retention rule. He must authorize real records and the first real class. The school must verify network access. The [glossary review](./glossary-review.csv) contains 1,236 entries for language review.

### Release scope for acceptance

P9 follows `367d19c5a`. The operator compared `da62dcca8` with `7005d6902` using `git diff --name-only`. Only Measure records and the IM2 inventory test at `a226c1f5d` changed. The [release checks](#p4-live-release-verification-on-28-december) cover the 14 workspaces, including that correction. The P9 checkpoint and plan update change only records. Compare the final review commit with the release before acceptance.

- The base track supplied the IM3 move, course data, routes and themes. Keep the current sign-in system for this pilot. The two Convex Auth v2 phases remain separate.
- The school site serves all 299 lessons and topics. The AP Precalculus import includes practice, grades, lesson data and tests. The IM1 and IM2 paths use their own checkpoint results. Reuse the pilot checks in the course tracks. Verify the remaining course contracts before retiring the original apps.
- The deployment track supplied the school target, build checks and release procedure. The other apps, old resources and the general release process remain separate. The operator changed no Business Math resources.
- The pilot uses the existing course graph. The [Common Core review](#common-core-evidence-on-28-december) does not approve the draft curriculum links. A school comparison still requires matched Integrated Math MAP Growth results. No real results were available.

### Independent phase acceptance

The independent reviewer passed P1 through P9 on 28 December 2026 at `31ee28b7253399b60a83717ef84f6d20a4d1ffec`. The reviewer verified the nine checkpoints, the plan note and six retrospective task notes. The app and package files matched `da62dcca8`. The 14-workspace logs showed 35,742 tests passed and seven skipped. Formatting, lint, type checks, builds and Doctor passed.

The reviewer found no blocker for the synthetic pilot. The [signed rehearsal](#signed-class-rehearsal-on-28-december) covers four separate classes on a direct connection. School devices, the school network, school privacy terms, retention, real records and the first real class remain open. The app uses no AI tutor. The school still needs to review curriculum and language.

The archive moves the glossary review file. A test copy reproduced the missing file error at the old path. The glossary test now reads the archived file. This change affects no app request or grade.
