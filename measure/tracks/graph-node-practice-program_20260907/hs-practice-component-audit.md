# High school practice component audit

The app baseline is `6cc7405c1ec3d457033ee418987b84d0345b00c2`. The graph baseline
is `af29a758bbc4593b6ba59dbe0cd0bf261df1b258` in mastery-advantage. That candidate
contains 941 skill nodes across 300 lessons. Business Math has a separate app.
It can use the same packages where the activity contract fits.
[Prerelease graph and source crosswalk](https://github.com/Reading-Advantage-Thailand/mastery-advantage/tree/af29a758bbc4593b6ba59dbe0cd0bf261df1b258/math/us-hs/review/prerelease-20261127)

## Coverage

| Course | Skills placed in course | Lesson-to-skill placements | Worked source nodes | Saved Worked / Guided / Independent |
|---|---:|---:|---:|---:|
| Integrated Math 1 | 522 | 587 | 415 | 111 / 111 / 111 |
| Integrated Math 2 | 219 | 224 | 403 | 0 / 0 / 0 |
| Integrated Math 3 | 133 | 137 | 286 | 101 / 101 / 91 |
| AP Precalculus | 104 | 107 | 173 | 81 / 81 / 19 |
| Total | 978 course entries | 1,055 | 1,277 | 293 / 293 / 221 |

The skill counts include context placements. A skill can appear in more than one
course or lesson. The 1,277 Worked source nodes supply curriculum evidence. The
activity counts measure saved activity IDs. The 103 Integrated Math 3 concept nodes
do not define individual mastery targets.
[Activity projection rules](../../../packages/knowledge-space-practice/src/projections/activity-map.ts#L57)

The audit checked the 807 unique saved activity IDs and 942 root blueprints. It
compared the 53 duplicated Integrated Math 3 activity rows and 195 module
blueprints with their root copies. Each matches its root copy. It also traced
the selected route bindings, lesson attachments, seeds, graders, and evidence
writers. The audit uses source checks, saved data checks, focused execution,
and existing browser records. It records the checked-in publication state.
Live database content and a new signed-in run of every activity require a
separate verification run.

The activity inventory has 826 records. It includes 19 additional seed or
Worked source records outside the saved maps. The coverage matrix lists all
978 course-to-skill entries. For 868 of those entries, the audit found no
authored or implemented mode record. The other entries include draft and
prose records with incomplete delivery.

Of the saved rows, 570 are placeholders. The shared component schemas accept
110 rows and reject 573. The other 124 use the AP app's local written-response
key. Three Integrated Math 1 rows fail because their props include the mode
that the app injects separately. The other rejected rows are placeholders.
The fresh projector drops 315 Integrated Math 1 placeholders and 80
Integrated Math 3 placeholders. It changes 15 Integrated Math 1 rows to valid
blueprint specifications that still lack component props. It also clears 18
stale Integrated Math 3 eligibility flags and emits three draft Integrated
Math 2 rows for perpendicular-bisector equidistance. Fresh output still
includes generic fallback props for 160 Integrated Math 3 placeholders.
[Projector](../../../packages/knowledge-space-practice/src/projections/activity-map.ts#L121)
· [Shared component schemas](../../../packages/activity-components/src/schemas/index.ts#L56)

## Course decisions

| Course | Reuse | Fix or add |
|---|---|---|
| Integrated Math 1 | Reuse the Lesson 1.1 numerical-expression generator, Worked steps, acknowledgement, and expression input. | Reconcile the strict props schema with the three modes. Share response normalization without accepting an evaluated number for translation. Use server-issued fresh variants. Add runnable mode props and correct the math scope for Lessons 1.2–1.6. Replace 330 placeholders. |
| Integrated Math 2 | Reuse the two triangle-ordering Worked items, their figures, the numeric input, and the server's saved-part pattern. | Complete exact-skill review of the nine activities behind the draft gate. Check each perpendicular-bisector step that the Guided card promises to check. Vary triangle answer positions or use an ordered response. Score side ordering separately from the angle-sum prerequisite. Add exact practice for the other 216 distinct skills placed in the course. |
| Integrated Math 3 | Reuse quadratic graph and rate-of-change interactions, source Worked solutions, and the quadratic formula server attempt and grading flow. | Wire the formula attempt controls and discriminant check into the learner renderer. Route the Lesson 1.2 one-root card through Guided practice. Remove expected answers from Independent props. Fix candidate selection and apply publication rules to alternate seeds. Replace 240 placeholders. |
| AP Precalculus | Reuse 48 of the 51 source-specific dashboard activities and the existing graph, table, and polynomial components. | State the closed domain in the three extrema activities. Restore the Topic 1.1 interval selector after review. Bind all three Topic 1.6 limit-notation modes. Adapt 124 prose rows into exact Worked or Guided activities where the source matches. Add Independent practice and a grading method for those skills. |

Integrated Math 2 also has 399 Worked text phases. Four other Worked source
IDs identify unanswered prompts in Lesson 1.4. The 96 mixed exercise text
phases and 96 Assessment checkpoints lack exact-skill practice grading.
Integrated Math 3 has 36 explicit seed activity IDs. Seven have a precise
Worked lesson placement. The other seeds have a queue path, a publication
gate, or a missing student attachment. AP Precalculus has 54 matching seed
IDs. Its 51 dashboard activities use direct mounts. The interval selector
uses the other three IDs under separate publication checks. All 181 saved
AP rows have spaced-repetition eligibility set to false. The dashboard
mounts depend on the seeds. Unified graph scheduling still needs a verified
eligibility decision. Twenty-four AP skills lack a projection target.
Six Worked source IDs have no link to a projected activity.

### Curriculum evidence for the changes

- Integrated Math 1 Lesson 1.1 separates writing an expression from evaluating
  it. The server accepts `(16+17)/12` and rejects redundant outer parentheses.
  Preserve the operand order and grouping. Use the same mathematical
  interpretation in the form and grader. Reveal Integrated Math I pp. 3–4 and
  Word Examples 1–3 support this component of 6.EE.A.2. The seeded tasks do not
  assess powers. [Word practice](../../../apps/integrated-math-1/curriculum/source-materials/practice-worksheet-student-bundle/Int1_0101_practice.docx)
  · [Generator and grader](../../../packages/math-content/src/knowledge-space/generators/im1-verbal-to-numerical-adapter.ts#L82)
  · [Common Core Mathematics](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf)
- Integrated Math 1 Word 0102 Examples 1–4 require translation in both
  directions and use variables. The current generator only asks for words
  and sometimes provides a numerical expression. Word 0103 Examples 1–3
  name and apply equality properties. Seed 103 uses unequal numbers as a
  premise. Word 0104 Examples 1–2 require rewriting and evaluation. Some
  generator cases ask for factoring and misidentify the greatest common
  factor. Word 0105 Example 1 models a measurement error with absolute
  value. Move tolerance inequalities to their own target. Word 0106
  Examples 1–2 use ratios to make decisions. State the denominator and
  rounding rule and ask for the decision when it is the target.
  [Word sets](../../../apps/integrated-math-1/curriculum/source-materials/practice-worksheet-student-bundle)
  · [Generator source](../../../packages/math-content/src/problem-families/im1/generators.ts#L215)
- Integrated Math 2 Module 1 p. 9 and Word 0101 Examples 1–2 and
  Exercises 11–12 supply calculation evidence for perpendicular-bisector
  equidistance. Word Exercises 15–16 ask for the theorem and converse proofs.
  The numeric card covers one component of G-CO.C.9. Module 1 pp. 25–26 and
  Word 0104 Problems 6–11 support triangle ordering. Problem 10 adds the
  interior-angle sum. Eight Guided or Independent choice parts place the
  correct answer first. Use p. 25 for the ordering method. The p. 24
  reference in the source crosswalk concerns exterior angles.
  [Perpendicular-bisector implementation](../../../apps/integrated-math-2/lib/practice/perpendicular-bisector.ts#L75)
  · [Triangle items](../../../apps/integrated-math-2/lib/practice/triangle-ordering.ts#L28)
  · [Common Core geometry](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)
- Integrated Math 3 Lesson 1.6 textbook pp. 43–46 and Word 0106 distinguish
  using the quadratic formula from using the discriminant to classify
  solutions. Preserve that distinction in the parts, modes, and evidence.
  A formula result does not establish the separate classification skill.
  Lesson 1.2 uses the touching point to estimate one real solution. The
  Guided card needs the same step checks after it passes through the queue.
  [Quadratic formula seed](../../../apps/integrated-math-3/convex/seed/seed_lesson_1_6.ts)
  · [Queue renderer](../../../apps/integrated-math-3/components/student/PracticeCardRenderer.tsx#L59)
  · [Common Core algebra](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65)
- Integrated Math 3 Lesson 1.1 needs two missing Worked placements for
  symmetry and maximum comparison. The ski pass activity computes revenue.
  Define costs before a task asks for profit. Word 0101 Examples 2–3 give
  the source models. Two later generator adapters choose operations by
  seed. One gave multiplication for polynomial addition and subtraction.
  The other gave a logarithmic equation for an exponential equation skill.
  Select the operation by the exact skill before applying the seed.
  [Lesson 1.1 Word set](../../../apps/integrated-math-3/curriculum/source-materials/practice-worksheet-student-bundle/Int3_0101_practice.docx)
  · [Generator adapters](../../../packages/math-content/src/knowledge-space/generators/advanced-math-adapters.ts#L26)
  · [Common Core algebra](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64)
- AP Precalculus Topic 1.4 uses extrema on a declared domain. State that domain
  before asking for an absolute extremum. Passwater Unit 1 p. 50 Example 2
  and AP objective 1.4.A support the change. Topic 1.6 Passwater p. 79 Example
  4 and AP objective 1.6.A support the separate limit-notation prompt.
  [Extrema generator](../../../packages/math-content/src/knowledge-space/generators/topic14-polynomial-extrema-from-graph.ts#L32)
  · [Limit notation generator](../../../packages/math-content/src/knowledge-space/generators/topic16-limit-notation-end-behavior.ts)
  · [College Board objective 1.4.A](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=40)
  · [College Board objective 1.6.A](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=44)

## Component set for the unified app

1. Reuse the shared expression and number inputs, step solver, coordinate
   plane, table, graph-choice, interval, and Worked solution components.
   Use one registry and validate the props that the learner receives.
   Keep the mode separate from mode-specific content. Preserve keyboard
   entry and text equivalents for diagrams and graphs. Give the shared
   renderer the content props. Its current default mount supplies only the
   ID, mode, and callbacks.
   [Shared renderer](../../../packages/activity-components/src/renderer/ActivityRenderer.tsx#L75)
2. Use the existing `practice.v1` submission and `learning-evidence.v1`
   contracts. Preserve the original activity, attempt, part, and skill
   identities when rekeying. Use the legacy generator dispatch key where a
   generator branches on it. Keep canonical graph identity on the evidence.
   Carry server-owned hints, reveal, grading, and retries into the shared
   delivery path. Check publication, learner access, and review eligibility.
3. Add content before adding a new component. Add source-aligned variants and
   exact mode bindings where number, expression, table, selection, or graph
   construction already covers the response. Keep source prose for Worked
   instruction. Give Guided an observable learner response and feedback.
   Give Independent a fresh form and a suitable assessment.
4. Add proof and geometry construction where the source asks students to
   supply reasons or build a figure. Start with the shared graph and input
   components. Use a teacher rubric for valid alternative proof paths.
   Add data-display authoring for histogram, box plot, and two-way table
   tasks. Extend graph and table primitives for polar and parametric plots,
   vectors, and matrix operations where existing inputs cannot capture the
   required work.
   [IM1 proof](../../../apps/integrated-math-1/curriculum/modules/module-12-lesson-5#L55)
   · [IM2 circumcircle Word problem 30](../../../apps/integrated-math-2/curriculum/source-materials/practice-worksheet-student-bundle/Int2_0507_practice.docx)
   · [IM1 box plot](../../../apps/integrated-math-1/curriculum/modules/module-9-lesson-4#L36)
   · [AP polar graph construction](../../../apps/pre-calculus/curriculum/topics/unit-3-topic-3.14.md#L41)
   · [AP matrix multiplication](../../../apps/pre-calculus/curriculum/modules/unit-04-parameters-vectors-matrices/lesson-4-10/lesson.md#L57)
5. Add AP inverse trigonometric graph construction for objective 3.9.A. Add
   a vector-angle response with an angle unit and tolerance for objective
   4.8.D. Keep matrix and vector instruction in the course's Unit 4 scope.
   The course needs explicit practice for the remaining source gaps in
   geometric-series derivation and probability-weighted means in Integrated
   Math 3. Keep these gaps visible until the source gives a direct task.
   [AP inverse trigonometry](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=100)
   · [AP vectors](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=124)

## Verification

- Shared projection and practice package tests passed 469 checks. The
  focused shared component and schema rerun passed 26 checks. Measure
  Doctor passed.
- Integrated Math 1 passed 32 focused pilot checks. Five older route tests
  fail because their mock omits the current selection query. The family
  run has 96 passes and one out-of-date Module 1 coverage expectation.
- Integrated Math 2 passed 270 focused checks. Its curriculum check covered
  96 lessons and 180 planned periods. The existing browser record verifies
  draft rejection.
- Integrated Math 3 app tests passed 1,811 checks and failed 28. The
  curriculum run passed 209 and failed 20. The failures include learner
  formula wiring, queue expectations, and projection or readiness tests.
  The existing browser record verifies draft quadratic formula attempts.
  [IM3 browser evidence](./evidence/im3-qf-browser-local/result.json)
- AP Precalculus activity tests passed 5,650 checks and failed 47. All 101
  generator checks passed on rerun. The selector and dashboard rerun
  reproduced six failures. The existing AP browser record verifies the
  interval flow against its accepted test publication. The checked-in
  selector still requires publication review.
  [AP browser review](./precalc-unit7-final-matrix-independent-review.md)
