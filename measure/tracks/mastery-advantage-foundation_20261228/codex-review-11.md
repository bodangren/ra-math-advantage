# Review 11 for the classes of 4 January 2027

On 30 December, three independent reviewers approved Integrated Math 1 (IM1), Integrated Math 2 (IM2), Integrated Math 3 (IM3) and AP Precalculus. They checked the corrections to `aa77fe102` against [review 10, section 10](./codex-review-10.md#10-exact-conditions-for-approval). The reviewers used local files and simulated student records. Daniel must authorize any school release separately.

## IM1 and IM2

The reviewer compared the public questions in all 189 lessons with `abc099691`. IM1 6.5, IM2 8.2 and IM2 12.9 were the only changes. The update kept each activity ID, first attempt and progress record. It preserved a local edit and updated an exact earlier copy. A second setup left the records unchanged. After the update, a student corrected the missing answer and received credit for all four parts.

The reviewer checked 756 keys, 140 alternative answers, 1,630 incorrect examples and 8,864 unit cases on the final comparison. In IM1 2.7, the answer `72` gave evidence of a speed conversion. Neither `72 seconds` nor `72%` gave positive evidence. Five published dollar answers still work where the question asks for dollars. IM2 13.5 now enforces the instruction to omit the degree sign.

All 180 inequality forms passed independent checks. Version 10 answers to skills 194 and 196 supplied no evidence. In IM2 1.7, a miss on 534 led to 194. In IM2 9.2, the student received 207, then 205 and forms 0 to 4 of 196. The next day started with form 5. Skills 543 and 544 support the rhombus objective. Skills 1051 and 1146 do not. The congruence proof still requires skill 471 and excludes forms 42 and 46.

## Shared graph questions

Reviewers solved all 60 forms of skill 708. Of the 44 available forms, ten require the original scale. For form 11, students subtract the right side from both sides. The graph of `y = 2x² − 16x + 24` has a vertical intercept of 24, a minimum of −8 and roots 2 and 6. Dividing the equation by two preserves the roots but changes both heights. All 60 forms of skill 782 also passed. Together the available questions had 422 checked fields.

Version 11 excludes earlier ambiguous questions from mastery. It keeps valid earlier vertex questions and valid table forms 14, 20, 30 and 52 for skill 708. This assumes that the previous development copy of version 11 never reached students. There is no way to distinguish two versions of a question stored under the same version number. Check for earlier version 11 records on the authorized restore before release.

## IM3

The reviewer returned additional examples during review 11. The final check passed 85 answer probes. In Lesson 4.2 the grader distinguishes area `A` from base `a`, including the argument of `H(A)`. Neither `(1/1)4x` nor `6.404x+(45).849` joins separate numbers. In Lesson 4.6, `17/3` passes and `52/3` fails. Exact fractions use integer products. An approximate fraction cannot pass by rounding to the same floating-point value.

Lesson 1.2 requires the stated coefficient in the original exercise. Two later exercises specify the coefficient for the related function. Their zero equations allow an equivalent positive scale. Their graphs keep the specified scale. The grader accepts zero on either side in those two exercises.

The reviewer checked 84 fields with fixed rounding instructions, including extensions. Each accepted its key and rejected a value that differed by one billionth. Checks that request a minimum precision still accept more detail. Lesson 5.2 accepts `13/3000` or `0.004333` for the monthly rate. It rejects `0.004334`. In Lesson 8.2, each of the three draws requires a fraction.

The full test suite exposed an error after the first IM3 decision. In Lesson 4.6, the graph accepted `y=63.98` but the grader marked it wrong. The reviewer suspended approval until the grader used the value from the axis check. After the correction, all 33 graph and teacher review checks passed. In Lesson 4.4 the grader accepted `y=6.4` and rejected `x=6.4` for the vertical intercept.

Lesson 6.5, Examples 4 and 5, now require the rate to nine decimal places in the rounded field. The model can use the exact expression. The grader preserves the original result of saved work with a full precision rate. The reviewer repeated both exercises and the saved work checks before approving IM3.

All 105 objectives remain. The 60 Change of Base questions require a conversion. Lesson 7.1 retains the corrected simplification.

## Earlier work

The earlier grader at `abc099691` supplied 1,452 answer sets for 75 Independent exercises and extensions. All 34 changed results could be reproduced with the earlier rules. The additional earlier key was in Lesson 4.6, Example 10. The reviewer verified saved results and next steps in Lessons 4.6 and 7.6. Contradictory marks did not give progress. When a saved typed answer has no matching choice, the student can still read it in review.

## AP Precalculus and concurrent courses

All 90 AP objectives matched their topic files. The reviewer checked all 60 forms each for skills 890 and 909. The 12 temperature questions require the least positive period. With 48 attempts per check, check 968 gave no evidence and check 776 gave 24 distinct results.

With earlier IM2 history at 90 days, the IM3 student received skill 824, form 0, then 708, form 11. The AP student received 890, form 0, then 708, form 11. These checks used the app to select and save answers.

The simulation assigned all five IM3 Module 6 lessons and all 15 AP Unit 3 lessons. It allowed 12 questions per day in each course. The concurrent cases used one student history.

| Response pattern | Day all 10 IM3 objectives reached mastery | Day all 20 AP objectives reached mastery | Distinct questions |
| --- | ---: | ---: | ---: |
| Correct from the first day | 12 | 22 | 408 |
| Six days of empty answers, then correct | 23 | 37 | 720 |

The second case included 354 class questions, 78 prerequisite checks, 126 repairs, 67 returns and 95 reviews. An IM3-only student with the same initial gaps reached mastery on day 23 after 276 questions. These are simulations. A real class can take a different amount of time.

## Final local checks

The local course corrections end at `a0b284c78`. The final app checks include the maintenance changes through `6cf045810`. All 1,160 test files passed. The suite reported 23,204 passes and six skips. The shared renderer passed 67 tests. Chrome passed 45 signed-in and layout tests without retries. It skipped three deliberately broken layouts.

The six skipped app checks cover three broken layouts, two symbolic equivalence examples and one inventory check that requires local AP source files. Formatting, lint, type checks, the repository architecture checks, the package build and the high school app build passed. The app build reported limitations in automatic route classification.

## Scope of approval

All 72,060 Daily Practice forms for 1,201 skills accepted their stored answers. All 253,734 fields rejected the incorrect test inputs. This check verifies the grader against the bank. The independent calculations above check mathematical content.

The [limits in review 10](./codex-review-10.md#9-known-limits) still apply except for the private teacher export. That export now uses result words. Stored submissions still retain the original checking data. Teachers check complete drawings and written justifications. The prerequisite links remain provisional. Classroom timing, the physical phone check, a second teacher at the school, an authorized backup and isolated restore, and school site verification remain separate tasks. No school data was used for this review.
