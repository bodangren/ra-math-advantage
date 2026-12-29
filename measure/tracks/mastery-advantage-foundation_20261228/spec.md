# Track: Mastery Advantage Foundation

Status: in progress. Daniel approved Decisions 1 to 5 on 28 December 2026.

Source: [engineering review of 28 December 2026](../../reports/mastery-advantage-engineering-review-2026-12-28.md).
The names RC1 to RC10 refer to the root causes in that report.

## Purpose

IM1, IM2, IM3 and AP Precalculus are one progressive graph. A student can enter at any point. The system finds what the student
can do and still recalls. It selects the next question from that result. It repairs earlier gaps and returns the student to the class.

The first classes start at IM3 Module 6 and AP Precalculus Unit 3. These are two entry points. They do not limit the scope.

## Model

| Term | Meaning |
| --- | --- |
| Skill | One operation or idea that a student must use. It is a graph node with one ID in all courses. |
| Prerequisite | A skill that a student must use to do the target skill without help, as the class teaches and assesses it. |
| Question type | A form of question that tests one named operation. New numbers do not make a new type. |
| Objective | The class goal that teachers teach and report, such as 6a or 3.1.A. It has one or more skills. |
| Evidence | One independent answer: student, question type, skill, result, help used and time. |
| Proficiency | An estimate from the answers. Time does not change it. |
| Memory | A prediction from the review times. Answers to other skills do not change it. |
| Mastery | Proficiency and memory together. |

The chain is: question → question type → skill → objective → mastery → next question and reports.

## Required outcomes

1. **Graph.** Each skill has a complete, reviewed list of prerequisites, or the state "not examined".
2. **Evidence.** Each independent answer in the four courses is recorded for the skill that it tests. Each objective has enough question types and fresh questions.
3. **Mastery.** One calculation gives proficiency and memory. A correct answer never lowers a result. Extra days between correct answers never lower proficiency.
4. **Decisions.** One queue selects due work, unproven work and repair. After a repair, the student gets a new question on the class skill.
5. **Time.** The answers that the rules require fit the class and home practice time of each course.
6. **Reports.** Student, parent and teacher see the same state for each objective. "Not known" and "not enough evidence" are visible states. There are no grades. The app checks answers to get evidence and reports only mastery.

## Rules of the calculation and the selection

- **Evidence.** The first independent answer to a question counts one time. The skill and the seed identify the question. A lesson question, a checkpoint and each part of an AP check count for the skill that they prove. A used question does not return in Daily Practice.
- **Proven objective.** It needs 12 results, two or more for each of its skills, a correct latest answer for each skill, and 70% or more correct. An objective has at most six skills. "Mastered" also needs a correct answer on a later day.
- **Class work.** Each day starts with class work. While a class skill is ready, earlier work takes at most half of the questions of the day.
- **Repair.** After misses, the student gets the nearest earlier skill. The missed class skill that needs the fewest earlier skills comes first. Then the student gets a new question on the class skill.
- **No question left.** The student and the teacher see the name of the skill.
- **Reports.** A result of one answer is "Correct", "Partly correct" or "Not correct yet". There is no score, percentage or grade. An objective with sufficient evidence stays in the report after a missed review.

## Acceptance: student scenarios

These scenarios are the main acceptance tests. Each one runs through the real server functions. Scenarios 1 to 10 fail in the app today, but the IM3 part of scenario 6 passes. Scenario 11 fails when links are approved. The tests are in `apps/math/__tests__/mastery/`.

| No. | Scenario | Required result |
| --- | --- | --- |
| 1 | A new student has no work. | No skill is "ready" without examined prerequisites. The state is "not known". |
| 2 | The same correct answers come on days 0, 0, 0 or on days 0, 7, 14. | Proficiency is equal. Only memory differs. |
| 3 | A student misses the first question, then answers fresh questions correctly. | The student becomes proficient within the calculated number of answers. |
| 4 | A proven skill has one more correct answer. | No result falls. |
| 5 | A proven skill passes its review date. | A question that the student can open is in the queue. The teacher count and the student queue agree. |
| 6 | One student is all correct and one is all wrong, in each of the four courses. | The student, parent and teacher views differ for the two students. |
| 7 | A student has one correct answer of one. | The report says "not enough evidence". |
| 8 | A student is perfect in Lesson 9.1. | Objectives 9a and 9b show evidence. |
| 9 | A student cannot factor and fails 7a. | The queue offers factoring, then a new 7a question. |
| 10 | A student proves a skill in IM3 and starts AP Precalculus. | AP Precalculus shows the evidence with its date. |
| 11 | A student returns after 80 days without practice. | Proven skills need a short review. They do not block the course. |
| 12 | A student answers with help, or corrects the same question at once. | No independent evidence is recorded. This works for Guided work and immediate corrections in IM3 today and must continue. An answer that reports a hint still makes a review and a "struggling" student. |

## Limits

- Do not add a second graph, queue, mastery calculation or evidence store. Extend or replace the present ones.
- Do not present a partial system as Mastery Advantage.
- Do not approve a link by automation.
- Keep Guided work formative.
- Business Math uses the shared packages. Test it after each package change. Do not edit its app in this track.
- Do not add dependencies, hashes, manifests or audit records.
