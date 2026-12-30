# Business Math development

Use the dependency versions in this app's package file and the root lockfile. The app uses React, TypeScript, Vite, and vinext. Convex stores users, curriculum, progress, and submissions. Cloudflare Workers serves the deployed app.

## Local setup

Run commands from `apps/bus-math-v2`. Install dependencies from the repository root only after approval. Copy `.env.example` to `.env.local`. Use the URL of the local Convex deployment. Keep `AUTH_JWT_SECRET` and `CONVEX_DEPLOY_KEY` private.

Run `npm run dev:stack` to start the local Convex backend and the app. Use `npm run dev` only when the backend is already running. A successful frontend build does not prove that the backend is available.

Before changing Convex code, read `convex/_generated/ai/guidelines.md`. The app uses cookie sessions. Browser components call authenticated app routes for private data. Only server code can call internal Convex functions.

## Verification

Run `npm run typecheck`, `npm run lint`, `CI=true npm test -- --maxWorkers=2`, and `npm run build`. The vinext build does not enforce TypeScript types. Run the Playwright browser tests after these checks.

## Curriculum and resources

Business Math takes a full school year. Semester 1 has 18 to 20 weeks for 88 days of lessons. Each of the eight units has seven instruction days, three project days and one test day. Each period lasts 40 to 45 minutes. Plan 40 minutes for required work.

Semester 2 has about 15 weeks before graduation. The capstone takes 13 weeks. Each weekly lesson assumes five periods. The 80-minute workbook phase spans two periods. Students save a draft in the first period. They check, revise and submit it in the second. Confirm the school timetable before assigning dates.

The published curriculum is assembled in `lib/curriculum/published-manifest.ts`. Unit 1 content is in `lib/curriculum/generated/unit1-authored.ts`. Reviewed Units 2-8 instruction is in `lib/curriculum/reviewed-instruction.json`. The capability graph is in `curriculum/skill-graph`.

Workbook assignments are in `lib/curriculum/workbooks`. In a starter grid, `null` makes a cell editable. The other values supply locked data. Store linked sheets in a single grid. Each sheet has a name and row count. Use local addresses in student formulas. Use positions in the full grid for rubric cells, targets and changed inputs. The teacher view converts these positions to sheet addresses.

Use `../../node_modules/.bin/tsx scripts/project-business-practice.ts` after a curriculum change. Check the graph and activity tests before seeding.

Archive templates in `resources/student-workbooks` and solutions in `resources/workbooks`. Keep both out of the public directory. Only staff can retrieve the archived templates and source datasets. Each student saves and submits their own workbook in the app. Keep file import and export disabled.

## Workbook review

New accounts that a teacher creates join that teacher's Business Math class. The demo seed creates its own enrollment. For an existing roster, an administrator can run the internal mutation `seed:assignWorkbookRoster` with `teacherUsername` and `studentUsernames`. Use an authenticated administrator identity for the same organization. Check the returned inactive count. The command leaves withdrawn and completed memberships unchanged. Students can save drafts before enrollment. The app requires an active teacher before it records an attempt. A new assignment does not grant access to earlier submissions.

The server checks the submitted formulas with changed inputs. For eligible workbooks, the configured artificial intelligence (AI) provider proposes a score for each criterion. The teacher must approve the proposal or enter a grade for each attempt. If a proposal is unavailable, the teacher can still enter the grade. Each submission retains its own evidence and decision. A pending submission can complete the work phase. It cannot grant a grade or mastery.

Score the Week 12 journal by criterion. The gradebook excludes the draft points. In Week 13, the plan and model can receive a preliminary AI grade. The teacher records the defense outcome separately. The teacher observes the pitch, model tour and peer critique and grades `capstone-presentation-record` manually. The app blocks AI requests and retries for this record. The final grade requires all teacher decisions and a successful defense.

Use `BM2_WORKBOOK_PROVIDER=manual` to disable workbook model requests. Leave the variable unset to use the OpenRouter spreadsheet role. For direct OpenAI grading, set `BM2_WORKBOOK_PROVIDER=openai` and `BM2_OPENAI_GRADING_MODEL` on the server. Supply `OPENAI_API_KEY` through the runtime secret service. Keep the key out of files and browser settings. The server rejects redirects. A failed request leaves the attempt available for manual review. A teacher can request another proposal after the waiting period. A retry can incur a charge.

Run the browser tests on an isolated deployment with demo accounts. The tests create student accounts. Use the default test to verify manual grading. Use `BM2_E2E_PROPOSAL=1` only with a local simulator. For OpenRouter, set `OPENROUTER_API_BASE` to the local endpoint. For OpenAI, intercept the Responses request in the local Worker simulator. Block external requests. Return one score for each rubric item. Return full credit for the completed Lesson 1.4 and 2.1 examples. The test approves one proposal and replaces the other.

For the Week 1 proposal simulation, return zero for the blank `reflection` in B13. The server rejects any positive score for a blank reflection. Return full credit for the other criteria in this test. The teacher must see the warning about missing evidence before approval. Use **Check for preliminary grade** to read the result without another model request.

For the full capstone rehearsal, use a disposable local class. Enable skill reports on the local test server. Select manual grading. Set `BM2_E2E_CAPSTONE=1` for the browser test. The student submits all 14 workbooks and a retake. The teacher corrects the journal score and the defense. Check that all 56 individual skills remain unseen.

Keep independent skill practice off until the teacher approves the mappings, prerequisites, questions and answer keys. Then set `BM2_SKILL_REVIEWS=enabled` on the approved server. Follow the [classroom checks](../../measure/tracks/graph-node-practice-program_20260907/bm2-classroom.md) for grading and mastery.

## First teacher

Run this one-time operation separately from deployment and curriculum publication. Rehearse it on an isolated Business Math deployment first.

1. Confirm the deployment name in Convex. Check `organizations`, `profiles` and `auth_credentials`. Use an empty database or one with only `demo-org` and its demo accounts. The permitted accounts are `demo_admin`, `demo_teacher` and `demo_student`. Each role must match the username. Each credential must match its profile. Existing lessons and progress can stay. Stop if any other account exists, even if it is inactive. Ask the school administrator which account to use. Do not delete records to rerun setup.
2. Leave `BM2_SEED_DEMO` unset on Convex and the Worker.
3. Set `BM2_SCHOOL_NAME` and `BM2_TEACHER_USERNAME` on the selected Convex deployment. Do not use a username that starts with `demo_` or ends with `@demo`.
4. Set `BM2_TEACHER_PASSWORD` through the secure Convex deployment settings. Use 8 to 255 characters with a letter and a number. Do not use leading or trailing spaces. Keep the password out of files, command arguments, chat and logs.
5. Replace `DEPLOYMENT_NAME` with the verified name. Run `npx convex run seed:createFirstTeacher --deployment DEPLOYMENT_NAME`. The internal action checks the accounts and uses the private Node action to hash the password. One mutation checks the accounts again, disables demo sign-in and creates one school and one teacher. The action returns `null` on success.
6. Remove all three setup variables immediately, even if the command fails. If it fails, check the deployment and the three tables before another attempt.
7. Sign in as the teacher. Create one student account. Check the class roster and student sign-in. Use synthetic accounts for the rehearsal.

The operation keeps all demo profiles, credentials and progress. The new school blocks demo provisioning even if an operator enables `BM2_SEED_DEMO` later. If the school already had other accounts before setup, ask the deployment operator to check and disable any active demo credentials separately.

Use `BM2_SEED_DEMO=true` only for isolated tests with synthetic data. The internal mutation `seed:seedDemoAccounts` also requires an existing administrator identity. Supply that identity when you run the mutation. Use demo accounts only in a local development or test server. Production and preview sign-in reject the three demo usernames. Remove the setting after the test.

## Deployment

Keep the Worker offline until the designated release track restores it. Do not run the legacy GitHub deployment workflow. Follow the [track order](../../measure/current_directive.md). The unified math tracks precede the Business Math migration to Convex Auth v2 (planned: bm2-convex-auth-v2_20261114).

The [production deployment track](../../measure/tracks/prod-deploy-pipeline_20261114/spec.md) defines the local release procedure (planned: prod-deploy-pipeline_20261114). Follow its preflight and build checks. Check both server markers in decision D13 before deployment. Deploy the matching Convex backend before the Worker. Test the sign-in page and home page. If the checks fail, follow D13 to restore an eligible Worker version or disable the Worker and previews.

Keep curriculum publication separate from deployment. Never seed a course or create demo accounts during a production release. Obtain curriculum approval before publication. Confirm the Business Math deployment name and the restore procedure. Save a snapshot. Run `npx convex run seed:publishCurriculum --deployment DEPLOYMENT_NAME` as a deployment operator. The internal action runs one mutation per unit and one for the capstone. It needs no school account. Keep the Worker off until all nine transactions pass. After an interruption, repeat the command on the same commit. Verify the 101 lessons, the published phases and existing progress.

## Reviewed curriculum version

Unit 1 uses these versions in lesson order from 1 to 11 — `3, 2, 2, 4, 3, 3, 4, 3, 3, 3, 4`. In Units 2 to 8, project lessons 8 to 10 use version 4. The other lessons in these units use version 3. Capstone Weeks 1 to 12 use version 1. Week 13 uses version 4. It keeps the original `capstone-investor-ready-plan` address and final workbook.

The 24 revised project lessons keep the same workbook activities. Students can open their drafts and graded work. They must complete the revised phases. A student who already submitted the same workbook does not need to submit it again.

The seed preserves existing phase IDs for unchanged content. It rejects a content change under an existing version number. It keeps earlier lesson versions, activity records, submissions, and progress. The current dashboard shows the latest published version. Learners must complete changed tasks in that version. Do not copy old completion records to new assessments. A teacher must review earlier evidence before deciding whether a learner needs an accommodation.

Rehearse the transition from 89 to 101 lessons on an approved, isolated database copy. Save a snapshot first. Check the timing changes, drafts, submissions, teacher decisions and progress after publication. Restore the snapshot and compare the records. The publisher rejects older lesson versions. A Worker rollback cannot restore the database.

## Node development option

If the installed Cloudflare development runner fails, use `BM2_DEV_RUNTIME=node npm run dev`. This option applies only to the development server. Production builds still use the Cloudflare plugin. Verify both the build and the built worker before release.

## Spreadsheet formulas

The browser and server use the same course functions. The installed parser supplies standard arithmetic and aggregate functions. `lib/activities/spreadsheet-functions.ts` supplies the missing financial functions, SWITCH, and scalar XLOOKUP. XLOOKUP returns one cell. It does not create spilled arrays. Invalid formulas return an error and cannot satisfy a numeric target. IRR stops after 100 iterations if the cash flow does not converge.

Financial functions use the cash-flow signs and payment timing in the [Microsoft PMT specification](https://support.microsoft.com/en-US/Excel/pmt-function) and [PV specification](https://support.microsoft.com/en-us/excel/functions/pv-function). NPV discounts its first cash flow by one period. IRR treats its first cash flow as time zero. See the [Microsoft NPV specification](https://support.microsoft.com/en-us/excel/functions/npv-function) and [IRR specification](https://support.microsoft.com/en-us/excel/functions/irr-function).
