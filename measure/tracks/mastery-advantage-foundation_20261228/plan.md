# Implementation Plan: Mastery Advantage Foundation

Status: in progress. Daniel approved Decisions 1 to 5 on 28 December 2026. Read [spec.md](./spec.md) first.

The [series goal](./goal.md) covers all units of all four courses. Daniel confirmed this scope on 29 December. Each teacher report must show the objectives learned from skill practice. This is one requirement of the complete series. The earlier stop after the link proposals no longer applies. Curriculum approval and release approval remain separate.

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
- [ ] Task 3.2: Name the question type, skill and part of each independent question.
  - Start with the 88 IM3 exercises without credit and the change-of-base questions. Then do the other IM3 exercises, the IM1 and IM2 Independent questions and the 112 AP Precalculus checks.
  - **Result:** each objective shows its question types and the operation that each one tests. New numbers do not add a type. An objective that cannot be proved is listed by name. Scenario 8 passes.
  - **Files:** `curriculum/<course>/`, `convex/seed/authored_practice_credit.ts`.
- [~] Task 3.3: Record each independent answer in one way.
  - **Result:** IM1, IM2, IM3 and AP Precalculus write the same evidence record. It has the question type, seed, generator version, parts, help and time. The server sets the seed. A repeated request adds nothing. A repeated type and seed adds no evidence. Today no evidence record has a seed field: the quadratic formula questions put it in the practice item ID, the IM3 skill practice stores a form number, and AP Precalculus calculates it from the attempt number. Scenario 12 passes.
  - **Files:** `convex/activities.ts`, `integrated.ts`, `study.ts`, `precalc/transferPractice.ts`, `srs/submissionSrs.ts`.
- [~] Task 3.4: Supply fresh questions.
  - Reuse the present generators first. The IM3 skill practice has 105 sets, and none of them gives evidence today.
  - **Result:** each objective has enough different questions for Task 1.2, or it is on the "cannot be proved yet" list. An independent calculation checks the answers of each generator.
  - **Files:** `packages/math-content/src/problem-families/`, `lib/practice/`.
- [ ] Task 3.5: Let a teacher enter a paper result.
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
  - **Result:** the states are the seven states in [section 4 of the rules](./rules.md). No other code calculates a mastery state.
  - **Files:** `packages/knowledge-space-core/src/mastery-state.ts`, `convex/student/knowledge_state.ts`.
- [ ] Task 4.4: Measure — User Manual Verification: Mastery.

## Phase 5: Next question (RC9)

- [~] Task 5.1: Use one queue for the four courses.
  - Replace the fixed list in `convex/queue/queue.ts`. Order the work by due reviews, class objectives that are not proven, and repair.
  - **Result:** each question states its reason. A different result changes the next question. Scenario 5 passes.
- [~] Task 5.2: Find and repair a gap.
  - Start from the student's error. Test the most probable earlier skill first. Use the present gap search only if it passes the test.
  - **Result:** scenario 9 passes. A simulation finds a gap two or more courses back in a stated number of questions. The present search found about half with a denser graph. The student returns to a new class question.
- [~] Task 5.3: Place a student who enters without history.
  - Use the same questions and evidence as daily practice. Divide the check into short parts. Do not add a separate knowledge check system.
  - **Result:** a student who enters at IM3 Module 6 or AP Precalculus Unit 3 gets a state for the prerequisites of that work. An inferred result is marked and gives no mastery.
  - **Files for Phase 5:** `convex/queue/queue.ts`, `packages/knowledge-space-core/src/placement-engine.ts`, `packages/srs-engine/src/srs/adaptive-placement.ts`, `convex/placement.ts`.
- [ ] Task 5.4: Measure — User Manual Verification: Next question.

## Phase 6: Reports (RC10)

- [~] Task 6.1: Report objectives to the teacher, student and parent.
  - Replace "Scores by standard", "My skills" and the class proficiency table with views of the Task 4.3 state. Standards become a summary of the objectives.
  - **Result:** scenarios 6, 7 and 10 pass on the pages. Each result shows the amount of evidence. No page shows a score, a percentage or a grade as the result of a student. The gradebook becomes a mastery report. Completion is separate.
  - **Files:** `convex/teacher.ts`, `convex/teacher/srs_queries.ts`, `convex/parent/visualization.ts`, `app/teacher/`, `app/student/[course]/knowledge-state/`, `components/parent/`.
- [ ] Task 6.2: Measure — User Manual Verification: Reports.

## Phase 7: Acceptance

- [ ] Task 7.1: Follow one student from IM1 to AP Precalculus in the signed-in app. Pass all 12 scenarios. Test a student who enters at IM3 Module 6 and one who enters at AP Precalculus Unit 3.
- [ ] Task 7.2: Test one real class period and one mastery period with the teacher. Measure the minutes for each answer. Correct Task 1.2 if the value is not two minutes.
- [ ] Task 7.3: Pass the workspace gates, back up the school data, test the restore, then release.
- [ ] Task 7.4: Measure — User Manual Verification: Acceptance. Then sync with origin.

## Ready on 4 January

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
- [ ] Run the student paths of the review, all tests, the build and the browser checks.
- [ ] Send the result to Codex. Correct the findings. Repeat until Codex approves IM1, IM2, IM3 and AP Precalculus.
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
- [ ] Repeat the simulations, all tests, the build and the browser tests. Send the result to Codex.

Codex review 7 (29 December, `codex-review-7.md`): not approved for all four courses. Daniel stopped the work after the first corrections. Codex has not reviewed them.

- [x] Skill 890 (AP 3.1.B, IM3 9.3): the questions state one complete cycle. The hint does not say that the distance between two peaks is always the period.
- [x] Skill 688 (IM2 11.1): each question asks for the order of the terms.
- [x] Skill 995 (IM3 6f): each question asks for the change of base.
- [x] Skill 1047 (IM1 14.3): the repeated forms 34, 50 and 58 are skipped.
- [x] Daily Practice shows the name of the skill only after the answer. It shows "Partly correct". Skill 543 asks for an estimate of the angles.
- [x] Add the provisional link from skill 471 to skill 1047 (angles of parallel lines). `230e42906`
  - IM1 14.3. Ana knows the included angle and a proof format. She misses form 9 of the side-angle-side (SAS) proof. Check that `dailyPractice:getNext` uses `nextFor` and `prerequisitesOf` to check 12.7 before another proof. After her correct angle answer, verify that she gets a fresh proof.
  - The server returned another proof without checking angles before the correction. With the provisional link, the server checked angles first. The SAS objective kept three results after the angle answer. Daily Practice then returned to a different proof.
- [~] Search all questions for the same four kinds of error: a false general rule or missing data; an objective that a student can complete without its operation; a repeated proof with a different wrong reason; a necessary theorem that is not an earlier skill.
- [~] Repeat the simulations, all tests, the build and the browser tests. The simulations of this table are older than these corrections.
- [ ] Send the result to Codex. Repeat until it approves the four courses.

### Full series work after the handoff on 29 December

- [x] Restore the existing public export check. `531d715fb` IM3 lessons use `plainTex` in `convex/seed/discourseCorrections.ts`. The app must show an expression such as `x^2` as mathematics. Measure Doctor reported two violations for the same missing entry. The contract in `scripts/architecture/repository-graph.mjs` requires the public entries to match the package exports. Added only the existing `./plain-tex` export and regenerated the export list. Doctor passed for 26 workspaces and 1,031 internal imports.
- [x] Replace the earlier proposal-only goal with the [complete series goal](./goal.md). Keep the other school release requirements in the [program plan](../graph-node-practice-program_20260907/plan.md).
- [x] In `230e42906`, verify the named question changes. All 1,301 selected tests passed. The question bank checks cover 1,200 generators. Format, lint and type checks passed. In IM2 11.1, 12 correct answers led to mastery. Correct classifications with 12 ordering errors led to difficulty. The IM1 selector exhausted all 36 SAS questions without offering the three repeated proofs. The AP period tests included 30 forms with an extra peak. The 20 affected IM3 forms require the change-of-base quotient.
- [ ] Check 15 possible repeats across paragraph and two-column proofs in skills 505 and 506. Check the third-angle and angle-bisector requirements for skills 501, 509 and 1047. Do not add a broader skill solely because its title contains a related term.
- [ ] Correct any false mastery in IM2 8.4 (skill 639), IM3 2g and AP 1.11.B (shared skill 778), and AP 3.8.A (skill 968). The initial checks found that a student could compare graphs without sketching one, give a quotient without long division, or give tangent values without using unit-circle points. Verify each objective with and without the required work. Preserve the meaning of saved answers.
- [x] Run the January cases with both courses. The in-memory server tests assigned IM3 6.1–6.5 and AP 3.1–3.15 from 4 January 2027. Each weekday started with AP. Each course allowed up to eight answers. Both students reached all 10 IM3 and 20 AP objectives. The first needed 420 different questions over 32 practice days. After 96 initial misses, the second needed 748 over 55 days. The second history included 65 checks, 77 repairs and 50 returns. After 90 days away and one missed review per course, both regained full mastery within two practice days. This checks scheduling. The evidence gaps above still block approval.
- [~] Verify the signed-in app, the full suite and the build. Local Chrome passed 36 of 47 browser checks on the first run. Eleven were skipped. The separate run with the student and teacher test accounts passed all 11 accessibility checks, including seven skipped on the first run. Four other browser checks remained skipped. No course has release approval.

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

Known limits after the check of 29 December:

- 307 skills prove no reported objective. They stay as practice and as prerequisites. The upstream IM2 list has no objective for Lessons 1.5 and 5.8.
- Some IM3 review quizzes show plain notation such as `sqrt(12)`. The quizzes do not count for mastery. A change of the option text would separate stored answers from their question.
- No question type asks for equations with sec, csc or cot.
- About one third of the IM1 and IM2 lesson questions (307 of 945) ask only for a part of a skill. They do not count as evidence. Daily Practice supplies the evidence.

## Work moved or stopped

| Earlier task | Decision | Reason |
| --- | --- | --- |
| Program plan Task 3.6, items A5-graph-01 to -13 | Moved here | They are symptoms of RC1 to RC10. Separate repairs would conflict. |
| Program plan Task 3.6, "Use IM1 and IM2 work to update My skills" | Moved to Tasks 3.3 and 4.3 | The present calculation would give a false result. |
| Program plan, exact credit for the other IM3 examples | Moved to Task 3.2 | It must start from the objectives. |
| Program plan, two AP Precalculus problem families | Moved to Tasks 3.2 and 3.4 | The requirement stays. The second type is missing. |
| Program plan, review of the 40 cross-course draft links | Moved to Tasks 2.1 and 2.3 | They were selected with the old rule. |
| Program plan Tasks 5.1 to 5.4 and 5.6: three activities for each graph node | Stopped, subject to your approval | The target counts activities for each node. The need is question types for each objective. Tasks 3.2 and 3.4 replace it. |
| Program plan Task 3.6, other items | Stay there | Answer checking, access, saved work, text and release do not depend on the mastery calculation. |
| math-graph-consume S1 and S2 | Run as Task 2.4 | The app needs one graph before evidence can move between courses. |
| math-graph-consume S3 and S4 | After Phase 6 | They do not affect a learning decision. |
| math-app-student-history, knowledge state part | After Phase 4 | It can only read evidence that exists. |

## Found in Task 0.1

These defects are open. Each one names its task.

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
