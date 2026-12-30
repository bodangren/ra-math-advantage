# Implementation Plan: Mastery Advantage Foundation

Status: in progress. Daniel approved Decisions 1 to 5 on 28 December 2026. Read [spec.md](./spec.md) first.

The [series goal](./goal.md) covers all units of all four courses. Daniel confirmed this scope on 29 December. Each teacher report must show the objectives learned from skill practice. This is one requirement of the complete series. The earlier stop after the link proposals no longer applies. Curriculum approval and release approval remain separate.

## Class approval for 4 January 2027

- [x] Check the [nine findings from review 10](./codex-review-10.md#2-new-findings) on the shared app. Start from the handoff at `aa77fe102`.
  - `3cfb9b797` updates the three earlier Independent exercises. Existing activity IDs, local edits, work and progress remain intact.
  - `84b182115` checks units, percentages, fractions, decimal places, coefficients, mixed numbers, variable case and polynomial syntax. It aligns the two Lesson 6.5 paper keys with the requested precision.
  - `b964a0b15` preserves earlier results and shows saved typed answers when the choices change.
  - `a0b284c78` specifies the graph scale. It keeps valid earlier evidence. The reviewers repeated the IM2, IM3, AP and concurrent simulations from [section 10](./codex-review-10.md#10-exact-conditions-for-approval).
- [x] [Review 11](./codex-review-11.md) approved the four courses for 4 January. The reviewers verified corrections in IM3 after the full test suite exposed graph and rounding errors. This approval applies to the local courses.
- [x] Complete six maintenance tasks after review 11.
  1. `b61d65c14` uses midnight in Bangkok for the teacher practice count and streaks.
  2. `fec00096b` removes six unused views and their component tests. The access checks remain. The earlier note named only two examples. Commit history also shows that three obsolete gradebook and practice views had already been removed.
  3. `5d4ee932d` reports checked results in words in the private teacher export. Unchecked results stay blank. The account backup retains the underlying attempts.
  4. `6cf045810` uses the shared math parser on both screens. The comparison covered 2,080 IM3 strings. Escape literal dollar signs when a price could be read as a formula.
  5. `a03c8dcc0` corrects all six search commands. Each command matched a test example.
  6. The [registry](../../tracks.md) keeps 37 open entries in order. The [archive](../../completed-tracks.md) keeps 238 checked entries. The comparison found no missing entries or notes. The architecture linkage test passed.
- [x] Local verification on 30 December. All 1,160 high school test files passed with 23,204 passes and six skips. Three skips use deliberately broken layouts. Two cover symbolic equivalence. One requires local AP source files. The shared lesson renderer passed 67 tests. Local Chrome passed 45 tests without retries. It skipped three deliberately broken layouts. Formatting, lint, type checks, the architecture checks and both builds passed. The app build still reports automatic route classification limits.
- [x] Archive the 15 completed track folders outside Business Math. Commit `8142bd70d` integrated the [IM3 review](../../archive/im3-complete-review_20260907/plan.md#integration-record-2026-09-17). The registry now has 36 open entries and 239 archived entries. All 63 architecture tests passed with the archived baseline.
- [x] Prepare the high school changes for the Git merge and push that Daniel authorized on 30 December. The isolated branch contains 195 high school commits from the local history through `c947bfe0f`. It excludes five Business Math commits and the Business Math parts of two planning commits. The app and package files match the verified local versions. The commit messages identify the original local commits.
- [ ] Complete the [school checks](#phase-7-acceptance) and [teacher review of prerequisite links](./proposed-links/current-sample.md). A teacher must check full drawings and written proofs. Verify the second teacher at school. Check for earlier version 11 answers on an authorized restore. Daniel must authorize any push, production change or release.

The phases follow the dependencies: rules → graph → evidence → mastery → next question → reports.
Each task gives the result to prove and the files that it owns. Two tasks with a common file do not run at the same time.
A task is complete when its result is shown with a student example through the real server function. A passing schema or a count is not enough.

## Decisions

Daniel clarified the reporting goal on 29 December. Teachers track the learning objectives that each student has learned. Independent answers give evidence for the skills that each objective requires. Show the status of the objective first. Use the skill evidence to explain gaps and select practice. Success on a prerequisite does not prove the target objective.

Daniel approved the recommendations for Decisions 1 to 5 on 28 December 2026. For Decision 5, Daniel wrote: "No - there is not grading. Only reporting of skill mastery."
Thus the app checks each part and records it as evidence. It gives no exercise score, percentage or grade. Daniel approved Decisions 6 and 7 on the same day and added: "We need to record the seed of the question." The agent decided 8 and 9 on 29 December.

| No. | Decision | Recommendation | Needed for |
| --- | --- | --- | --- |
| 1 | What is a prerequisite? | A skill that the student must use to do the target without help, as you teach and assess it. This replaces the rule "no method can avoid it". | Phase 1 |
| 2 | Which IM3 objectives do we report? | The 105 lesson goals (6a to 6j), because your period plans use them. The upstream list has 75 textbook outcomes. AP Precalculus uses codes such as 3.1.A. IM1 and IM2 use the upstream lists. | Phase 1 |
| 3 | How much evidence proves an objective? | Combine all its answers. Require about 12 answers, at least two for each question type, the latest one of each type correct, and a corrected result of 0.70. A 95% student usually passes. A 70% student passes about 1 time in 20 at one check. This changes specification section 13.2. | Phase 1 |
| 4 | Must success also occur on a later day? | Yes. "Proficient" can occur in one day. "Mastered" also needs one correct answer at least one day later. | Phase 1 |
| 5 | Does one wrong part fail the whole exercise? | No. Record each part for the skill that it tests. | Phase 1 |
| 6 | Who approves the links? | Two solvers work separately on each skill. You decide each disagreement and check a sample from each module. | Phase 2 |
| 7 | Can fixed IM3 lesson exercises return in Daily Practice? | No. Use a new question of the same type. This keeps the present decision in the [program plan](../graph-node-practice-program_20260907/plan.md). Uncommitted code does the opposite. | Phase 0 |
| 8 | What part of daily practice can repair earlier courses? | At most half, so that class work continues. Agent decision on 29 December: as recommended. | Phase 5 |
| 9 | Can a teacher enter a paper result? | Yes, with the date, objective and help used. Agent decision on 29 December: after the first release. | Phase 3 |

## Phase 0: Clean start

- [x] Task 0.1: Sort the uncommitted high school files. HEAD is `b4b9c0782`. About 470 files are open.
  - **Remove:** the knowledge check (`apps/math/convex/knowledgeCheck.ts`, `lib/knowledge-check/`, `components/knowledge-check/`, its pages, routes, tests, two JSON files and two schema tables); `transferSkillEvidence` in `convex/precalc/transferPractice.ts`; `independentSkillEvidence` in `convex/lib/independent_work.ts` and its use in `convex/student/knowledge_state.ts`. Keep the edits in `curriculum/prerequisite-practice.json`: they correct text and one lesson reference. Reason: they set memory to 1 and give mastery for two correct answers.
  - **Remove (Decision 7):** the return of fixed lesson exercises in `convex/queue/queue.ts`, `convex/activities.ts` and `lessonReviewOpen` in `lib/srs/school-day.ts`. Keep `schoolDayStart`, the `convex/srs/submissionSrs.ts` changes (no double count, visible failed jobs), the check for assisted phases and the IM1 and IM2 access check.
  - **Keep, after review:** teacher accounts and class access; teacher and student pages; IM1 and IM2 text; practice screens; class start; the 189 sets of IM1 and IM2 Independent questions without their mastery rule.
  - **Hold for a decision after review:** shared interface packages; IM3 and AP Precalculus text; Module 6 grading; AP Precalculus Topics 3.1 to 3.15 repairs.
  - **Do not touch:** about 26 files in `apps/bus-math-v2/` and `stash@{0}`.
  - **Saved copy:** all uncommitted work from before the cut is in `/Users/daniel.bodanske/Desktop/ra-math-advantage-saved-work-2026-12-28/`.
  - **Before the work (rule 1):** the code path is `getStudentKnowledgeState` → `student/knowledge_state.ts`, `submitActivity` → `activities.ts`, and `resolveDailyPracticeQueue` → `queue/queue.ts`. Example: Ana answers the two IM1 Independent questions for one skill correctly in one sitting. Now "My skills" shows "Mastered" from two answers. After the cut, those answers stay saved and the state does not change. Ben answers IM3 Exercise 1.5-4 on day 0. Now it can return on day 1 as the same question. After the cut, it does not return, and a second first-attempt answer is rejected. A class with start Module 6 still starts at Module 6.
  - **Result:** each file has one decision. The saved copy exists before any removal. The full tests, type check, lint and build pass, or each remaining failure has a named cause. The last run before the cut had 19 failures.
  - **Decisions after review:** keep all "Hold" files: the shared packages, the IM3 and AP Precalculus text, Module 6 grading and the Topic 3.1 to 3.15 repairs. Eight reviewers read all files and two other agents tried to disprove their results.
  - **Corrections to this plan:** `queue.ts` also held a default policy that returned two fixed Lesson 1.1 questions on days 7, 30 and 60. The first cut missed it. It is now removed. Four files said that a skill check "can update My skills". That was false, and the text is now "no mastery credit".
  - **Repairs after review:** Settings shows the class code field to students. "y = 1" is no longer correct when the label asks for an x-value. Four AP Precalculus checks (rows 852, 921, 922, 924) keep their earlier keys and choices, because a saved attempt has no seed or version. Task 3.3 can improve them after it adds both.
  - **Proof on 28 December:** 22,038 tests pass, 6 are skipped and none fail in `apps/math`. Seven changed packages pass 2,808 tests. Type check, lint, format check and build pass. Real server functions: two correct IM1 answers stay saved and give no state. A fixed IM3 question does not return on days 0 to 60. A class that starts at Module 6 opens at Lesson 6.1. No browser check was done.
  - **Defects for later tasks:** see "Found in Task 0.1" at the end of this plan.
- [x] Task 0.2: Remove false statements from the school app.
  - **Result:** no page shows "Mastered", "Ready to learn", "Struggling", "Review due", "overdue" or "No blockers" from the present calculation. The pages show which answers are correct and which work is complete. They show no grade.
  - **Before the work (rule 1):** the statements come from `student/knowledge_state:getStudentKnowledgeState` (My skills), `parent.visualization.projectParentVisualizationQuery` (parent page), `teacher.getTeacherSrsDashboardData` (Practice review) and `precalc/learningEvidence.ts` (status of AP Precalculus practice). All use memory as mastery, or treat a skill without links as ready. Example: Ana has answered nothing. My skills now lists skills as "Ready to learn", and her parent sees "No blockers — great progress!". After the change, the student page shows her saved practice steps and answers. The parent page shows checkpoint results and says that mastery is not reported yet. Ben has five cards with a planned date in the past. The teacher now sees "5 overdue", a memory strength and a proficiency percentage. After the change, the teacher sees "5 cards with a planned time before now". The server counts a card only after its planned time, so "today or earlier" was not exact.
  - **Not in this task:** Task 6.1 replaces "Scores by standard" and the gradebook. "Recommended next skills" stays, because it says nothing about the student. Phase 5 changes its choice.
  - **Files:** `app/student/[course]/knowledge-state/`, `app/teacher/dashboard/srs/`, `components/teacher/srs/`, `components/parent/`, `components/precalc/student/PracticeFeedback.tsx` and their tests.
  - **Correction after review:** a checker disproved the first version in five places. The page called saved work "nothing to show", hid a load failure, showed "No errors recorded" for a student with two wrong answers, and kept "Ready to practice" and "Not started" from the present calculation. All five are repaired.
  - **Proof on 28 December:** the real pages were rendered with the real server functions for a new student, a student with two wrong answers, a parent and a teacher. 21,982 tests pass, 6 are skipped and none fail. Type check, lint, format check and build pass. No browser check was done.
  - **Added to Task 6.1:** practice pages still show points ("Score 1 of 1"), a percentage in practice tests, and "scored question". They are facts about one task, but Decision 5 removes them from reports.
- [ ] Task 0.3: Measure — User Manual Verification: Clean start.

## Phase 1: Rules

- [x] Task 1.1: Change the specification.
  - **Result:** one revision states the prerequisite definition, "not examined", "one of these methods", combined evidence, later success, and readiness from proficiency. Each rule has a worked example with numbers. Sections 2.1, 2.2, 2.5, 3.2, 10.4, 12.1 and 13.2 agree with each other.
  - **Effect on English (checked first):** no English program on this computer runs these rules. English has graph data and documents only. The new rules are in a new Section 18. A domain uses it only if its adapter declares it, and only high school mathematics does. No default rule changes. Thus this task needs no decision from Daniel.
  - **Before the work (rule 1):** the path is `SPECIFICATION.md` → its copy in `kst-srs.v3.2/` → the engine packages in Phases 2 to 5. Example: today Section 2.5 gives readiness 1 to a skill without links. Maya cannot factor, and "simplify rational expressions" is "ready". After the change, a skill that nobody examined is "not known", and an examined skill names factoring as the prerequisite that is not met.
  - **Files:** `../mastery-advantage/SPECIFICATION.md`, the copy in `kst-srs.v3.2/`, the present value for that copy in `provenance.json`, and the test that contains the same value (`packages/knowledge-space-core/src/__tests__/docs-reconciliation.test.ts`).
  - **Result on 28 December:** three checkers tried to disprove the text. They found that two questions with six skills each could give "mastered", that help could restore "mastered", and that older sections still applied to mathematics. All of these are corrected. A separate model then ran 200,000 random histories: no correct answer lowered a state. All worked numbers were calculated again. No engine code has changed.
  - **Added limit:** an objective has at most six required question types. This keeps the approved 12 results and the time table. Without it, 33 IM1 objectives with more than six skills could need more.
- [x] Task 1.2: Calculate the time for each course. See [section 6 of the rules](./rules.md). Task 7.2 measures the real time.
  - [x] The time estimates now use the current graph and the four calendar trials. They separate Daily Practice from lesson work. The estimates assume time for Daily Practice on test days.
  - **Result:** a table gives objectives × answers × minutes, plus reviews, against class and home time. If a course does not fit, change the rule here and not in a later phase. Test one review schedule for each skill, with changing question types, against one schedule for each type.
  - **Files:** the table goes in this track folder.
- [x] Task 1.3: Write the 12 student scenarios as tests.
  - **Result:** each scenario of [spec.md](./spec.md) runs through the real server functions with a constructed student. A scenario that fails today has the mark `it.fails` and its reason (RC number). The main branch stays green. The phase that repairs a scenario removes its mark.
  - **Before the work (rule 1):** the path is `submitActivity` → `processSubmissionSrs` → `getStudentKnowledgeState`, the daily queue, and the teacher and parent reports. Example (scenario 2): Ana gets the same three correct answers on days 0, 0, 0. Ben gets them on days 0, 7, 14. Today Ana is "mastered" and Ben is "struggling". The required result is equal proficiency.
  - **Limit of the mark:** `it.fails` also passes if the setup is broken. Thus each scenario proves its setup and today's wrong result in a normal test. The test with the mark holds only the required result.
  - **Files:** `apps/math/__tests__/mastery/`.
  - **Result on 28 December:** 46 tests: 24 pass and 22 have the mark. Without the marks, all 22 fail at the required result and none in the setup. A second agent found that eight marked tests could pass after a wrong repair or fail after a correct one. These are corrected.
  - **New facts:**
    - A new student sees 105 "ready" skills in IM1 and 131 in IM2. In IM3 and AP Precalculus the student sees no skill at all.
    - The due review of a lesson skill is missing for two reasons: the queue rejects lesson exercises, and the review policy uses standard codes while the cards use skill IDs. Both need repair in Phase 5.
    - Daily Practice offers new work only after a teacher confirmation. For IM3, the function that saves it stops with `unpublished_curriculum`.
    - An answer that reports a hint makes a review. The lesson form has no hint control, so only a direct submission does this today. Task 4.1 must correct it.
  - **Before you remove a mark:** scenarios 2 and 4 need more answers, because 12 results are necessary under the new rules. The comments in the tests say this.
- [ ] Task 1.4: Measure — User Manual Verification: Rules.

## Phase 2: Graph (RC1, RC2, RC3)

Tasks 2.1 and 2.2 can run together. They cover all four courses. The entry units have no priority over their prerequisites.

- [~] Task 2.1: List the necessary operations for all 1,012 skills.
  - Solve a real class question for each skill. Name each operation and the skill that supplies it. A second solver works without seeing the first list.
  - Start from the [247 new proposals](./proposed-links/): 218 hard links, 12 choices of method and 17 missing skills. None is approved. I disputed 3 of the 18 hard links that I read.
  - **Before the work (rule 1):** two solvers get the same 59 to 70 skills, the skill list and the class material. They do not get the present links, the proposals or the other list. A program compares the lists and keeps each disagreement. Example: for "solve x² + 5x + 6 = 0 by factoring", both must name "factor a trinomial" at the step (x + 2)(x + 3). If only one names "zero product property", that is a disagreement for Daniel.
  - Add skills for operations that have none, only if a student error there needs its own repair.
  - **Result:** each skill has the state "examined" or "not examined". Each link has the question and the step that uses it. There are no cycles. No skill depends on a later lesson without a recorded reason. A new random sample of 50 skills finds no more than one missing link for each 20 operations.
  - **Files:** the graph source in `../mastery-advantage/math/us-hs/`.
  - **Decisions during the night of 28 December:** Daniel asked the agent to make the decisions on the way to the goal. The agent decides each disagreement and each duplicate group, and records the reason. Each such decision has the mark "agent decision". Daniel can reverse it. The links stay proposals until Task 2.3.
  - **Result on 28 December (proposals):** the [report](./proposed-links/README.md) has the counts for each module, the open decisions and a sample. All 1,012 skills have two solutions. The first audit found one missing link in five operations, because each solver used one question for each skill. Two passes through all the question types and assessments followed. The third audit found 5 missing links in 128 operations (limit: 1 in 20) and 1 wrong link in 132.
  - **Not done in this task:** the graph source is unchanged. The state "examined" and the approved links go into it after Task 2.3. The missing skills are proposals.
- [~] Task 2.2: Give each ability one skill.
  - **Before the work (rule 1):** 87 groups come from the three strand reports and from the solvers. Each group gets one decision: merge copies, join a broad skill to its parts, or keep a deeper later skill. Example: "2h: Determine whether an equation has one solution" (IM1 2.4) and "9b: Identify equations with no solution" (IM2 9.1). If they are one skill, a proof in IM1 counts in IM2. If 9b needs more, the student proves only the new part.
  - **Limit of this task:** the output is a decision table. The graph source and `id-map.json` change after Task 2.3, because no link is approved before it.
  - Merge copies. Join a broad skill to its parts. Keep a deeper later skill separate and make the earlier one its prerequisite.
  - **Result:** each of the reported duplicate groups has a decision and a reason. The ID map keeps each old ID.
  - **Files:** the same graph source and `id-map.json`.
  - **Result on 28 December (proposals):** each of the 87 groups has a decision and a reason in [duplicates.csv](./proposed-links/duplicates.csv). A second agent disproved 8 of 24 merges. 17 merges remain, one of them new.
- [ ] Task 2.3: Review and approve the links.
  - [x] `44768daed` The [teacher review](./proposed-links/current-sample.md) includes 40 required links and [four examples of alternative methods](./proposed-links/current-sample.md#choices-of-method). The examples show eight of the 80 alternative links. The full graph has 37 groups of methods. A separate reviewer checked all four solutions. Teacher approval remains open.
  - **Result:** Decision 6 is followed. The release records which links are approved. Skills with an open question stay "not examined".
- [~] Task 2.4: Use one graph in the app. This is S1 and S2 of [math-graph-consume_20261114](../math-graph-consume_20261114/plan.md).
  - First, confirm that the open v3.2 data narrowing does not change skill IDs. Then remove that start gate.
  - **Result:** each credited ID is in the readiness graph. The five skills with two IDs in IM3 have one. Scenario 10 can read the same ID in IM3 and AP Precalculus.
  - **Files:** `lib/curriculum/skill-graph-loader.ts`, `convex/student/knowledge_state.ts`, the readers in that track.
- [~] Task 2.5: Calculate readiness with "not known" and with choices.
  - **Result:** scenarios 1 and 11 pass. A link blocks only if a question can prove its source. A student who knows one sufficient factoring method is not blocked.
  - Add the declaration `evidenceRules: 'objective-evidence'` for `math.us-hs`. Without it, Section 18 of the specification has no effect. Business Math IDs start with `math.bm2`. Do not declare it for them.
  - **Files:** `packages/knowledge-space-core/src/weighted-readiness.ts`, `knowledge-state-engine.ts`, `srs-bridge.ts`.
- [ ] Task 2.6: Measure — User Manual Verification: Graph.

## Phase 3: Evidence (RC4, RC5)

Task 3.1 can start after Phase 1. It does not wait for the link review.

- [~] Task 3.1: Connect skills to objectives.
  - Reuse `objective-and-standards-crosswalk.json` from the upstream release. For IM3, divide the 75 outcomes into the 105 lesson goals.
  - **Result:** each objective has its skills. A test fails for an objective with no skill.
  - **Files:** the graph release and the graph loader.
- [~] Task 3.2: Name the question type, skill and part of each independent question.
  - Start with the 88 IM3 exercises without credit and the change-of-base questions. Then do the other IM3 exercises, the IM1 and IM2 Independent questions and the 112 AP Precalculus checks.
  - **Result:** each objective shows its question types and the operation that each one tests. New numbers do not add a type. An objective that cannot be proved is listed by name. Scenario 8 passes.
  - **Files:** `curriculum/<course>/`, `convex/seed/authored_practice_credit.ts`.
- [~] Task 3.3: Record each independent answer in one way.
  - [x] `8573fd2f9` AP lesson checks save the server seed and generator version. The attempt also identifies which task to use on check 776. The app keeps earlier answers. All 530 focused tests passed. In local Chrome, AP check 843 rejected a missing version and a stale version. It returned the same result for an exact retry.
  - [x] `53bbab8c9` IM3 skill practice stores the generator version with the form number. The schema allows an earlier row without the version. All 331 focused tests passed. Chrome rejected missing and stale versions. A retry after a valid answer returned the same result.
  - **Result:** IM1, IM2, IM3 and AP Precalculus write the same evidence record. It has the question type, seed, generator version, parts, help and time. The server sets the seed. A repeated request adds nothing. A repeated type and seed adds no evidence. Today no evidence record has a seed field: the quadratic formula questions put it in the practice item ID, the IM3 skill practice stores a form number, and AP Precalculus calculates it from the attempt number. Scenario 12 passes.
  - **Files:** `convex/activities.ts`, `integrated.ts`, `study.ts`, `precalc/transferPractice.ts`, `srs/submissionSrs.ts`.
- [~] Task 3.4: Supply fresh questions.
  - Reuse the present generators first. The IM3 skill practice has 105 sets, and none of them gives evidence today.
  - **Result:** each objective has enough different questions for Task 1.2, or it is on the "cannot be proved yet" list. An independent calculation checks the answers of each generator.
  - **Files:** `packages/math-content/src/problem-families/`, `lib/practice/`.
- [~] Task 3.5: Let a teacher enter a paper result. The current handler accepts a teacher result only when the student has no fresh question for the skill. Verify the classroom use of that limit.
  - **Result:** the entry uses the same evidence record and shows its source. Only a teacher of the class can add it.
- [ ] Task 3.6: Measure — User Manual Verification: Evidence.

## Phase 4: Mastery (RC6, RC7, RC8)

- [~] Task 4.1: Calculate proficiency from answers.
  - Use the present function `computePracticeVariantEvidence` for the correction. Combine the answers of the objective first. Remove the use of memory as proficiency.
  - Keep the default functions unchanged for callers without the declaration. Business Math has students who are "mastered" after three later checks, and the new rule would remove that. Run the Business Math, Danielson and older Precalculus tests.
  - **Result:** scenarios 2, 3, 4 and 7 pass in all four courses. A simulation gives the pass rates of Task 1.1.
  - **Files:** `packages/srs-engine/src/srs/proficiency-evidence.ts`, `objective-proficiency.ts`, `srs-proficiency.ts`, `convex/objectiveProficiency.ts`, `convex/precalc/learningEvidence.ts`.
- [~] Task 4.2: Read memory from the scheduler.
  - **Result:** one curve gives the review date and present recall. "Due" has one meaning.
  - **Files:** `packages/srs-engine/src/srs/srs-proficiency.ts`, `scheduler-policy-contract.ts`.
- [~] Task 4.3: Combine them into one state for each objective.
  - [x] `f1534e71e` AP 1.5.A and 2.13.A. Two missed checks now give two objective results. The old count of four triggered a false warning. Each skill keeps its own evidence.
  - **Result:** the states are the seven states in [section 4 of the rules](./rules.md). No other code calculates a mastery state.
  - **Files:** `packages/knowledge-space-core/src/mastery-state.ts`, `convex/student/knowledge_state.ts`.
- [ ] Task 4.4: Measure — User Manual Verification: Mastery.

## Phase 5: Next question (RC9)

- [~] Task 5.1: Use one queue for the four courses.
  - [x] `866e50ad6` The count now shows 20 when the twentieth answer has a saved result. It stays at 19 if the save fails. The student can read the feedback before moving on.
  - [x] `5e68b1cb0` IM1 Lesson 5.2 and IM3 Lesson 1.7. One successful method is sufficient for the next class question. The student can still repair the other method.
  - Replace the fixed list in `convex/queue/queue.ts`. Order the work by due reviews, class objectives that are not proven, and repair.
  - **Result:** each question states its reason. A different result changes the next question. Scenario 5 passes.
- [~] Task 5.2: Find and repair a gap.
  - [x] `866e50ad6` The graph has worked examples for 249 direct and 76 indirect earlier skills. Only a saved miss can show the example. It supplies no independent evidence. At 390 pixels an AP-only student missed AP 3.1 and then IM1 3.2. Local Chrome showed a different quadratic example and a count of two. No link required IM1 enrollment. A server test checked the return to fresh AP work.
  - Start from the student's error. Test the most probable earlier skill first. Use the present gap search only if it passes the test.
  - **Result:** scenario 9 passes. A simulation finds a gap two or more courses back in a stated number of questions. The present search found about half with a denser graph. The student returns to a new class question.
- [~] Task 5.3: Place a student who enters without history.
  - Use the same questions and evidence as daily practice. Divide the check into short parts. Do not add a separate knowledge check system.
  - **Result:** a student who enters at IM3 Module 6 or AP Precalculus Unit 3 gets a state for the prerequisites of that work. An inferred result is marked and gives no mastery.
  - **Files for Phase 5:** `convex/queue/queue.ts`, `packages/knowledge-space-core/src/placement-engine.ts`, `packages/srs-engine/src/srs/adaptive-placement.ts`, `convex/placement.ts`.
- [ ] Task 5.4: Measure — User Manual Verification: Next question.

## Phase 6: Reports (RC10)

- [~] Task 6.1: Report objectives to the teacher, student and parent.
  - [x] `1888cad17` The private curriculum review separates IM2 textbook topic labels and lesson links from objectives in the current class.
  - Replace "Scores by standard", "My skills" and the class proficiency table with views of the Task 4.3 state. Standards become a summary of the objectives.
  - **Result:** scenarios 6, 7 and 10 pass on the pages. Each result shows the amount of evidence. No page shows a score, a percentage or a grade as the result of a student. The gradebook becomes a mastery report. Completion is separate.
  - **Files:** `convex/teacher.ts`, `convex/teacher/srs_queries.ts`, `convex/parent/visualization.ts`, `app/teacher/`, `app/student/[course]/knowledge-state/`, `components/parent/`.
- [ ] Task 6.2: Measure — User Manual Verification: Reports.

## Phase 7: Acceptance

- [x] Task 7.1. A student completed the [four-class path](#classroom-paths). All 12 scenarios passed. Separate simulations checked January entry, concurrent classes and return after a break.
- [ ] Task 7.2: Test one real class period and one mastery period with the teacher. Measure the minutes for each answer. Correct Task 1.2 if the value is not two minutes.
  - Use an ordinary lesson and a mastery period. Record minutes available, fresh answers, repairs and returns. Exclude names and account details. Compare the results with the [school calendars](#verification-on-the-school-calendars). Check the time for the final IM1 geometry objectives.
  - On an iPhone, enter a negative number and a fraction. Open AP 3.6 and 3.8. Select a tangent answer. Reload and check the recorded work. Check the original question after correcting an answer.
- [~] Task 7.3. Verify the workspace. Test a protected school backup and isolated restore. Obtain approval and verify the school release.
- [ ] Task 7.4: Measure — User Manual Verification: Acceptance. Then sync with origin.

## Earlier target of 4 January

Daniel ordered the complete build on 29 December 2026 and gave the decisions to the agent. Thus Phases 2 to 6 started before the review of the links. The app uses the proposed links and merges as provisional data.


## Build of 29 December

This is the state in `apps/math`. It is local. It is not released.

- **Graph:** `curriculum/skill-links.json` holds 994 skills, 2,508 links and the merged IDs for all four courses. `lib/mastery/graph.ts` is its only reader. The status is "provisional" until Task 2.3.
- **Questions:** `lib/practice/skill-questions/` has 12 forms for each of 292 skills. The AP Precalculus checks supply their 12 seeds. Each skill of IM3 Modules 6 to 9 and AP Precalculus Units 3 and 4, and each earlier skill that they need, has questions. Each objective in these units can be measured. Separate checkers solved all 3,504 questions without the keys and found no wrong key. They corrected faults in the text and in the cases. Some skills about studies, samples and causes have only choice fields. Daniel must read these questions before IM3 Module 7.
- **Evidence:** the table `skill_answers` holds the student, skill, form, generator version, answers and time. The server selects the form and accepts only that question. The first answers to AP skill checks are also evidence.
- **Mastery:** `lib/mastery/state.ts` calculates the seven states from the answers. Nothing is stored.
- **Next question:** `lib/mastery/next.ts` has one rule for class work, reviews, repair and entry in the middle of a course. Daily Practice for IM3 and AP Precalculus uses it.
- **Reports:** "My skills", the parent page, the teacher page of one student and "Class mastery" show the same state and the number of answers.
- **Checks:** 14 questions in each course through the local app with a signed-in student. The student entered at Module 6 or Unit 3. A miss led to earlier skills and then back to the class skill.

- **Full tests:** 22,421 tests in `apps/math` passed. Two tests failed because their test database had no `take` function. They pass after the correction. The ten accessibility checks of student and teacher pages pass. The two keyboard checks of the older standard scores did not run to the end, because the local data has no such scores.
- **Release rehearsal:** a separate local database started with the school release `da62dcca8`, one saved answer for each of 1,644 activities and 814 written responses. The new schema and one content update changed no answer, response, progress row, class or account. A second update changed only times. The school build passes `scripts/pilot/release.ts`. The upload is 4.9 MB compressed. Nothing was uploaded.

To release, follow the [runbook](../../archive/math-pilot-fastlane_20261126/deploy-runbook.md) from a clean checkout. Export the school database first.

Agent decisions (Daniel can reverse each one):

- Decision 8: work on earlier skills takes at most half of the practice. Reviews and repairs take turns.
- Decision 9: a teacher cannot enter a paper result yet. Classes can start without it.
- A skill gets at most four questions in 12 hours. A skill with 12 used forms gives no more new work. The teacher sees its state.
- The class targets are the lessons that the teacher assigned, from the start unit of the class. Before the first assignment, the target is the first lesson of that unit.

Not done:

- IM1 and IM2 show the checkpoint list. They do not use Daily Practice from the graph.
- Independent exercises in lessons and the page "Practice a specific skill" do not count as evidence.
- The old queue, its tables and its teacher counts are still in the code.
- Daniel has not reviewed the links.

## Codex review 1 of 29 December: NOT APPROVED

Codex rejected all four courses with [19 findings](./codex-review-1.md). The statements about readiness in "Build of 29 December" are withdrawn.
Rule from Daniel: work does not stop until Codex approves the entire course set.

| Findings | State |
| --- | --- |
| 2, 4, 5, 7, 8, 9, 11, 13, 16, 17, 19: mastery calculation, stable objectives, repair, question identity, reports | Changed, with tests. Codex must check them again. |
| 10: lesson work as evidence | Changed. The first answers to independent lesson questions and to IM1 and IM2 checkpoints count. 16 of the 189 checkpoints prove no single skill and do not count. |
| 12: percentages and old review counts | Changed. The teacher sees Daily Practice and objective states. The percentage table, the old review page and the checkpoint list are removed. |
| 18: R² in Lesson 6.4 | Changed. Students already saw the correct value. Only the earlier draft in the seed was wrong. |
| 1, 3, 6, 14, 15: seeded questions, objective mapping, links, roots, question coverage | In progress. All 994 skills get a new generator with at least 60 different questions, new links and a new objective mapping. A second agent solves and corrects each batch. There are 57 batches. |

Progress: all skills are merged: the 994 original skills and 26 added skills. Each one has 60 different questions. The first question sets are removed. 23 of the added IM3 skills prove operations that the lesson goals name and that no question tested.

Found and corrected during the merge:

- The local Convex server refused the code at its 64 MB limit. The question files kept long number lists. The lists are now built at their first use.
- The student pages recommended skills from the four old course graphs, and the parent query calculated an old report. Both are removed. All pages now read `convex/mastery.ts`.
- 88 IM3 exercises had no skill, so correct work did not count. 14 stay without a skill, because they mix skills or check only a small step.
- "Needs help with" named skills with correct answers. It now names a skill only after misses.
- Daily Practice gave each skill the same number of questions. A student with only correct answers proved 50 of the 144 IM1 objectives. The new rule starts each new class skill, then finishes the objective that needs the fewest results.
- 20 objectives needed up to 25 skills, which is 50 answers. An objective now needs at most six skills.
- IM3 reported the textbook outcomes. It now reports the 105 lesson goals of `measure/course-objectives.md` (decision 2). AP Precalculus shows the codes, for example 2.13.B.
- Eleven spelling errors in objective names are corrected.

Simulation of a complete course with 12 Daily Practice questions each day and no lesson work. It uses the real server functions. The model student who starts with nothing learns a skill only after its prerequisites.

| Course | Days for each lesson | All correct | Starts with nothing |
| --- | --- | --- | --- |
| IM1 | 2 | 130 of 144 | 72 of 144 |
| IM2 | 2 | 128 of 128 | 74 of 128 (before the last rule) |
| IM3 | 3 | 103 of 105 | 41 of 105 (before the last rule) |
| IM3 from Module 6 | 3 | 46 of 46 | 17 of 46 |
| AP Precalculus | 3 | 90 of 90 | 63 of 90 |
| AP Precalculus from Unit 3 | 3 | not simulated | 28 of 43 |

The last rule: a repair starts with the missed class skill that needs the fewest earlier skills. Before, the latest miss always came first. A student with large gaps started many repairs and finished few. The longest time without a class question was 69 questions. It is now 35, and only when the student missed every class skill.

A student who starts with nothing cannot prove a complete course with 12 questions each day. This student needs more practice time or help in class.

The upstream list has one more IM1 item, "Write equations for parallel or perpendicular lines" (Module 7). It is now a separate objective with the skills of Lesson 5.2.

Codex review 2 (29 December, `codex-review-2.md`): not approved for all four courses. 6 of the 19 first findings are fixed and 13 are partly fixed. The corrections in progress:

- [x] While class work is ready, earlier work takes at most half of the practice of the day. Each day starts with class work, also for a student who missed every class skill. A strict half for that student was tested and rejected: the simulated student proved 13 AP objectives, not 28, because half of the questions were not yet possible for this student. With one class question at the start of the day the result is 27.
- [x] An objective stays in the reports after a missed review.
- [x] The student and the teacher see the skills that have no new question. Such a skill is not a review that is due.
- [x] A used question cannot return, also beyond the limit of the evidence. The two types of questions of AP check 776 are separate evidence.
- [x] The last answer date comes from the selected course.
- [x] The export reads large tables in pages. Deletion works in steps and first closes the account.
- [x] Each question type of each skill is checked against its objectives and prerequisites. The links, objectives or name of 593 of the 1,020 skills changed. 49 skills are new, because other skills mixed different operations. The graph now has 1,069 skills and 1,761 links. A link that another link already gives is not listed.
- [x] Each lesson exercise and checkpoint is checked against its skill. 37 checkpoints, 122 IM1 and IM2 lesson questions and 62 IM3 exercises changed. The checkpoint of IM2 Lesson 13.3 now needs the difference identity.
- [x] An AP check gives evidence to the skill that each part proves (`curriculum/precalc/check-part-skills.json`). Before, 18 checks gave parts to a skill that they do not prove.
- [x] Daily Practice does not select 277 practice questions that a lesson or an AP check also has (`curriculum/repeated-questions.json`). Each skill keeps at least 22 other questions.
- [x] No page shows a grade, a score or a percentage for a student. The AP grade export and the unused gradebook pages are removed. The paper tests list checks, not points.

- [x] Merge each checked batch into `curriculum/skill-links.json` and `lib/practice/skill-questions/`. Remove the first question sets after the last batch.
- [x] Correct each skill whose questions need a later lesson than its first lesson. The merge script lists them. Known: exponential inequalities with unequal bases (Lesson 5.2 before Lesson 6.3).
- [x] Ran the student paths, application tests, builds and browser checks. See [the latest results](#full-series-work-after-the-handoff-on-29-december).
- [x] Two independent reviewers accepted the changes for the four courses under the conditions of review 7. Classroom and release approval remain open.
- Open for Daniel: the approval of the links as a teacher, and the practice time with a real class.

Codex review 3 (29 December, `codex-review-3.md`): not approved for all four courses. It has 12 findings. The corrections:

- [x] Reports read the complete history of a student. No count limit stays.
- [x] Only the objectives of the assigned lessons make class work.
- [x] A teacher can record a paper result, but only for a skill that has no new question (`recordPaperResult`).
- [x] The review count and the names of the states agree on each page.
- [x] No page or API route shows a score to a student or a parent.
- [x] Check all 1,069 skills again for each type of question. Mixed skills are now separate skills. The graph has about 1,190 skills.
- [x] Check the links between the changed skills, and what each of 945 IM1 and IM2 questions, 473 IM3 exercises and 112 AP checks proves.
- [x] Remove the repeated questions of different skills from Daily Practice.
- [x] Repeat the simulations, all tests, the build and the browser tests. Send the result to Codex.

Codex review 4 (29 December, `codex-review-4.md`): not approved for all four courses. The corrections:

- [x] A missed skill stays in repair until its last two answers are correct. A test runs this history for each skill of each objective.
- [x] An unproven objective in the report has practice, also if its lesson is not assigned now.
- [x] Check what each older IM3 practice question proves (`curriculum/im3/practice-set-skills.json`).
- [x] Check each group of parts of the 112 AP checks again. Count all 24 questions of check 776.
- [x] Check each IM1, IM2 and IM3 lesson question again. An answer that shows only a part of a skill does not count.
- [x] Search again for repeated questions: inside one skill with other names, and in one task of a longer question.
- [x] Compare each link with the questions: what the question gives, and which step no earlier skill practices. Six skills are new. The graph has 1,200 skills and 2,066 links.
- [x] Two box plot questions needed 2 seconds. The server stops a function after 1 second. All questions are now fast.
- [x] Repeat all tests, the build and the browser tests. Send the result to Codex.

Codex review 5 (29 December, `codex-review-5.md`): not approved for all four courses. The repair rule of review 4 passed 976 of 976 checks. The corrections:

- [x] AP check 968 proves no matrix skill now. Two new audits read all attempts of the 112 AP checks. 18 more checks lose credit for all or some parts. Four checks lose credit for some attempts. No answer key was wrong.
- [x] Skill 670 asks for integers without a common factor. A search for the same fault changed three more skills (760, 783, 1165).
- [x] Two questions of one skill are a repeat if their complete answers agree and have two or more numbers, or if their numbers agree. 6,023 forms are skipped now. Each skill has 24 or more questions. Skills 1115, 1141, 1145 and 1146 have more different questions.
- [x] The IM2 report has 123 objectives. Five entries were not in the upstream list. Their skills stay in Daily Practice. The seven topic labels of Module 1 are not objectives, as the list says.
- [x] Skill 1194 does not need 732. Skill 1197 needs 290 and not 288.
- [x] Found with the browser test: the steps of the IM3 examples showed text such as "sqrt(-9)" as letters. They show as math now.
- [x] Repeat the simulations, all tests, the build and the browser tests. Send the result to Codex.

Codex review 6 (29 December, `codex-review-6.md`): not approved for all four courses. Findings 1, 2, 4 and 5 of review 5 are fixed. The corrections:

- [x] A question does not return in another skill or course. The search compares the expression or the data, with new names for the variables, and the answers. It removed all three repeated binomial expansions.
- [x] A proof does not return with other names for the points. The SAS proofs have eight figures and not three. A histogram does not return with another story.
- [x] Each pair of an objective and a required skill was checked (971 pairs): is there an easier path without the operation of the objective? 15 skills do not prove their earlier objective now. In 11 skills, the question types without the operation are skipped. Two question types of skill 458 now ask for a counterexample.
- [x] The proofs for SSS and SAS do not show the postulate. The student selects it.
- [x] Lesson 7.1, Example 3 has the correct product. The text of all lessons of the four courses was checked step by step. About 70 statements, steps and exercises are corrected.
- [x] The formulas of IM3 Modules 6 to 9 showed as code, for example `sin theta = y/r`. They show as math now.
- [x] Repeated the simulations, application tests, builds and browser journeys. See the results after review 7.

Codex review 7 (29 December, `codex-review-7.md`): not approved for all four courses. This decision applied before the corrections and the independent review below.

- [x] Skill 890 (AP 3.1.B, IM3 9.3): the questions state one complete cycle. The hint does not say that the distance between two peaks is always the period.
- [x] Skill 688 (IM2 11.1): each question asks for the order of the terms.
- [x] Skill 995 (IM3 6f): each question asks for the change of base.
- [x] Skill 1047 (IM1 14.3): the repeated forms 34, 50 and 58 are skipped.
- [x] Daily Practice shows the name of the skill only after the answer. It shows "Partly correct". Skill 543 asks for an estimate of the angles.
- [x] Add the provisional link from skill 471 to skill 1047 (angles of parallel lines). `230e42906`
  - IM1 14.3. Ana knows the included angle and a proof format. She misses form 9 of the side-angle-side (SAS) proof. Check that `dailyPractice:getNext` uses `nextFor` and `prerequisitesOf` to check 12.7 before another proof. After her correct angle answer, verify that she gets a fresh proof.
  - The server returned another proof without checking angles before the correction. With the provisional link, the server checked angles first. The SAS objective kept three results after the angle answer. Daily Practice then returned to a different proof.
- [x] Search all questions for the same four kinds of error: a false general rule or missing data; an objective that a student can complete without its operation; a repeated proof with a different wrong reason; a necessary theorem that is not an earlier skill.
  - **Result on 30 December:** ten reviewers read the question types of all 1,201 skills. They found 64 faults in 53 skills. Most had one cause: a graphing calculator gave every answer, and no field asked for the method. About 30 skills now ask for a step of the method. The four skills that use graphs show the graph and not its rule. A second checker examined each correction.
  - Skill 232 does not count for the graph objective now. Four prerequisite links are new: 47 to 35, 441 to 501, 567 to 568 and 510 to 566. The question version is 9. Older answers to the changed method questions do not count as evidence.
- [x] The calendar and January simulations below supersede the older results. The local tests cover the corrected question bank and the 12 scenarios. See the classroom checks and open release requirements in Phase 7.
- [x] Two independent reviewers checked the current course work against [review 7, section 8](./codex-review-7.md#8-exact-conditions-for-approval). Both approved their two courses on 29 December at `9d80ef44f`. This decision covers those conditions. The prerequisite decision, open findings in the school app, classroom tests and release decision remain separate.

### Full series work after the handoff on 29 December

#### Verification and open decisions

- [x] At `5b7b699eb`, local Chrome passed all 45 enabled checks with retries off. Three disabled checks use deliberately broken layouts. The 391 focused tests passed in 45 files after the last change to the queue. Formatting, lint, type checks, architecture and both builds passed. Wrangler could not write its local log during the app build. The build completed.
- [x] Task 7.1. All four [calendar trials](#verification-on-the-school-calendars) passed at `5b7b699eb`. The reports agreed. With one miss in 20, IM1 needed 2,380 Daily Practice answers and five extra sessions of 12. The other three schedules did not change. The figures match the teacher guide. The simulations cannot verify classroom timing.
- [x] The high school run started at `cb0d0b746`. All 1,163 test files passed with 23,111 tests. Six tests stayed disabled. Two check symbolic equivalence. Three use deliberately broken layouts. One requires the original AP source files. The changed tests ran separately after this run started.
- [x] Task 4.3. `ce5a84d05` Use the choices on each question and the recency weights in section 18.2. The checks cover all 72,060 Daily Practice forms. The probability changes by form for 94 skills. IM1 3.5 and IM2 8.3 now show mastery after a miss on form 0 and correct answers on forms 1 to 11 over three days. IM1 1.2 now shows “Not yet proficient” with a miss on form 4. Student, teacher and parent reports agree.
  - Some early development questions changed options under version 2. For example, the third end behavior question used four choices and later used three. The record has no field for this difference. Keep the answers. Use the current choices when calculating the probability of a correct guess. This can affect a result close to the proficiency limit.
- [x] Task 5.1. `d8bbad932` In AP 2.14.A, a student missed subtraction in IM1 and missed the logarithmic model. Check substitution if the student has zero or one prior correct answer. After success, return to a new model. If both methods fail, repair one. All 240 checks of 37 groups on 35 target skills passed. The checks used zero, one and two prior successes for each possible method.
- [x] Task 6.1. `5b7b699eb` A parent whose last link was removed saw a message about a pending request. The parent now sees “No students linked yet.” The page makes no student report request. A pending link still shows the approval message.

- [x] Task 7.1. The [school app track](../graph-node-practice-program_20260907/plan.md#change-of-28-december-2026) verified the 734 test and retake questions. `f5df4f220` and `8f06d3e0e` align the requested work and the teacher checks. The printed forms do not give automatic credit.
- [x] Task 7.1. `f16d7fb4b`, `ef546e1f3`, `d76a60a91` and `141f095e7` correct the written follow-ups. The [school app checks](../graph-node-practice-program_20260907/plan.md#change-of-28-december-2026) cover 161 Integrated Math standards, 189 Independent papers, 189 confirmations, 88 IM3 exercises and 112 AP skills. The paper tasks leave original submissions and skill credit unchanged. All 1,910 tests in the 44 affected suites passed. The full app test counts below predate these changes.

- [x] A5-graph-08. `d8447634a` On day 80, an AP student had 12 answers each for 3.1.A and 3.1.B. Both objectives needed review. The earlier lesson list had no cards and incorrectly reported no reviews due. The dashboard now uses the next Daily Practice question for review status. The Next link opens the assigned lesson. Earlier lesson exercises have separate links.
- [x] On 30 December, all 1,163 high school test files passed through `00ae11205`. The run passed 23,076 tests and skipped six. The skips cover two algebra checks, three overflow fixtures and an AP source check that needs the local PDF files. After the AP dashboard change, all 120 affected tests passed. The 4,142 shared package tests passed before these app changes. No shared package changed.
- [x] A Chrome test timed out during a concurrent run. It passed twice with retries disabled. The final run on `d8447634a` passed all 45 enabled Chrome tests without retries. Three deliberate overflow fixtures stayed skipped. Formatting, lint, type checks, Measure Doctor and both builds passed.
- [ ] Complete the teacher review of the proposed links. Measure one regular class period and one mastery period. Check a physical iPhone and a second teacher at the school. Verify the protected school backup and isolated restore. Obtain Daniel's release decision before deployment. Verify the school site after release. The school deployment has not changed.

- [x] Task 3.2. `e939c9891` Daily Practice version 8 changes 211 of 8,880 forms in eight files. Of these 211, the queue can select 206. It excludes five repeats. A comparison with `8657b6149` found no change to the earlier numerical keys.
  - IM1 5.3, 5.6, 8.3 and 9.5 no longer show the selected input, endpoint, threshold year or histogram intervals in later fields. IM3 5.2 uses the same growth problem. In IM1 13.5 a student uses the hexagon angle sum. The prompt no longer assumes the tiles already fit.
  - AP 1.5 asks for multiplicities by the position of each zero. AP 2.8 no longer reveals an inverse input. In IM3 6.4 the result field no longer identifies the argument or exponent.
  - In 24 other IM3 6.4 forms, the student must give both conversions. For example, the answers to eˣ = 8 and ln x = 2 must include x = ln 8 and x = e². The server rejected 2.0794 and 7.3891 alone. All 24 sets of choices have distinct solutions. The report keeps earlier evidence of a conversion. An earlier pair of numbers stays in the history and cannot prove the method. The same form cannot count again.
  - The simulated student missed one equation at question 8 and answered a fresh question at 9. After a miss at 19, questions 20 and 21 checked earlier skills. The count for 6h stayed at one. A new target answer at 22 raised it to two. A repeat save left one result per question.
  - All 1,473 bank and mastery tests passed. The bank test checked 72,060 generated questions for 1,201 skills. It checks the stored keys and distinct prompts. These tests cannot establish the mathematics of every question.
- [x] Task 6.1. `311b50ced` A standard now links to the assigned lesson. Follow the lesson link to inspect each objective and its evidence. IM3 1.1 no longer states that graphing proves the average rate of change. IM1 shows the Mathematical Practice reference in all eight affected lessons. Chrome checked IM1 12.1 and IM3 1.1 at 390 pixels. Neither page had horizontal overflow. All 62 teacher tests and 14 accessibility checks passed. The private report still uses dated teacher decisions for standards and the MAP Growth comparison.
- [x] Task 6.1. `37405067a` In an isolated local school, one student had 8,858 synthetic Daily Practice answers across four years. Four reads of that history exceeded the 32,000 document limit in one query. The parent report now checks access first and reads the history once. A revoked link blocked access.
  - With all 297 lessons that have school objectives assigned, all 463 student and parent rows matched in all fields. The totals were 145, 123, 105 and 90. This was a load test. It did not measure learning. The temporary school was removed.
  - With three completed classes the initial load test matched only the 349 visible rows. A second test found that both views replaced closed assignments with Lesson 1.1. The correction keeps the lessons from the start unit of each completed class. A current class takes priority. Closing a second empty class does not add Lesson 1.1. An independent check covered withdrawal, reactivation and multiple classes. After the correction, a separate school simulation assigned all 299 lessons. The teacher closed the four classes one at a time. All 463 student and parent objectives matched before and after each closure. The four totals stayed at 145, 123, 105 and 90.
- [x] Task 6.1. `80e24bdf5` In IM3, Lesson 6.4 Example 9 supplies one result for 6g. The student and parent still see this result after class closure. My skills keeps the objectives visible and removes new practice links in completed courses. Local Chrome at 390 pixels checked IM1 12.1, IM2 8.4, IM3 6.4 and AP 3.1. Each report stayed unchanged when the teacher closed the class. Each old tab received HTTP 403 when it sent another submission. The AP dashboard opened the assigned lesson. These checks used synthetic accounts. A physical iPhone check remains open.
- [x] Task 7.1. `00ae11205` When a teacher opens enrollment, the browser now moves focus to Refresh class list before it displays the roster. The test for withdrawal and reactivation failed before the correction. All 12 class tests passed three times after it.
- [x] A5-graph-03 to 05 and 09 to 13. The current paths use the student history, school day, shared skill IDs and the review rule in section 18. The earlier placement and streak queries do not select Daily Practice. The check of the 12 repeated titles found 11 direct matches. IM1 6.5 and IM2 8.5 share skill 216. IM2 also requires skill 996 when the coefficient of y is negative. The older card lookup returned each of two students' own records.
- [x] A5-graph-07. The earlier review handler now reports failures and checks for a prior result on retry. Mastery uses the saved answer.
- [ ] A5-graph-06. Of 2,074 proposed links, 485 connect skills whose course lists do not overlap. The [teacher review](./proposed-links/current-sample.md) and curriculum decision remain open. The current local tests use provisional links.

- [x] On 30 December, `866e50ad6` passed 23,026 high school tests. Six were skipped. All 45 enabled local Chrome checks passed.
- [x] After the lesson changes, the full run passed 23,058 tests. Of 1,161 files, 1,160 passed. One file had two failures. The six earlier skips remained. The two failures reproduced the IM3 6.2 and 6.4 upgrade conflicts. The final run of the affected files passed all 143 tests in five files, including both failures. All 4,142 package tests passed in 20 workspaces with two workers. Four timed out in an earlier concurrent run.
- [x] Chrome passed 44 tests on the first attempt. The invalid sign-in test timed out while waiting for the username control. It passed on retry and twice more with retries off after the build. The same three layout cases were skipped. Formatting, lint, type checks, Measure Doctor and both builds passed. The school deployment has not changed.

- [x] A5-graph-01/02. One simulated IM3 student missed Lesson 7.1 Example 1. The correction left one result for objective 7a. Eleven fresh correct answers over three days gave mastery. After 11 days away, mastery remained. After 80 days the report showed a review due. Form 13 restored mastery with result 13. The student, teacher and parent reports agreed throughout.
- [x] `5e68b1cb0` A student who could use slope-intercept form in IM1 5.1 could start the two-point problem in 5.2 after a miss on point-slope form. In IM3 1.7 the server selected the context problem after the student demonstrated graphing and missed a sign chart. The old selector repeated graphing. A separate reviewer checked all 37 groups of alternative methods.
- [x] `f1534e71e` The 24 forms of AP checks 870 and 906 count once per objective. A reviewer checked all 1,356 current AP forms. The first change combined different editions of check 938. The final change preserved 24 inverse results and 14 determinant results. All 292 focused mastery tests passed.
- [x] `1888cad17` The private report separates 123 IM2 school objectives from seven textbook topic labels. The first local download returned an earlier version. After a refresh of the development server, a signed-in teacher received the current file. Chrome checked search and filtering at 390 pixels. An anonymous request failed.
- [x] All four calendar simulations and both January cases ran again. The first IM2 test script omitted the generator version. The server rejected its first answer. The corrected script supplied the displayed version and completed all 180 days.

- [x] At `1888cad17`, all 1,161 high school test files passed. The run passed 23,020 tests and skipped six. All 4,142 package tests passed in 20 workspaces. Signed-in local Chrome passed 45 tests and skipped three. The skipped cases are the same as in the earlier run below. Formatting, lint, type checks, Measure Doctor and both builds passed. No deployment ran.

- [x] `71dd036de` AP 4.12. Check 939 now uses both basis vectors and a third vector. Each of the 12 matrices gives different images. Earlier five-part answers still open. They cannot prove both basis images. All 509 focused tests passed. Chrome checked both report versions. A separate reviewer accepted the change.
- [x] Task 7.3. The [local rehearsal](../graph-node-practice-program_20260907/plan.md#change-of-28-december-2026) kept prior work and assignments. The second setup left 14,089 synthetic records unchanged. The school backup and release checks remain open.
- [x] Task 7.1. In the local school simulation, all 289 IM3 Guided examples gave zero mastery evidence. Two students then submitted all 476 IM3 Independent exercises and all 112 AP checks. One answered correctly. The other made an error on each task. All results matched these expectations. IM3 8.2 used simulation seed 2026. AP 3.13 shared check 912 with 3.3. The test assigned both topics.
  - Student, teacher and parent reports agreed for each student. This work alone supplied some evidence for 99 of 105 IM3 objectives and 63 of 90 AP objectives. These counts do not indicate mastery. The calendar simulations below include Daily Practice.
- [x] Task 6.1. `9b501a806` The private report explains the earlier IM3 link status. Chrome checked the directions. A signed-in local teacher downloaded the exact private file. The server disabled caching and rejected an anonymous request. The original standard mappings stayed in place.
- [x] Task 3.2. `ba867f130` IM3 1.1 Example 3 has no cost data. The museum has revenue of $10,140 at the maximum. A correct answer now demonstrates the feasible domain and range of a quadratic model. It gives no profit evidence.
- [x] Tasks 3.2 and 6.1. `ba867f130`, `8da05aa02` and `ec3dd8408` align IM3 practice notices and teacher history with the skills in the graph. The teacher sees both attempts at Lesson 1.3 Example 5. Only one result counts toward objective 1f. A separate written check cannot change the original submission.
  - In the 388 exercises with registered variants, 372 have one skill. In the other 88 exercises, 79 have one skill. Across all 476, 451 can supply skill evidence and 25 provide feedback only. A hint, reveal or repeat cannot supply independent evidence.
  - The teacher history test submitted all 88 additional exercises. It showed the 79 complete skill-linked responses on three pages. A test that omitted the graph input on five exercises kept those incomplete records out. The standards export retains its 372 reviewed mappings. The additional exercises have no verified exercise-level links in that file.
  - The focused runs passed 111 history and objective tests, 289 student tests and 186 teacher tests. Local Chrome counted 88 written checks. At 390 pixels it opened the keys for Lessons 1.3, 4.4 and 8.2.

- At `ec3dd8408` the full high school run passed 23,015 tests in 1,161 files. Six were skipped. Two concern symbolic equivalence. Three use deliberately broken layouts. One needs the original AP source files. The separate package run passed 4,142 tests in 20 workspaces. Three checks timed out during a concurrent run. All passed in isolation.
- Formatting, lint, type checks, Measure Doctor and both builds passed. The final wording change in the private report had its own Chrome test and build. No school data was copied. No release ran.
- At `ec3dd8408` local Chrome passed 45 signed-in checks. Three deliberate layout failures stayed disabled. The earlier teacher focus test used a simulated account response. See the [school app plan](../graph-node-practice-program_20260907/plan.md#change-of-28-december-2026).

- The simulations reached 463 of 463 objectives with the adjusted IM1 calendar. All three individual reports agreed. All 12 acceptance scenarios passed. The cases below include errors and correct answers. The results do not establish classroom timing.
- The focused run passed 1,767 tests in 47 files. It included the 1,201 skills, saved work, the practice queue and the reports. The bank tests checked every generated question against its key. The independent checks included the full IM1 proof comparisons, polynomial order, change of base, periodic functions and the AP task types. Key agreement alone cannot verify the mathematics of every problem.
- A separate reviewer accepted the changes for AP two-task evidence, reciprocal equations, IM2 lesson standards and the IM1 calendar. The 2,074 proposed links still need the teacher decision. See the [required links and choices of method](./proposed-links/current-sample.md).
- The school tests still need an ordinary class period, a mastery period, an iPhone and the additional teacher in the actual school. Use Task 7.2. Obtain Daniel's approval for a protected school backup. Verify the restore in isolation. Obtain release approval and verify the live site. The local restore used test data only.

#### Verification on the school calendars

- [x] Task 7.1. On 30 December, four simulated students selected “I do not know” on every twentieth Daily Practice question. They answered the lesson work correctly. The student, teacher and parent reports agreed at the last scheduled lesson and after extra practice. No student repeated a skill and form. No question type ran out. Reviews remained due.

| Course | School days | Assigned work | Daily Practice answers | Misses | Mastered by the end | Extra sessions of 12 | Mastered after extra practice |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| IM1 | 180 | 93 Independent sets and 93 checkpoints | 2,380 | 119 | 141 of 145 | 5 | 145 of 145 |
| IM2 | 180 | 96 Independent sets and 96 checkpoints | 2,321 | 116 | 122 of 123 | 1 | 123 of 123 |
| IM3 | 180 | 476 Independent exercises in 52 lessons | 2,263 | 113 | 103 of 105 | 1 | 105 of 105 |
| AP Precalculus | 176 | 112 checks in 58 topics | 1,804 | 90 | 88 of 90 | 2 | 90 of 90 |

The IM1 and IM2 calendars used the adjusted IM1 limits and the IM2 limits below. These two runs included practice on test days. IM3 and AP used the lesson plans for each class period. They assigned work on the first day of a lesson. AP check 912 waited until Topic 3.13. These runs allowed up to 12 questions, or 20 on IM3 mastery days. They omitted test and quiz days. Each extra session used 12 correct answers. The simulations cannot measure student time.

At the end, IM1 needed triangle construction, angle-side-angle proofs, angle-angle-side proofs and coordinate proofs. IM2 needed the geometric mean. IM3 needed a review of tangent graphs and a later inverse trigonometry answer. AP needed inverse transformations and transition matrices. Allow time for this work before the end of each course. Keep the mastery rule unchanged. See the [guidance for teachers](../graph-node-practice-program_20260907/hs-curricular-coherence-review.md#check-progress-before-the-last-unit-test).

For comparison, the earlier three-weekday schedule used Daily Practice alone in IM3 and AP. At the same error rate IM3 reached 99 of 105 after 1,872 questions and needed six extra sessions. AP reached 89 of 90 after 1,973 and needed one extra session.

- [x] Task 7.1. `bca144e20` The [IM1 pacing option](../../../apps/math/curriculum/im1/calendar.md) keeps the annual allowance below 2,448 answers. The adjusted limits allow 2,436. The student used 2,342. All 145 objectives reached mastery. Verify the time in class.

These simulations use the local server functions in memory. They keep each assignment open. They check fresh questions and compare the full student, teacher and parent reports. All three reports agreed. A correct simulated student used the answer key. The runs count answers and objectives. The [time estimates](./rules.md#6-review-schedule-changes-section-121) assume two minutes per answer. They cannot establish the accuracy of the keys.

| Course | Schedule | Daily Practice answers | Mastered objectives |
| --- | --- | ---: | ---: |
| IM1 | 180 school days, 93 lessons. Up to 12 daily and up to 20 total on mastery days | 2,333 | 141 of 145 |
| IM1 | Same calendar. Up to 11 daily in Modules 1 to 11 and 15 in Modules 12 to 14. Up to 20 total on mastery days | 2,342 | 145 of 145 |
| IM1 | Same calendar. Up to 12 daily plus 20 more on each of 36 mastery days | 2,651 | 145 of 145 |
| IM2 | 180 school days, 96 lessons. Up to 12 daily and up to 20 total on mastery days | 2,032 | 123 of 123 |
| IM3 | 52 lessons. Three weekdays per lesson, up to 12 each day | 1,825 | 105 of 105 |
| AP Precalculus | 58 lessons. Three weekdays per lesson, up to 12 each day | 1,431 | 90 of 90 |

The IM1 and IM2 simulations submitted all 189 Independent sets and checkpoints. The student completed each set on the last instruction day of the lesson. IM3 and AP measured the queue alone. The uniform IM1 schedule left four triangle objectives incomplete. Construction had six answers. Angle-side-angle and angle-angle-side proofs each had three. Coordinate proofs had two.

The adjusted IM1 schedule used 1,647 class questions and 695 reviews after the change to method selection. The longer schedule used 1,711 class questions and 940 reviews. Both retained all lesson assignments and the same evidence rules. The adjusted schedule used nine more answers than the uniform schedule. It moved time to the last 40 days. At two minutes per answer, allow up to 22 minutes on 111 days, 30 minutes on 33 days and 40 minutes on the 36 mastery days. Errors and written proofs can take longer. Check this with students.

#### January entry and return after a break

- [x] Task 5.2. Two students started without a history. Both missed the first question and the first IM1 check. All later answers were correct. The server alternated class work and repair. Each student answered eight questions per day.
  - IM3 6.3. The student missed an exponential equation that requires common logarithms. Question 4 found a gap in IM1 2.3. Questions 12 and 14 checked new multi-step equations. Question 16 returned to the original IM3 skill with a different equation.
  - AP 3.1. Question 2 found a gap in IM1 3.2 after a missed periodic function question. Questions 6, 8 and 10 checked numerical function inputs. Question 14 returned to a different periodic function question.
  - In both cases the target objective stayed at one result through the repair. Only the new answer to the target increased the count to two.

In each simulation, one student entered both IM3 6.1–6.5 and AP 3.1–3.15. AP ran first. Each course allowed eight answers per weekday. Both students reached all 10 IM3 and 20 AP objectives. Each missed a review in both courses after 90 days away.

| Starting knowledge | First completion | Return to full mastery |
| --- | --- | --- |
| Answers all questions correctly before the break | 420 different questions in 32 practice days | 1 practice day |
| Misses new skills until the required earlier skills are known | 919 different questions in 58 practice days. The 118 misses led to 120 checks, 143 repairs and 53 returns | 5 practice days |

The first check counted all AP report rows as assigned work. The shared IM3 evidence also proved earlier AP objectives. The repeat counted only assigned units for the completion check. It kept 22 AP rows for the first student and 24 for the second in the report comparison. Both cases passed again after the cross-course prerequisite correction.

#### Classroom paths

- [x] Task 7.3. The local upgrade stopped on IM3 6.2. `e91c280d3` accepts the earlier numbered and unnumbered labels in 6.2 and 6.4. It retains the student responses and rejects unrelated activity edits. IM3 6.2 to 6.4 loaded locally. A second load of 6.2 succeeded. The upgrade tests include the earlier wording about which side of the equation must be zero.
- [x] Task 7.1. `907a53208` IM1 14.7 now shows the calculations for five proofs. The map example gives squared distances of 52, 13 and 65. It locates the right angle at the school. The 32 tests for the lesson text and import passed. A signed-in student opened the revised lesson at 390 pixels in local Chrome. The page rendered 144 math expressions without a formula error or horizontal overflow.
  - Six IM1 Module 14 sections in the local test database matched `96d902cb4`. The school comparison correctly kept those different sections. The local update used the matching six sections from that development version. A repeat load gave zero warnings. The original school comparison file still matches all 563 earlier sections generated from `da62dcca8`. The import tests checked that teacher edits stay intact.
- [x] Task 3.2. `e91c280d3` IM1 14.7 accepts the typed symbols in (6a ÷ 2, 2b) and (3·a, 2⋅b). A different divisor fails. The old grading rule and choice identifiers did not change. All 654 focused tests passed.
  - IM3 6.2 accepts zero on either side of the quadratic equation. The question now states this. IM3 6.3 and 6.4 accept the first logarithm step before simplification. They keep the inequality sign, base and candidate checks. All 171 focused tests passed. A separate reviewer checked the revisions for the four courses and identified the IM3 6.2 wording issue.
- [x] Task 3.2. `424d7ee81` Daily Practice version 7 keeps the same numerical keys. In IM2 4.1 the student must match each shared acute angle to itself. Both possible orders had been valid in the 45° case. The regression checked all choices in forms 31 and 50. In AP 3.8 the specified branch starts at (0, 0). The polar estimate in AP 3.15 no longer gives the required interval. The tests cover 30 tangent forms and 15 polar rate forms.
- [x] Task 7.1. `5efe2f6a3` AP 3.8 edition 7 distinguishes the least positive period from other periods. The lesson explains a one-sided infinite limit. A signed-in local student saw the corrected text at 390 pixels. The page rendered 185 math expressions without a formula error or horizontal overflow. The five focused suites passed 340 tests.

- [x] Task 6.1. `1fcd6631d` The teacher sees IM2 1.5 under Number and Quantity and 5.8 under Geometry when assigned. Neither has a school objective. Both show lesson practice and the relevant standards. The report retains 123 objectives. A teacher in a different class cannot read these results. All 80 focused tests passed.
- [x] Task 3.4. `4f6921648` AP 3.11 now includes 30 nonzero reciprocal equations in Daily Practice. For example, the least positive solution of 3 csc(2x) + 1 = 7 is π/12. The server accepts 1/12 in the field for multiples of π. It rejects 5/12. The tests verified all 30 equations independently. Version 6 keeps older answers separate. The 58 lessons and both January simulations passed with these questions.

- [x] Tasks 3.5 and 4.3. `4952c190f` AP 4.12.A had an unused direct question but no remaining question on basis images. The teacher saw an example for the missing operation. Two new matching paper results supplied the required evidence. An earlier paper answer with no specified task could not prove either operation. The server rejects stale or mismatched results.

- [x] Task 3.4. `4952c190f` Daily Practice now has a second operation for AP 1.3.A, 2.6.A, 3.8.C, 3.13.A and 4.12.A. The tests checked 60 different forms for each skill. Version 5 preserves the first results on older forms. A new version does not make a used form fresh.

- [x] Tasks 3.2 and 4.3. `4952c190f` The 35 AP objectives with multiple required skills already test separate operations. For each of the 55 objectives with one skill, verify two operations within that skill. Twelve correct versions of AP check 859 still need two answers of the other type. The queue supplies the missing task. A correct final result is required for both types. The three reports agree. AP 1.11.C accepts a full expansion from IM3 but does not infer an expansion from selected terms.

- [x] Task 3.4. `6972ed70b` When an AP check changed after attempt 24, the first new answer was missing from reports. Checks 776, 919, 925 and 938 now include the first results for each new question. A correct repeat cannot erase a miss. The history test compared five checks at five change points. The three suites passed 400 tests. Older records that a query skips can still use Convex reads.

- [x] Task 3.2. `6972ed70b` IM1 1.5 question 3, its checkpoint and 4.7 question 3 require substitution and absolute value. They now count. The three IM2 items in 4.3 and 6.9 omit the distance or the application of density. They remain practice for part of a skill.

- [x] Task 3.3. `47005c047` The server checks the displayed generator version. Signed-in Chrome rejected both a missing version and a changed version. It saved the current question. The first IM3 reply remains available after the same student saves IM1 work. A different course or changed answer cannot claim the reply. The repair message works without a target. All 75 selected tests passed.
- [x] Task 3.4. `6972ed70b` AP 4.11.B now requires twelve different determinant calculations. Repeating the old alternating answers led to difficulty. Correct independent work on the determinant and the inverse proved both skills in the simulation. The first twelve original attempts supply only two determinant results and twelve inverse results. All 550 selected tests passed across runs.
- [x] Task 3.2. `6972ed70b` Count the same line, inequality and distance only once. The lesson grades do not change. Of 945 fixed questions, 640 have skill links. Three pairs repeat. The 637 distinct results retain the first response in either course order. The selected suites passed 623 tests.
- [x] Task 3.2. `6972ed70b` None of the three IM3 9.3 periodicity questions requires the reference angle. All three retain the saved score without credit for 9e. This was the only merged skill among the 105 earlier sets.

- [x] Tasks 3.2 and 3.3. `6972ed70b` Checked the first answer, a retry and repeated work in each course. The independent check for A5-graph-01 and 02 also verified a miss, eleven later successes, a due review and recovery with a fresh answer. A5-graph-06 still needs approval of the proposed links.

- [x] Task 2.5. `58b5b46b1` In AP 3.2, the objective reached mastery with 19 results after a student corrected a tangent error. The report had shown “not known” for that skill. Section 5 now applies in the report and queue. IM3 9.2 lists the same prerequisite as met. The IM3 target still has zero results. A fresh repair remains due. The IM2 11.1 test covers addition of polynomials. All 143 selected tests passed.

- [x] Task 6.1. `36628414f` Chrome verified earlier and current AP 3.8 and 3.14 results. The teacher report keeps the original six-part questions. It checks the new coordinates and radii only on questions that requested them. A change of radius sign affects part 3 on the original question and part 6 now.

- [x] Task 6.1. `36628414f` The private file shows the same result text as Students for the four courses. Older exports still work. The change preserves mathematical fractions, evidence counts and MAP Growth scores. See the [program checks](../graph-node-practice-program_20260907/plan.md) for the browser results.

- [x] Task 5.1. `58b5b46b1` After eight correct answers in IM1 12.7, the queue uses the next turn for an unfinished proof. Two more skills in 12.9 supply the four remaining answers. The 180-day run improved from 139 to 141 objectives with nine fewer answers. IM2 still reached all 123 objectives with 33 fewer answers. The evidence and review requirements stayed the same.

- [x] Task 6.1. `58b5b46b1` The student, teacher and parent see the same proposed prerequisites under Skills. IM3 6.3 and AP 3.8 each show the earlier skill as unknown before practice. A miss gives “not met”. One correct answer gives “not known”. A second correct answer gives “met”. Practice returns to the target with its one earlier result. IM1 8.5 shows alternative methods together. Class summaries exclude these details.
- [x] Task 6.1. `36628414f` The private file reads 180 standard links for 124 IM3 exercises with a new skill. The export now covers all 372 exercises with a single target. The remaining 16 supply feedback only. Chrome checked all 124 new mappings. In 6.3, examples 5 and 9 show change of base. Example 6 shows graph intersection. An older export keeps the earlier skill. The file rejects a conflicting skill or scope for one attempt. Review a new skill link separately before you decide standard mastery. MAP Growth still uses dated teacher decisions.

- [x] `354cd532c` A saved IM3 6.3 Example 5 answer with one revealed step and no hints had counted toward change of base. The same record now gives no evidence. In IM1 1.1 a reveal for question 1 keeps the evidence for questions 2 and 3. Both integrated course checkpoint tests excluded a reveal. All 26 Daily Practice tests passed.
- [x] `e67832923` The lesson header and the server omit lesson help for Independent work and assessments. Explore and Guided practice retain help when available. The 214 selected tests covered both interfaces, saved work and the report. The tests used no paid model.

- [x] One local Chrome session followed one student across four classes. Two teachers assigned IM1 Module 1, IM2 Module 1, IM3 Module 6 and AP Unit 3. The student used the same account and joined the second teacher's classes with class codes. Each teacher could access only their own class rosters. After a miss in each course, the next question changed. Each daily count survived reload. The teacher and student agreed on 11, 8, 10 and 20 objectives. IM1 still had one answer after the AP work.
- [x] Check the 12 scenarios. The six files that failed during changes passed together with the four scenario files and two account files. The repeat passed 503 tests. Continue verification of the final changes below.

- [x] Task 6.1. `379c20632` Class mastery reads one combined report for each student at the same time of day. The local page had timed out on duplicate queries. A 40-student test measured 40 reads and a maximum of four at a time. Chrome showed one student with insufficient evidence for order of operations and two with no measurement. The selected run passed 2,599 tests with 98.13% line coverage on ten files.

- [x] Task 5.1. `38bdd0969` Ran 299 lessons through the assignment and Daily Practice handlers in memory. Kept earlier assignments open. The student answered up to 12 questions correctly each weekday. This run measured the queue alone. It used two days per IM1 and IM2 lesson and three per IM3 and AP lesson. The student, teacher and parent reports agreed. No question repeated.
  - IM1 reached 141 of 145 objectives after 2,202 answers over 186 days. The previous queue reached 116. Four more sessions brought the total to 2,250 answers and all 145 objectives.
  - IM2 reached 123 of 123 after 2,162 answers over 192 days. IM3 reached 105 of 105 after 1,828 answers over 156 days. AP reached 90 of 90 after 1,428 answers over 174 days.
  - The later January and school calendar tests above cover the changed questions and the IM1 and IM2 Independent work and checkpoints. The assumed time per answer still needs a classroom check.
- [x] `311e9d211` Both practice reports use the same school day at midnight in Bangkok. All 24 Daily Practice tests passed.
- [x] `1fdfe588b` Restore missing standard links during a local seed update. The second run preserved the existing version and edits. All 18 import tests passed.
- [x] Task 6.1. `141543a19` Student, teacher and parent reports show the evidence for each required skill. In IM2 Lesson 4.3 the three reports identified a missing midpoint skill after 12 distance answers. All 21 report and view tests passed.
- [x] Task 6.1. `6422343d3` On Students, open Objectives by strand and standard. The teacher sees the current state of each objective. Lesson links do not establish mastery of the full standard. The separate standards page links back to the same student, class and search. All 121 view tests passed.
- [x] Task 6.1. `6422343d3` Use the same skill for IM3 Independent answers, suggestions and teacher evidence. Keep the original variant checks for saved activities. All 388 examples passed the review and follow-up tests. Of these, 372 identify a current skill. The other 16 retain feedback and have no skill or standard credit. The 65 new skill mappings distinguish components from direct links. The teacher must judge mastery.
  - IM3 6.1 Example 3 now supplies evidence for part of F-BF.B.5. In 6.3, Example 5 can lead to Example 9. Both use change of base. Example 6 requires a graph intersection. It supports parts of A-REI.D.11 and F-BF.B.5.
  - The earlier projection for 5.3 includes graphing. The three exercises only simplify powers of e. In 8.4 the student makes a probability distribution and calculates the expected value. The six projection tests now check both distinctions.
  - The first export skipped changed skills. The current export includes the new links. See the classroom checks above.
- [x] `c1f43787a` Check the standards and MAP Growth comparison. The private report uses dated teacher decisions for a standard. It does not use exercise counts for the correlation. At this revision 248 exported IM3 exercises matched the old assignments. The first export omitted 124 with changed links and 16 without a single target. All 51 standard codes on the changed exercises are available for a teacher decision. IM3 6.3 questions 5 and 9 support part of F-BF.B.5. Question 6 also supports A-REI.D.11.
  - Check current skill evidence in Students before recording a decision. Three core standards previously had no exported IM3 Independent examples. For A-APR.A.1 see 2.3 examples 6, 10 and 11. For F-BF.A.1b see 4.1 examples 1, 7 and 8. For F-IF.C.9 see 2.1 example 6, 4.4 example 6, 6.1 example 7 and 7.4 example 3.
  - The old list is incomplete as a skill inventory. It has 1,012 skills. Only 994 identifiers match the current graph. Of the 207 missing skills, 176 contribute to 141 objectives. Use the live app for current skill evidence. Keep teacher decisions separate from automatic results.
- [x] `2ab5b8e59` Display the current lesson standards and strands for assigned objectives. Check current lesson editions and keep each teacher's roster filter. IM3 6.3 shows HSF-LE.A.4 and HSF-BF.B.5. All four course checks passed. A lesson link does not prove standard mastery.
- [x] `09b2021bf` AP Precalculus 3.10. Each of the 60 equations requires both factors. Each of the 60 inequalities requires signs, open intervals and endpoint choices. The tests use the printed expression to check each answer.
- [x] `09b2021bf` IM3 Skill 1070. All 30 even forms require both exponential equations and both values. Unchanged odd forms retain earlier evidence.
- [x] `09b2021bf` and `80a9a606a` AP Precalculus 3.14.A. Skills 972 and 1079 plot the signed radii. The 120 forms include partial petals and constant radii. Form 7 of 972 plots the third point and waits for consistent samples. Check 925 requires four radii. Older six-part results remain visible. They cannot prove graph construction. All 367 transfer tests passed on the repeat run.
- [x] Check the [40 examples](./proposed-links/current-sample.md) against the current graph and question bank. Each uses a different target and an available form. Daniel has the sample. Task 2.3 remains open.
- [x] `5d3229a95` Verify both student account cases in [the program plan](../graph-node-practice-program_20260907/plan.md). That plan owns school access and staff recovery.
- [x] Compare lesson questions with full skill evidence. In 21 IM1 lessons and 15 IM2 lessons, a fixed answer shows an earlier skill or only part of the objective. For example, IM2 8.6 requires graphing. Evaluation alone does not prove it. Keep the exclusions. Use Daily Practice to complete the evidence. The school planner explicitly omits IM2 1.5 and 5.8. Both lessons have practice.
- [x] `c5431dda3` Open the private standards and MAP Growth report from Class mastery. Chrome passed 48 checks for standards, strands, matching, correlation and exclusions. The report uses dated teacher decisions and anonymous student codes. It does not import class records. The earlier draft skill list remains separate from current evidence.

- [x] Restore the existing public export check. `531d715fb` IM3 lessons use `plainTex` in `convex/seed/discourseCorrections.ts`. The app must show an expression such as `x^2` as mathematics. Measure Doctor reported two violations for the same missing entry. The contract in `scripts/architecture/repository-graph.mjs` requires the public entries to match the package exports. Added only the existing `./plain-tex` export and regenerated the export list. Doctor passed for 26 workspaces and 1,031 internal imports.
- [x] Replace the earlier proposal-only goal with the [complete series goal](./goal.md). Keep the other school release requirements in the [program plan](../graph-node-practice-program_20260907/plan.md).
- [x] In `230e42906`, verify the named question changes. All 1,301 selected tests passed. The question bank checks cover 1,200 generators. Format, lint and type checks passed. In IM2 11.1, 12 correct answers led to mastery. Correct classifications with 12 ordering errors led to difficulty. The IM1 selector exhausted all 36 SAS questions without offering the three repeated proofs. The AP period tests included 30 forms with an extra peak. The 20 affected IM3 forms require the change-of-base quotient.
- [x] `bb4d2b82d` AP check 919 now requires both coordinates. All 12 forms rejected the previous six answers. The original student and teacher reviews still display the six saved parts. Those attempts cannot prove AP 3.8.A.
- [x] `09b2021bf` IM2 Lesson 3.1. Skill 549 draws the whole image. Each of 60 distinct dilations requires every unknown vertex and the perimeter or scale work.
- [x] `09b2021bf` IM2 Lesson 8.6 and IM1 Lesson 4.6. Skill 75 draws two adjacent steps and both linear pieces. It checks heights, slope and endpoints. All 60 forms passed. Five repeated forms remain excluded.
- [x] `9da26e745` Display the two rays of the absolute value function from the student's two equations in skill 1123. The graph shows a gap if the two rules disagree at the vertex.
- [x] `2516071cb` Earlier forms of skill 890 did not identify a full cycle. The original and corrected questions shared version 2. Keep the answers. Count evidence from version 3 onward. All 1,242 selected tests passed.
- [x] `5da08800a` Link perpendicular lines (441) to the IM1 right triangle proof (509). The flagpole proof requires the definition. All 23 focused tests passed. The 2,074 proposed links have no cycle. Curriculum approval is open.
- [x] `38bdd0969` Keep the first review for the weakest memory. Allow six correct class answers for a skill in one day. Keep the limit of four for repair. All 32 mastery unit tests passed. The school calendars above include the last lessons.
- [x] `bb4d2b82d` IM2 Lesson 4.3. Students now use three coordinates to plot the midpoint in space. Each of the 60 forms requires the point and a distance. The chart shows only entered values.
- [x] `bb4d2b82d` IM1. Exclude 15 repeated proofs. Replace 12 unavailable forms with new proofs. The selector reached teacher help after 25 side-side-side, 24 angle and side, and 36 side-angle-side proofs without repeats.
  - IM1 14.2 derives the Third Angles Theorem from the triangle angle sum. Link 497 to 501. Skill 1200 has 60 questions on angle bisectors. Each requires a measure and the equal angles or the bisecting ray. It supports 501, 506, 509, 511, 1047 and 1128. The 2,073 proposed links for 1,201 skills still need curriculum review.
- [x] `bb4d2b82d` Check IM3 synthetic division, factoring, quadratic form and common logarithms. All 340 changed polynomial forms rejected final answers alone. Each of 20 exponential equations now requires the base 10 step after isolating the power. All 12 credited Independent exercises for 2h, 3b, 3c and 6e require the method.
- [x] `bb4d2b82d` IM2 8.4 requires two plotted points before the comparison counts. Independent question 2 still checks the comparison. It cannot prove a sketch. Shared IM3 2g and AP 1.11.B require a product and a difference. AP 3.8.A requires unit-circle coordinates.
- [x] Run the January cases with both courses. The in-memory server tests assigned IM3 6.1–6.5 and AP 3.1–3.15 from 4 January 2027. Each weekday started with AP. Each course allowed up to eight answers. Both students reached all 10 IM3 and 20 AP objectives. The first needed 420 different questions over 32 practice days. After 96 initial misses, the second needed 748 over 55 days. The second history included 65 checks, 77 repairs and 50 returns. After 90 days away and one missed review per course, both regained full mastery within two practice days. This checks scheduling. The evidence gaps above still block approval.
  - The real practice handlers rejected the old incomplete submissions. In IM3, 12 correct divisions gave mastery in both courses. With a wrong difference on each question, both reports showed difficulty. The AP tangent cases included vertical rays.
  - Version 3 keeps earlier answers. A student with 12 earlier final answers received no evidence for the method. The selector skipped all 12 forms. Unchanged work counted once. Paper evidence remained separate. The bank check distinguishes signed coefficients from constants and ignores variable renaming.
- [x] Local Chrome passed all 44 active browser checks. Three disabled tests use deliberately broken layouts. The local servers stopped during a concurrent build. Both servers restarted. The separate run passed. All 11 accessibility checks passed again after the final display changes. The private MAP Growth report passed 48 browser checks.
- [x] The first full app run passed 22,814 tests. Six checks failed while the time labels and AP 1.4 prompt changed. Both files passed in the repeat of 476 tests.
- [x] An earlier app run covered 1,154 files. It passed 22,845 tests. Seven assertions expected the previous text for saved times and powers. The three affected files passed all 275 tests together at `1c81374d7`. Only assertions and the mock for the next lesson changed after the run started. Six tests stayed disabled. Two concern symbolic equivalence, three use deliberately broken layouts and one requires local source documents for AP.
- [x] Formatting, lint, type checks, Measure Doctor and both builds passed. The package run passed 4,133 tests in 20 workspaces. The later checks passed 372 activity, 65 lesson renderer, 23 app shell and 67 teacher reporting tests. The additional graph checks passed 90 package tests and 47 IM3 tests. One separate Business Math preview test still expects a duplicate question. The Business Math session has the finding.
- [x] After the changes through `8860467dc`, all 1,154 high school test files passed. There were 22,880 passes and six skips. All 44 active signed-in browser checks passed. The earlier display failures did not recur. Formatting, lint, type checks, Measure Doctor and the builds passed. The package suite passed 4,142 tests in 20 workspaces. The first package run could not open the local pipe for the Measure generator. It passed when the sandbox permitted the pipe. Both generated route files matched the files before the run. See the [program plan](../graph-node-practice-program_20260907/plan.md) for the skipped checks and the private report tests.
- [ ] No course has release approval. Complete the classroom timing and iPhone checks. Obtain Daniel's decision on the current prerequisites. Verify an approved school backup in isolation. Obtain Daniel's release decision and verify the school site.

Codex resumed the review on 29 December at `08963d0ae`. Check the seven corrections against the conditions in [review 7](./codex-review-7.md#8-exact-conditions-for-approval). Check repeated proofs by their correct solution. Verify the evidence of each objective, the information in the prompt and the prerequisite paths. Keep provisional links separate from approval. Test locally. Preserve the open Business Math edits.

Simulation with the graph and the rules after review 2. It uses 12 Daily Practice questions each day and no lesson work. "Proven" counts proficient, mastered and review due.

| Course | All correct | Starts with nothing |
| --- | --- | --- |
| IM1 | 125 of 145 | 73 of 145 |
| IM2 | 127 of 128 | 61 of 128 |
| IM3 | 103 of 105 | 44 of 105 |
| IM3 from Module 6 | 46 of 46 | 15 of 46 |
| AP Precalculus | 90 of 90 | 66 of 90 |
| AP Precalculus from Unit 3 | 43 of 43 | 28 of 43 |

The longest time without a class question is 11 questions. It was 35.

Server load: the class mastery page passed the limit of 1 second on a busy computer, because each report loaded all questions (5 MB). The questions are now only in `convex/dailyPractice.ts`. The reports load in a third of the time. The next question for a complete IM1 history needs about 50 ms.

Status of the earlier limits on 29 December

- 307 skills supply practice or prerequisite checks without direct credit for an objective. IM2 1.5 and 5.8 have no upstream objective. They now appear in the teacher report with their Common Core links.
- IM3 review quizzes now show square and cube roots. They preserve the saved option strings. These reviews give no mastery credit.
- AP 3.11 has reciprocal equations in Independent work and in Daily Practice. IM2 13.5 does not require a separate objective for these equations.
- Of the 945 fixed IM1 and IM2 lesson questions, 305 give only partial evidence. Daily Practice checks the complete skill. Three pairs of the other 640 questions repeat a task. Each pair supplies only one independent result.

### Codex review 8 of 30 December: IM2 APPROVED

[Review 8](./codex-review-8.md) examined `03e0999cd`. It approved IM2. It did not approve IM1, IM3 and AP Precalculus.

- [x] Skill 909: 12 temperature questions did not give the least period, thus a second model was also correct. They now give the least positive period. The same wording is corrected in six AP repair questions and in AP lesson 3.7.
- [x] Skill 1047: two proofs returned with other point names. Forms 42 and 46 are skipped. A skipped proof in an existing history gives no evidence.
- [x] The proof test and the search tool took the word "A" for a point name. Both are corrected. A new search of the complete proof bank found no other repeat.
- [x] Skill 955: 15 questions used the same two compositions again. They now use another function.
- [x] Skill 568: the question no longer shows the exact length that it asks for.
- [x] Skill 431 no longer requires general absolute value equations.
- [x] Reports name the later lesson that an objective needs.
- [x] Checks: 23,170 tests ran in three parallel parts. Six tests exceeded the time limit or failed on the busy computer and passed alone. One test found an old copy of a question in the teacher report. The copy is corrected and the test passes. Format, lint, types and the build passed.
- [ ] The activity interface and the private export still contain `score` and `maxScore`. The review does not block on this item.
- [ ] A very long history can reach the read limit of Convex. Measure real histories after the release.

### Codex review 9 of 30 December: NOT APPROVED

[Review 9](./codex-review-9.md) examined `abc099691`. It confirmed the corrections of review 8. It found one new blocking defect that all four courses can reach.

- [x] Skills 194 and 196: the choices did not show if a boundary belongs to the solution set. The choices now use the boundaries and symbols of the inequalities. A separate calculation solved all 120 forms. Each form has one correct choice that agrees with the integer count. Skill 190 now says that the circles show the boundary points.
- [x] Skill 950 requires end behavior from a graph (38) and no longer polynomial work (936).
- [x] Ten reviewers read the question types of all 1,201 skills. They looked for facts, choices and keys that are not exactly true. They found 22 more faults. In 11 skills a correct student could get an incorrect result. All 22 are corrected.
- [x] A comparison of all 72,060 questions before and after shows changes only in the affected skills. The keys changed only in skills 416, 426, 944 and 1047.
- [x] The question version is 11. Earlier answers to the skills with a serious fault do not count.
- [x] Eight reviewers read the lesson questions, the AP checks and the AP repair questions. They found 115 faults. In 108 of them a correct answer can be marked wrong. Most are in IM3, where the checker compared some answers with a short list of texts.
- [x] The shared checker now reads equivalent forms: another order of terms or factors, unions, percent, units, and words for infinity or none. A comparison of 97,000 answers before and after shows no lost correct answer and no authored wrong answer that became correct.
- [x] Prompts, labels or choices of 85 IM3 exercises now state the form or the rounding. The page tells the student not to round if the question has no rounding rule. `convex/seed/previous-practice-text.json` holds the earlier text, so that a school with the earlier version can be updated.
- [x] Each rejected answer that the reviewers named was tested again. The remaining rejected answers do not follow the revised prompt, for example `(1, 0)` where the smaller integer must be first.

## Work moved or stopped

| Earlier task | Decision | Reason |
| --- | --- | --- |
| Program plan Task 3.6, items A5-graph-01 to -13 | Moved here | They are symptoms of RC1 to RC10. Separate repairs would conflict. |
| Program plan Task 3.6, "Use IM1 and IM2 work to update My skills" | Moved to Tasks 3.3 and 4.3 | The present calculation would give a false result. |
| Program plan, exact credit for the other IM3 examples | Moved to Task 3.2 | It must start from the objectives. |
| Program plan, two AP Precalculus problem families | Tasks 3.2, 3.4 and 4.3 | Implemented locally in `4952c190f`. Each AP objective requires two different tasks. |
| Program plan, review of the 40 cross-course draft links | Moved to Tasks 2.1 and 2.3 | They were selected with the old rule. |
| Program plan Tasks 5.1 to 5.4 and 5.6: three activities for each graph node | Stopped, subject to your approval | The target counts activities for each node. The need is question types for each objective. Tasks 3.2 and 3.4 replace it. |
| Program plan Task 3.6, other items | Stay there | Answer checking, access, saved work, text and release do not depend on the mastery calculation. |
| math-graph-consume S1 and S2 | Run as Task 2.4 | The app needs one graph before evidence can move between courses. |
| math-graph-consume S3 and S4 | After Phase 6 | They do not affect a learning decision. |
| math-app-student-history, knowledge state part | After Phase 4 | It can only read evidence that exists. |

## Found in Task 0.1

These were the findings at the start of the work. See the dated checks above for corrections and remaining work.

- Task 3.3: some fixed IM3 questions accept `attemptNumber: 1` two times. The second answer adds a review.
- Task 3.3: correct Guided work can start a review job if its activity has a practice link. HEAD does the same. No linked Guided activity was found.
- Task 3.3: `saveTransfer` receives the attempt number and answers, but not the question that the student saw.
- Phase 5: "practiced today" and the days of practice on the teacher page use the UTC day (`convex/teacher.ts`). The student page uses the school day.
- Task 6.1: `convex/teacher.ts` and `convex/parent/visualization.ts` still calculate the old states. The pages do not show them.
- Nine components with old mastery labels have no page, for example `EfficacyView.tsx` and `TeacherObjectiveDiagnosticCard.tsx`. Remove or replace them in Phase 6.
- Before a production seed: `convex/seed/integrated.ts` does not add new standard links to a lesson that exists. Five new IM2 links need it.
- Accounts: a teacher can restore a withdrawn student who is now in the class of another teacher. A teacher cannot activate a student after the class is closed. A teacher password has no reset page.
- `lib/textbook/parse-math-segments.ts` is an old copy of the package parser.
- `measure/generated/routes.md` has lost its `apps/math` rows. It is not in the commits. Find its generator before you change it.
