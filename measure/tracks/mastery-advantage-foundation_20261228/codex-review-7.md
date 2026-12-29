IM1: NOT APPROVED  
IM2: NOT APPROVED  
IM3: NOT APPROVED  
AP Precalculus: NOT APPROVED

## 1. Findings from review 6

| No. | Earlier finding | Decision | Independent evidence | Severity |
|---|---|---|---|---|
| 1 | Repeated binomial expansions across courses | **FIXED** | IM2 forms 59, 51 and 31 of skill 1090 are excluded. I reproduced all three matching expansions. | DOES NOT BLOCK |
| 2 | Repeated geometry proofs | **PARTLY FIXED** | The earlier pairs are excluded. I found three additional pairs in skill 1047. | **BLOCKS IM1** |
| 3 | Rectangle questions establish rhombus mastery | **FIXED** | Skills 1146 and 1051 no longer supply objective evidence. The rhombus objective requires 543 and 544. Other objectives still accept incomplete evidence. | DOES NOT BLOCK for the original case |
| 4 | Incorrect simplification in IM3 Lesson 7.1 | **FIXED** | The denominator is now \(72xy^4\). The cancellation and the stored-content correction agree. | DOES NOT BLOCK |
| 5 | Repeated histogram exercise | **FIXED** | Skill 358 retains form 0 and excludes form 54. | DOES NOT BLOCK |
| 6 | Proof question supplies the required postulate | **PARTLY FIXED** | All available forms of 505 and 1047 require the postulate. The student page supplies it in the heading. | DOES NOT BLOCK separately |
| 7 | Skill 431 requires a broader operation than necessary | **NOT FIXED** | The graph still requires skill 21. I reproduced the coordinate question. | DOES NOT BLOCK |
| 8 | Reports do not identify a required later lesson | **NOT FIXED** | I reproduced the waiting states in IM1 3.4, IM2 11.3 and IM3 6.2. The reports correctly withhold mastery. | DOES NOT BLOCK |
| 9 | Numerical results remain in the activity interface and export | **NOT FIXED** | The activity submission response still contains `score` and `maxScore`. The private export retains those fields. | DOES NOT BLOCK |
| 10 | Complete history reads have a transaction limit | **NOT FIXED** | `studentResults` still collects the complete relevant history. | DOES NOT BLOCK for the planned classes |

I reviewed `004ea2b00` and compared the relevant changes with `069784603`.

I used local source files, curriculum data and independent calculations. I ran the application functions with student records in memory. I did not use the author's temporary simulations.

I did not edit files, commit, push, install software or contact outside services.

All application paths below are relative to `apps/math/`. Form numbers start at zero.

## 2. Findings that block approval

### 1. AP Precalculus teaches an incorrect rule about periodic functions

**High — BLOCKS AP Precalculus and IM3**

**Skill 890**  
**Files:** `lib/practice/skill-questions/b02.ts:697–770`, `curriculum/skill-links.json`

The question assumes that the distance between consecutive peaks is the period of every periodic function.

That statement is false.

A periodic function can have several peaks in one cycle. Two consecutive peaks can have the same height without having the same position in the cycle.

#### Evidence

Skill 890, form 5, gives these facts.

- The function is periodic.
- Two consecutive peaks are \((1,12)\) and \((10,12)\).
- The graph contains \((5,1)\), \((6,-8)\) and \((9,2)\).

The key requires these answers.

| Quantity | Required answer |
|---|---:|
| Period | 9 |
| \(g(32)\) | 1 |
| \(g(-30)\) | −8 |
| \(g(-18)\) | 2 |

I constructed another function that satisfies every given fact.

Join the following points with straight segments.

\[
(1,12),(5,1),(6,-8),(9,2),(10,12),(14,0),(19,12).
\]

Repeat this pattern every 18 units.

The peaks at 1 and 10 are consecutive. All five specified points are on the graph.

However, the period is 18. Also,

\[
g(32)=g(14)=0.
\]

The application requires 1.

The two answers are different because the original question does not supply enough information.

The hint explicitly teaches the incorrect rule.

I found this hint in all 60 forms of skill 890.

#### Effect on the January classes

Skill 890 is the only required skill for AP objective **3.1.B**.

I assigned AP Lesson 3.1 and supplied the answers that the application expects. The application reported `mastered` after forms 0 through 11.

The same skill belongs to IM3 Lesson 9.3. I assigned that lesson separately. Daily Practice selected forms 0, 1 and 2.

This defect affects the first AP unit that the teacher plans to use in January.

#### Smallest correction

State that the described interval is one complete repeating cycle. Alternatively, specify a sinusoidal function where the described behavior permits it.

Change the hint. Explain that a period repeats the complete pattern.

Search all questions and explanations that infer a period from consecutive peaks, troughs or zeros. Check the assumptions of each question.

---

### 2. IM2 reports mastery of standard form without requiring standard form

**High — BLOCKS IM2**

**Skill 688**  
**Files:** `lib/practice/skill-questions/b10.ts:600–621`, `lib/mastery/state.ts:95–145`

The reported objective is **Write polynomials in standard form**.

Skill 688 is its only required skill.

One question type checks polynomial classification, degree and the leading coefficient. It does not check the order of the terms.

#### Evidence

Form 10 gives

\[
-8q^4+3n^3q^3-nq^6-2n^2.
\]

The question asks the student to write the polynomial in descending powers of \(n\).

The correct result is

\[
3n^3q^3-2n^2-nq^6-8q^4.
\]

The application checks only these answers.

| Checked field | Answer |
|---|---:|
| Number-of-terms classification | Four or more terms |
| Total degree | 7 |
| Degree in \(n\) | 3 |
| Numerical coefficient of the highest power of \(n\) | 3 |

A student can answer every field without deciding whether the \(n^2\) term comes before the \(n\) term.

Forms 19 and 40 are clearer examples. Each contains only one term. The prompt asks the student to examine its powers.

I found **19 available forms** of this question type.

#### Reproduction of the wrong report

I assigned IM2 Lesson 11.1. I used the application's selector.

The objective reached `mastered` with forms 1 through 12.

Forms 1, 4, 7 and 10 supplied classification evidence without checking the complete order.

| Evidence | Report |
|---|---|
| All 12 accepted results | Mastered |
| Eight results after removing the four incomplete exercises | Not enough evidence |

The application can finish this objective with insufficient evidence of its named operation.

#### Smallest correction

Require the student to select the correctly ordered polynomial. The existing question generator already uses this method in another question type.

Exclude the single-term forms from this objective.

Search other objectives that require students to write, arrange, construct or transform an expression. Check whether the required fields establish the complete result.

---

### 3. IM3 reports mastery of the Change of Base Formula without checking its use

**High — BLOCKS IM3**

**Skill 995**  
**File:** `lib/practice/skill-questions/b01.ts:700–718`

IM3 objective **6f** requires students to evaluate logarithmic expressions with the Change of Base Formula.

This objective has one required skill.

Twenty available forms check the value of a logarithm and the value of a linear expression that contains it.

They do not check the change of base.

#### Evidence

Form 2 asks the student to evaluate

\[
f(x)=8\log_{11}x-4
\]

at \(x=41\).

The application checks two entries.

\[
\log_{11}41\approx1.5487
\]

\[
f(41)\approx8.389.
\]

I independently calculated the second value as approximately \(8.3894387\).

The numerical key is correct.

A student can use a calculator that accepts a logarithm with a specified base. The student never needs to form the quotient

\[
\frac{\log41}{\log11}.
\]

The other question types in this generator already check the quotient or its equivalent expression.

#### Reproduction of the wrong report

I assigned IM3 Lesson 6.3 separately.

The application selected forms 0 through 11 of skill 995. It reported `mastered`.

Forms 2, 5, 8 and 11 belong to the question type that does not check the required method.

| Evidence | Report |
|---|---|
| All 12 results | Mastered |
| Eight results that check the named method | Not enough evidence |

The same skill supplies evidence for AP objective 2.9.A. That objective requires evaluation of logarithmic expressions. Direct evaluation is appropriate there.

The shared assignment causes the IM3 error.

#### Smallest correction

Add a field that requires the correct change-of-base expression to the third question type.

The existing generator already has a suitable choice field.

Search all objectives that name a particular method. Check whether a calculator or another elementary method can supply every required answer without using that method.

---

### 4. Daily Practice repeats three complete SAS proof corrections

**High — BLOCKS IM1**

**Skill 1047**  
**Files:** `lib/practice/skill-questions/b42.ts:1718–1748,2195–2339`, `curriculum/repeated-questions.json`, `convex/mastery.ts:206–213`

The updated exclusion list removes the repeated proofs from review 6.

It misses another kind of repetition.

The generator changes the point names and the incorrect reason that the student must replace. The correct proof, the incorrect step number and the required answers stay the same.

#### Confirmed available pairs

| Forms | Given information | Required correction | Last reason |
|---|---|---|---|
| 2 and 34 | Opposite sides are parallel and congruent | Step 4, Reflexive Property | SAS |
| 18 and 50 | Equal sides and an angle bisector | Step 4, Definition of angle bisector | SAS |
| 26 and 58 | Two equal side pairs and two right angles | Step 4, All right angles are congruent | SAS |

SAS means side-angle-side.

For example, form 2 gives quadrilateral \(UVWX\) with diagonal \(UW\). Form 34 gives quadrilateral \(PQRS\) with diagonal \(PR\).

The substitution

\[
U=P,\quad V=Q,\quad W=R,\quad X=S
\]

makes the given information, target and correct proof identical.

Form 2 incorrectly justifies the shared diagonal with the right-angle rule. Form 34 incorrectly labels it as given.

Both require exactly the same correction.

#### Selector check

I supplied a history through the available forms before form 34. The selector returned form 34.

I repeated the calculation for forms 50 and 58. Both remained available.

The incorrect distractor changes. The mathematical work that establishes the proof does not change.

#### Smallest correction

Exclude forms 34, 50 and 58.

Skill 1047 currently has 39 available forms. Removing those three would leave 36.

For the complete search, replace point names consistently. Replace the deliberately incorrect reason with the required correction before comparing the proofs. Compare the corrected proof, missing steps and required answers.

---

## 3. Other findings

### 5. The student heading supplies the proof answer

**Medium — DOES NOT BLOCK separately**

**Skills 505 and 1047**

**Files:** `convex/dailyPractice.ts:34`, `components/student/DailyPractice.tsx:89`

The generator correction works.

I checked all 26 available forms of 505 and all 39 available forms of 1047. Each requires the student to select the postulate. None gives the postulate in the question body.

However, the server also sends the skill title. The page displays that title immediately above the question.

The headings identify the required postulate.

- Skill 505 names the SSS postulate.
- Skill 1047 names the SAS postulate.

In skill 505, form 25, the required answers are now step 4, the Reflexive Property and the SSS Congruence Postulate.

The student can read the last answer from the heading.

The other proof steps still require mathematical decisions. Both reported objectives also have another required skill.

**Smallest correction:** Use a neutral heading such as “Complete a triangle congruence proof” until the student submits the answer.

Search skill titles against the correct choices that the student sees in the same question.

### 6. The graph misses a prerequisite for some new SAS figures

**Medium — DOES NOT BLOCK**

**Skills 1047, 470 and 471**

**Files:** `curriculum/skill-links.json`, `lib/practice/skill-questions/b42.ts`

Skill 1047, form 9, requires the student to justify

\[
\angle VUW\cong\angle XWU.
\]

The reason is the alternate interior angle theorem for parallel lines.

Form 16 requires the same reason.

I traced all 16 ancestors of skill 1047. Neither skill 470 nor skill 471 is among them.

The graph supplies triangle correspondence and proof-format work. It cannot identify this particular missing angle relationship through the prerequisite path.

A student can still study the earlier lesson and continue practice.

**Smallest correction:** Connect the relevant parallel-line operation to these proof questions. Check whether the existing skill 471 is sufficiently narrow.

Search the proof generators for checked reasons. Compare each required theorem with the ancestors of the proof skill.

### 7. IM2 uses rounded half-angles to calculate whole angles

**Medium — DOES NOT BLOCK**

**Skill 543**  
**File:** `lib/practice/skill-questions/b45.ts:1734–1754`

Form 1 gives a rhombus with diagonals of 24 and 10 inches.

The application instructs the student to use \(23^\circ\) for the half-angle.

It expects \(46^\circ\) and \(134^\circ\).

The actual angle from the diagonals is

\[
2\tan^{-1}(5/12)\approx45.24^\circ.
\]

The adjacent angle is approximately \(134.76^\circ\).

The application rejects 45 and 135.

I found 23 of the 46 available forms where doubling the rounded half-angle differs from rounding the calculated full angle.

The prompt explicitly tells students which half-angle to use. The key follows that instruction. The exercise can still teach students to round too early.

**Smallest correction:** Mark the given angle as an approximation. Ask for an estimate. Alternatively, separate the angle calculation from the diagonal calculation.

### 8. Changed question generators retain the previous version number

**Medium — DOES NOT BLOCK for a first release without earlier student records**

**Files:** `convex/mastery.ts:35–37,83–89,206–213`, `lib/practice/skill-questions/b08.ts:1740–1748`

Both reviewed revisions use question version 2.

The generator for skill 568 has changed its required answer.

For example, form 8 now requires the hypotenuse \(11\sqrt2\), rounded to 15.6. The previous generator requested the integer under the radical.

The stored version and form cannot distinguish the two exercises.

The same issue applies to changed proof questions.

I did not find evidence that real students have saved the previous versions. I did not inspect a live database.

**Smallest correction:** Before release, determine whether previous answers exist. Preserve their meaning if they do. Do not make unchanged completed exercises available again through a general version change.

### 9. Daily Practice does not distinguish a partially correct answer

**Low — DOES NOT BLOCK**

**File:** `components/student/DailyPractice.tsx:117–126`

Daily Practice uses `every(Boolean)` for the displayed result.

A student who enters three correct answers and one incorrect answer receives “Not correct yet.”

The other activity displays use `outcomeText`, which supports “Partly correct.”

The mastery calculation can still require the complete answer.

**Smallest correction:** Reuse `outcomeText` for the displayed result. Preserve the existing rule for complete mastery evidence.

---

## 4. Independent verification

### Objective coverage

I compared the graph with the IM1 and IM2 upstream lists, the IM3 objective document and the AP codes.

| Course | Source objectives | Report objectives | Required objective and skill pairs |
|---|---:|---:|---:|
| IM1 | 145 | 145 | 354 |
| IM2 | 123 | 123 | 262 |
| IM3 | 105 | 105 | 199 |
| AP Precalculus | 90 | 90 | 141 |
| **Total** | **463** | **463** | **956** |

I excluded the seven IM2 topic labels.

The IM2 spelling corrections preserve the source objectives. The IM3 and AP codes match.

The current graph contains 956 required objective and skill pairs. The previous review contained 971.

The difference agrees with the removal of 15 assignments. It does not establish that the remaining assignments are correct.

### Graph

I inspected the graph structure and sampled 110 skills across the four courses. The sample included changed skills and skills from earlier and later units.

| Check | Result |
|---|---:|
| Skills | 1,200 |
| Prerequisite links | 2,065 |
| Skills without a reported objective | 307 |
| Skills without a lesson | 0 |
| Cycles found | 0 |
| Mandatory links to a skill first taught later | 0 |

The single progressive graph is present.

The missing parallel-angle prerequisite in finding 6 needs correction. The broader absolute-value prerequisite in review 6 also remains.

I did not find a graph cycle or a mandatory future-lesson link that prevents progress.

### Question bank

I generated the available question bank and inspected the answer fields.

| Check | Result |
|---|---:|
| Possible skill and form combinations | 72,000 |
| Excluded forms | 6,525 |
| Available forms | 65,475 |
| Smallest available bank | 24 |
| Available keys rejected when entered in their stored form | 0 |
| Choice keys absent from their option lists | 0 |

I independently examined two available forms for each of 110 sampled skills. I examined additional forms where the operation, key or graph assignment required further checks.

The mathematical review was a sample. The complete-bank check establishes that the checker accepts its own stored answers. It cannot establish that each answer is mathematically correct.

#### Selected independent calculations

| Skill and form | Independent result | Comparison |
|---|---|---|
| 194.0 | \(-8\le x\le-5\), four integers | Matches |
| 254.59 | Trapezoid area \(6(9+3)/2=36\) | Matches |
| 358.59 | Median 62, interquartile range 8.5 | Matches |
| 431.0 | \(y=1\pm4\) | Matches |
| 458.1 | First counterexample \(n=3\), with \(20<21\) | Matches |
| 479.59 | Perpendicular foot \((-6,-5)\), squared distance 40 | Matches |
| 542.1 | Diagonal squares 85 and 29 | Matches |
| 568.0 | Hypotenuse 13, ratios \(5/13,12/13,5/12\) | Matches |
| 625.0 | Expected net result \(220/200-2=-0.90\) | Matches |
| 670.59 | \(c=2,d=5,m=3,k=4\) | Matches |
| 733.0 | Replace \(\tan^2\theta\) with \(\sin^2\theta/\cos^2\theta\) | Matches |
| 769.0 | Intersections \((-1,-5)\) and \((2,16)\) | Matches |
| 781.59 | Fifth term coefficient \(35(27)(16)=15,120\) | Matches |
| 802.59 | \((5\sqrt5-11)/4\) | Matches |
| 818.0 | \(6+18+54+162+486=726\) | Matches |
| 840.59 | \((x+1)/(x-3)\), exclusions \(-9,-6,-2,3\) | Matches |
| 890.5 | Period 18 is also possible | **Key does not cover the given facts** |
| 930.0 | Zeros \(3/2\) and 6, multiplicities 1 and 4 | Matches |
| 977.0 | Radius 5, angular velocity \(-\pi/6\) | Matches |
| 991.0 | Product matrix with rows \((4,-6),(18,-22)\) | Matches |
| 1101.0 | \(2\sin^2\theta\) | Matches |
| 1117.0 | \(x=-5+3\sec t,\ y=4+3\tan t\) | Matches |
| 1187.0 | Positive solution \(\sqrt{e^9/30}\approx16.4348\) | Matches |

The changed generators for 568 and 458 include valid numerical work in the sampled forms. The revised proofs require additional analysis because of the repeated corrections and the displayed headings.

### Earlier repeated expansions

I reproduced the original coefficient pairs directly from the generators.

| IM2 form 1090 | IM3/AP form 781 | Coefficients | Current availability |
|---:|---:|---|---|
| 59 | 3 | 125, 225, 135, 27 | IM2 excluded |
| 51 | 6 | 64, 48, 12, 1 | IM2 excluded |
| 31 | 27 | 125, −150, 60, −8 | IM2 excluded |

A new student cannot receive both members of these pairs in Daily Practice.

### Lesson evidence and AP checks

I reconstructed independent lesson submissions and examined checkpoint assignments.

| Source | Questions | Without mastery credit |
|---|---:|---:|
| IM1 independent work | 372 | 114 |
| IM1 checkpoints | 93 | 42 |
| IM2 independent work | 384 | 106 |
| IM2 checkpoints | 96 | 45 |
| **Total** | **945** | **307** |

I also generated AP check attempts and passed their parts through `checkResults`.

- Check 968 produced zero mastery results across 12 attempts.
- Check 776 produced 24 distinct mastery results across 24 attempts.

The earlier correction to AP matrix evidence remains effective.

### IM3 instructional mathematics and notation

I recalculated Lesson 7.1, Worked Example 3.

\[
\frac{3x}{8y}\cdot\frac{12x^2y}{9xy^3}
=\frac{36x^3y}{72xy^4}
=\frac{x^2}{2y^3}.
\]

The source, intermediate step and explanation now agree.

`convex/seed/discourseCorrections.ts:338–339` contains the correction for the earlier stored expressions.

I also ran the new conversion function on 1,267 backtick expressions from the Module 6–9 seed files. The resulting mathematical expressions passed the local KaTeX parser.

This verifies parsing. It does not certify the mathematical meaning of every converted expression.

The integrated lesson correction path checks the earlier stored text before replacing it. It preserves sections that contain other changes.

I did not publish the lessons or examine a deployed lesson database.

---

## 5. Student simulations

I used the application's `nextFor`, `objectiveReports`, `studentResults` and mastery calculation functions.

I supplied lesson assignments and answer histories in memory. I started the January scenarios on 4 January 2027.

The combined simulations assigned the complete IM3 Module 6 and AP Unit 3. Each course had up to eight answers per simulated school day.

### Strong student and student with large gaps

| Scenario | IM3 objectives mastered | AP objectives mastered | Practice days | Combined answers |
|---|---:|---:|---:|---:|
| Correct answers from the start | 10/10 | 20/20 | 35 | 418 |
| First six days incorrect, then correct answers | 10/10 | 20/20 | 55 | 749 |

The second scenario began with 96 incorrect answers across both courses.

Both students eventually completed all assigned objectives under the current evidence rules.

The first simulation used 418 distinct skill and form combinations. The second used 749.

These results verify scheduling progress. The incorrect evidence described above still affects the meaning of completion.

### Repeated “I do not know this yet”

An empty answer list generates an incorrect result for every required field.

I verified this independently with skill 890.

The scheduler moves students into checks and repair work. It permits later returns to class skills.

The six-day incorrect-answer simulation recovered after correct answers resumed.

The incorrect periodic-function hint is particularly serious here. A student who requests help receives the false rule directly.

### Late joiner and concurrent enrollment

I started the IM3 student at Module 6 and the AP student at Unit 3.

After eight AP answers, the IM3 daily count remained zero.

The shared history remained available to the IM3 selector.

The scheduler can select earlier-course skills during repair. The class start unit does not exclude those prerequisites.

### Return after a break

I advanced both completed histories by 90 days.

In these particular histories, the calculated retention remained sufficient for the completed objectives.

I then supplied an incorrect answer in each course and resumed correct practice. Both histories returned to complete mastery within one additional practice day.

This is a result for the two simulated histories. It does not establish that every possible missed review will recover in one day.

### Later-day requirement

I checked the objective calculation separately with skills 688 and 995.

| History | Report |
|---|---|
| Eleven correct answers | Not enough evidence |
| Twelve correct answers on one school day | Proficient |
| One additional correct answer on a later school day | Mastered |

The later-day requirement works in these cases.

### Question exhaustion

I exhausted the available questions of every required skill in a selected starting objective of each course. All initial answers were incorrect.

I then supplied correct paper evidence using the same version and form conventions as the teacher mutation.

| Course | Exhausted required skills | Initial state | Correct paper results supplied before recovery | Final state |
|---|---:|---|---:|---|
| IM1 | 1 | Difficulty | 27 | Mastered |
| IM2 | 3 | Difficulty | 27 | Mastered |
| IM3 | 3 | Difficulty | 27 | Mastered |
| AP Precalculus | 1 | Difficulty | 27 | Mastered |

These are the counts from my simulation. They are not a general minimum.

The application identifies exhausted required skills for teacher help. The paper-evidence path permits recovery.

**DOES NOT BLOCK.** Recovery can require substantial teacher work. The tested histories did not reach a permanent dead end.

---

## 6. Student, parent, teacher and data handling

### Visible results

**DOES NOT BLOCK on the inspected displays**

I inspected the result paths for student lessons, Daily Practice, prerequisite practice, practice tests, the parent portal and teacher review.

The shared `outcomeText` function returns the three permitted descriptions.

The parent portal displays objective states. The inspected teacher review components convert numerical checking results to words.

I did not find a displayed course grade or an aggregate percentage of correct student answers in these paths.

Daily Practice has the partial-result issue in finding 9.

### Activity and Daily Practice interfaces

**DOES NOT BLOCK**

`app/api/practice/daily/route.ts` checks the account, selected enrollment, question form and answer structure.

`convex/dailyPractice.ts` checks the server-selected question before saving the answer.

The saved record contains the skill, course, form, version, answer values, correctness, reason and submission time.

The older activity route still returns numerical checking data at `app/api/activities/submissions/route.ts:363,371`.

The smallest correction is to return the permitted result description where the client does not need the numerical fields.

### Export and deletion

**DOES NOT BLOCK on code inspection**

`convex/studentData.ts:15–231` includes both Daily Practice and older IM3 practice records.

I verified the following code paths.

- Large exports support pagination.
- The export removes credential and secret fields.
- Deletion checks the username and account ownership.
- Deletion checks organization consistency.
- Deletion removes roster-import references.
- Large deletions support repeated calls.
- Paper evidence uses the same answer table as Daily Practice.

I did not execute a live export or delete a student account.

### History size

**DOES NOT BLOCK for the planned classes**

`convex/mastery.ts:48–94` still reads the complete relevant history in a transaction.

The number of available exercises is finite. The possible combined history is still large.

The local simulations do not reproduce deployed transaction limits. Measure this with representative accumulated histories after release.

---

## 7. Known limits

| Limit | Decision | Reason |
|---|---|---|
| No teacher has examined every prerequisite link | DOES NOT BLOCK | Complete teacher review can follow release. Correct confirmed errors. |
| No real class has used Daily Practice | DOES NOT BLOCK | A monitored first classroom use is reasonable after the blocking corrections. |
| The app cannot judge drawings and written justifications | DOES NOT BLOCK | A teacher can assess that work. The automatic questions must still establish the checked operation. |
| Some IM1 and IM2 lesson questions supply no evidence | DOES NOT BLOCK | I confirmed 307 exclusions from 945 questions. Excluding incomplete evidence is appropriate. |
| 307 skills prove no reported objective | DOES NOT BLOCK | They can support prerequisite checks, diagnosis and repair. |
| Some IM3 review quizzes use plain notation | DOES NOT BLOCK | The reported limitation concerns review work that does not establish mastery. |

The lack of classroom use is not the reason for withholding approval.

The confirmed defects affect the evidence, the questions and the mathematics that students learn.

---

## 8. Exact conditions for approval

### IM1 — NOT APPROVED

1. Remove or replace the repeated SAS corrections in skill 1047, forms 2/34, 18/50 and 26/58.
2. Compare the complete proof bank after correcting deliberately incorrect reasons and renaming points.
3. Verify that the selector cannot return a completed proof under another available form.
4. Preserve the existing 145 objectives and the corrected evidence assignments.

Also remove the postulate from the displayed question heading. Correct the missing parallel-angle prerequisite.

### IM2 — NOT APPROVED

1. Correct skill 688 so that each counted question establishes the required polynomial order.
2. Exclude the single-term classification questions from standard-form evidence.
3. Verify that classification answers alone cannot complete the standard-form objective.
4. Repeat the Lesson 11.1 simulation with sufficient valid evidence.
5. Preserve the 123 source objectives, the rhombus correction and the earlier fraction correction.

### IM3 — NOT APPROVED

1. Correct the 20 affected forms of skill 995. Require evidence of the Change of Base Formula.
2. Verify that direct logarithm evaluation alone cannot complete objective 6f.
3. Correct the periodic-function assumption and hint in skill 890.
4. Repeat the complete Module 6 simulation with correct evidence, earlier-course gaps and concurrent AP enrollment.
5. Preserve the 105 objectives and the corrected Lesson 7.1 mathematics.

### AP Precalculus — NOT APPROVED

1. Correct every affected form of skill 890.
2. Supply sufficient information to establish the requested period and function values.
3. Remove the incorrect general rule from the hint.
4. Verify objective 3.1.B with functions that have more than one peak per period.
5. Repeat the complete Unit 3 simulation with earlier-course gaps, incorrect reviews and concurrent IM3 enrollment.
6. Preserve all 90 AP objectives, zero mastery credit for check 968 and the 24 distinct attempts of check 776.

**Release decision:** I would not authorize classroom use of the four complete courses for mastery reporting in this revision. The scheduling changes support recovery. The remaining blocking defects still permit incorrect reports, repeated evidence and incorrect mathematical instruction.