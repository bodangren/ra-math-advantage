IM1: NOT APPROVED  
IM2: NOT APPROVED  
IM3: NOT APPROVED  
AP Precalculus: NOT APPROVED

## 1. Review of the 12 earlier findings

I reviewed commit `e29cbca651e15d19462f8602bdf1e2fc23a6dd10`. I compared the current implementation with review 3, the source objectives, and the earlier release at `da62dcca8`.

**Five findings are fixed. Six are partly fixed. One remains open.** I also found a new review scheduling defect that affects all four courses.

All file paths below are relative to `apps/math/`, unless stated otherwise. Skill numbers refer to positions in `curriculum/skill-links.json`.

| No. | Earlier finding | Decision | Independent evidence |
|---:|---|---|---|
| 1 | An addition error removes subtraction mastery | **FIXED** | IM2 Lesson 11.1 questions 3 and 4 now record skills 686 and 1088 separately. Only the combined IM3 objective 2e requires both. |
| 2 | AP check 940 gives incorrect matrix credit | **PARTLY FIXED** | All six parts of 940 now give no mastery credit. I verified all 12 attempts. Check 923 still gives credit for a different operation. |
| 3 | Growth and decay always receive the same result | **FIXED** | Skills 265 and 1125 now have separate objectives and separate question banks. |
| 4 | Completed exercises return | **PARTLY FIXED** | The exclusion list removes 1,554 forms. The original IM1 Lesson 3.4 exercise still returns. I found additional repeats in IM1, IM2 and IM3. |
| 5 | A student can exhaust all proof and review questions | **FIXED** | The teacher can record new paper evidence. My original exhaustion simulation recovered mastery with the new evidence. |
| 6 | History limits remove valid evidence | **PARTLY FIXED** | The 15,000-answer experiment now preserves mastery. The AP query still discards distinct attempts 13–24 of check 776. |
| 7 | Teacher review counts disagree with practice | **PARTLY FIXED** | The original count discrepancy is fixed. The new shared calculation can leave an objective at `review due` with zero available reviews. |
| 8 | Earlier objectives enter the class allocation | **FIXED** | I repeated the AP 3.2 experiment. Seven of twelve questions were current class work. Five were earlier work. |
| 9 | Incorrect prerequisite links | **PARTLY FIXED** | The named paths have substantially improved. I found unnecessary repair in AP 1120 and missing trigonometric knowledge in IM2 1062. |
| 10 | Lesson answers prove too much | **PARTLY FIXED** | The original IM1 4.6 and IM2 8.2 and 8.6 mappings are corrected. Other answers still establish skills that the questions do not test. |
| 11 | Changed questions retain earlier identities | **NOT FIXED** | The earlier release has no `skill_answers` table. It does have `im3_skill_attempts`. Several of those existing question identities now have different meanings in the graph. |
| 12 | Numerical results remain in the interface | **FIXED** | The named student, parent and teacher displays have changed. The activity submission interface still returns numerical checking data. I found no remaining individual grade display in the reviewed pages. |

## 2. Findings that block approval

### A. A missed review can stop future reviews of that skill

**Critical — BLOCKS all four courses**

**Files**

- `lib/mastery/next.ts:37,51–58,145,197–215`
- `lib/mastery/state.ts:48–57,98–142`
- `convex/mastery.ts:148–184,239`

I reproduced a dead end with the actual scheduling and reporting functions.

A student masters an objective. The student returns after a break and misses a review. The student then answers one new question on that skill correctly.

Three rules now conflict.

1. The objective can become proficient or mastered again.
2. The scheduler excludes the skill from review because one of its last two answers was incorrect.
3. The class repair calculation stops because the most recent answer was correct.

The student can no longer get the second correct answer that would end the repair.

I advanced the school date again. The objective became `review due`. The student completed the other available work.

| Course | Reproduced objective | Skill | Result |
|---|---|---:|---|
| IM1 | Parallel and perpendicular lines, Lesson 5.2 | 112 | Review due. No review of 112. |
| IM2 | Add polynomials | 686 | Review due. No review of 686. |
| IM3 | 6b, logarithmic graphs | 822 | Review due. No review of 822. |
| AP Precalculus | 3.2.A, unit circle | 885 | Review due. No review of 885. |

I also reproduced the AP failure by starting with an empty history and following the application's own question selections.

The student mastered 3.2.A with 12 answers. After the failed review and recovery, the report showed mastery with 17 answers. After another 100 days, the report showed `review due`. The teacher had zero available reviews. The student had no next question.

Unused questions remained.

**Smallest correction**

Use the same repair completion rule for current class skills and earlier skills. Keep a previously missed skill in repair until it has the required consecutive correct answers.

Do not remove it from both repair and review while a fresh question exists.

**Search**

For every objective, run this sequence with each required skill.

- Establish mastery.
- Advance the date.
- Miss one review.
- Answer the return question correctly.
- Complete the other work.
- Advance the date until review is due.

Check that the student can obtain another question or has a supported teacher recovery procedure.

### B. Earlier IM3 answers receive credit for changed skills

**Critical — BLOCKS IM1 and IM3**

**Files**

- `convex/mastery.ts:59–62,82–92`
- `convex/study.ts:672–713`
- `lib/practice/im3-skills.ts:646–664,1495–1538`
- `curriculum/skill-links.json`, skills 359, 360 and 810

The author's statement about the earlier Daily Practice table is correct for the release code I inspected.

That does not resolve the existing IM3 practice records.

I compared the question definitions at `da62dcca8` with the current definitions. The following older questions still exist. Their graph meanings have changed.

| Skill | What the older question tests | What the current graph requires |
|---:|---|---|
| 359 | Compare two supplied medians | Compare centers from box plots |
| 360 | Compare two supplied standard deviations | Compare spreads from box plots |
| 810 | Analyze the graph of an exponential function | Simplify expressions involving \(e\) |

For skill 359, the student compares 20 seconds and 25 seconds. The difference is 5 seconds. Neither box plot is present.

For skill 360, the student compares standard deviations of 2 grams and 5 grams. The first machine is more consistent. The difference is 3 grams.

Neither answer demonstrates how to read a box plot.

For skill 810, the earlier question gives

\[
f(x)=2e^{-2x}+1.
\]

The student finds \(f(0)=3\), the asymptote \(y=1\), decay, and the solution \(x=0\).

The new practice asks the student to simplify expressions such as

\[
\frac{(e^{3x+5})^2}{e^{x-2}}=e^{5x+12}.
\]

These operations require different knowledge.

I supplied the earlier answers through the existing IM3 attempt structure. I supplied correct Daily Practice answers for the other required skills.

| Report | Actual result |
|---|---|
| IM1 Analyze distributions | **Mastered — 12 answers** |
| IM3 5e | **Mastered — 12 answers** |

Both reports accepted the older questions as proof of the changed skills.

The current student skill practice page still offers these older questions. This defect can affect new students even if production has no historical attempts.

**Smallest correction**

Map each existing IM3 practice question to the operation it actually tests. Exclude the result when it does not demonstrate a current skill.

Preserve the original stored answers. Do not change their meaning by changing the graph title.

**Search**

Compare every entry in `im3SkillSets` with its current graph skill. Inspect all three forms and every graded field.

I found 12 entries whose titles differ from the current graph titles. A title difference is a reason to inspect the question. It does not establish an error by itself.

### C. AP check 923 can establish mastery without the required operation

**Critical — BLOCKS AP Precalculus**

**Files**

- `curriculum/precalc/check-part-skills.json:9–14`
- `lib/precalc/practice/identities-transfer.ts:124–173`
- `lib/mastery/lesson-evidence.ts:107–142`
- Skills 1024 and 1101

The correction to check 940 works. The same evidence problem remains in another check.

AP objective 3.12.A requires skills 1024 and 1101.

Skill 1024 requires the student to add or subtract trigonometric fractions with a Pythagorean identity.

For example, its first question requires this calculation.

\[
\frac3{1-\sin x}+\frac3{1+\sin x}
=\frac6{1-\sin^2x}
=6\sec^2x.
\]

AP check 923 gives skill 1024 credit for three different answers.

In attempt 1, the student must determine that

- \(5\sin\alpha=4\).
- \(1+\tan^2\alpha=\sec^2\alpha\).
- The original expression requires \(\cos\alpha\ne0\).

The student does not add or subtract any fractions.

I supplied ten correct answers for 1101 and two correct checks for 923 on a later school day.

The application reported **3.12.A mastered with 12 answers**. The student had never answered a question about combining trigonometric fractions.

I also found a similar concern in check 930. The two velocity components receive credit for skill 1035. They do not establish that the student can write both complete parametric equations.

**Smallest correction**

Remove the 1024 credit from check 923. Assign an existing identity skill only if the graded parts establish that skill.

Apply the same check to the segment coefficients in 930.

**Search**

For each AP check, compare the graded fields with the required operations of each credited skill. Give the student full credit on that group of fields and incorrect answers on the other fields.

Check whether that group independently establishes the skill.

### D. The AP history query loses twelve distinct questions

**High — BLOCKS AP Precalculus**

**Files**

- `convex/mastery.ts:49–58`
- `lib/mastery/lesson-evidence.ts:107–142`
- `lib/precalc/practice/transfer-questions.ts:99–111`
- `lib/precalc/practice/transfer-question.ts:44–47`

Check 776 has 24 distinct attempts. The mastery query reads only the first 12.

I verified the generated questions.

| Attempt | Question |
|---:|---|
| 1 | Given the zero \(-2-2i\), find its conjugate and multiplicity. |
| 13 | Identify the unmatched zero \(-4-3i\) and supply its missing conjugate. |

The first conjugate is \(-2+2i\). The second is \(-4+3i\).

The evidence function correctly distinguishes the two questions. The database query removes the second question before that function can process it.

I calculated objective 1.5.A with the other required skills and twelve correct checks. I then added an incorrect attempt 13.

| Evidence included | Result |
|---|---|
| Through attempt 12 | Mastered, 22 answers |
| Through attempt 13 | Not yet proficient, 23 answers |

The current query produces the first result. The complete evidence produces the second.

The earlier review accepted the identity correction. The new history query has removed its effect.

**Smallest correction**

Read through attempt 24 for check 776. Retain the existing question-type distinction and first-answer rule.

Use the existing `stepProgressLimit` information where appropriate. Avoid another independent definition of the cycle length.

### E. Daily Practice still repeats mathematical exercises

**High — BLOCKS IM1, IM2 and IM3**

**Files**

- `curriculum/im1/independent/module-3.json:242`
- `curriculum/im2/independent/module-10.json:274`
- `curriculum/repeated-questions.json`
- `convex/mastery.ts:204–211`
- `lib/mastery/questions.ts`
- Skills 37, 167, 209, 210, 671, 691 and 1086

The original IM1 failure remains.

Lesson 3.4 question 3 asks the student to solve

\[
2x-5=-x+7.
\]

The solution is \(x=4\). The two graphs intersect at \((4,3)\).

Daily Practice skill 37, form 0, gives the same equation and the same graphs. It also asks for the common height.

Form 0 is available. The lesson question has an empty skill name. The student can therefore receive the completed exercise again.

I found these additional examples.

| Skill | Available forms | Repeated mathematics |
|---:|---|---|
| 167 | 3 and 43 | Solve \(x+\frac15\geq\frac85\). The second form changes \(x\) to \(c\). Both give \(1.4\), a closed endpoint and right shading. |
| 209 | 8 and 12 | The open interval from −14 to 2. Both require center −6 and radius 8. Only the variable changes. |
| 210 | 17 and 33 | The exterior of the interval from 2 to 11. Both require center 6.5 and radius 4.5. |
| 671 | 0 and 48 | Simplify \(x^6y^{-7}/(x^4y^2)\). The second form changes the variables. Both give \(x^2/y^9\). |
| 691 | 0 and 58 | Expand \((2x-11)(4x+7)\). The second form changes \(x\) to \(m\). Both give coefficients 8, −30 and −77. |
| 1086 | Form 0 and IM2 10.5 question 3 | Simplify \(\sqrt[3]{250}=5\sqrt[3]2\). The practice question also includes a square root. |

Skill 691 contributes to IM2 multiplication and IM3 objective 2f.

The correction to the earlier IM2 and AP trigonometric example appears effective. I did not reproduce the original matching equation and interval in the replacement quadratic banks.

**Smallest correction**

Add the confirmed repeated forms to the existing exclusion list, or replace them with different numerical problems.

The comparison must include lesson questions with no mastery credit.

**Search**

Normalize variable names before comparing expressions. Preserve the coefficients, operators, signs, domains and requested results.

Compare individual mathematical tasks inside multipart questions. A different additional part does not make an earlier completed exercise new.

### F. Some independent questions still establish too much

**High — BLOCKS IM1**

**Files**

- `curriculum/im1/independent/module-13.json:138–154`
- `curriculum/im1/independent/module-14.json:328–352`
- Skills 486, 510, 511 and 1083
- `lib/mastery/lesson-evidence.ts:40–85`

The named questions from review 3 now have better mappings.

| Question | Current skill | Judgment |
|---|---:|---|
| IM1 4.6 checkpoint | 30 | Appropriate function evaluation |
| IM2 8.2 checkpoint | 17 | Appropriate equation solving |
| IM2 8.6 independent questions 1 and 2 | 30 | Appropriate function evaluation |

Other mismatches remain.

#### IM1 Lesson 14.6

Skill 511 requires a two-column proof that uses the Isosceles Triangle Theorem or its converse.

Independent question 3 asks for the conclusion from two congruent angles. Question 4 asks for the name of the theorem that gives congruent base angles.

Both record 511.

I supplied all four correct independent answers and eight correct answers for skill 510 on another day.

The application reported **Apply congruence theorems to isosceles and equilateral triangles — mastered, 12 answers**.

The student never completed a proof question for 511. Neither independent question establishes the sequence of statements and reasons that the skill requires.

This differs from the accepted limitation on grading written justifications. The Daily Practice questions already collect proof steps. The independent questions bypass those steps.

#### IM1 Lesson 13.3

Question 1 rotates \((-5,2)\) through 180° about the origin. The answer is \((5,-2)\).

It records 486. The graph now has a separate origin-rotation skill, 1083.

The 486 practice questions require rotation about a supplied center. I found no origin question among its available forms.

**Smallest correction**

Assign the origin question to 1083. Assign the theorem recognition questions to a suitable existing skill. If there is no suitable skill, remove their mastery credit.

**Search**

Find independent questions that credit a proof, construction or graphing skill for a single supplied fact or a single recognition choice. Compare the required steps with the current practice questions.

### G. Some prerequisite paths still misdirect students

**High — BLOCKS IM2 and AP Precalculus**

**File:** `curriculum/skill-links.json`

The author corrected much of the earlier graph.

| Earlier example | Current result |
|---|---|
| 489, glide reflection | Rotation 486 is no longer mandatory. |
| 740, graphical trigonometric verification | The dependency on solving a linear system has been removed. |
| 1054, triangle proof | The current proof uses SAS similarity. |
| 1057, tangent lengths | Length calculations moved to 1153, which requires 563. |
| 1062, basic trigonometric equations | Quadratic factoring moved to 1158. |
| 1016, natural logarithm equations | Combined logarithms and quadratic cases have separate skills. |
| 1036, implicit change | The earlier polynomial inequality path has been removed. |
| 1040, transformation matrices | Geometric recognition and rotation now have separate skills. |

I found two remaining problems.

#### IM2 skill 1062

Form 1 asks the student to solve

\[
2\cos\theta+1=0,\qquad -180^\circ\leq\theta<180^\circ.
\]

The solutions are \(-120^\circ\) and \(120^\circ\).

The graph requires 567, 568 and 17. These cover special right triangles, acute-angle ratios and linear equations.

None of those paths establishes how to find both angles when cosine is negative.

I simulated a miss. The application checked 567, 568 and 17, then returned to 1062.

A student who can solve the algebra but cannot determine the quadrants receives no targeted repair for that difficulty.

**Smallest correction**

Connect the target to the required reference-angle and quadrant operation. Place that operation where IM2 students can learn and practice it.

#### AP skill 1120

The first form supplies

\[
\cos\theta=\frac{15}{17},\qquad
\sin\theta=-\frac8{17}.
\]

The student must construct the rotation matrix and transform \((2,1)\).

The matrix is

\[
\begin{pmatrix}
15/17&8/17\\
-8/17&15/17
\end{pmatrix}.
\]

The image is \((38/17,-1/17)\).

The student does not need to calculate trigonometric ratios from a terminal ray. The question supplies both ratios.

All 60 forms supply the sine and cosine. Nevertheless, the graph requires 891.

After a simulated miss, the application checked 990 and then 891. The second check required a radius calculation and three trigonometric ratios.

**Smallest correction**

Remove the mandatory 891 dependency from 1120. Retain the matrix operation. Require knowledge of the rotation rule itself if a separate suitable skill exists.

**Search**

Compare the information supplied in each question with the information that the prerequisite asks the student to calculate. Remove mandatory calculations that every form supplies.

Also check for required operations that no prerequisite path reaches.

## 3. Other findings and known limits

### H. Complete history reads still have a transaction limit

**Medium — DOES NOT BLOCK the initial release by itself**

**Files:** `convex/mastery.ts:43–94`, `convex/studentData.ts:11–15,60–67`

The arbitrary 15,000-answer cutoff is gone.

I supplied 12 successful answers to skill 890 and then 15,000 answers to other skills. Objective 3.1.B retained its 12 answers and mastery.

The current implementation reads the complete Daily Practice history in one transaction. It also reads the other evidence sources.

The repository documents a 32,000-row transaction read limit. The available Daily Practice bank contains 70,086 forms. The question count therefore does not guarantee that the complete history fits one transaction.

This is unlikely to affect an ordinary new class immediately. It remains a long-term reliability risk for a graph intended to span several courses.

**Smallest correction**

Measure the largest supported student history. Use bounded reads when the combined history can exceed the transaction limit. Preserve all valid evidence.

### I. Numerical checking data remains in some interfaces and exports

**Medium — DOES NOT BLOCK**

**Files**

- `app/api/activities/submissions/route.ts:352–371`
- `lib/practice/outcome.ts`
- `convex/studentData.ts:70–115`
- `components/teacher/efficacy/EfficacyView.tsx:60–90`

The activity submission route still returns `score` and `maxScore`.

The reviewed pages use these values to produce the three permitted result descriptions.

The account export preserves stored assessment fields. These include numerical values from submissions and practice tests. I consider a private account data export different from a student achievement report.

The efficacy component contains cohort accuracy and review percentages. I did not establish an active individual student grade display from that component.

I checked the earlier named displays.

| Location | Result |
|---|---|
| Speed Round | No Final Score display found |
| Parent portal | Earlier correct-answer totals removed |
| AP dashboard and transfer practice | Step descriptions replace the earlier numerical result |
| Teacher objective groups | Proficient and review due have separate labels |
| Practice-test completion route | No returned numerical test grade found |
| Daily Practice route | Returns answer checks and feedback |

**Smallest correction**

When the submission interface next changes, return the permitted result text directly where numerical checking data is unnecessary.

Keep private account exports complete.

### J. Some questions have no mastery credit

**Low — DOES NOT BLOCK**

I counted the current mappings.

| Source | Questions | Without a usable skill |
|---|---:|---:|
| IM1 independent work | 372 | 23 |
| IM2 independent work | 384 | 34 |
| IM1 checkpoints | 93 | 11 |
| IM2 checkpoints | 96 | 14 |
| IM3 exercises | 473 | 4 |

The excluded questions are more numerous than the description suggests.

Exclusion is appropriate when an answer does not independently demonstrate a skill. The exclusion must not allow the student to receive the same exercise again in Daily Practice.

### K. Skills without report objectives

**Low — DOES NOT BLOCK**

I counted **285 skills without a reported objective**.

A progressive graph needs supporting skills. A prerequisite does not require a separate report entry.

The teacher should continue to check that the required operations of each reported objective remain in the evidence calculation.

### L. Drawings and written explanations

**DOES NOT BLOCK, subject to teacher assessment**

The application can check coordinates, features, conclusions and selected proof steps.

It cannot establish the quality of every drawing or written justification.

I accept this limitation when the teacher assesses that work separately. The application must still check the mathematical operations that its mastery calculation claims to measure.

### M. Teacher graph inspection and classroom trials

**DOES NOT BLOCK**

A complete teacher inspection of all graph links and a real classroom timing trial can follow a corrected release.

Neither is a reason to accept the verified reporting defects.

## 4. Independent verification

### Objective coverage

I compared the graph with `measure/course-objectives.md` and the upstream objective coverage CSV.

| Course | Source entries | Report objectives | Result |
|---|---:|---:|---|
| IM1 | 145 | 145 | All normalized source names present |
| IM2 | 130 | 128 | Count agrees with the two topic-label exclusions |
| IM3 | 105 | 105 | All source codes present |
| AP Precalculus | 90 | 90 | All source codes present |
| **Total** | **470** | **468** | Correct total |

I found spelling corrections and rewritten objective names in IM2. I did not establish another missing objective.

The correct objective count does not establish correct mastery evidence.

### Graph review

I inspected the titles, lessons, objective assignments and incoming dependencies of **179 skills**. This included all 125 new skills, 1069–1193.

I also traced earlier dependencies for selected problem paths.

| Group | Skills inspected |
|---|---|
| IM1 | 0, 1, 2, 7, 14, 17, 30, 36, 37, 42, 74, 75, 112, 113, 233, 265, 486, 489 |
| IM2 | 554, 555, 563, 686, 709, 710, 718, 734, 740, 1054, 1057, 1062 |
| IM3 and shared mathematics | 808, 809, 811, 814, 825, 826, 827, 832, 873, 885, 890, 891, 896, 914, 1016, 1020 |
| AP Precalculus | 965, 978, 990, 991, 1021, 1036, 1040, 1041 |
| New skills | All skills from 1069 through 1193 |

I also searched the complete graph for prerequisites placed after the target lesson.

I found four such links involving IM1 skill 234. They are alternative methods for solving systems. The graph also allows the earlier graphical method. I do not classify those alternatives as a blocker.

### Question-bank review

I generated the available forms from all 59 question files.

| Check | Result |
|---|---:|
| Skills | 1,194 |
| Forms before exclusions | 71,640 |
| Excluded forms | 1,554 |
| Available forms | 70,086 |
| Smallest remaining bank | 24 |
| Identical complete public questions | 0 |
| Available generated keys rejected by the application checker | 0 |

The last two results do not establish mathematical correctness or exercise uniqueness. The repeated exercises in finding E passed both checks.

I independently checked **110 skills with two available seeds each**, including **66 new skills**.

I used forms 0 and 9 where available. The exceptions were 113 with forms 0 and 12, 718, 1062, 1080 and 1084 with forms 1 and 9, and 1098 with forms 0 and 10.

The sample included numerical expressions, linear equations, geometry, polynomial operations, logarithms, trigonometry, matrices, transformations, modeling and rational equations.

| Sample | Skill IDs |
|---|---|
| Earlier skills | 0, 1, 2, 7, 14, 17, 30, 37, 112, 113, 233, 265, 486, 489, 554, 555, 563, 686, 709, 710, 718, 734, 740, 808, 809, 825, 826, 827, 832, 885, 891, 914, 978, 990, 991, 1016, 1020, 1021, 1036, 1040, 1041, 1054, 1057, 1062 |
| New skills | 1069–1080, 1082–1100, 1103–1107, 1109, 1111, 1112, 1114, 1116, 1119–1121, 1125, 1127–1130, 1132, 1136, 1139, 1140, 1142, 1144, 1149, 1150, 1153, 1158, 1160–1163, 1175, 1187, 1188 |

**I found no confirmed incorrect mathematical answer key in this sample.**

Some independent calculations follow.

| Skill and form | Independent result | Key |
|---|---|---|
| 486, 9 | A 270° clockwise rotation of \((4,6)\) about \((2,-3)\) gives \((-7,-1)\). | Correct |
| 718, 9 | \(4x^2-4x-15=0\) has discriminant 256 and roots \(-1.5,2.5\). | Correct |
| 991, 0 | The composition matrix has rows \((4,-6)\) and \((18,-22)\). | Correct |
| 1072, 9 | Candidates −4 and −2. Only −2 has valid logarithm arguments. | Correct |
| 1074, 0 | \(6\ln2/\ln3.5=3.3197685\). | Correct |
| 1084, 9 | Diameter endpoints give center \((-6,0)\), radius 26 and squared radius 676. | Correct |
| 1088, 0 | Subtraction gives \(-5n^3+12n^2-2\). | Correct |
| 1089, 0 | Expansion gives \(32x^3-96x^2-398x-231\). | Correct |
| 1097, 9 | \(90-(x+3)^2=46\) gives \(x=-3\pm2\sqrt{11}\). | Correct |
| 1103, 9 | \(\sqrt[3]{81}/\sqrt[3]4=3\sqrt[3]6/2\). | Correct |
| 1112, 9 | Substitution gives \(27y-84=24\), so \(x=-1,y=4\). | Correct |
| 1121, 9 | Successive first-state values are 3,000, 2,500 and 2,250. | Correct |
| 1150, 0 | The Law of Sines gives approximately 50.6°, 54.4° and 12.6 m. | Correct |
| 1153, 9 | The tangent length is \(\sqrt{26^2-24^2}=10\). | Correct |
| 1158, 0 | \(2\cos^2\theta+\cos\theta-1=0\) gives 60°, 180° and 300°. | Correct |
| 1163, 0 | \(\sqrt{-12}\sqrt{-10}=-2\sqrt{30}\). | Correct |
| 1175, 0 | Squaring gives candidates −2 and 1. Only 1 is valid. | Correct |
| 1187, 9 | The valid solution is \(-e^{4.5}/\sqrt{20}\approx-20.1284\). | Correct |
| 1188, 0 | Candidates −4 and 3. The denominator excludes 3. | Correct |

### AP check review

I generated all **1,344 scheduled attempts** for the 112 AP checks at attempts 1–12. I examined the resulting skill assignments. I separately examined the second cycle of check 776.

The attempt-dependent mappings operate as follows.

| Check | Recorded skills | Result |
|---:|---|---|
| 921 | 969 and 1023 | Type changes recognized |
| 925 | 1079 and 972 | Type changes recognized |
| 933 | 981 and 1117 | Type changes recognized |
| 940 | None | Earlier false credit removed |
| 776 | 790 | Distinct later questions lost by the history query |

I did not independently solve every field of all 1,344 AP attempts. My mathematical verification of the AP checks was selective.

### Student simulations

I used the actual graph, evidence, state, question-selection and reporting functions. I supplied student records through an in-memory database substitute. I supplied the assigned lesson lists directly.

The simulated school dates started on 4 January 2027.

| Student | Observed result | Judgment |
|---|---|---|
| Strong IM1 student | All three initial objectives reached mastery with 12 answers each after three school days. | Correct |
| Strong IM2 student | The first objective reached proficiency with 12 answers on one day. A later review established mastery. | Correct |
| Strong IM3 late joiner | Objectives 6a and 6b reached mastery with 12 answers each across two days. | Correct |
| Strong AP late joiner | Objectives 3.1.A and 3.1.B reached mastery after three days. | Correct |
| IM3 student with large gaps | After 24 initial misses, the student reached mastery of all ten Module 6 objectives on simulated day 17, with 204 answers. | Progress possible |
| AP student with large gaps | After 24 initial misses, the student reached mastery of both Lesson 3.1 objectives on simulated day 6, with 61 answers. | Progress possible |
| Repeated uncertainty | Empty answers recorded incorrect results. The second day started with another class attempt. | Acceptable |
| Student in two courses | After eight AP answers, IM3 reported zero Daily Practice answers today and no last-answer date. | Correct |
| Student returning after a break | A failed review followed by one correct return could prevent all further reviews of that skill. | **Failed** |
| Student with exhausted questions | The teacher could restore mastery through paper evidence. | Correct |
| Student with 15,000 later answers | Earlier mastery remained available. | Correct |
| AP student with a distinct thirteenth check | The mastery query discarded the answer. | **Failed** |

For the exhaustion experiment, I repeated the earlier history of 56 errors followed by four correct answers on each of IM1 skills 0 and 1.

The teacher report identified both exhausted skills. I then supplied new correct paper results using the application's paper-result representation.

Skill 0 recovered at 83 total answers. Skill 1 recovered at 84.

That is a substantial amount of teacher work. It is nevertheless a functioning recovery procedure.

### Data export and deletion

**DOES NOT BLOCK under the reviewed conditions**

I inspected `convex/studentData.ts`.

- The student table list includes `skill_answers` and `im3_skill_attempts`.
- Export supports additional pages for large tables.
- Deletion supports repeated calls.
- The roster lookup examines former imports.
- The export removes credentials and other sensitive fields.
- Paper evidence uses the same student answer table and therefore follows the existing export and deletion paths.

I did not execute deletion or export against real student records.

### Verification limits

This review was local and read-only.

I did not edit files, install dependencies, commit, push or contact outside services.

I did not inspect production records, run a deployed Convex server or conduct browser sessions with real student, parent and teacher accounts.

I used an in-memory substitute for database access and class assignments. I inspected the actual persistence and authorization code separately. The calculations establish the identified application behavior. They do not certify deployment configuration or production transaction capacity.

## 5. Exact conditions for approval

### Conditions for all four courses

1. Correct the review dead end in finding A.
2. Test a missed review followed by one correct answer for every required skill of each objective.
3. Confirm that a student with a due review can receive the required question or use the supported teacher recovery procedure.
4. Preserve the existing later-school-day requirement.
5. Preserve completed exercise identities across lesson work, Daily Practice and earlier course evidence.
6. Repeat the student simulations after the corrections.

### IM1 — NOT APPROVED

In addition to the common conditions:

- Correct the repeated Lesson 3.4 exercise and the repeated number-line exercises.
- Prevent earlier IM3 median and standard deviation questions from establishing box-plot skills.
- Correct the Lesson 13.3 and 14.6 evidence assignments.
- Confirm that the proof requirement cannot be satisfied entirely through theorem recognition.
- Preserve all 145 objective reports.

### IM2 — NOT APPROVED

In addition to the common conditions:

- Remove the confirmed repetitions in skills 671, 691 and 1086.
- Supply the required quadrant and reference-angle repair for 1062.
- Verify the complete trigonometric equation progression after that correction.
- Preserve separate addition and subtraction evidence.
- Preserve the 128 objective reports and the two topic-label exclusions.

### IM3 — NOT APPROVED

In addition to the common conditions:

- Correct the mapping of earlier IM3 practice questions, including skill 810.
- Remove the repeated polynomial exercise in shared skill 691.
- Verify that existing IM3 attempts retain their original mathematical meaning.
- Repeat the complete Module 6 simulation with incorrect reviews and long breaks.
- Preserve all 105 lesson objectives.

### AP Precalculus — NOT APPROVED

In addition to the common conditions:

- Correct the unsupported credit from check 923.
- Recheck the segment evidence in 930 and the other split checks.
- Preserve all 24 distinct attempts of 776.
- Remove the unnecessary terminal-ray calculation from the repair path for 1120.
- Repeat Unit 3 practice with missed reviews, earlier-course gaps and concurrent IM3 enrollment.
- Preserve all 90 AP objective codes.

**I would not authorize the 4 January 2027 release for mastery reporting.**

The question bank and the recovery procedure have improved. The complete Module 6 simulation also demonstrates that a student with large gaps can progress.

The remaining false mastery reports and the review dead end are sufficient to withhold approval.