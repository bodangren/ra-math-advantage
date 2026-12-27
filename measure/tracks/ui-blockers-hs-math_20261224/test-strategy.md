# Test Strategy: HS Math UI Blockers

Track: `ui-blockers-hs-math_20261224`. Lane: full, review-a, phase acceptance and final acceptance.
[spec.md](./spec.md) sets each contract. [plan.md](./plan.md) names the test files and the assertions. This file adds only what Red and Green need.

## Rules for all phases

### Commands

`H` is `~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh`. `W` is the workspace of the changed code.

- Focused: `H env CI=true npm run test --workspace=W -- <test files>`. The file paths are relative to `W`.
- Full: `H env CI=true npm run test --workspace=W`. The IM3 run takes about 16 minutes.
- Lint: `H npm run lint --workspace=W`.
- Type check: `H npm run typecheck --workspace=W`.

### Gates

- **Red:** run the focused command of the phase. Each case that the phase marks "fails at base" must fail at an assertion or at a missing export. A mock error is not a Red result. Record the exit code and the failed case names.
- **Green:** the Red files and the regression files pass. Lint and the type check pass.
- **Closeout:** the full tests, lint and the type check of each changed workspace pass. The base passes, so each failure is new.
- **Intentionally red:** between the Red commit and the Green commit, the focused files, the full suite and the type check can fail. Do not run the full suite in this interval. Do not use `skip` or `todo` to hide a case.

### Base SHA

After the commit of this file, the orchestrator runs `git rev-parse HEAD` and records the result as `phase_base_sha`. Do this before Red starts. For each later phase, capture it after the closeout of the previous phase.

### Proof levels

- A source test reads a file. It proves the text only, not the behaviour.
- A jsdom test with real components proves the client behaviour. It does not prove layout, color, a server render or a deployed Convex schema.
- IM3 has no `convex-test` package. A mock database does not check a schema, an index or a transaction.
- Do not add a dependency. Do not deploy.
- A browser review needs a local run of the app. Without it, record "built, not proven in a browser".

### Anti-patterns

- **A1 (substring signal):** use exact accessible names. Scope each query with `within(...)`. Fails when the element with the exact name is absent.
- **A3 (loose value):** compare exact values, for example `aria-valuenow` equals `"33"`. Fails on each other value.
- **A4 (vacuous pass):** each "absent", "disabled", "no request" or "no row changes" assertion needs a positive control in the same test. Wait for the event that ends the action, then assert. Fails when the action did not run.
- **A5 (false claim):** write "pass" only with the command and exit code 0.
- **A7 (broad filter):** a source check states the exact number of files that it reads. Fails when the list is empty or short.
- A2, A6 and A8 to A11 concern publish gates, registry notes and Measure scripts. No phase test needs them. A6 still applies to the closeout note: do not write "fixed" for a result without proof.

## Phase 1: IM3 lesson progress and lesson exit

Risk: **medium**. Security review: no. UX/API review: yes. Adversarial testing: yes. Browser review: yes.

Red files:

```
__tests__/components/lesson/LessonRenderer-phase-status.test.tsx
__tests__/app/student/lesson-saved-activity.test.tsx
__tests__/convex/student-next-lesson.test.ts
__tests__/app/student/lesson-with-renderer.test.tsx
__tests__/components/lesson/LessonCompleteScreen.test.tsx
__tests__/components/textbook/LessonPageLayout.test.tsx
__tests__/components/lesson/lesson-keyboard-navigation.test.tsx
```

Green regression (focused, with the Red files): `__tests__/components/lesson __tests__/components/textbook __tests__/app/student __tests__/app/teacher/lesson.test.tsx __tests__/a11y/student-nav-layout.test.tsx __tests__/convex/student __tests__/convex/selected-worked-lesson-consumer.test.tsx`

### HSL-2 traps

- The sidebar button and the stepper buttons can have the same name. jsdom also renders the desktop stepper and the mobile stepper. Scope with `within` on the navigation "Lesson outline" or "Lesson phases".
- The next phase opens after a 300 ms timer. Wait for phase 2 before you click phase 1.
- At base, these cases pass: the failure case and the server case. They are guards. In the failure case, wait for `role="alert"` first.
- At base, the skip case passes some assertions. Its Red proof is: after the return to phase 1, phase 2 is enabled, "Skipped" shows, and no "Completed" button exists.
- Check marks: assert the sidebar name "(completed)" and also the icon `.lucide-check` in the desktop stepper, after phase 2 opens.
- Add this count case (fails at base): skip phase 1, complete phase 2, complete phase 3. The screen shows "2 / 3 phases completed" and no "All phases complete!".
- Optional practice case: read the props of the element that the page returns. Use a real key of `lessonChecks` and a real example number, or the case cannot pass.
- `phasesWithStatus` must stay memoized. Effects depend on `activePhase`. The worked review tests in the regression set guard this.

### HSL-1 traps

- `getNextLesson` test: call `_handler` with a mock database, as `student-lesson-activity-props.test.ts` does. The mock supports `db.get`, `eq`, `gt`, `gte`, `order`, `collect`, `first`, `take`, `unique` and async iteration. Thus the mock does not set the query form.
- Insert the mock rows out of order. The mock returns them in index order. Assert that the query used `by_unit_and_order`.
- Add cases (each fails on the wrong value): a later draft version does not give the title; a published version without a title gives the lesson title; the current lesson is never the result; `getNextLesson.isInternal` is `true`.
- Page test: the mock of `fetchInternalQuery` selects its result by query name. Use different unit and lesson numbers, and assert the exact arguments.
- New state case: use `rerender` on the same tree. A second `render` passes at base and proves nothing. The mocked renderer keeps its first `lessonSlug` in state.
- `lesson-saved-activity.test.tsx` returns one result for each query now. Add `getNextLesson` to its mock and return `null` for it.
- The header link "Dashboard" and the link "Back to dashboard" exist together. Use the exact names.
- The header link adds one Tab stop. Update each Tab and Shift+Tab sequence in the keyboard test.
- Do not put the header link in a `nav` element. `LessonPageLayout.test.tsx` expects one navigation.
- Completion screen: also click the phase that is already active. The screen must close without a change of the phase number.

### Adversarial and browser targets

- A save is in progress and the student opens an earlier phase. The status goes to the saved phase only.
- Two clicks on "Mark Complete" send one request.
- Browser at 360 px and desktop: the header link, the sidebar overlay, the completion screen, and a move to the next lesson.

## Phase 2: IM3 study review load and saved results

Risk: **high** (student writes and a schema change). Security review: yes. UX/API review: yes. Adversarial testing: yes. Browser review: yes.

Red files:

```
__tests__/app/api/study
__tests__/lib/study/srs.test.ts
__tests__/convex/study.test.ts
__tests__/convex/schema-study.test.ts
__tests__/components/student/base-review-session.test.tsx
__tests__/components/student/StudySave.test.tsx
__tests__/components/student/SpeedRoundGame.test.tsx
__tests__/app/student/study
```

Green regression: add `__tests__/components/student __tests__/convex/srs`. Run the tests, lint and type check of `packages/study-hub-core` too.

Risks that a test must cover:

- A `userId` or `studentId` in a request has no effect.
- The mock database does not check the schema. For `rateStoredTerm`, assert the exact key set of `fsrsState` against `schema.ts`, number dates, and `elapsed_days` 0.
- A lost response: the mock server writes, then the client request rejects. Retry sends the same body. One record exists.
- A new render sends no request again. Assert the exact request count.
- A speed round sends one session: answer the last question, then advance the timer past its end.
- The server import source check reads four client files.

## Phase 3: IM3 flashcards start and matching

Risk: **low**. Security review: no. UX/API review: yes. Adversarial testing: no. Browser review: yes.

Red files: `__tests__/app/student/study/flashcards-page.test.tsx __tests__/app/student/study/matching-page.test.tsx __tests__/components/student/MatchingGame.test.tsx`

Green regression: add `__tests__/components/student`.

Risks: the class absence checks pass with no card, so assert 12 cards first. The card order is random, so find pairs by text. "Play again" gives a different `attemptId`. jsdom cannot prove full definitions at 360 px; the browser review does.

## Phase 4: practice review page, dark mode and teacher navigation

Risk: **medium**. Security review: no. UX/API review: yes. Adversarial testing: no. Browser review: yes.

Red files: `__tests__/app/teacher/srs-dashboard-page-source.test.ts __tests__/app/teacher/srs-dashboard-page.test.tsx __tests__/app/teacher/layout.test.tsx __tests__/app/teacher/dashboard.test.tsx __tests__/app/teacher/lessons.test.tsx __tests__/app/curriculum.test.tsx __tests__/components/teacher/ClassSelector.test.tsx __tests__/components/teacher/TeacherNavigation.test.tsx __tests__/components/teacher/srs`

Green regression: add `__tests__/app/teacher __tests__/a11y`.

Risks:

- jsdom does not find the HTTP 500. The source test is a guard only. The proof is a build that returns 200 on `/teacher/dashboard/srs`.
- The server page passes no function to a client component.
- The layout renders nothing before the session check passes.
- Each test of the navigation sets `usePathname`. The global mock returns "/".
- Dark mode needs the browser review. Also check that the navigation covers no content at 360 px.

## Phase 5: password reset in IM3

Risk: **critical**. Security review: yes. UX/API review: yes. Adversarial testing: yes. Browser review: yes.

Red files: `__tests__/app/api/users/reset-student-password/route.test.ts __tests__/components/teacher/ResetPasswordControl.test.tsx __tests__/app/teacher/students.test.tsx`

Green regression: add `__tests__/app/api/users __tests__/app/auth`. Run the tests, lint and type check of `packages/app-shell` too.

Risks:

- In the route test, run the real `_handler` of `resetStudentPassword` on an in-memory credential. Then the new password verifies, and the old password fails.
- The password is in one success response only. Spy on each `console` method. A rejected mutation gives no password in a response or a log.
- `teacherProfileId` and each identity come from the session.
- Browser: reset a test student, then sign in with the new password and with the old password.

## Phase 6: password reset in IM1, IM2 and Pre-Calculus

Risk: **critical**. Security review: yes. UX/API review: yes. Adversarial testing: yes. Browser review: yes.

Red files, for each `W`: `__tests__/app/api/reset-student-password.test.ts __tests__/convex/reset-student-password.test.ts`, plus the page tests that the plan names for `W`.

Green and closeout: run the three gates for IM1, IM2 and Pre-Calculus, and for `packages/app-shell` if it changed.

Risks:

- Each refused case compares all tables before and after. The owner case in the same fixture changes the hash.
- Each app uses its own session function, profile status and index (D10). Do not share one mock shape across the apps.
- A thrown access error in Pre-Calculus gives 404, not 500.

## Phase 7: IM3 classes page

Risk: **high** (new accounts and enrollment). Security review: yes. UX/API review: yes. Adversarial testing: yes. Browser review: yes.

Red files: `__tests__/convex/teacher/classes.test.ts __tests__/app/api/users/create-student/route.test.ts __tests__/components/teacher/CreateStudentForm.test.tsx __tests__/app/teacher/classes.test.tsx __tests__/app/teacher/class-setup-flow.test.tsx __tests__/components/teacher/TeacherNavigation.test.tsx __tests__/app/teacher/lessons.test.tsx __tests__/app/teacher/srs-dashboard-page.test.tsx`

Green regression: add `__tests__/app/teacher __tests__/convex/teacher __tests__/app/api/users __tests__/convex/auth`.

Risks:

- The flow test calls the real handlers. It mocks the session and the transport only.
- A refused `addStudents` or `createStudentAccount` call writes no row. A valid call in the same fixture writes rows.
- A teacher id in a form or a body has no effect.
- The password rules of phase 5 apply.
- The hand edit of `_generated/api.d.ts` passes the type check. This does not prove a Convex deployment.
