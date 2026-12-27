# Track: HS Math UI Blockers

Track: `ui-blockers-hs-math_20261224`. Type: bug. Priority: PM.
Source: [ui-ux-review-hs-math-2026-12-23.md](../../reports/ui-ux-review-hs-math-2026-12-23.md), section "Blocks a student".
Plan: [plan.md](./plan.md).

## Overview

The review report of 2026-12-23 marks 11 findings of the four high school math apps as "blocks a student". This track fixes these findings.
The order came from the PM. Each phase is small enough for one builder in one run.

The review base commit is `453408b66`. Line numbers in the report refer to that commit.

## Rules

- Write a failing test for each finding first. Commit it before the fix.
- Do the phases in the order of the plan.
- Do not deploy. A deploy is a separate decision.
- Do not change stored production data. Change the source only.
- Do not add a dependency.
- All other findings stay in the report. Do not fix them in this track.
- Write all page text in ASD-STE100. Use the exact text of the finding where it gives one.
- The section "Decisions" sets each contract. If a decision and the text of a finding differ, use the decision.

Abbreviations: IM1, IM2 and IM3 are Integrated Math 1, 2 and 3. SRS is the spaced repetition system.

HST-1 covers four apps. Phase 5 fixes IM3. Phase 6 fixes IM1, IM2 and Pre-Calculus. Thus the plan has 12 tasks for 11 findings.

## Decisions

Each decision is final for the builder. "IM3 path" means a path below `apps/integrated-math-3/`.

### D1 (HSL-2): the client derives each phase status

- `LessonRenderer` replaces the set `completedPhases` with one map: phase number to `"completed"` or `"skipped"`. `handlePhaseStatusChange` writes the value that `PhaseCompleteButton` reports. `PhaseCompleteButton` reports only after the server accepts the save, so a failed save writes nothing.
- One `useMemo` builds `phasesWithStatus` from the prop `phases` and the map. It walks the phases in order:
  1. A server status `completed` stays `completed`.
  2. A value in the map replaces each other server status.
  3. A server status `locked` becomes `available` if the phase has at least one earlier phase, and each earlier phase is `completed` or `skipped`.
  4. All other statuses stay the same. The field `completed` is true only for the status `completed`.
- In the mode `teaching`, the result is the prop without a change.
- The stepper, the sidebar, the progress bar, the arrow keys, `activePhase`, `isPhaseLocked`, `LessonChecks` and `initialStatus` read `phasesWithStatus`. Delete the special case that `isPhaseLocked` has for auto-advance.
- A skipped phase opens the next phase. It shows the skip icon in the stepper, has no check mark in the sidebar, and does not count in the progress bar. The server shows the same state after a reload.
- The completion screen counts only phases with the status `completed`.
- The student lesson page no longer tests `p.status === "locked"` before it adds `optionalCheck`. Thus the optional practice link also works after auto-advance. The page type of `status` includes `skipped`.
- `router.refresh()` is not used.

### D2 (HSL-1): the next lesson and the exits

- New internal query `getNextLesson` in IM3 path `convex/student.ts`. Arguments: `{ unitNumber: number, orderIndex: number }`. Result: `{ unitNumber, lessonNumber, title, slug }`, or `null`.
- The next lesson is the first lesson after the current lesson in the order `unitNumber`, then `orderIndex`, that has a published version. The query uses the index `by_unit_and_order` and `resolveLatestPublishedLessonVersion`. `title` is the title of the published version. If that title is missing, it is the title of the lesson. The next lesson can be in the next unit. Assignment to a class does not change the order.
- The student lesson page calls `getLessonProgress`, then `getNextLesson`, and passes `nextLesson` to `LessonRenderer`. It also passes `key={lessonSlug}`, so the next lesson starts with new state.
- `LessonCompleteScreen` loses the prop `onContinue` and gets the prop `nextLesson`. With a next lesson, the main link is "Next lesson: 1.2 Title" to `/student/lesson/<slug>` with the test id `lesson-complete-continue-btn`. The second link is "Back to dashboard" to `/student/dashboard`. With `null`, only "Back to dashboard" shows.
- On the completion screen, a click on a phase in the sidebar closes the screen and opens that phase.
- `LessonPageLayout` shows the link "Dashboard" as the first item of its header. The target is `/student/dashboard`. With `showTeacherPreviewBadge`, the target is `/teacher/dashboard`.

### D3 (HSH-1): the route for due terms and ratings

- New route handler IM3 path `app/api/study/reviews/route.ts`. Both methods call `requireStudentRequestClaims` and use `claims.sub` as `userId`. The handler ignores each student id in a request.
- `GET` has no parameters. It calls `internal.study.getDueTerms`. Response 200: `{ termSlugs: string[] }`.
- `POST` body: `{ termSlug: string, rating: "again" | "hard" | "good" | "easy", reviewId: string }`. `reviewId` has 1 to 200 characters. Response 200: `{ success: true }`.
- Errors of both methods: 401 without a session, 403 for a role that is not a student, 400 for invalid JSON, an invalid body and an unknown `termSlug`, 500 with `{ error: "The review was not saved." }` for a failed write, and 500 with `{ error: "The reviews did not load." }` for a failed read.
- `ReviewPageClient` calls `GET` when it opens. During the load it shows the present loading boxes. On a rejected request and on each status that is not 200, it shows "We could not load your reviews" with the button "Retry". Retry sends the `GET` again.
- With no due term, the page shows the heading "No terms to review" and the text "No terms are due today. Use Flashcards to study terms." It shows no check mark picture. The empty state of `ReviewSession` uses the same two texts.
- The four study pages and their clients lose the prop `studentId` and each import of `@/lib/convex/server` in a client component.

### D4 (HSH-1): the modes that send ratings, and the schedule

- Flashcards and SRS Review send one `POST /api/study/reviews` for each rating. Matching and Speed Round have no ratings, so they send only the session totals of D5.
- `BaseReviewSession` gets the optional prop `onRate?: (term: T, rating: StudySessionRating) => void`. `handleRate` calls it one time for each rating, before `onComplete`. `FlashcardPlayer` and `ReviewSession` pass it through. Other apps do not pass it and do not change.
- `reviewId` is `<attemptId>:<termSlug>`. D5 defines `attemptId`.
- The new internal mutation `rateTerm` in IM3 path `convex/study.ts` has the arguments `{ userId, termSlug, rating, reviewId }`. In one transaction it reads the `due_reviews` row of the student and the term, computes the new schedule, and calls the present `processReviewHandler`.
- The new function `rateStoredTerm(storedState, rating)` in IM3 path `lib/study/srs.ts` computes the schedule. It starts from the stored state. Without a row, it starts from `createEmptyCard()`. It calls the present `processReview`. It returns `masteryDelta`, `scheduledFor` and an `fsrsState` that the schema accepts: `due` and `last_review` are numbers in milliseconds, and `elapsed_days` is 0. The installed `ts-fsrs` does not return `elapsed_days`, and the schema requires it.
- `due_reviews` gets the optional field `appliedReviewIds: v.optional(v.array(v.string()))`. The row of a student and a term stays across ratings, because `processReviewHandler` patches it. Before it changes a row, `rateTerm` looks for the `reviewId` in this list. If the list has it, `rateTerm` returns `{ success: true }` and changes nothing. If not, it applies the rating and adds the `reviewId` at the end of the list in the same transaction. The list keeps the last 20 ids. Thus a repeated request does not count two times, also after a later rating of the same term. The limit is 20 applied ratings of one term: a Retry that arrives after 20 later ratings counts again. A rating that the server did not save before counts one time, when its Retry arrives. A row without the field counts as an empty list, so stored rows need no change.

### D5 (HSH-2): the session record, Retry and a lost response

- New route handler IM3 path `app/api/study/sessions/route.ts` with the method `POST`. It calls `requireStudentRequestClaims` and uses `claims.sub` as `userId`.
- Body: `{ attemptId: string, activityType: "flashcards" | "matching" | "speed_round" | "srs_review", curriculumScope: { type: "all_units" } | { type: "module", moduleNumber: number }, results: { itemsSeen, itemsCorrect, itemsIncorrect, durationSeconds } }`. `attemptId` has 1 to 100 characters. `moduleNumber` is an integer from 1 to 9. Each result is an integer from 0. `durationSeconds` is 86400 at most.
- Response 200: `{ success: true, sessionId: string }`. Errors: 400, 401 and 403 as in D3, and 500 with `{ error: "The session was not saved." }`.
- `study_sessions` gets the optional field `attemptId: v.optional(v.string())` and the index `by_user_and_attempt` on `["userId", "attemptId"]`. `practice_test_results` has the same pattern. `recordStudySession` accepts the optional `attemptId`. If a row of this student has the `attemptId`, the mutation returns the id of that row and inserts nothing. Without `attemptId`, it works as before.
- Each page client makes one `attemptId` with `crypto.randomUUID()` for each game. SRS Review sends the scope `{ type: "all_units" }`.
- The new file IM3 path `components/student/StudySave.tsx` exports the hook `useStudySave` and the component `StudySaveStatus`. The four page clients use both. The hook returns `{ status, saveReview, saveSession, retry }` with stable functions.
- The hook keeps each failed request with its URL and its body. A rejected request and each status that is not 200 are failures. `retry` sends each failed request again with the same body. Thus the server finds the same `attemptId` and the same `reviewId`, and a save with a lost response stays one record.
- `StudySaveStatus` shows nothing before the first request. While a request runs, it shows "Saving...". While a failed request exists, it shows "Not saved." and the button "Retry". In all other cases, it shows "Progress saved". It has `role="status"`. It is below the player and stays on the end screen.
- `SpeedRoundGame` ends the game when the student answers the last question. Now it shows the end screen but calls `onComplete` only when the timer ends, so a student who leaves early has no record.

### D6 (HSH-34, HSH-16): the start of Flashcards and the end of Matching

- `FlashcardsPageClient` starts `sessionTerms` with `allTerms`. With an empty `allTerms`, the button says "Start Flashcard Session (0 cards)" and stays disabled.
- `MatchingGame` shows two columns at each width: a list of terms and a list of definitions. Each list has its own random order. The cards have automatic height, no `aspect-square` and no `line-clamp-4`. The selected card has `bg-primary text-primary-foreground`.
- `MatchingPageClient` shows "6 pairs per game" directly above the Start button. The module buttons keep their term counts.
- The end screen shows "Pairs: 6. Wrong tries: N", the button "Play again" and the link "Back to Study Hub" to `/student/study`. The words "Completion!" and the emoji go away. The first number is the number of pairs in the game.
- `MatchingGame` gets the prop `onPlayAgain: () => void`. `MatchingPageClient` makes a new `attemptId` and uses it as the `key` of `MatchingGame`. Thus the game starts again with new cards, and the new game gets its own session record.

### D7 (HST-4): the practice review page

- `ClassSelector` gets the optional prop `basePath`. The default is `/teacher/lessons`. The practice review page passes `/teacher/dashboard/srs`. No new selector file exists.
- `StrugglingStudentsPanel` loses the prop `onStudentClick` and the click hint. The name of each student is a link to `/teacher/students?id=<studentId>`. This is the record with the lesson progress. The competency page `/teacher/students/<studentId>` does not change.
- `WeakObjectivesPanel` loses the prop `onObjectiveClick`, the row click handler and the pointer cursor. The rows are information only.
- Text changes: breadcrumb and fallback title "Practice review"; subtitle "Practice results for this class"; "SRS Class Health" becomes "Practice Class Health"; "No SRS data available for this class." becomes "No practice data available for this class."; "Create a class to start using SRS features." becomes "Create a class to see practice results."
- The dashboard gets the link "Practice review" in its row of links.

### D8 (HST-3): the shared navigation

- `TeacherLayout` renders `TeacherNavigation` above `children`. `TeacherNavigation` reads the path with `usePathname()` and has no props.
- It is a row of links that wraps, in the page flow below the site header. The fixed sidebar and the menu button go away. Thus no part covers the page on a phone.
- Links in this order: Dashboard `/teacher/dashboard`, Students `/teacher/students`, Gradebook `/teacher/gradebook`, Scores by standard `/teacher/competency`, Lessons `/teacher/lessons`, Practice review `/teacher/dashboard/srs`, Tests `/teacher/assessments`.
- The current link has `aria-current="page"` and bold text. A link matches when its `href` equals the path. A link also matches when the path starts with its `href` plus "/". If more than one link matches, only the link with the longest `href` is current. A page with no match has no current link.
- The Lessons page loses its own `TeacherNavigation`, the left margin `md:ml-64` and its nested `main` element. The test id `teacher-lessons` stays.

### D9 (HST-1): the reset control and the IM3 route

- New client component `packages/app-shell/src/components/ResetPasswordControl.tsx`, exported from `packages/app-shell/src/components/index.ts`. Props: `{ studentId: string, studentName: string }`. All four apps use it.
- The button "Reset password" asks with `window.confirm`: "Reset the password for <studentName>? The old password stops working." Cancel sends no request.
- The control sends `POST /api/users/reset-student-password` with `{ studentId }`. While the request runs, the button is disabled.
- On success, the control shows the username, "Temporary password", the password, and "Write it down now. You cannot see it again." with the button "Done". "Done" removes the password from the page and from the state. The control does not store the password.
- On a failure, the control shows "The password was not reset. Try again." with `role="alert"`. It shows no password, and the button works again.
- New route handler IM3 path `app/api/users/reset-student-password/route.ts`. It calls `requireTeacherRequestClaims`, which accepts a teacher and an admin. It makes the password with `generateRandomPassword(12)`, `generatePasswordSalt()` and `hashPassword()` of `@math-platform/core-auth`. It calls the present `internal.auth.resetStudentPassword` with `teacherProfileId: claims.sub`.
- Response 200: `{ studentId, username, displayName, password }`. Errors: 400 for an invalid body, 401 without a session, 403 for a student and for the results `teacher_not_found` and `forbidden`, 404 for `student_not_found`, and 500 for each other failure. No error response and no log line contains the password.
- The control is in the summary card of `StudentDetailView`, below the username.

### D10 (HST-1): IM1, IM2 and Pre-Calculus

- Each app gets the same route handler as D9 at `app/api/users/reset-student-password/route.ts`, with the `requireTeacherRequestClaims` of that app. No server action changes.
- Each app gets the internal mutation `resetStudentPassword` in its `convex/auth.ts`. Arguments: `{ teacherProfileId, studentProfileId, passwordHash, passwordSalt, passwordHashIterations }`. Result: `{ ok: true, studentId, username, displayName }`, or `{ ok: false, reason: "student_not_found" }`.
- The mutation changes a password only if all these are true: the teacher account is active, the student account is active and has the role `student`, both have the same organization, and the student has an active enrollment in a class of this teacher that is not archived. In all other cases, it changes nothing and returns `student_not_found`. The route answers 404.
- IM1 uses `activeProfile` and the index `by_student_and_status`. IM2 uses `activeAccount` and the index `by_student_status`. Pre-Calculus exports the present `requireResponseAccess` from `convex/course.ts` and uses it. Its thrown error gives `student_not_found`.
- The mutation changes only the hash, the salt, the iterations and `updatedAt` of the credential.
- IM1 page: `getTeacherDashboardData` returns `students` as `{ id, name }` in the order of the names. Each list item of the teacher dashboard shows the name and the control with `studentId={student.id}`.
- IM2 page: `app/teacher/students/[id]/page.tsx` shows the control below the main heading, with the route parameter `id` and `evidence.name`.
- Pre-Calculus page: `app/teacher/gradebook/[student]/page.tsx` shows the control below the name in the view "Written responses", with the route parameter `student` and `result.name`. It does not show when the responses do not load. The view "AP Precalculus skill checks" does not change.

### D11 (HST-2): classes, enrollment and new accounts

- New page IM3 path `app/teacher/classes/page.tsx`. The search parameter `classId` selects a class. Without it, the page selects the newest class. `TeacherNavigation` gets the eighth link "Classes" `/teacher/classes` after Students.
- New Convex file IM3 path `convex/teacher/classes.ts`. The builder adds `teacher/classes` to `convex/_generated/api.d.ts` by hand: one import line and one module line, in the generated order. No build step needs a Convex deployment.
- Internal query `getClasses`. Arguments: `{ teacherId, classId?: string }`. Result: `{ classes: { id, name }[], selected: { id, name, students: { id, name, username }[], available: { id, name, username }[] } | null }`. `classes` has the classes of this teacher that are not archived, newest first. `students` has the active enrollments. `available` has the students of the same organization that are not in `students` and do not have `metadata.isDeactivated === true`. An unknown class, a class of another teacher and an archived class give `selected: null`.
- Internal mutation `createClass`. Arguments: `{ teacherId, name }`. Result: the class id. It writes `teacherId`, the name without outer spaces, `archived: false`, `createdAt` and `updatedAt`. The name has 1 to 100 characters. It is the only field of the form. Description and academic year stay empty.
- Internal mutation `addStudents`. Arguments: `{ teacherId, classId, studentIds }` with 1 to 100 ids. Result: `{ added: number }`. The teacher must own the class, and the class must not be archived. Each id must be a student of the same organization. One invalid id stops the whole mutation. An active enrollment stays the same and does not count. An enrollment with another status becomes `active`. A new row has `classId`, `studentId`, `enrolledAt`, `status: "active"`, `createdAt` and `updatedAt`.
- "Add students" is a list of checkboxes of `available` with the name and the username, and one button "Add students". It selects existing students only.
- "Create account" also enrolls the student. `createStudentAccount` in `convex/auth.ts` gets the optional argument `classId`. The mutation checks the class before it writes. If the teacher does not own the class, and if the class is archived, it returns `{ ok: false, reason: "class_not_found" }`. In the same transaction it inserts the profile, the credential and the active enrollment.
- New server actions in IM3 path `app/teacher/classes/actions.ts`: `createClass(form)` with the field `name`, and `addStudents(form)` with the fields `classId` and `studentIds`. Both take the teacher from `requireTeacherSessionClaims`. On success they redirect to `/teacher/classes?classId=<id>`. On a failure they redirect with `error=name`, `error=create`, and `error=add`. The page shows "Enter a class name of up to 100 characters.", "The class was not created. Try again." and "The students were not added. Try again."
- New route handler IM3 path `app/api/users/create-student/route.ts`. Body: `{ classId: string, firstName: string, lastName: string }`. Each name has 1 to 50 characters. Response 201: `{ studentId, username, displayName, password }`. Errors: 400, 401, 403 and 500 as in D9, and 404 for `class_not_found`. The password rules are the same as in D9.
- New client component IM3 path `components/teacher/CreateStudentForm.tsx`. It sends the route request, shows the username and the temporary password one time with "Done" as in D9, and calls `router.refresh()`. On a failure it shows "The account was not created. Try again."
- A page without a class shows only "Create class". The empty state of the Lessons page and of the practice review page gets the link "Create a class" to `/teacher/classes`. The selected class shows the link "Assign lessons" to `/teacher/lessons?classId=<id>`.

### D12 (HST-2): the IM3 password reset uses the classes

- D9 applies without a change in Phases 5 and 6. Phase 7 adds the class rule of D10 to IM3, because Phase 7 gives a teacher the page to make classes and to add students.
- In IM3, a teacher resets the password of the students of the own classes, as in IM1, IM2 and Pre-Calculus. The student has an active enrollment in a class of this teacher that is not archived. As in D10, the rule uses the account that sends the request, so it is the same for an admin.
- The present function `teachesStudent` in IM3 path `convex/teacher.ts` has this rule. It moves without a change of its rule to IM3 path `convex/auth.ts` as an export with `ctx: QueryCtx | MutationCtx`. `convex/teacher.ts` imports it.
- `resetStudentPassword` in IM3 path `convex/auth.ts` calls `teachesStudent` after its present checks and before its first write. If the result is false, it changes nothing and returns `{ ok: false, reason: "student_not_found" }`. The route of D9 answers 404. The route and the control do not change.

## Findings

### Phase 1: IM3 lesson progress and lesson exit

#### HSL-2: IM3 phase locks do not update after "Mark Complete"

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSL-2. Size: S.
- Route: IM3 `/student/lesson/[lessonSlug]`
- Now: The open phase shows a lock icon. The completed phase has no check mark. The progress bar does not move. The student cannot return to the open phase without a page reload.
- Required behaviour: Derive each phase status in the client from the server status plus the phases that the student saved on this page (decision D1). The stepper, the sidebar, the progress bar and the arrow keys use the same status.
- Acceptance check: Complete phase 1, open phase 1 again, then open phase 2, one time by click and one time with the arrow keys. The check marks and the progress bar update without a reload. A failed save changes no status.

#### HSL-1: IM3 lesson has no working exit after the last phase

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSL-1. Size: M.
- Route: IM3 `/student/lesson/[lessonSlug]`
- Now: The "Lesson N Complete!" screen has one button, "Continue". The button does nothing. The lesson page has no link to the dashboard.
- Required behaviour: Make the button "Next lesson: <number> <title>" with a link to that lesson. Add a second link "Back to dashboard". Add a permanent "Dashboard" back link in the lesson header (`LessonPageLayout`). Decision D2 defines the next lesson and the last lesson of the course.
- Acceptance check: Complete the last phase. Both links open the correct page. The next lesson opens on its own first open phase. In the last published lesson, only "Back to dashboard" shows.

### Phase 2: IM3 study review load and saved results

#### HSH-1: SRS Review always shows "All Caught Up!"

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-1. Size: M.
- Route: IM3 `/student/study/review`
- Now: The student always reads "All Caught Up! ... Great job!". No review can start. The page calls a server-only function in the browser. No app code calls `processReview`, the only writer of `due_reviews`.
- Required behaviour: Load the due terms through a server route. Save each rating from Flashcards and SRS Review through the same server route (decisions D3 and D4). The route takes the student identity from the session. On a load failure, show "We could not load your reviews" with a Retry button. Do not show praise when the student reviewed nothing.
- Acceptance check: Rate a term "Again" in Flashcards. Make it due. SRS Review lists the term. Block the request: an error shows.

#### HSH-2: Flashcard, matching and speed round results are not saved

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-2. Size: M.
- Route: IM3 `/student/study/flashcards`, `/matching`, `/speed-round`, `/review`
- Now: The student rates cards. Nothing changes and no message shows.
- Required behaviour: Send the results to a server route that takes the student identity from the session (decision D5). After a success, show "Progress saved". After a failure, show "Not saved." with a "Retry" button.
- Acceptance check: Finish one session in each mode. One study session record exists for each mode. Block the response of one save, then select Retry: still one record exists.

### Phase 3: IM3 flashcards start and matching

#### HSH-34: Flashcards opens with a disabled Start button and "0 cards"

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-34. Size: S.
- Route: IM3 `/student/study/flashcards`
- Now: "All Modules (76 terms)" looks selected, but the button says "Start Flashcard Session (0 cards)" and is disabled.
- Required behaviour: Start `sessionTerms` with `allTerms`, as `MatchingPageClient.tsx` does.
- Acceptance check: Open the page. The button says "(76 cards)" and starts a session.

#### HSH-16: Matching cards cut definitions and the end screen is a dead end

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-16. Size: S.
- Route: IM3 `/student/study/matching`
- Now: Square cards cut each long definition on a phone. The selected card has only a thin border. The button says "All Modules (76 terms)" but a game has 6 pairs. The end screen says "Completion!" with an emoji and no button.
- Required behaviour: Use two columns (terms, definitions) with full text and automatic height. Give the selected card a filled background. Say "6 pairs per game". End with "Pairs: 6. Wrong tries: N", "Play again" and "Back to Study Hub".
- Acceptance check: At 360 px, each definition is complete. "Play again" starts a new game with no matched pair. "Back to Study Hub" opens `/student/study`.

### Phase 4: IM3 practice review page, dark mode cards and teacher link to lessons

#### HST-4: IM3 practice review page (SRS) does not load (HTTP 500)

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-4. Size: M.
- Route: IM3 `/teacher/dashboard/srs`
- Now: The page returns HTTP 500. The cause is an `onChange` handler on the class `<select>` in a server component. No page links to the route. Student cards do not open the student. Objective rows show a pointer cursor but do nothing.
- Required behaviour: Use the client component `app/teacher/lessons/ClassSelector.tsx` for the select. Link the page from the dashboard as "Practice review". Link each struggling student to the student record `/teacher/students?id=<studentId>`. Remove the pointer cursor and the click handler from the objective rows. Replace "SRS" with "Practice" (decision D7).
- Acceptance check: In a build, the page returns 200 for a teacher with a class. From the dashboard, a teacher opens a struggling student in two clicks.

#### HSH-4: The IM3 curriculum cards are unreadable in dark mode

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-4. Size: S.
- Route: IM3 `/curriculum`
- Now: In dark mode, module titles and lesson names are white on white.
- Required behaviour: Replace `bg-white` with `bg-card`.
- Acceptance check: Set the system to dark. All card text is readable.

#### HST-3: IM3 lesson assignment page has no link to it

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-3. Size: M.
- Route: IM3 `/teacher/lessons`
- Now: The dashboard, the header and the footer have no link to Lessons. The only navigation with "Lessons" is on the Lessons page itself.
- Required behaviour: Put one shared teacher navigation in `app/teacher/layout.tsx` (Dashboard, Students, Gradebook, Scores by standard, Lessons, Practice review, Tests). Highlight the current page (decision D8).
- Acceptance check: From each page below `/teacher`, one click opens each of the seven named pages. The check covers these seven destinations only.
- Note: The report refers to HST-9 for the dead Settings item and the menu button that covers the header. The new navigation has no Settings item and no menu button. The dashboard keeps its link to Units.

### Phase 5: Password reset in IM3

#### HST-1 (IM3): No teacher or admin can reset a password

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-1. Size: L.
- Route: IM3 teacher and admin pages; IM3 `/auth/forgot-password`
- Now: IM3 tells the student to ask a teacher or administrator. No teacher or admin page has a reset control.
- Required behaviour: Add "Reset password" on the student record `/teacher/students?id=<studentId>`. Show a temporary password one time (decision D9). The model for the route is `apps/bus-math-v2/app/api/users/reset-student-password/route.ts`.
- Acceptance check: A teacher resets a test student, and the student signs in with the temporary password. The old password does not work.
- Note: The mutation `resetStudentPassword` exists in `apps/integrated-math-3/convex/auth.ts`. No app code calls it.

### Phase 6: Password reset in IM1, IM2 and Pre-Calculus

#### HST-1 (IM1, IM2, Pre-Calculus): No teacher or admin can reset a password

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-1. Size: L.
- Route: IM1, IM2 and Pre-Calculus teacher pages
- Now: IM1, IM2 and Pre-Calculus have no reset control.
- Required behaviour: Add the reset control of phase 5 to each app. Show a temporary password one time. Decision D10 names the server entry, the page and the student identifier of each app.
- Acceptance check: In each app, a teacher resets a test student, and the student signs in.
- Note: IM1 has no student page. Its teacher dashboard lists the students of the selected class. The IM1 control is on that list. `convex/auth.ts` of these three apps has no reset mutation.

### Phase 7: IM3 classes page

#### HST-2: IM3 has no page to create a class, create a student account, or enroll a student

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-2. Size: L.
- Route: IM3 `/teacher/lessons`, `/teacher/students`, `/teacher/dashboard/srs`
- Now: "Create a class to start assigning lessons." No create control exists. `createStudentAccount` in `convex/auth.ts` has no caller in the UI. Only seed code inserts classes.
- Required behaviour: Add the page `/teacher/classes` with "Create class", "Add students" and "Create account" (decision D11). "Reset password" works for the students of the classes of the teacher (decision D12).
- Acceptance check: A new teacher creates a class, adds one student and assigns one lesson in the UI. A student who gets a new account is in the selected class at once. The teacher of the class resets the password of this student.

## Done when

- Each finding passes its acceptance check.
- Each finding has a test that failed before the fix and passes after it.
- The tests, the lint check and the type check of each changed app show no new failure against the base commit.
