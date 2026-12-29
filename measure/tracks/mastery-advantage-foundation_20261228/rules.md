# Rules for the Mastery Advantage Foundation

Status: reviewed on 28 December 2026. It implements Decisions 1 to 5. Section 18 of the shared specification now holds these rules. Only high school mathematics uses that section. If the two texts disagree, Section 18 applies.

The review corrected five rules: one question gives one result for an objective; the latest result of each required skill must be correct; only a result changes memory; each required question type must supply new questions; and "difficulty" cannot start with a correct answer.

## 1. Evidence (changes sections 8.4 and 13.1)

- The app checks each part of a question. Each part names its skill.
- One question gives at most one result for each skill and at most one for each objective. If all its parts for that skill are correct, the result is correct. Parts of one question are not separate answers, because they depend on each other.
- An independent first answer is evidence. Help, a shown solution, Guided work and an immediate correction are not.
- Each evidence record stores the question type and the seed of the question. The server sets the seed. The browser cannot supply it.
- The record also stores the generator version, because a changed generator can make a different question from the same seed.
- The same question type with a new seed is new evidence, if the question is different. The same type and seed is a repeat. It is not new evidence.
- A fixed question has no seed. Its ID identifies it, and it gives evidence only one time.
- The app gives no score, percentage or grade.

## 2. Proficiency of an objective (replaces section 13.2)

Combine all evidence for the skills of the objective. An objective is **proficient** when all these conditions are true:

1. It has at least 12 results.
2. Each required question type has at least two results.
3. The latest result of each required type and of each required skill is correct.
4. The corrected result is 0.70 or more. Use the recency weight, the 95% lower limit and the guess correction of section 13.1.

For a question with choices, use the probability of guessing all the required parts correctly. Count an open answer as zero chance. For different question formats, use the mean of these probabilities with the same recency weights as the answers.

An objective has at most six required types. Twelve results can cover each type twice. The student must also meet the other conditions. Each required type must be able to supply new questions. If one cannot, the state is "not measured".

| Results | Corrected result | Proficient |
| --- | --- | --- |
| 12 correct | 0.808 | Yes |
| First incorrect, then 11 correct | 0.727 | Yes |
| First two incorrect, then 10 correct | 0.653 | Not yet |
| 11 correct, then one incorrect | 0.648 | Not yet |

A student who misses the first three and then answers with 95% accuracy needs about 20 answers.
A student with 70% accuracy passes about 4% of the time at one check. With 95% accuracy, it is 67% after 12 answers and 84% after 24.

## 3. Memory and mastery (replaces sections 2.1.1 and 2.2)

- Memory comes from the scheduler. The memory of an objective is the lowest memory of its required skills.
- **Mastered** means proficient, with correct answers on at least two different days, and memory of 0.70 or more.
- The present entry limit of 0.90 is removed. It rejects students who spread their work. Memory falls only with time and rises only after a review, so the state cannot change back and forth.
- After a loss of memory only, one correct independent answer for each weak skill restores mastery. Work with help does not change memory.

## 4. States

| State | Condition |
| --- | --- |
| Not measured | No evidence, or a required type cannot supply new questions. |
| Not enough evidence | Fewer results than rule 2 requires. |
| Difficulty | At least three of the last four results are incorrect. |
| Not yet proficient | Enough results, but rule 2 is not met. |
| Proficient | Rule 2 is met on one day only. |
| Mastered | Rule 3 is met. |
| Proficient, review due | Proven on two or more days, and memory is below 0.70. |

"Difficulty" is false for a 95% student less than 1 time in 1,000, and for a 70% student about 1 time in 12.

## 5. Prerequisites and readiness (replaces sections 2.5 and 10.4 for this domain)

- A prerequisite is a skill that the student must use to do the target without help, as the class teaches and assesses it.
- Each skill records if its prerequisite list is examined. If it is not, readiness is "not known".
- A prerequisite can be a group: "at least one of these methods". The best member of the group counts.
- A prerequisite is **met** when the latest two results for that skill are correct, on different questions, or when its objective is proficient and its latest result is correct.
- A prerequisite is **not met** when its latest result is incorrect. In all other cases it is "not known".
- "Not known" starts a short check. It does not block. "Not met" starts repair. The student can still try the target.
- Low memory never makes a prerequisite "not met". It adds a short review.
- A link can direct work only if it is approved and a question can prove its source.

Two correct results are a weak proof: a 70% student passes half of the time. This is acceptable, because an error costs one failed question and then starts repair. Proficiency keeps the strict rule.

## 6. Review schedule (changes section 12.1)

Give each skill one review schedule. Use a recall target of 0.90. A review can also supply evidence for an objective.

The [school calendar trials](./plan.md#verification-on-the-school-calendars) used the [current graph](../../../apps/math/curriculum/skill-links.json). The table counts each skill once per course if a school objective requires it. Other skills can support practice. A skill can occur in more than one course.

| Course | Objectives | Required skills | Practice days | Class questions | Reviews | Daily Practice answers | Mean minutes per day |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Integrated Math 1 (IM1) | 145 | 346 | 180 | 1,647 | 695 | 2,342 | 26.0 |
| Integrated Math 2 (IM2) | 123 | 262 | 180 | 1,311 | 721 | 2,032 | 22.6 |
| Integrated Math 3 (IM3) | 105 | 198 | 156 | 1,387 | 438 | 1,825 | 23.4 |
| AP Precalculus | 90 | 141 | 174 | 1,103 | 328 | 1,431 | 16.4 |

The simulation used correct answers and kept all assignments open. The time estimate allows two minutes for each Daily Practice answer. It includes reviews. It excludes instruction, Guided work, Independent work, checkpoints and tests. The IM1 and IM2 simulations also submitted the Independent work and checkpoints. IM3 and AP Precalculus used Daily Practice alone for three weekdays per lesson.

- [IM1](../../../apps/math/curriculum/im1/calendar.md) allowed 22 minutes per day through Module 11 and 30 minutes per day after that. [IM2](../../../apps/math/curriculum/im2/calendar.json) allowed 24 minutes per day. In both courses, the 36 mastery days allowed 40 minutes each in total. The trials also allowed practice on test days.
- IM3 and AP Precalculus allowed up to 24 minutes per day.
- Allow time for errors, checks of earlier skills, repairs and written proofs. Measure the actual time in an ordinary class and a mastery period before you use these estimates. See Task 7.2 in the [plan](./plan.md#phase-7-acceptance).

### Allow time for unfinished work

In the [class calendar trials](./plan.md#verification-on-the-school-calendars), the simulated students selected “I do not know” on every twentieth question. They had nine unfinished objectives across the four courses. The IM1 student needed five extra sessions. IM2 and IM3 each needed one. AP Precalculus needed two. Each session used 12 fresh correct answers. At two minutes per answer, each session would take 24 minutes. The time is an estimate.

Check the remaining objectives before the last unit test. Allow time for triangle proofs in IM1, the geometric mean in IM2, trigonometry in IM3 and matrices in AP Precalculus. If a student has the correct method but needs a later answer, schedule the next check on a different day.

## 7. Check of the rules

A small model of rules 2 to 4 gave these results:

- 12 correct answers in one day and on 12 different days gave the same corrected result.
- In 100,000 random histories, one more correct answer never lowered a proven state or a corrected result.
- One correct answer of one gave "not enough evidence". Six incorrect answers gave "difficulty".
- A proven objective after a long break gave "proficient, review due".

This checks the rules. It does not check the app. Tasks 1.3 and 4.1 do that.
