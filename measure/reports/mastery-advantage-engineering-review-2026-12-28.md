# Mastery Advantage: engineering review of the high school math system

Date: 28 December 2026. Commit: `b4b9c0782`. The review did not include the uncommitted files.

Scope: the graph and the mastery system for IM1, IM2, IM3 and AP Precalculus.
IM means Integrated Math. KST means knowledge space theory. SRS means spaced repetition system.

This report replaces the mastery part (lane A5) of the
[first review](./complete-review-hs-math-2026-12-28.md). The other lanes of that review stay valid.
The plan that follows from this report is
[mastery-advantage-foundation_20261228](../tracks/mastery-advantage-foundation_20261228/plan.md).

## 1. Result

The app does not run Mastery Advantage today. It runs lessons with grading. Around the lessons there are
separate parts of a mastery system, and these parts do not connect.

- **Graph:** the shared graph holds 139 prerequisite links for 1,012 skills. My estimate is that 900 to 1,600 necessary links are
  missing. 891 skills have no prerequisite. The app uses none of the links.
- **Evidence:** only 388 IM3 exercises can change a mastery state. Work in IM1, IM2 and AP Precalculus changes nothing.
- **Mastery decision:** the app uses predicted memory in place of proficiency. A student who does the same
  correct work over two weeks gets a worse result than a student who does it in three minutes.
- **Next question:** no page uses the graph to find a gap and repair it.
- **Reports:** no screen reports a class objective such as 6a or 3.1.A.

Much of the material is sound. The lessons, the server grading and the existing links are good inputs. The upstream
graph release also has a map from skills to objectives for all four courses. No app code reads it.

## 2. Method and confidence

Seven reviewers each took one part: three graph strands, graph decisions, evidence, calculation and reports. They solved 153 sample questions and ran the real server functions with constructed students. Two checkers then
tested all 60 findings again. They reproduced 46 and corrected 14. They refuted none. They added 10.

I repeated the central results with my own scenarios. This report marks them **[repeated]**.
I read each finding and each correction. [All findings, with evidence and corrections](../tracks/mastery-advantage-foundation_20261228/findings-detail.md) gives the source for each ID below.

All students are constructed. No real student data, browser or school database was used.

## 3. One student through three courses [repeated]

Rosa answers everything correctly. Ned answers everything incorrectly. Both do the same work.

| Step | Rosa | Ned |
| --- | --- | --- |
| IM1: 12 lesson checkpoints | 12 correct. Mastered 0, ready 105. | 0 correct. Mastered 0, ready 105. |
| First day of IM3 | No history. | No history. No gap is shown. |
| IM3 skill 7a: three exercises | 19 of 19 points. Mastered. | 0 of 19 points. Not listed. |
| Teacher gradebook for Lesson 7.1 | Green, "completed". | Green, "completed". |
| Teacher dashboard | 46.7%, nothing to review. | 46.7%, nothing to review. |
| 36 earlier-skill checks, each wrong twice | Not done. | 72 misses saved. State and practice queue do not change. |
| First day of AP Precalculus | Empty. | Empty. |

The system cannot tell Rosa from Ned in IM1 or AP Precalculus. In IM3, the main teacher screens show them as equal.

## 4. Root causes

The order follows the dependencies. A repair at the end of the list cannot work before the repairs above it.

### RC1. The graph does not hold what each skill needs

**What happens.** The graph records which pairs somebody reviewed. It does not record what a student needs to solve each skill. The longest chain is 4 skills. Solved questions prove chains of 10 skills from
IM1 Lesson 1.1 to AP Precalculus. In IM3 Module 6, only 2 of the 21 skills have a prerequisite.

**Proof.** The reviewers and a checker solved questions for 197 sampled skills and listed each necessary operation.

| Sample | Skills solved | Missing necessary links | Missing for each skill |
| --- | --- | --- | --- |
| Algebra | 55 | 58 | 1.1 |
| Functions | 48 | 76 | 1.6 |
| Geometry and data | 50 | 64 | 1.3 |
| Checker 1 | 24 | 21 | 0.9 |
| Checker 2 | 20 | about 23 | 1.2 |

Applied to 1,012 skills, these rates give about 900 to 1,600 missing links. The range is wide because one person judged each sample.

**Example.** Maya cannot factor. The graph gives readiness 1.00 for "simplify rational expressions". Her first question
needs y² + 2y − 24 = (y + 6)(y − 4). She cannot start it, and the graph cannot name the reason.

**Cause.** The December review compared 1,735 pairs. It rejected a pair if any part of the task could supply the value or allow another method. That rule kept 67 pairs. About half of the missing links were rejected this
way. Nobody compared the other half. The model also cannot express "one of these methods is necessary".

**Argument against.** A false link blocks a student who can do the work. The strict rule prevented that. This is a good reason
to keep a doubtful link from blocking. It is not a reason to record nothing.

**Limit.** The proposed links are not ready to enter. I read 27 rows, 18 of them hard links. I agree with 15 and dispute 3.
Each link needs a second solver.

**Required result.** Each skill has a complete list of necessary operations, with the solved step for each one. A skill without this list is marked "not examined".
*Findings: ALG-1, ALG-2, ALG-8, SF-1, SGD-1, SGD-6, GD-2.*

### RC2. The system reads "not known" as a result

**What happens.** A skill with no recorded prerequisite gets readiness 1, "ready". A new student with no work is ready
for 105 IM1 skills and 131 IM2 skills [repeated]. A prerequisite with no evidence gets mastery 0, "blocked". The parent page
says "No blockers - great progress!" for a student with 0 of 282 points. Parents cannot reach that page yet.

**Important consequence.** Approval of the present links would make the system worse. A perfect IM3 student would see 91
skills blocked, because the app has no question that can prove their prerequisites.

**Argument against.** True entry skills need no link. That is correct, but nothing records which skills are entry skills.

**Cause.** The specification has the same fault. Section 2.5 sets readiness to 1 when no prerequisite is recorded.

**Required result.** "Not known" is a separate state in the graph, the calculation and each screen. A link can block only if its source can be proved with a question.
*Findings: ALG-3, SF-7, SGD-2, GD-1, GD-10, R3, RP1-2.*

### RC3. One skill has several identities

**What happens.** IM3 exercises credit 126 skills with shared IDs. The app graph uses older course IDs. None of the 126 exists in
the app graph. Work in IM3 cannot open a skill in any course. Seven credited skills belong to AP Precalculus, but the AP pages do not show
them. Inside IM3, one skill can appear twice for the same student: once as proficient and once as struggling.

**Cause.** The exercises moved to the shared graph. Readiness, AP review and the Daily Practice pilots did not.

**Argument against.** The move to one graph is already planned. That is true, but its start gate waits for unrelated work.

**Required result.** One skill has one ID in links, evidence, state and reports. A course is a view of the graph.
*Findings: ALG-5, SF-3, SF-6, SGD-7, GD-3, EI-5, R2-2, R2-5.*

### RC4. The objectives are not connected to questions

**What happens.** You teach and report by objective. The app has no objective in its data. Exercises were matched to the nearest skill title. 88 of 476 Independent exercises give no credit. All six exercises of Lesson 9.1 and four of the six in Lesson 6.2 are
in this group [repeated]. A student with a perfect Lesson 9.1 has no evidence for 9a or 9b.

- Ten IM3 objectives have no evidence for their main operation: 1f, 4a, 5e, 6a, 6d, 7i, 7j, 9a, 9b and 9g.
- Change-of-base questions credit a skill titled "evaluate logarithmic expressions and convert between forms". A student who
  misses every conversion question can be reported as able to convert.
- For 75 of the 126 credited skills, the three "different" questions come from one source task with new numbers.

**Correction to the review.** The reviewers reported that no map exists from skills to objectives. One exists in the upstream
release: `objective-and-standards-crosswalk.json`. It places 989 of 1,012 skills under 432 of 440 objectives. The app does not
read it. For IM3 it uses 75 textbook outcomes, while your period plans use the 105 lesson goals such as 6a to 6j.

**Argument against.** A question that shows one part must not prove a whole skill. That is right. The answer is to record the part.

**Required result.** Each question names its question type. Each type belongs to one skill, and each skill to its objectives. A check fails if an objective has no question that can prove it.
*Findings: ALG-4, ALG-7, SF-2, SGD-3, SGD-4, SGD-8, R1, R2-3.*

### RC5. Most independent work is not recorded as evidence

**What happens.** IM1 and IM2 checkpoints, AP skill checks, IM3 skill practice, module tests and earlier-skill checks save a score and stop.
The mastery state does not change [repeated for IM1, AP and earlier-skill checks]. One wrong part of an IM3
exercise fails the whole exercise. The app often finds the likely earlier step, shows it to the student and does not store it.
A teacher has no way to enter a result from paper.

**Argument against.** The pages say that this work gives no mastery credit, and doubtful credit is harmful. This is honest. But then
three of the four courses have no measurement at all.

**Required result.** Each independent answer in each course makes one record: student, question type, skill, result, help used and time. Guided work is recorded as guided and never counts as independent.
*Findings: ALG-6, SF-5, SGD-5, EI-1, EI-4, EI-6, E5, GD-4, GD-6, R2-6, R11.*

### RC6. Memory is used in place of proficiency

**What happens.** Proficiency answers "can the student do it?". Memory answers "will the student still recall it today?". The specification
keeps them separate. The app fills the proficiency field with predicted memory, which is always 1.0 just after an answer.
The function that calculates proficiency exists and has no caller.

**Proof.** The same three questions, all fully correct, on skill 7a [repeated]:

| Days of the three answers | Student page | Teacher report |
| --- | --- | --- |
| 0, 0, 0 | Mastered | Proficient |
| 0, 4, 8 | Not shown | Proficient |
| 0, 7, 14 | Not shown | **Struggling** |
| 0, 0, 11 | Not shown | **Struggling** |

One more correct answer can also remove a proven skill. The app also uses an older forgetting curve than its scheduler. Memory falls below 0.70 on day 10 in the app and on day 21 in the scheduler.

**Argument against.** Mastery needs memory, so old work should lose the label. Then the correct label is "review due". It is not "struggling".

**Specification fault.** Section 2.1 passes the memory of a decaying skill to the next skill. After a summer without practice, a new course can start with its first skills blocked, although the student proved the earlier skills.

**Required result.** Proficiency depends only on answers. Memory depends only on review times. A correct answer never lowers either one.
*Findings: E1, E6, E7, E9, R5, R6, GD-8, RP1-1, RP1-3, R2-4.*

### RC7. A student cannot produce new evidence

**What happens.** Each exercise counts once. In my run, a student made one error in 19 answer fields. The student then answered that exercise perfectly on days 1, 7, 14 and 28. The skill stayed "struggling" [repeated]. The opposite case is also wrong: a perfect
skill becomes "review due" on day 11, and Daily Practice offers no question for it. From day 5 the teacher sees three overdue reviews that the
student cannot open [repeated].

**Argument against.** A repeat of the same fixed question measures memory of the answer. That is correct. The repair is a different
question of the same type, not a second credit for the same one.

**Required result.** Each objective has a supply of fresh independent questions. New success can outweigh an early miss. Each skill that is due has a question that the student can open.
*Findings: EI-2, EI-3, E2, E3, R8, R2-7.*

### RC8. The rules were not calculated against the time available

**What happens.** The specification needs three question types for an essential objective, and 12 perfect answers for each type.
That is 36 perfect answers. A student with 95% accuracy passes only 16% of the time after 36 answers. The app
has the opposite fault: three answers are enough. In AP Precalculus the rule needs two question types and each skill has one, so no AP skill
can be mastered. Eight of the ten Daily Practice pilot skills have the same fault.

**Calculation.** Combine the answers of an objective first. Then apply the correction for small samples. Also require at least two answers
for each question type, with the latest one correct. I calculated this for a limit of 0.70 and three types.

| True accuracy | Passes at 12 answers | Passes at 30 answers | Has passed at least once by 30 |
| --- | --- | --- | --- |
| 95% | 69% | 85% | 100% (median 7 answers) |
| 85% | 27% | 40% | 84% (median 12) |
| 70% | 5% | 4% | 25% |

The last column shows why the app must check the current value and must not keep the first pass.

**Time.** 105 IM3 objectives × 12 answers = 1,260 answers. At 2 minutes each, this is 2,520 minutes. The 36 mastery periods
give 1,548 minutes. The 388 exercises already in lessons supply part of the answers. Home practice must supply the rest. The rule in the specification needs 7,560 minutes.
The two minutes are an assumption, and reviews add time.

**Required result.** Accuracy limit, false-pass rate, answers and minutes are set together. No rule needs more question types than exist.
*Findings: E4, E8, SF-4, GD-7, GD-11, R2-1.*

### RC9. The next question does not depend on the student

**What happens.** Daily Practice takes new work from a fixed list for about ten IM3 Module 1 skills. IM1 and IM2 recommend the same
first five skills to every student. The gap search, the placement and the v3.2 planner exist as libraries. No
page calls them.

**Argument against.** Automatic placement is off by decision, because the graph is not approved. That is right. These parts must stay off until RC1 to RC7 are repaired.

**Limit.** More links alone are not enough. In a simulation with a denser graph, the present search found about half of the gaps that were two or more courses back. This figure was not repeated.

**Required result.** One queue serves all four courses. Each question has a reason: due, not yet proven, or repair for a named class skill. After a repair, the student returns to the class skill.
*Findings: GD-5, GD-6, GD-9, GD-10.*

### RC10. Each report has its own definition

**What happens.** Reports count lesson phases, standards, skill IDs or checkpoints. None counts objectives. "Scores by standard" shows 72
standards and can never show a score [repeated]. The class report calls a student with one correct answer of one "struggling". Completion is green for all
correct and for all wrong work [repeated].

**Argument against.** Several pages state their limits in words. The colors and the word "struggling" say something else.

**Required result.** One calculation gives one state for each student and objective. Student, parent and teacher see that state. "Not enough evidence" is separate from "difficulty". Completion and results are separate columns.
*Findings: R1, R2, R4, R7, R9, R10.*

## 5. What works and must stay

- The existing links were correct in all three samples. None was reversed. The graph has no cycle.
- All 126 credited IM3 skills exist in the shared graph.
- The server grades each answer. It ignores a claim from the browser. A repeated request counts once.
- An immediate correction gives no credit. Guided work gives no credit in IM3 lessons. Help removes independent credit.
- A draft link cannot block a student.
- The scheduler gives sensible intervals.
- The readiness formula works when links exist. The proficiency function agrees with the specification.
- The lesson structure is right: teacher first, then guided work, then independent work.
- The paper tasks in IM1 and IM2 are correct and richer than the checkpoints.
- 139 earlier-skill practice pages match the graph and give a check, practice and a return question.

## 6. Required outcome and current state

| Required outcome | State | Reason |
| --- | --- | --- |
| 1. One progressive graph from IM1 to AP Precalculus | Broken | RC1, RC2, RC3 |
| 2. Varied questions, with each answer credited to the right objective | Partly built for IM3. Absent in the other courses. | RC4, RC5 |
| 3. Mastery is proven ability and memory, and controls all decisions | Broken | RC6, RC7 |
| 4. A student can enter anywhere, repair gaps and return to the class | Not built. Parts exist as libraries. | RC5, RC9 |
| 5. The system fits the real practice time | The present rule is too weak. The specified rule is too expensive. | RC8 |

## 7. State on 4 January

**Mastery Advantage will not be ready on 4 January.** The graph needs hundreds of links, and a person must
approve them. No repair of the app can replace that work.

These parts can be used in class if their own release checks pass: lessons, worked examples, guided and independent work, grading, class
lists and completion.

Until the system is correct, the app must not show "Mastered", "Ready to learn", "Struggling", "Review due" or "overdue". It can show the checked answers. Daniel decided on 28 December that the app gives no grades and reports only mastery.

There is no substitute for the knowledge check on 4 January. A result from the present system would be false.

## 8. Not examined

- About 815 of the 1,012 skills were not solved. Their missing links are an estimate.
- No teacher checked the sampled links.
- The pages were not opened in a browser for this review.
- The uncommitted files were not tested against these findings.
- The match between AP skill checks and College Board objectives was not verified.
- The accuracy of the earlier-step advice was not measured.
- Real answer times were not measured.

## 9. Decisions for Daniel

The [plan](../tracks/mastery-advantage-foundation_20261228/plan.md#decisions) lists each decision with a recommendation.
