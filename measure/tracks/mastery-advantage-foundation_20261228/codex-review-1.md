IM1: NOT APPROVED  
IM2: NOT APPROVED  
IM3 from Module 6: NOT APPROVED  
AP Precalculus from Unit 3: NOT APPROVED

**I would not use this system for student mastery decisions on 4 January 2027.**

I reproduced false mastery, permanent failures, repeated exercises, incorrect prerequisite assignments and conflicting reports.

I reviewed the local repository at `1ee847011`. I ran the actual mastery functions and Convex handlers with simulated student records in memory. I independently solved 60 questions across all 15 sets. I made no changes and contacted no outside services.

All file paths below are relative to `apps/math`. Skill numbers are zero-based positions in `curriculum/skill-links.json`.

## Critical findings

### 1. Two early mistakes can prevent mastery permanently

**Files:** `lib/practice/skill-questions/types.ts:4`, `lib/mastery/state.ts:30–40`, `lib/mastery/next.ts:44–47`, `convex/mastery.ts:88–96`.

Each skill has only 12 forms. The proficiency calculation permanently keeps the first result for each form.

I simulated this history for skills 822, 832, 890 and 965.

| Student history | Report |
|---|---|
| 12 correct | Mastered |
| First incorrect, then 11 correct | Mastered |
| First two incorrect, then 10 correct | Not yet proficient |
| Same student answers a later review correctly | Still not yet proficient |

The student has used every available form. Further answers cannot improve proficiency.

This affects **12 of the 19 IM3 Module 6 objectives and 18 of the 28 AP Unit 3 objectives** produced by the application. Each of these objectives has only one required skill.

The specification anticipates students who need 20 or more answers. The implementation cannot provide them for these objectives.

**Smallest correction:** Supply fresh questions beyond the first 12. Continue until the student proves the objective. Keep the first result for each distinct exercise.

### 2. A student can fail four consecutive reviews and remain mastered

**File:** `lib/mastery/state.ts:30–69,91–134`.

I gave skill 890 twelve correct answers across several days. I advanced the clock by 100 days. I then gave four incorrect review answers on separate days.

| Failed reviews | Prerequisite state | Objective state |
|---:|---|---|
| 1 | Met | Mastered |
| 2 | Met | Mastered |
| 3 | Met | Mastered |
| 4 | Met | Mastered |

The proficiency calculation discards the repeated forms. The memory calculation processes them. Immediately after an incorrect review, calculated recall is 1 because no time has elapsed.

The student can fail every review and still have a mastered objective.

The same fault can preserve a difficulty label after successful recovery.

**Smallest correction:** Use fresh review questions. Include the latest independent result in prerequisite and mastery decisions. An incorrect review must trigger repair.

### 3. Students receive mastery for mathematics they never demonstrated

**Files:** `lib/mastery/graph.ts:40–54`, `convex/mastery.ts:187–205`, `curriculum/skill-links.json`.

The application assigns every objective attached to a skill to every lesson containing that skill.

I completed all 48 Daily Practice questions for IM3 Lesson 6.1 correctly over three days.

The server reported mastery of:

- Solving exponential equations.
- Understanding the natural base \(e\) and using it to solve problems.
- Writing and evaluating logarithms.
- Identifying logarithmic function characteristics.
- Graphing logarithmic functions.
- Constructing inverse functions.

The natural-base objective received 12 results entirely from skill 808. I inspected all 12 forms. They use common-base exponential equations. None requires the natural base \(e\).

Other verified examples follow.

| Skill | What the student answers | Additional objective credited |
|---|---|---|
| 121 | Plot paired observations | Distinguish causation from correlation |
| 724 | Select between supplied regression equations | Fit a quadratic function to data |
| 890 | Analyze a rotating wheel | Find trigonometric values using the unit circle |
| 885 | Calculate tangent from coordinates | Determine sine, cosine and tangent |
| 899 | Read a sinusoidal graph | Graph and analyze reciprocal functions |

**Smallest correction:** Map each assessed operation to its actual course objective. Use stable objective IDs. Share skill evidence across courses only where it proves the required operation.

### 4. Assigning another lesson can remove mastery without another answer

**Files:** `lib/mastery/graph.ts:40–54`, `convex/mastery.ts:64–76,187–205`.

I reproduced this through `objectiveReports`.

1. A student completed Lesson 6.1.
2. The natural-base objective showed **Mastered**.
3. I added Lesson 6.4 to the class assignments.
4. The same objective changed to **Not enough evidence**.
5. The student had submitted no additional answer.

Lesson 6.4 adds skill 811 to the existing objective. The application changes the definition of the objective according to the current assignments.

Removing assignments can also remove objectives from the report.

**Smallest correction:** Define the required skills of each objective independently of the current assignments. Use assignments to select work and report visibility.

### 5. Daily Practice deliberately repeats used exercises

**Files:** `convex/mastery.ts:88–96`, `lib/mastery/next.ts:98–105`.

After all 12 forms are used, the server selects the oldest form for review.

I reproduced this with AP skills 890 and 965. After the review interval, the server returned form 0 again.

The student receives the same prompt, values and answer key.

This directly violates the teacher's rule.

**Smallest correction:** Generate another unused exercise for the review. If none exists, report that the skill needs additional questions.

## High findings

### 6. The prerequisite graph sends students to unrelated mathematics

**Files:** `curriculum/skill-links.json`, `lib/mastery/graph.ts:1–32`, `lib/mastery/next.ts:49–83`.

I inspected all 21 class skills in Module 6 and all 22 in Unit 3. I compared the links with the curriculum, seeded lessons and generated questions.

The following tables identify the links I would correct. A missing link means the assessed operation needs that skill or a more specific equivalent. A wrong link means the current graph requires work that the target does not require.

#### IM3 Module 6

| Target skill | Verified problem | Smallest correction |
|---|---|---|
| 121 — Scatter plots | Requires the full relation skill 27, including mappings and domain and range. | Require coordinate plotting and axis interpretation only. |
| 724 — Regression predictions | Requires linear regression calculation 137 even when both equations are supplied. | Separate fitting from prediction and interpretation. |
| 808 — Exponential equations | Requires technology-based model solving 280 and contextual model construction 284. Neither is necessary for the 12 forms. | Remove both from common-base equation repair. |
| 809 — Exponential inequalities | Omits logarithmic solving for unequal bases. | Add the logarithm operation taught in 6.3. Include unequal-base questions. |
| 811 — Continuous compounding | Substitution 2 is the only prerequisite. The questions also require percent conversion and exponential evaluation. | Add those two operations. |
| 821 — Interpolation and extrapolation | Requires multi-step equation solving 17. The student evaluates a supplied model and compares inputs. | Remove 17. |
| 822 — Logarithmic graphs | Requires constructing transformed equations from graphs 645. The rule is already supplied. | Remove 645 from this analysis task. |
| 823 — Inverses | Requires verification by composition 796 even when constructing the inverse algebraically. | Separate construction and verification. |
| 824 — Logarithmic conversion | Requires solving common-base equations 682. Rewriting \(2^6=64\) does not require solving an equation. | Require the meaning of powers and inverse notation. |
| 825 — Logarithm properties | Requires skill 827 from the later Lesson 6.3. It also combines expansion with change of base. | Separate the properties taught in 6.2 from change of base. |
| 826 — Logarithmic equations | Requires the square-root method 710 independently of the factoring or quadratic-formula group. | Use alternative methods where applicable. Require positive arguments. |
| 827 — Logarithm evaluation | Includes change of base and rational powers under one result. | Separate these operations so the correct gap can be found. |
| 828 — Graph intersection | Requires solving a linear system 233 for a logarithmic graph and a horizontal line. | Require graph intersection and interpretation. |
| 829 — Common logarithms | No direct check of evaluating a common logarithm. | Add evaluation and the power property. |
| 830 — Logarithmic regression | Requires solving linear equations 17. The calculator performs regression. | Remove 17. Check logarithmic regression and interpretation. |
| 831 — Natural logarithm simplification | Forms with products and quotients of powers also require exponent simplification. | Add the applicable exponent operation, such as 663. |
| 832 — Natural logarithm equations | Conversion 824 alone does not check numerical logarithm evaluation. | Add natural logarithm evaluation. |
| 833 — Comparing models | Requires fitting a continuous rate 834 even when both models are supplied. | Remove rate fitting from supplied-model questions. |
| 834 — Continuous rate | The student must isolate the exponential ratio before taking logarithms. | Check that operation independently of the final rate. |
| 835 — Decay | Half-life and continuous-rate calculations share one repair path. | Check the half-life relationship separately. |
| 836 — Growth and inequalities | Requires compound interest 811 for bacterial growth and company growth questions. | Remove the finance-specific requirement. |

The source for the missing inequality operation is particularly clear. `convex/seed/seed_lesson_6_3.ts:246–280` teaches \(6^{2y-5}<5^{3y}\). All 12 forms of skill 809 permit common-base conversion. They do not establish that the student can solve the seeded example.

#### AP Precalculus Unit 3

| Target skill | Verified problem | Smallest correction |
|---|---|---|
| 885 — Tangent from coordinates | The questions combine reflection and tangent. A reflection error fails tangent. | Record the two operations separately. |
| 890 — Periodic functions | Requires finding another point on a line 96 and polynomial composition 725. Neither is needed for the wheel questions. | Remove both. Check periodic reduction and changes in height. |
| 891 — Unit-circle ratios | Combines normalization, trig ratios and a separate directed arc calculation. | Separate the arc result from the ratio result. |
| 892 — Special angles | Requires Pythagorean identity manipulation 732 for special-triangle values. | Require the special triangle, reference angle and signs. |
| 899 — Sinusoidal parameters | Only prerequisite is reading a period 896. The questions also require concavity. | Add rate and concavity reasoning, such as 918. |
| 901 — Sinusoidal transformations | Requires general polynomial factoring 695. It lacks an explicit parent-graph prerequisite. | Use parent graph 967 and the relevant transformation operations. |
| 902 — Reciprocal functions | Requires solving trig equations 912 and inverse trig 913 for direct reciprocal calculations. | Separate reciprocal evaluation from graph features and equation solving. |
| 903 — Tangent transformations | The assessed questions include concavity. The prerequisite list does not check it. | Add the applicable concavity operation. |
| 909 — Sinusoidal modeling | Requires fitting a rule from a graph 910 even when the input is verbal data. | Accept the applicable modeling method. |
| 910 — Sinusoidal rule | Treats distribution 7 and solving a one-step equation 14 as interchangeable methods. | Remove this alternative group. Check the required parameter calculation. |
| 911 — Inverse trig | Treats coordinate tangent 885 and reciprocal identities 730 as interchangeable for tangent-ratio work. | Check the actual ratio required by the expression. |
| 914 — Trig equations and inequalities | Requires quadratic factoring 709 and polynomial sign charts 766 for simple sine inequalities. | Require these only for questions that use them. Add periodic interval reasoning. |
| 926 — Concavity | The questions use numerical rate tables. The graph mixes general graph analysis with the calculation. | Check successive average rates and their direction of change. |
| 965 — Periodic sketches | Inherits the unrelated line and composition requirements through 890. | Correct 890. Keep the actual slope and sketch operations. |
| 966 — Polar conversion | Reference angles and inverse trig are alternatives, but the final quadrant is not independently checked. | Check the quadrant and signed coordinates. |
| 967 — Sine and cosine graphs | The questions use negative and shifted angles. There is no direct coterminal-angle check. | Add the applicable operation from 884. |
| 968 — Tangent graph | Requires exact special-angle evaluation even when the unit-circle coordinates are given. | Check the quotient, undefined points and branch behavior. |
| 969 — Restricted inverse | Requires both sine/cosine and tangent graph construction for every form. | Select the parent function used by the form. |
| 970 — Identities | Every question receives one combined result for several different identities. | Check each required identity separately. |
| 971 — Equations with identities | Omits excluded inputs from the original denominator. | Add skill 837 or an equivalent trig-domain check. |
| 972 — Polar graphs | Requires Cartesian circle equations 591 and completing the square 714 for roses and limaçons. | Remove both from these polar forms. |
| 973 — Polar rates | Requires point-slope equations 114 and exact trig values 892 for a table of signed radii. | Require absolute value, interpolation and average rates. |

The graph is marked `provisional`. The runtime uses its links directly. It has no per-skill examined status or approval check. The repository contains no recorded teacher approval.

**Correction:** Review the links against actual class questions. Prevent unexamined links from directing repair.

### 7. Repair can consume almost the entire practice session

**File:** `lib/mastery/next.ts:49–125`.

I selected **I do not know this yet** repeatedly in AP Lesson 3.1.

The real server returned this sequence.

| Question | Skill |
|---:|---|
| 1 | 890 — Periodic functions |
| 2 | 30 — Evaluate a function |
| 3 | 2 — Substitute values |
| 4 | 0 — Order of operations |
| 5–8 | 1 — Translate verbal descriptions into numerical expressions |
| Next | No question |

The page then tells the student that practice is finished.

Seven of eight questions were earlier work. The student never received the other class skill, 965.

After five simulated days of incorrect answers, skill 965 still had zero results.

The graph contains `1 → 0`. A student does not need to translate words into an expression to evaluate an expression already written in symbols.

**Smallest correction:** Remove the false prerequisite. Enforce the promised repair limit. Reserve class questions even when another class target has failed.

### 8. One correct answer can end a repair before the prerequisite is met

**File:** `lib/mastery/next.ts:65–79`.

I simulated a student who failed IM3 skill 808 and then failed IM1 skill 19.

The queue checked skills 7, 13 and 17. It gave one successful repair question on 19. It then continued to skills 280, 284 and 667.

Skill 19 still had only one correct answer after the failure. Its state was `not known`.

The same problem occurs with alternative methods. After a failure on skill 826, the queue asked factoring 709, square-root solving 710 and the quadratic formula 718.

**Smallest correction:** Complete the prerequisite check before advancing. Accept one proven method in an alternative group.

### 9. The queue keeps assigning work after the objective is proven

**Files:** `lib/mastery/next.ts:81–125`, `convex/mastery.ts:79–96`.

The queue never reads `objectiveState`.

It selects skills using question counts and prerequisite states. It continues until each skill has exhausted its forms.

For IM3 Lesson 6.1, the objective “write and evaluate logarithms” received **36 answers**. Its three participating skills each supplied 12.

A strong student completed 48 questions for this lesson. At the project's estimate of two minutes per question, this is 96 minutes.

**Smallest correction:** Stop ordinary evidence collection when the objective meets the proficiency rule. Continue scheduled reviews and any other required objectives.

### 10. Evidence from lessons and earlier courses is incomplete

**Files:** `convex/mastery.ts:31–62`, `app/student/[course]/practice/page.tsx:21–22`.

I independently counted the question coverage.

| First taught in | Skills without questions |
|---|---:|
| IM1 | 385 |
| IM2 | 155 |
| IM3 Modules 1–5 | 57 |
| **Total** | **597 of 994** |

The new bank covers 397 skills.

I also traced the full prerequisite closure of the 146 class skills from IM3 Modules 6–9 and AP Units 3–4. All 351 reachable skills have questions. The missing 597 do not currently occur in that closure.

That does not establish that the closure contains the correct mathematics. The missing links above demonstrate the problem.

`studentResults` reads Daily Practice answers and AP transfer checks. It omits ordinary independent lesson submissions, specific-skill practice and IM1 and IM2 checkpoints.

A student who already demonstrated a skill in class can start Daily Practice with no recognized evidence.

**Smallest correction:** Connect independent first answers to the same evidence calculation. Complete the question bank for required operations.

### 11. Shared skill identity can discard different questions

**Files:** `convex/mastery.ts:42–58`, `lib/mastery/state.ts:30–40`, `lib/practice/skill-questions/index.ts:39–66`.

Six skills have both a new question generator and an AP transfer generator.

`638, 766, 773, 917, 922, 926`

For skill 926, I compared form 0.

- Daily Practice gives outputs 20, 10, 4, 2.
- The AP check gives outputs 30, 36, 46, 60, 78.

These are different questions. Both become the same skill and form in the mastery calculation. The second answer disappears from proficiency.

The application also reduces AP attempt numbers modulo 12. It does not preserve the question type in the combined result.

**Smallest correction:** Identify evidence by skill, question type, generator version and seed. Use the same identity when selecting unused questions.

### 12. The teacher still sees grades and a separate review calculation

**Files:** `app/teacher/[course]/competency/CompetencyHeatmapClient.tsx:58–74`, `components/teacher/CompetencyHeatmapGrid.tsx:89–93,151–169`, `convex/teacher/srs_queries.ts:410–428`.

The Class mastery page still contains a table of percentage scores with red, yellow and green thresholds.

The teacher review dashboard reads the older review cards. Daily Practice calculates its schedule from `skill_answers`.

A Daily Practice answer does not update those older cards. The teacher's overdue count can therefore disagree with the student's next question.

IM1 and IM2 also show “Score 0 of 1” and “Score 1 of 1” in `components/student/CheckpointPractice.tsx:35–39`.

**Smallest correction:** Remove the score displays. Derive teacher review counts from the same calculation as Daily Practice.

### 13. Course activity and review work are mixed

**Files:** `convex/mastery.ts:31–62,104–116`, `convex/schema.ts:1344–1352`, `convex/teacher.ts:760–773`.

I used one simulated student enrolled in IM3 and AP.

After incorrect AP answers, I advanced one day and opened IM3. Its first question was a review generated from the AP session.

The teacher's course activity calculation also reads the latest Daily Practice answer without checking its course.

The application does not store the originating course in `skill_answers`. The displayed daily count uses a rolling 12-hour window across courses.

**Smallest correction:** Preserve shared skill evidence. Record the course that supplied the answer. Use the school day and the selected course for activity reporting. Identify cross-course reviews explicitly.

## Medium findings

### 14. Seven later class skills have no prerequisites

**File:** `curriculum/skill-links.json`.

I confirmed the author's count. None of these seven belongs to Module 6 or Unit 3.

| Skill | Lesson | Assessment |
|---|---|---|
| 336 — Survey wording bias | IM3 8.1 | A root skill is reasonable. |
| 339 — Intended population | IM3 8.1 | A root skill is reasonable. |
| 626 — Expected value | IM3 8.4 | Needs probability and weighted-sum calculation. |
| 730 — Reciprocal and quotient identities | IM3 9.2 | Needs basic trig ratios and fraction operations. |
| 881 — Directed angles | IM3 9.1 | Needs axis orientation and signed rotations. |
| 884 — Coterminal angles | IM3 9.1 | Needs full-turn equivalence and signed arithmetic. |
| 988 — Matrix multiplication | AP 4.10 | Needs signed sums of products. |

The application cannot distinguish an intentionally introductory skill from an unexamined skill.

**Smallest correction:** Add the demonstrated dependencies. Record deliberate root decisions separately from unexamined lists.

### 15. Several question forms do not verify the full requested work

**Files:** `lib/practice/skill-questions/set01.ts` through `set15.ts`, `lib/precalc/practice/transfer-questions.ts`, `lib/practice/check-fields.ts`.

I solved form 0 for four skills in each set. I checked the numerical answers, choices and supplied graph data.

**I found no incorrect answer key in these 60 forms.** I found differences between the stated skill and the evidence collected.

In the table, **Full** means that the form adequately checks the named operation at its originating class level. **Partial** means that some required work is missing or combined with unrelated evidence.

| Set | Full | Partial |
|---|---|---|
| 01 | 0, 1, 17, 19 | — |
| 02 | 32, 49, 96, 38 | — |
| 03 | 114, 121, 137, 138 | — |
| 04 | 280, 284, 433, 563 | — |
| 05 | 649, 667, 671, 673 | — |
| 06 | 682, 709, 725, 730 | — |
| 07 | 808, 824, 826 | 809 |
| 08 | 829, 832, 834, 835 | — |
| 09 | 896, 897, 926 | 912 |
| 10 | 18, 97, 190, 305 | — |
| 11 | 307, 321, 336, 339 | — |
| 12 | 351, 367, 579, 614 | — |
| 13 | 626, 705, 713, 798 | — |
| 14 | 851, 857, 863, 869 | — |
| 15 | 870, 882, 893 | 874 |

Examples of independent calculations:

- **809:** The answers are \(x>2\) and \(x\leq3\). Both use common bases. They do not check the unequal-base technique taught in 6.3.
- **912:** The solutions are \(30°,150°,390°,510°\). The form never asks for \(390°\).
- **874:** The distribution is \(0.16,0.44,0.28,0.12\). The mean is 2.36. The form asks for the combined probability of the last two outcomes instead of the complete distribution.
- **835:** \(k=\ln(0.5)/6=-0.11552\). The time is 16.42 hours. The key is correct.
- **869:** The mean is 7. The population standard deviation is \(\sqrt{6.5}=2.55\). Six observations lie within one standard deviation. The key is correct.

I also checked additional AP forms outside the 60.

Skill 965 asks for two complete graph cycles. The submitted fields contain five numbers. No graph is assessed.

Skill 914 uses \(2\sin x=\pm1\) in all 12 forms. The seeded Lesson 3.10 requires cosine, tangent, other exact values and general solutions. See `convex/seed/precalc/seed_lesson_3_10.ts:117–165`.

Skill 822 explicitly says the teacher checks the sketch. The mastery calculation has no teacher confirmation.

**Smallest correction:** Assess the missing operations. Restrict automatic credit to the evidence actually collected.

### 16. A correct answer exceeds the API limit

**Files:** `lib/practice/skill-questions/set10.ts`, skill 133, form 11. `app/api/practice/daily/route.ts:7–13`, `convex/mastery.ts:144`.

The correct second choice contains 101 characters. Both the route and mutation reject answers longer than 100 characters.

The student can select the correct option but cannot save it.

**Smallest correction:** Shorten this option or submit validated option IDs.

### 17. Invalid input becomes mathematical difficulty

**Files:** `lib/practice/check-fields.ts:3–15`, `app/api/practice/daily/route.ts:7–13`, `components/student/DailyPractice.tsx:112–119`.

I submitted `invalid` for every field of skill 890 through the server handler. The server saved a failed question.

The checker treats invalid numbers and nonexistent choices as incorrect mathematics. The “I do not know this yet” button also submits ordinary question marks.

These results contribute to difficulty and consume fresh forms.

**Smallest correction:** Validate numeric syntax and available choices before recording evidence. Represent an explicit declaration of uncertainty separately.

### 18. A seeded regression example confuses correlation and determination

**File:** `convex/seed/seed_lesson_6_4.ts:383`.

I recalculated the regression from the ten published data points.

| Quantity | Calculated value |
|---|---:|
| Intercept | 23.3237 |
| Logarithmic coefficient | 17.7473 |
| Correlation \(r\) | 0.9934 |
| Coefficient of determination \(R^2\) | 0.9868 |
| Prediction at 15 | 71.4 |

The lesson calls 0.9934 the coefficient of determination.

**Smallest correction:** Use \(R^2=0.9868\). Keep 0.9934 only as the correlation.

### 19. The evidence limit eventually freezes practice and reports

**Files:** `convex/mastery.ts:23–42`, `convex/studentData.ts:18–25,60–83`.

The mastery query reads the earliest 8,000 rows. It silently excludes later rows.

I supplied 8,000 simulated records and saved answer 8,001. The server returned the same question and form again.

Export and deletion have a separate combined limit of 8,000 records across multiple tables. When exceeded, both operations stop.

**Smallest correction:** Read the complete required evidence history using bounded queries. Provide a complete export and deletion procedure beyond the pilot limit.

## Additional release checks

I checked the following items because a failure would affect the approval decision.

| Check | Result |
|---|---|
| Student identity and enrollment in the Daily Practice route | The route checks both. |
| Exact duplicate submission | My simulated retry produced one stored answer. |
| Two tabs submitting different answers to the same question | The second answer was rejected after the first was saved. |
| Daily Practice seed | The server stores the form and generator version. The AP evidence conversion loses part of that identity. |
| Export and deletion | Both include `skill_answers`, subject to the record limit. |
| Class entry | An unset class start defaults to Unit 1. The teacher must configure 6 and 3. |
| Teacher approval of links | No approval is recorded. The application uses provisional links. |

I did not test a deployed server, the actual January rosters or simultaneous browser transactions. The review was local and read-only. These limitations do not change the rejection decisions.

## Exact conditions for approval

### IM1 — NOT APPROVED

Approve only when all of these conditions are met.

- Supply questions for the 385 uncovered skills first taught in IM1.
- Connect independent lesson and checkpoint evidence.
- Replace the scored checkpoint practice page with the common mastery queue.
- Verify prerequisite repair, recovery after errors and later-day mastery.
- Remove student and teacher scores.

### IM2 — NOT APPROVED

Approve only when all IM1 conditions are met for the skills IM2 requires.

- Supply questions for the 155 uncovered skills first taught in IM2.
- Connect IM2 to Daily Practice and the shared evidence calculation.
- Demonstrate repair through IM1 and return to a fresh IM2 question.
- Verify that earlier-course evidence appears correctly in IM2 reports.

### IM3 from Module 6 — NOT APPROVED

Approve only when all of these conditions are met.

- Correct and obtain teacher approval for the Module 6 prerequisite links.
- Correct the objective mappings, particularly skills 808, 121 and 724.
- Assess unequal-base inequalities and the full logarithmic operations taught in class.
- Demonstrate recovery after two or more early mistakes.
- Demonstrate that an incorrect review removes the mastered state where required.
- Prevent used exercises from returning.
- Count independent lesson evidence.
- Verify that changing assignments preserves established objective results.
- Confirm Module 6 entry for the actual classes.
- Verify the practice time with a real class.

### AP Precalculus from Unit 3 — NOT APPROVED

Approve only when all of these conditions are met.

- Correct and obtain teacher approval for the Unit 3 prerequisite links.
- Remove the unrelated composition and linear-function repairs from periodic phenomena.
- Assess actual graph construction, varied trig equations and polar reasoning.
- Preserve distinct AP and Daily Practice question identities.
- Demonstrate correct repair and return for a student with gaps in earlier courses.
- Demonstrate that repeated declarations of uncertainty do not prevent access to all other class work.
- Correct the shared mastery, review and reporting defects.
- Confirm Unit 3 entry for the actual classes.
- Verify the practice time with a real class.

**The primary release blocker is the evidence calculation.** A student who learns after early mistakes can remain unsuccessful permanently. A student who forgets the mathematics can remain mastered. Until both failures are corrected, the teacher cannot rely on the reports.