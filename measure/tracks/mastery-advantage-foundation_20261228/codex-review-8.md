IM1: NOT APPROVED  
IM2: APPROVED  
IM3: NOT APPROVED  
AP Precalculus: NOT APPROVED

## 1. Findings from review 7

| No. | Finding | Decision | Independent evidence | Severity |
|---|---|---|---|---|
| 1 | Skill 890 teaches an incorrect rule about periodic functions | **FIXED** | All 60 forms specify a complete cycle. Form 5 now includes an intermediate peak. The hint explains the condition correctly. | DOES NOT BLOCK |
| 2 | Skill 688 establishes standard-form mastery without checking term order | **FIXED** | All 57 available forms check term order. Forms 19 and 40 now contain three terms. | DOES NOT BLOCK |
| 3 | Skill 995 establishes Change of Base mastery from calculator results | **FIXED** | All 60 forms require a logarithmic quotient, its components or an equivalent expression. | DOES NOT BLOCK |
| 4 | Skill 1047 repeats complete proof corrections | **PARTLY FIXED** | The three reported pairs are excluded. Two other pairs remain available. I reproduced one repeat through the selector. | **BLOCKS IM1** |
| 5 | The question heading supplies the proof postulate | **FIXED** | `DailyPractice.tsx:104` displays “Question” until submission. | DOES NOT BLOCK |
| 6 | Skill 1047 lacks the parallel-angle prerequisite | **FIXED** | Skill 471 is now a direct prerequisite. Form 9 requires the alternate interior angle theorem. | DOES NOT BLOCK |
| 7 | Skill 543 uses rounded half-angles to calculate whole angles | **FIXED** | Form 1 identifies 23° as an approximation. Both requested angles are estimates. | DOES NOT BLOCK |
| 8 | Changed generators retain an earlier version number | **PARTLY FIXED** | Version 9 and the evidence filters protect the inspected method changes. Earlier version 2 records still cannot identify every historical generator change. | DOES NOT BLOCK for a first release |
| 9 | Daily Practice does not display partial success | **FIXED** | `DailyPractice.tsx:135` calls `outcomeText` with the number of correct fields and the number of fields. | DOES NOT BLOCK |

### Earlier findings carried forward in review 7

| Finding | Decision | Evidence |
|---|---|---|
| Repeated binomial expansions | FIXED | Skill 1090 excludes forms 31, 51 and 59. I independently calculated the expansions. |
| Rectangle exercises establish rhombus mastery | FIXED | Skills 1146 and 1051 supply no objective evidence. The rhombus objective requires 543 and 544. |
| Incorrect IM3 Lesson 7.1 simplification | FIXED | `lesson-7-1-revised.ts:239–243` uses \(72xy^4\). The result is \(x^2/(2y^3)\). |
| Repeated histogram | FIXED | Skill 358 excludes form 54. Form 0 remains available. |
| Skill 431 requires a broader operation than necessary | NOT FIXED | Skill 21 remains a direct prerequisite. |
| Reports do not explain a required later lesson | PARTLY FIXED | The report lists the lessons and missing evidence. It does not explain which future lesson prevents completion. |
| Numerical checking results remain in the activity interface and export | NOT FIXED | The activity route and private export retain numerical fields. |
| Complete history reads have a transaction limit | NOT FIXED | `convex/mastery.ts` still collects the relevant history in one transaction. |

All earlier findings in the second table are **DOES NOT BLOCK** under the specified release conditions.

I reviewed revision `03e0999cd`, including changes since `004ea2b00`.

I used local code, curriculum data and independent calculations. I ran the application functions with records in memory. I did not use the temporary simulations, run the author's test suite, modify files, install software or contact outside services.

All application paths below are relative to `apps/math/`. Form numbers start at zero.

## 2. Findings that block approval

### 1. A valid sinusoidal model receives an incorrect result

**High — BLOCKS IM3 and AP Precalculus**

**Skill 909**  
**File** — `lib/practice/skill-questions/b02.ts:1356`  
**Lessons** — IM3 9.6 and AP 3.7  
**Objective** — AP 3.7.A

The temperature questions give a repeating interval of 12 months. They do not establish that 12 months is the shortest positive period.

The distinction affects the answer.

#### Independent calculation

Form 3 gives these facts.

- The temperature is a sinusoidal function of time.
- It repeats every 12 months.
- Its greatest value is 87°F at month 7.
- Its least value is 35°F at month 1.
- The student must find the first maximum at or after month zero.
- The student must predict the temperature at month 29.

The application requires this model.

\[
T(t)=26\cos\left(\frac{\pi}{6}(t-7)\right)+61
\]

That model gives \(T(29)=74\).

I constructed a second model.

\[
T(t)=26\cos\left(\frac{\pi}{2}(t-3)\right)+61
\]

The second model satisfies every stated mathematical condition.

| Check | Application model | Second model |
|---|---:|---:|
| Greatest temperature | 87 | 87 |
| Least temperature | 35 | 35 |
| Temperature at month 1 | 35 | 35 |
| Temperature at month 7 | 87 | 87 |
| Repeats after 12 months | Yes | Yes |
| First maximum at or after zero | 7 | 3 |
| Temperature at month 29 | 74 | 35 |

The second model completes three cycles in 12 months.

I submitted its five answers to the actual checking function.

| Field | Submitted answer | Result |
|---|---:|---|
| Amplitude | 26 | Correct |
| Coefficient of π | 1/2 | Incorrect |
| First maximum | 3 | Incorrect |
| Midline | 61 | Correct |
| Temperature at month 29 | 35 | Incorrect |

The application rejects a valid solution.

#### Extent

I tested the alternative model on every temperature form.

The affected forms are **3, 8, 13, 18, 23, 28, 33, 38, 43, 48, 53 and 58**.

All 12 reject at least one valid field. Six also reject the alternative predicted temperature.

I independently evaluated the application's intended model on all 60 forms. Its numerical predictions agree with that model. The defect is the missing condition.

#### Effect on the January classes

Skill 909 is the only required skill for AP objective 3.7.A.

The AP selector supplied forms 0 through 11 in my Lesson 3.7 simulation. This includes two affected forms.

The IM3 selector also supplied form 3 during a review of Lesson 9.6.

A student can receive an incorrect result for a valid model. The incorrect result enters the shared mastery history.

#### Smallest correction

Replace the statement about repetition with this sentence.

> The least positive period of the temperature function is 12 months.

Alternatively, specify that the graph completes exactly one cycle in 12 months.

Keep the existing numerical answers.

Search all periodic model questions for statements that give a repeating interval without establishing a complete cycle. Check whether a shorter period satisfies the same facts.

Add a regression check that uses the four-month model above.

---

### 2. Daily Practice still repeats complete triangle proof corrections

**High — BLOCKS IM1**

**Skill 1047**  
**Files** — `lib/practice/skill-questions/b42.ts`, `curriculum/repeated-questions.json`, `convex/mastery.ts:207–239`  
**Lesson** — IM1 14.3  
**Objective** — Apply the side-angle-side congruence postulate

The correction excludes the three pairs identified in review 7.

Two other pairs remain.

| First form | Repeated form | Required correction |
|---:|---:|---|
| 10 | 42 | Step 4, Reflexive Property, SAS |
| 14 | 46 | Step 3, Reflexive Property, SAS |

SAS means side-angle-side.

#### Forms 10 and 42

Form 10 uses quadrilateral RSTU.

Form 42 uses quadrilateral ABCD.

The point substitution is \(R\to A,\ S\to B,\ T\to C,\ U\to D\).

| Step | Form 10 | Form 42 |
|---|---|---|
| 1 | RS ≅ UT | AB ≅ DC |
| 2 | ∠RST and ∠UTS are right angles | ∠ABC and ∠DCB are right angles |
| 3 | ∠RST ≅ ∠UTS | ∠ABC ≅ ∠DCB |
| 4 | ST ≅ TS | BC ≅ CB |
| 5 | △RST ≅ △UTS | △ABC ≅ △DCB |

Both questions give the same incorrect reason in step 4. Both use the alternate interior angle theorem for a shared segment.

Both require the same correction and the same final postulate.

The options have a different order. The mathematics is identical.

#### Forms 14 and 46

Both questions use overlapping triangles with a common angle.

The point substitution is \(A\to F,\ B\to G,\ C\to H,\ D\to J,\ E\to K\).

Both require the student to replace the reason in step 3 with the Reflexive Property. Both finish with SAS.

The deliberately incorrect reason changes. The corrected proof is identical.

#### Reproduction through the selector

I supplied a history that contained the available earlier forms of skill 1047. The history included form 10.

The actual `nextFor` function subsequently selected form 42.

I also prepared a history with the available questions of skill 503 complete. I supplied correct and incorrect results for skill 1047.

The result was as follows.

| State | Independent answers reported | Objective state |
|---|---:|---|
| Before the repeated correction | 92 | Difficulty |
| After the repeated correction | 93 | Not yet proficient |

The report counted the repeated proof as independent evidence. It also changed the objective state.

#### Smallest correction

Exclude forms 42 and 46 from Daily Practice. Preserve the earlier forms.

For existing histories, prevent both copies of a completed proof from supplying independent evidence.

Repeat the search across the complete proof bank.

1. Replace point names with consistent identifiers.
2. Replace each deliberately incorrect reason with its correct reason.
3. Compare the given facts, statements, required correction and conclusion.
4. Ignore option order and proof layout.
5. Preserve genuinely different tasks that use the same figure.
6. Run the selector after completing the first copy.

I found these two pairs among the 36 available forms of skill 1047. The same comparison found no additional pair in the 26 available forms of skill 505.

## 3. Other findings

### 3. Some composition questions reuse both functions and both compositions

**Medium — DOES NOT BLOCK**

**Skill 955**  
**Lesson** — AP 2.7  
**Objective** — AP 2.7.B

Forms 0 and 30 use these functions.

\[
f(x)=4x-5,\qquad g(x)=x^2-2x+4
\]

Both require the student to calculate both compositions.

\[
g(f(x))=16x^2-48x+39
\]

\[
f(g(x))=4x^2-8x+11
\]

Form 30 reverses the order of the questions. Four of the five required numerical results occur in both forms.

The remaining field checks a different leading coefficient.

I found 15 pairs with this structure. The first forms are the even numbers from 0 through 28. The second forms are 30 positions later.

This reduces the variety of practice. The checked fields differ, and the objective also requires skill 1183.

**Smallest correction:** Change at least one function in the second group. Compare the two composition rules in both orders when checking for repeats.

### 4. A special-triangle question supplies the requested exact length

**Low — DOES NOT BLOCK**

**Skill 568, form 8**  
**File** — `lib/practice/skill-questions/b08.ts`

The question gives two legs of 11 meters in a 45°-45°-90° triangle.

It asks the student to find the other side in exact form.

The first answer label supplies \(11\sqrt2\) and asks for its decimal approximation.

I calculated \(11\sqrt2\approx15.5563\). The key of 15.6 is correct.

The remaining fields require the student to determine sine, cosine and tangent. Those fields establish the principal operation of skill 568.

**Smallest correction:** Ask for the exact length before displaying it. Alternatively, remove the instruction to find that length in exact form.

Search field labels for intermediate answers that the prompt asks the student to calculate.

### 5. The coordinate repair path remains broader than necessary

**Low — DOES NOT BLOCK**

**Skills 431, 433 and 21**  
**File** — `curriculum/skill-links.json`

Skill 431 still requires the general absolute value equation skill.

Form 0 gives \(A=(-7,1)\), a distance of 5 and an x-coordinate of −4 for B.

The direct calculation is

\[
(y-1)^2=25-9=16.
\]

Therefore, \(y=-3\) or \(y=5\).

A student needs the two possible square roots. The student does not need all the operations in skill 21.

The repair path can give unnecessary earlier work.

**Smallest correction:** Use an existing narrower prerequisite for finding both square roots, if one fits the assessed operation. Otherwise, remove the unnecessary direct requirement.

### 6. Reports do not explain why some objectives must wait

**Medium — DOES NOT BLOCK**

**Files** — `convex/mastery.ts:451–530`, `components/courses/ObjectiveStates.tsx`

I reproduced a student who completed the available work for IM1 Lesson 3.4.

The graph objective remained at “Not enough evidence.” The selector eventually had no further question to offer for that assignment.

The objective also requires Lesson 3.6.

The report lists both lessons. It does not explain that the student must wait for the later lesson.

I found the following numbers of objectives with a required skill that is unavailable at the first listed lesson.

| Course | Objectives |
|---|---:|
| IM1 | 9 |
| IM2 | 11 |
| IM3 | 1 |
| AP Precalculus | 0 |

The IM3 example spans Lessons 6.2 and 6.4.

The application correctly withholds mastery. The later lesson supplies the missing evidence.

**Smallest correction:** When the assigned lessons cannot supply a required skill, display a message such as “You need Lesson 6.4 to complete this objective.”

### 7. The activity interface and private export retain numerical results

**Low — DOES NOT BLOCK**

**Files**

- `app/api/activities/submissions/route.ts:353–371`
- `components/student/PracticeSessionProvider.tsx:292–324`
- `convex/studentData.ts:16–94`

The activity submission response still returns `score` and `maxScore`.

The student practice provider uses these values to determine correctness. The private export retains these numerical fields and the underlying activity records.

I did not find a displayed course grade or percentage of correct answers in the inspected student, parent and teacher result paths.

**Smallest correction:** Return the permitted result description and the required field feedback from the activity interface. Remove unnecessary numerical fields from the user-facing export.

Keep internal checking data where the application requires it for correctness.

### 8. Complete histories can exceed a transaction limit

**Medium — DOES NOT BLOCK for the planned classes**

**Files** — `convex/mastery.ts:137–237`, `convex/studentData.ts:16–50`

The mastery calculation reads the student's relevant Daily Practice records, lesson submissions, earlier IM3 practice and AP checks.

Several reads use `collect()`.

The question bank contains 65,522 available Daily Practice forms. The documented transaction read limit is lower than this number.

A sufficiently large accumulated history can exceed the limit.

The simulated January histories remained far below that limit.

The private export and deletion functions have separate pagination and repeated-call support.

**Smallest correction:** Measure the size and row count of realistic accumulated histories after release. Address the limit before a student approaches it.

## 4. Independent graph and objective verification

### Objective coverage

I compared the graph with the supplied objective sources.

| Course | Required objectives | Reported objectives | Result |
|---|---:|---:|---|
| IM1 | 145 | 145 | Pass |
| IM2 | 123 | 123 | Pass |
| IM3 | 105 | 105 | Pass |
| AP Precalculus | 90 | 90 | Pass |
| **Total** | **463** | **463** | **Pass** |

The IM1 and IM2 comparison includes punctuation and spelling corrections in the report text.

The seven IM2 topic labels are excluded.

The IM3 comparison includes all 105 objective codes. The two differences in the initial text comparison were Markdown formatting around \(e\) and \(i\).

All 90 AP codes matched.

### Graph structure

| Check | Independent result |
|---|---:|
| Skills | 1,201 |
| Prerequisite links | 2,078 |
| Root skills | 62 |
| Skills without a reported objective | 308 |
| Cycles | 0 |
| Skills without a lesson | 0 |
| Objective assignments outside the skill's listed lessons | 0 |

I inspected the lesson assignments, objective assignments and immediate prerequisites of the 120 skills in the question sample below. I also traced selected prerequisite paths through their ancestors.

I confirmed the four reported additions.

| Earlier skill | Target skill | Operation |
|---:|---:|---|
| 47 | 35 | Use rates of change to identify linear relationships |
| 441 | 501 | Use perpendicular lines and right angles in proofs |
| 567 | 568 | Use special right triangles to find ratios |
| 510 | 566 | Use isosceles and equilateral triangle properties |

I also confirmed the direct link from 471 to 1047.

Skill 232 supplies no objective evidence. Skills 37, 225, 233 and 1122 use graph information in the inspected forms.

The graph supports shared earlier-course work. The January start units do not remove the earlier prerequisite paths.

The confirmed graph issue in skill 431 does not prevent a student from continuing.

## 5. Independent question verification

I examined the first and last available forms of each of 120 skills. I examined additional forms for the reported corrections, repeated exercises and ambiguous conditions.

I calculated answers from the prompts and compared them with the generated fields. I used the chart data where a question required a graph.

### Sample

The following numbers identify the sampled graph skills.

| Group | Skill numbers |
|---|---|
| Expressions, equations, functions and inequalities | 0, 2, 7, 8, 16, 17, 19, 21, 30, 52, 55, 68, 95, 105, 107, 159, 163, 172, 174, 175, 176, 187, 213, 247, 261, 263 |
| Statistics and geometry | 303, 420, 431, 432, 433, 434, 435, 436, 437, 446, 461, 499, 515, 519, 522, 523, 527, 528, 533, 557, 598 |
| Polynomial, radical and exponential work | 664, 667, 676, 678, 679, 682, 692, 699, 717, 722, 762, 808, 809, 810, 817, 824, 826, 829, 846, 852 |
| Other algebra and geometry | 1114, 1128, 1142, 1160, 1161, 1184 |
| Changed method questions | 734, 735, 970, 739, 1159, 1189, 1096, 1001, 712, 713, 1000, 716, 1002, 788, 203, 204, 1026 |
| Graphs and earlier blockers | 37, 225, 233, 1122, 890, 995, 688 |
| Changed facts and other course content | 755, 914, 1019, 951, 539, 354, 376, 1077, 1086, 1101, 1163, 905, 923, 938, 939, 925, 919, 913, 853, 881, 856, 878, 942 |

Additional targeted checks included skills 505, 543, 544, 568, 714, 715, 718, 781, 896, 899, 909, 955, 1047 and 1090.

### Selected independent calculations

| Skill and form | Calculation | Result |
|---|---|---|
| 688, 10 | \(3n^3q^3-2n^2-nq^6-8q^4\) | Matches |
| 995, 2 | \(8\log(41)/\log(11)-4\approx8.389\) | Matches |
| 890, 5 | Period 9. The inputs 32, −30 and −18 reduce to 5, 6 and 9. | Matches |
| 755, 26 | \(9x^2-42x+49=(3x-7)^2\). Root \(7/3\). | Matches |
| 734, 0 | \(\sin(A+B)=(-252+100)/377=-152/377\) | Matches |
| 735, 0 | \(\sin75^\circ=(\sqrt6+\sqrt2)/4\) | Matches |
| 739, 0 | \(2\sin^2\theta-3\sin\theta+1=0\). Solutions 30°, 90°, 150°. | Matches |
| 1159, 0 | \(2\cos^2\theta+3\cos\theta+1=0\). Solutions 120°, 180°, 240°. | Matches |
| 1189, 0 | \(\sin\theta(2\cos\theta-1)=0\). Four solutions. | Matches |
| 1001, 0 | \((x-7)(x+10)=0\). Valid width 7 feet. | Matches |
| 713, 0 | \(2(x+9)^2-11\). Completing term 81. | Matches |
| 1000, 0 | \(-16(t-4)^2+257\). Other time 6 seconds. | Matches |
| 716, 0 | Discriminant 124. Dimensions approximately 4.6 and 6.6 feet. | Matches |
| 1002, 0 | Discriminant 960.09. Valid time approximately 4.36 seconds. | Matches |
| 788, 0 | Synthetic row \(2,10,43,218\). | Matches |
| 203, 58 | \(33.5<m<34.5\) | Matches |
| 204, 59 | \(y\le332\) or \(y\ge350\) | Matches |
| 1026, 59 | \(4x-6+10=-32\). Solution −9. | Matches |
| 225, 0 | \(y=2x\) and \(y=3-x\). Intersection \((1,2)\). | Matches |
| 233, 59 | \(x/2-3=3x-3\). Intersection \((0,-3)\). | Matches |
| 354, 0 | Population standard deviations 22.05 and 1.58. | Matches |
| 1163, 58 | \(\sqrt{-112}\sqrt{-18}=-12\sqrt{14}\) | Matches |
| 909, 3 | Two valid models give 74°F and 35°F. | **Fails** |

### Evidence of the required method

The added fields improve the evidence.

The inspected forms require the student to supply the identity, expansion, equation, discriminant, factorization, synthetic row, completing term or solution interval.

I verified the following results.

- All 60 forms of skill 995 contain a Change of Base step.
- All 57 available forms of skill 688 contain an ordering step.
- All 60 forms of skill 890 state a complete cycle.
- The inspected forms of 37, 225, 233 and 1122 require graph information.
- The inspected student heading no longer supplies SSS or SAS.

A graphing calculator can still help a student obtain numerical results. The added fields require evidence of the named operation in the inspected cases.

### Complete bank checks

I generated every available Daily Practice form.

| Check | Result |
|---|---:|
| Generated forms before exclusions | 72,060 |
| Available forms after exclusions | 65,522 |
| Exact duplicate prompt, chart and field-label combinations | 0 |
| Choice fields with a missing correct option | 0 |
| Choice fields with duplicate options | 0 |
| Stored keys rejected by their own checker | 0 |
| Detected question-size violations of the Daily Practice route | 0 |
| Differences between calculated and stored guess chances | 0 |

The exact-text comparison misses equivalent proofs with renamed points. The second blocking finding demonstrates that limitation.

These complete-bank checks do not establish the mathematical correctness of every generated form.

## 6. Mastery algorithm and student simulations

I ran `nextFor`, `studentResults`, `objectiveState` and the application scheduling functions with in-memory student histories.

I supplied the class lesson lists directly. This allowed me to exercise the scheduling and evidence code without a live Convex deployment.

I used the complete IM3 Module 6 and AP Unit 3 lesson lists. I used a shared student history for concurrent enrollment.

### Strong student and student with large gaps

Each student could complete up to 12 questions per course per simulated school day.

For the second student, I submitted empty answers during the first six days. I then supplied correct answers.

| Student history | IM3 Module 6 | AP Unit 3 |
|---|---:|---:|
| Assigned objectives | 10 | 20 |
| Correct answers from the start | All mastered on day 12 | All mastered on day 21 |
| Six days of empty answers, then correct answers | All mastered on day 24 | All mastered on day 34 |

The first concurrent simulation used 416 distinct skill and form combinations before the break. The second used 766.

No identical skill and form combination returned in either simulation.

These figures describe the simulated histories. They do not predict the number of days that a real student will need.

### Repeated “I do not know this yet”

The actual checker returned an incorrect result for every required field when I submitted an empty answer list.

The selector moved into earlier checks, repair work and returns to class work.

The six-day simulation recovered. I found no permanent scheduling dead end in that history.

### Late joiner

The simulated student started with no earlier answers.

The student received Module 6 and Unit 3 work. The selector could still reach earlier skills after a miss.

The starting unit did not prevent earlier repair.

### Concurrent enrollment

I used the same student history for IM3 and AP Precalculus.

The courses retained separate daily counts. Answers remained available to the shared mastery calculation.

The enrollment model supported the tested combination.

### Return after a break

I advanced both histories by 90 days. I supplied an incorrect first answer in each course. I then resumed correct practice.

| Earlier history | IM3 recovery | AP recovery |
|---|---:|---:|
| Strong student | 1 day | 2 days |
| Student with early gaps | 3 days | 4 days |

The scheduler returned to review and repair work.

The complete simulations used 464 and 862 distinct skill and form combinations, respectively.

### Later-day requirement

I tested skills 688, 995 and 890 separately.

| History | Actual report |
|---|---|
| Eleven correct answers | Not enough evidence |
| Twelve correct answers on one school day | Proficient |
| One additional correct answer on a later school day | Mastered |

The later-day requirement works in these cases.

### Original incorrect evidence

I supplied older version 2 histories for the three corrected skills. I used the earlier field counts for the affected forms.

| Skill | Earlier answers supplied | Answers accepted as current evidence |
|---|---:|---:|
| 688 | 12 | 8 |
| 995 | 12 | 8 |
| 890 | 12 | 0 |

The filtered forms remain used. The version change does not make those forms available again.

I also inspected the version 9 method filter. It excludes older answers to the listed method changes.

### Question exhaustion

I supplied incorrect results for every available question of selected required skills. I then supplied correct paper evidence in the format used by the teacher mutation.

| Course | Exhausted skills | Initial report | Correct paper results before mastery | Final report |
|---|---|---|---:|---|
| IM1 | 503, 1047 | Difficulty | 27 | Mastered |
| IM2 | 688 | Difficulty | 27 | Mastered |
| IM3 | 995 | Difficulty | 27 | Mastered |
| AP Precalculus | 890 | Difficulty | 27 | Mastered |

The selector identified the exhausted skills. The paper evidence allowed recovery.

**DOES NOT BLOCK.** This recovery can require considerable teacher work. I found no permanent dead end in the tested cases.

### Lesson and AP evidence

I independently passed the IM1 and IM2 lesson questions and checkpoints through the evidence conversion functions.

| Course | Questions and checkpoints | Counted | Excluded |
|---|---:|---:|---:|
| IM1 | 465 | 312 | 153 |
| IM2 | 480 | 328 | 152 |
| **Total** | **945** | **640** | **305** |

The excluded total is 305 in this revision.

I also generated the AP transfer checks and examined their evidence assignments.

- Check 968 supplied zero mastery results.
- Check 776 supplied 24 distinct evidence identities.
- The inspected multipart checks assigned their parts to separate skills.
- The objective calculation combines parts from the same check before counting independent results.

The January simulations establish that the scheduling mechanisms can complete the assigned objectives. The defects in Section 2 still affect the validity of particular results.

## 7. Student, parent, teacher and data handling

### Visible student results

**DOES NOT BLOCK**

I inspected the result paths for Daily Practice, lesson practice, earlier IM3 practice, the student knowledge-state page, parent reporting and teacher reporting.

The shared result function returns the three permitted descriptions.

- Correct
- Partly correct
- Not correct yet

Daily Practice now uses this function.

The mastery reports show objective states, evidence counts and prerequisite information. I did not find a displayed aggregate percentage of correct answers or a course grade in the inspected reporting paths.

### Daily Practice interface

**DOES NOT BLOCK**

`app/api/practice/daily/route.ts` checks the signed-in student, enrollment, form, version and answer structure.

`convex/dailyPractice.ts:48–95` checks the current question and the submitted answers before saving a new record.

The saved record includes the skill, course, form, version, reason, answer values, field results and submission time.

The form identifies the generator seed.

The server checks an earlier matching submission before accepting a retry. It rejects a conflicting answer to a completed form.

### Export and deletion

**DOES NOT BLOCK on source inspection**

`convex/studentData.ts` includes Daily Practice answers, earlier IM3 attempts, lesson records, activity submissions and related student records.

I verified these protections in the source.

- Large exports support pagination.
- The export removes credentials and secret fields.
- Deletion requires the matching username.
- Deletion checks account ownership and organization consistency.
- Deletion removes roster-import references.
- Large deletions support repeated calls.
- Paper evidence uses the same answer table as Daily Practice.

The numerical export issue remains as described in finding 7.

I did not execute a live account deletion, export or deployment. This review cannot establish the state of existing production records.

## 8. Known limits

| Limit | Decision | Reason |
|---|---|---|
| No teacher has examined every graph link | DOES NOT BLOCK | A teacher can review the provisional links after release. Correct confirmed errors. |
| No real class has used Daily Practice | DOES NOT BLOCK | A monitored first classroom use is reasonable after the blocking corrections. |
| The app cannot judge drawings or written explanations | DOES NOT BLOCK | The teacher can assess these parts. The automatic fields must still establish their stated operation. |
| Some IM1 and IM2 questions supply no evidence | DOES NOT BLOCK | I confirmed 305 exclusions from 945 questions and checkpoints. Excluding incomplete evidence is appropriate. |
| 308 skills prove no reported objective | DOES NOT BLOCK | These skills can support diagnosis, prerequisite checks and repair. |
| Some IM3 review quizzes use plain notation | DOES NOT BLOCK | These quizzes do not supply mastery evidence. |

The absence of classroom trials is not the reason for withholding approval.

## 9. Exact conditions for approval

### IM1 — NOT APPROVED

1. Exclude or replace the repeated proof corrections in skill 1047, forms 42 and 46.
2. Compare the complete proof bank after correcting the deliberately incorrect reasons and renaming points.
3. Verify that the selector cannot return a completed proof under another form.
4. Verify that an existing repeated proof cannot supply a second independent result.
5. Preserve the 145 objectives, the neutral question heading and the corrected prerequisite links.

### IM2 — APPROVED

I would allow a real class to use IM2 for mastery reporting at this revision.

The standard-form correction passes. The rhombus evidence correction remains in place. The 123 source objectives remain present.

The remaining IM2 observations do not meet the specified blocking threshold.

### IM3 — NOT APPROVED

1. Establish the least positive period in all 12 affected temperature forms of skill 909.
2. Verify that the corrected facts exclude the four-month counterexample.
3. Verify the answers and feedback for all 60 forms of skill 909.
4. Repeat the IM3 Lesson 9.6 review path that selected form 3.
5. Preserve the 105 objectives, the Change of Base correction and the corrected Lesson 7.1 mathematics.

### AP Precalculus — NOT APPROVED

1. Correct the same 12 temperature forms of skill 909.
2. Verify objective 3.7.A with both valid and invalid proposed periods.
3. Repeat the complete Unit 3 simulation, including earlier-course gaps and concurrent IM3 enrollment.
4. Preserve the 90 AP objectives, the skill 890 correction, zero evidence from check 968 and the 24 distinct attempts of check 776.

**Release decision:** I approve IM2. I would withhold the other three complete courses until the two blocking defects are corrected and independently verified. The remaining required corrections are narrow.