# Business Math development

Use the dependency versions in this app's package file and the root lockfile. The app uses React, TypeScript, Vite, and vinext. Convex stores users, curriculum, progress, and submissions. Cloudflare Workers serves the deployed app.

## Local setup

Run commands from `apps/bus-math-v2`. Install dependencies from the repository root only after approval. Copy `.env.example` to `.env.local`. Use the URL of the local Convex deployment. Keep `AUTH_JWT_SECRET` and `CONVEX_DEPLOY_KEY` private.

Run `npm run dev:stack` to start the local Convex backend and the app. Use `npm run dev` only when the backend is already running. A successful frontend build does not prove that the backend is available.

Before changing Convex code, read `convex/_generated/ai/guidelines.md`. The app uses cookie sessions. Browser components call authenticated app routes for private data. Only server code can call internal Convex functions.

## Verification

Run `npm run typecheck`, `npm run lint`, `CI=true npm test -- --maxWorkers=2`, and `npm run build`. The vinext build does not enforce TypeScript types. Run the Playwright browser tests after these checks.

## Curriculum and resources

The published curriculum is assembled in `lib/curriculum/published-manifest.ts`. Unit 1 content is in `lib/curriculum/generated/unit1-authored.ts`. Reviewed Units 2-8 instruction is in `lib/curriculum/reviewed-instruction.json`. The capability graph is in `curriculum/skill-graph`.

Workbook assignments are in `lib/curriculum/workbooks`. In a starter grid, `null` makes a cell editable. The other values supply locked data. Store linked sheets in a single grid. Each sheet has a name and row count. Use local addresses in student formulas. Use positions in the full grid for rubric cells, targets and changed inputs. The teacher view converts these positions to sheet addresses.

Use `../../node_modules/.bin/tsx scripts/project-business-practice.ts` after a curriculum change. Check the graph and activity tests before seeding.

Archive templates in `resources/student-workbooks` and solutions in `resources/workbooks`. Keep both out of the public directory. Only staff can retrieve the archived templates and source datasets. Students use the data in the assigned grid.

## Workbook review

New accounts that a teacher creates join that teacher's Business Math class. The demo seed creates its own enrollment. For an existing roster, an administrator can run the internal mutation `seed:assignWorkbookRoster` with `teacherUsername` and `studentUsernames`. Use an authenticated administrator identity for the same organization. Check the returned inactive count. The command leaves withdrawn and completed memberships unchanged. Students can save drafts before enrollment. The app requires an active teacher before it records an attempt. A new assignment does not grant access to earlier submissions.

The server checks the submitted formulas with changed inputs. With a configured provider, artificial intelligence proposes a score for each criterion. The teacher can approve the proposal or enter a score. If a proposal is unavailable, the teacher can still enter the grade. The latest submitted attempt determines the current review status. Each submission retains its own evidence and decision. A pending submission can complete the work phase. It cannot grant a grade or mastery.

Use `BM2_WORKBOOK_PROVIDER=manual` to disable workbook model requests. Leave the variable unset to use the OpenRouter spreadsheet role. For direct OpenAI grading, set `BM2_WORKBOOK_PROVIDER=openai` and `BM2_OPENAI_GRADING_MODEL` on the server. Supply `OPENAI_API_KEY` through the runtime secret service. Keep the key out of files and browser settings. The server rejects redirects. A failed request leaves the attempt available for manual review. A teacher can request another proposal after the waiting period. A retry can incur a charge.

Run the browser tests on an isolated deployment with demo accounts. The tests create student accounts. Use the default test to verify manual grading. Use `BM2_E2E_PROPOSAL=1` only with a local simulator. For OpenRouter, set `OPENROUTER_API_BASE` to the local endpoint. For OpenAI, intercept the Responses request in the local Worker simulator. Block external requests. Return one score for each rubric item. Return full credit for the completed Lesson 1.4 and 2.1 examples. The test approves one proposal and replaces the other.

Keep independent skill practice off until the teacher approves the mappings, prerequisites, questions and answer keys. Then set `BM2_SKILL_REVIEWS=enabled` on the approved server. Follow the [classroom checks](../../measure/tracks/graph-node-practice-program_20260907/bm2-classroom.md) for grading and mastery.

## Deployment

Use `.github/workflows/business-math-deploy.yml` for this app. Configure the `business-math-production` GitHub environment with `BM2_CONVEX_URL`, `CLOUDFLARE_API_TOKEN`, and `CLOUDFLARE_ACCOUNT_ID`. Set the worker's private authentication and Convex secrets before release. The workflow deploys `dist/server/wrangler.json` after the app checks pass.

Deploy the matching Convex backend before the worker release. Use an explicitly selected Business Math deployment. Test this backend and the built worker together before release. The frontend workflow does not deploy the backend.

Curriculum seeding is a separate operation. Select the deployment explicitly. Verify published phase identity and existing progress before a seed. Never seed production as part of a frontend build.

## Reviewed curriculum version

Units 2–8 and the capstone use version 3. Unit 1 Lessons 1, 4–7 and 11 use version 3. The other Unit 1 lessons use version 2.

The seed preserves existing phase IDs for unchanged content. It rejects a content change under an existing version number. It keeps earlier lesson versions, activity records, submissions, and progress. The current dashboard shows the latest published version. Learners must complete changed tasks in that version. Do not copy old completion records to new assessments. A teacher must review earlier evidence before deciding whether a learner needs an accommodation.

Run a seed first on a database copy. Review the version transition before a release. The local review used a copied backend on ports 3212 and 3213. It did not change production data.

## Node development option

If the installed Cloudflare development runner fails, use `BM2_DEV_RUNTIME=node npm run dev`. This option applies only to the development server. Production builds still use the Cloudflare plugin. Verify both the build and the built worker before release.

## Spreadsheet formulas

The browser and server use the same course functions. The installed parser supplies standard arithmetic and aggregate functions. `lib/activities/spreadsheet-functions.ts` supplies the missing financial functions, SWITCH, and scalar XLOOKUP. XLOOKUP returns one cell. It does not create spilled arrays. Invalid formulas return an error and cannot satisfy a numeric target. IRR stops after 100 iterations if the cash flow does not converge.

Financial functions use the cash-flow signs and payment timing in the [Microsoft PMT specification](https://support.microsoft.com/en-US/Excel/pmt-function) and [PV specification](https://support.microsoft.com/en-us/excel/functions/pv-function). NPV discounts its first cash flow by one period. IRR treats its first cash flow as time zero. See the [Microsoft NPV specification](https://support.microsoft.com/en-us/excel/functions/npv-function) and [IRR specification](https://support.microsoft.com/en-us/excel/functions/irr-function).
