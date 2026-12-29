IM1: NOT APPROVED  
IM2: NOT APPROVED  
IM3: NOT APPROVED  
AP Precalculus: NOT APPROVED

## 1. Findings from review 5

| No. | Earlier finding | Decision | Independent evidence | Severity |
|---|---|---|---|---|
| 1 | AP check 968 gives unsupported matrix credit | **FIXED** | All 12 attempts give zero mastery results. The scalar calculation cannot establish 4.14.B. | DOES NOT BLOCK |
| 2 | Skill 670 rejects an equivalent fraction | **FIXED** | All 15 affected forms now require relatively prime positive integers. Form 7 has the unique coefficient pair 3 and 8. | DOES NOT BLOCK |
| 3 | Daily Practice repeats completed exercises | **PARTLY FIXED** | All six examples from review 5 are excluded. I found additional repetitions within skills and between courses. | **BLOCKS** |
| 4 | Five IM2 report objectives have no source entry | **FIXED** | The report contains 123 objectives. All match the source after spelling and punctuation corrections. | DOES NOT BLOCK |
| 5 | Incorrect prerequisites for 1194 and 1197 | **FIXED** | Skill 1194 requires 567 and 568. Skill 1197 requires 290. Neither retains the disputed link. | DOES NOT BLOCK |
| 6 | Some objectives require a later lesson | **NOT FIXED** | I reproduced all four earlier examples. The reports correctly withhold mastery. | DOES NOT BLOCK |
| 7 | Numerical checking data remains in interfaces and exports | **NOT FIXED** | The activity submission route still returns `score` and `maxScore`. The private export retains numerical records. | DOES NOT BLOCK |
| 8 | Full history reads have a transaction limit | **NOT FIXED** | `studentResults` still collects the complete relevant history in one transaction. | DOES NOT BLOCK for the planned classes |

I reviewed commit `069784603`. I used the current source and curriculum data. I inspected the changes since `ac0cf9c7b`.

I did not edit files, run the author's simulations, install software, commit, push, or contact outside services.

The scheduling corrections passed my independent checks. The remaining approval problems concern repeated evidence, an unsupported objective assignment, and incorrect instructional mathematics.

All paths below are relative to `apps/math/`, except where specified. Form numbers start at zero.

## 2. Findings that block approval

### 1. Completed binomial expansions return under another skill

**High — BLOCKS IM2, IM3 and AP Precalculus**

**Files and skills**

- `lib/practice/skill-questions/b53.ts:1270`
- Skills 781 and 1090
- `lib/mastery/state.ts:37–46`
- `convex/mastery.ts:206–213`
- `curriculum/repeated-questions.json`

#### What happens

An IM2 student expands a cube of a binomial. The student can receive the same expansion again in IM3 or AP Precalculus.

The system counts the second answer as fresh evidence. The variable name and the requested method change. The coefficients that the student must supply stay the same.

#### Evidence

I found three available pairs.

| IM2 skill 1090 | IM3 and AP skill 781 | Expansion | Required coefficients |
|---:|---:|---|---|
| Form 59 | Form 3 | \((5x+3)^3\) | 125, 225, 135, 27 |
| Form 51 | Form 6 | \((4x+1)^3\) | 64, 48, 12, 1 |
| Form 31 | Form 27 | \((5x-2)^3\) | 125, −150, 60, −8 |

For example,

\[
(5x+3)^3
=125x^3+225x^2+135x+27.
\]

IM2 asks the student to start with the square of a binomial. IM3 asks the student to use the Binomial Theorem.

Both questions accept the four coefficients. Neither question checks the intermediate calculation.

I submitted `125, 225, 135, 27` to the checker for skill 781, form 3. All four fields passed.

The previously completed exercise does not exclude this form. The selection code compares the skill identifier and the question identifier together.

I supplied a history with completed IM2 expansions. I then used the first 12 available forms of 781.

The report gave these results.

| Objective | Report | Previously completed expansions among the 12 |
|---|---|---:|
| IM3 2i | Mastered | 2 |
| AP 1.11.C | Mastered | 2 |

Skill 781 is the only required skill for both objectives.

After I removed the two repeated results, each objective had only ten fresh results. The evidence requirement was no longer met.

Accelerated placement does not remove this problem. A student can complete the earlier exercise during prerequisite practice.

#### Smallest correction

Replace one exercise in each pair. Alternatively, exclude one member of each pair from Daily Practice.

Keep the different instructional methods. If both versions must count, require distinct mathematical work in their checked fields.

#### Search for similar failures

Compare exercises across skill identifiers and courses.

1. Replace variable names with consistent symbols.
2. Extract the polynomial, equation, system or numerical data.
3. Compare the mathematical operation and required answers.
4. Inspect pairs that differ only in the requested method.
5. Replay a history that contains the earlier exercise.

The current exclusion process concentrates on forms within one skill. It misses this class of repetitions.

---

### 2. IM1 repeats complete geometry proofs after changing point names

**High — BLOCKS IM1**

**Skills 500 and 505**

**Files**

- `curriculum/repeated-questions.json`
- `lib/mastery/questions.ts:12–20`
- `convex/mastery.ts:206–213`

#### Skill 505, forms 15 and 55

Both forms give two overlapping triangles. They share one side. The two other pairs of sides are congruent.

| Property | Form 15 | Form 55 |
|---|---|---|
| Triangles | UVW and XWV | ABC and DCB |
| Shared side | VW | BC |
| First given | UV ≅ XW | AB ≅ DC |
| Second given | UW ≅ XV | AC ≅ DB |
| Missing statement | VW ≅ WV | BC ≅ CB |
| Missing reason | SSS Congruence Postulate | SSS Congruence Postulate |

The substitution \(U=A,\ V=B,\ W=C,\ X=D\) changes the first exercise into the second exercise.

The proof has the same structure. The same two entries are missing.

Both forms remain available.

I supplied a history that contained every available earlier form. The application's `newForms` calculation selected form 55.

#### Skill 505, forms 7 and 47

These forms also give the same proof.

Each requires the student to use the following facts.

1. The two segments at the ends of a line are congruent.
2. The middle segment is congruent to itself.
3. Segment addition gives the third pair of congruent sides.
4. The side-side-side postulate proves triangle congruence.

Both forms use a two-column proof. Only the point names change.

#### Skill 500, forms 15 and 30

Both questions give three matching angles. Both require the congruence statement and two corresponding sides.

A consistent change of the six point names makes the complete questions and their keys identical.

The selector retained form 30 after the earlier forms.

#### Effect

A student can receive credit for a proof that the student has completed. These results contribute to the IM1 objectives for corresponding parts and side-side-side congruence.

#### Smallest correction

Exclude the later forms. Replace them if the bank needs additional proof questions.

#### Search for similar failures

Assign each new geometric point a standard label in the order of its first occurrence. Apply the same substitution to the prompt, field labels and answers.

Compare the resulting proofs.

Do not discard the distinction between a given statement and a statement that the student must prove.

---

### 3. IM2 can use rectangle questions to complete a rhombus objective

**High — BLOCKS IM2**

**Files and skills**

- `lib/practice/skill-questions/b45.ts:235`
- `curriculum/skill-links.json`, skill 1146
- `lib/mastery/state.ts:90–145`
- IM2 Lesson 2.5
- Objective *Solve problems using the properties of rhombi*

#### What happens

The report requires skills 543, 544, 1051 and 1146 for this objective.

The first two available questions of skill 1146 require no property of a rhombus.

#### Evidence

**Form 0**

WXYZ is a parallelogram.

- Its diagonals are congruent.
- One interior angle is a right angle.

Either fact proves that the parallelogram is a rectangle.

The three accepted answers are:

- Rectangle
- Rectangle
- Rectangle

**Form 1**

EFGH is a parallelogram.

- Its diagonals bisect each other.
- Its diagonals are congruent.

The first fact holds for every parallelogram. The second establishes a rectangle.

The accepted answers are:

- No more than a parallelogram
- Rectangle
- Rectangle

The keys are correct. The objective assignment is the problem.

I found ten available forms whose accepted classifications contain neither a rhombus nor a square.

```text
0, 1, 2, 5, 8, 11, 12, 18, 19, 22
```

I constructed a history with correct results on different school days.

| Skill | Correct results |
|---:|---:|
| 543 | 4 |
| 544 | 3 |
| 1051 | 3 |
| 1146 | 0 |

I added the first two available forms of 1146.

| History | Report |
|---|---|
| Ten results | Not enough evidence |
| Add rectangle form 0 | Not enough evidence |
| Add rectangle form 1 | **Mastered** |

The student has demonstrated some rhombus knowledge through the other skills. The two final results supply no additional rhombus evidence.

The report requires evidence from 1146. The first two answers can meet that requirement without testing the relevant operation.

#### Smallest correction

Remove 1146 from this objective unless its credited forms require a rhombus property.

The skill can remain available for general quadrilateral classification.

Another option is to replace the unrelated forms with questions that require the student to distinguish a rhombus from a rectangle or establish a rhombus property.

#### Search for similar failures

For each objective, examine the first two available forms of every required skill.

Find the easiest complete solution. Determine whether the student must use the operation named in the objective.

Repeat this for each distinct question type in the generator.

---

### 4. An IM3 worked example teaches an incorrect simplification

**High — BLOCKS IM3**

**File**

`convex/seed/seed_lesson_7_1.ts:251–266`

Lesson 7.1, Worked Example 3.

#### What happens

The student sees a denominator lose one factor of \(y\). The following step gives a final answer that does not follow from the displayed intermediate expression.

#### Stored problem

\[
\frac{3x}{8y}\cdot\frac{12x^2y}{9xy^3}.
\]

The correct product is

\[
\frac{36x^3y}{72xy^4}.
\]

The stored intermediate expression is

\[
\frac{36x^3y}{72xy^3}.
\]

The source then gives

\[
\frac{x^2}{2y^3}.
\]

That final answer is correct for the original problem. It is incorrect for the displayed intermediate expression.

The explanation also says that \(y/y^3=1/y^2\). This is the correct cancellation for the wrong intermediate expression.

#### Independent numerical check

Use \(x=2\) and \(y=2\).

| Expression | Value |
|---|---:|
| Original product | \(1/4\) |
| Displayed intermediate expression | \(1/2\) |
| Final expression | \(1/4\) |

The student receives an incorrect demonstration of exponent multiplication and cancellation.

This error comes from the stored lesson. The new notation renderer preserves it.

#### Smallest correction

Change `72x y^3` to `72x y^4`.

Change the explanation to show that \(y/y^4=1/y^3\).

#### Search for similar failures

Evaluate consecutive algebraic steps at several valid substitutions. Check both sides of each equality.

Exclude values outside the original domain.

Apply this check to rational expressions, radicals, powers and logarithms.

## 3. Additional findings

### 5. Two IM1 histogram exercises require identical calculations

**Medium — BLOCKS IM1 under the no-repeat rule**

**Skill 358, forms 0 and 54**

Both questions give these frequencies.

\[
3,\ 6,\ 14,\ 6,\ 3
\]

The first question concerns waiting times. The second concerns box masses. The interval boundaries also change.

Neither the context nor the boundaries affect any requested answer.

| Required answer | Both forms |
|---|---|
| Total in the two lowest intervals | 9 |
| Total in the two highest intervals | 9 |
| Distribution shape | Approximately symmetric |
| Measures | Mean and standard deviation |

I supplied a history through the earlier available forms. The selector retained form 54.

**Smallest correction:** Change the frequencies or exclude form 54.

**Search:** Compare histogram frequency vectors and requested calculations separately from interval labels and context.

I also examined skill 135. Several forms reuse the same residual plot. Their fitted equations and missing data points change. These require different numerical calculations. I did not classify those pairs as confirmed repetitions.

---

### 6. Some proof questions establish a supporting fact without testing the reported postulate

**Medium — DOES NOT BLOCK separately**

**Skill 505, form 25**

The question supplies a complete side-side-side proof. One reason is incorrect.

The incorrect line uses the Third Angles Theorem to justify \(KM\cong KM\).

A student can supply both required answers by identifying step 4 and selecting the Reflexive Property of Congruence.

The question already gives the correct final postulate.

This result supplies weaker evidence of the side-side-side postulate than a question that asks the student to select or establish it.

The objective also requires skill 1137. I did not establish that this particular weakness alone produces a false mastery report.

**Smallest correction:** Require the student to identify the final congruence postulate as an additional field, or exclude this question from mastery evidence.

Search the proof generators for error-identification questions that already supply the operation named in the objective.

---

### 7. Some prerequisite links require a broader operation than the target

**Low — DOES NOT BLOCK**

**Skills 431 and 21**

Skill 431 asks the student to recover a missing coordinate from a known distance.

One available question gives \(A=(-7,1)\), \(AB=5\), and \(x_B=-4\).

The calculation is

\[
9+(y-1)^2=25,
\]

so

\[
y=1\pm4.
\]

The two answers are −3 and 5.

The graph requires skill 21. That skill also tests absolute-value equations with no solution.

The target uses the two possible signs of a square root. It does not require the complete classification of absolute-value equations.

An absolute-value method is reasonable. The link can still lead to unnecessary work.

**Smallest correction:** Review whether the existing square-root or missing-coordinate operation gives a closer prerequisite.

I found no evidence that this path prevents progress.

---

### 8. Reports can leave students waiting without identifying the required lesson

**Low — DOES NOT BLOCK**

**Files**

- `lib/mastery/graph.ts:49–83`
- `convex/mastery.ts:140–205`

I assigned the earlier lessons separately. I supplied correct results for eight simulated school days.

| Lesson | Objective | Results | Missing skill |
|---|---|---:|---|
| IM1 3.4 | Use graphs to solve equations | 12 | 41 |
| IM2 11.3 | Multiply binomials | 12 | 694 |
| IM2 11.3 | Multiply polynomials | 12 | 1090 |
| IM3 6.2 | 6c | 14 | 1016 and 1187 |

The report correctly says `not enough evidence`.

For example, skills 1016 and 1187 belong to IM3 6.4. The student cannot finish the complete objective during 6.2 alone.

**Smallest correction:** Identify the later lesson that supplies the missing evidence. Keep the evidence requirement.

---

### 9. Numerical checking data remains available through the activity interface

**Medium — DOES NOT BLOCK**

**Files**

- `app/api/activities/submissions/route.ts:352–371`
- `app/api/practice/daily/route.ts`
- `lib/practice/outcome.ts`
- `convex/studentData.ts:70–125`

The activity submission interface still returns `score` and `maxScore`.

The private account export retains the underlying assessment records.

The reviewed student, parent and teacher displays use the permitted result descriptions.

- Correct
- Partly correct
- Not correct yet

The AP teacher control uses numerical values internally. Its displayed choices use the permitted descriptions.

I found no displayed numerical grade or percentage of correct answers in the reviewed pages.

**Smallest correction:** Return the result description directly where the client does not need the numerical checking data. Keep the private export complete.

---

### 10. Complete history reads still have a transaction capacity limit

**Medium — DOES NOT BLOCK for the January classes**

**File**

`convex/mastery.ts:48–90`

The system loads Daily Practice answers, AP checks, earlier IM3 attempts and independent lesson submissions.

It collects the applicable records in one transaction.

The correction to the earlier history cutoff remains in place. My simulations did not lose earlier evidence.

The repository documents a 32,000-row transaction limit. A sufficiently large student history could exceed that limit.

The current bank contains 65,977 available Daily Practice exercises across the four courses. A student would need substantial continued practice to approach the transaction limit.

**Smallest correction:** Calculate the expected maximum history for a complete student enrollment. Test that history before the first large cohort approaches the limit.

## 4. Independent verification

### Objective coverage

I compared the report assignments with the specified source files.

| Course | Source objectives | Report objectives | Result |
|---|---:|---:|---|
| IM1 | 145 | 145 | All names matched |
| IM2 | 123 | 123 | All names matched after spelling corrections |
| IM3 | 105 | 105 | All goal codes matched |
| AP Precalculus | 90 | 90 | All AP codes matched |
| **Total** | **463** | **463** | Complete identifier coverage |

For IM2, I excluded the seven rows with the review decision `topic label`.

Ten remaining names required spelling corrections. I compared those names separately. The corrections did not change their mathematical meaning.

The five unsupported entries from review 5 are gone.

Complete identifier coverage does not establish that every linked question proves the objective. Finding 3 demonstrates this distinction.

### Graph

I checked the complete graph structure.

| Check | Result |
|---|---:|
| Skills | 1,200 |
| Distinct skill identifiers | 1,200 |
| Prerequisite links | 2,065 |
| Cycles found | 0 |
| Objective assignments with a lesson absent from the skill's lesson list | 0 |
| Skills without a reported objective | 292 |
| Objective and required-skill pairs | 971 |

I examined the mathematical content, lesson placement, objective assignment and immediate prerequisites of **more than 90 skills**.

The sample included 54 skill numbers that I did not find in the text of reviews 1–5.

Representative samples follow.

| Area | Skill identifiers |
|---|---|
| IM1 equations and inequalities | 21, 95, 156, 172, 182, 213, 216, 218, 251, 996, 1026 |
| IM1 geometry and measurement | 431, 432, 433, 434, 439, 446, 447, 456, 500, 505 |
| IM1 statistics and functions | 135, 261, 358 |
| IM2 geometry | 515, 519, 522, 527, 528, 535, 544, 564, 565, 576, 607, 1141, 1145, 1146 |
| IM2 algebra and trigonometry | 668, 670, 677, 678, 680, 688, 692, 694, 699, 700, 880, 1194 |
| IM3 complex numbers and polynomials | 760, 762, 770, 771, 783, 786, 999, 1003, 1162, 1165 |
| IM3 powers and logarithms | 818, 826, 1015, 1016, 1172, 1176, 1187 |
| IM3 rational functions and trigonometry | 845, 846, 849, 852, 860, 1115 |
| AP Units 1 and 2 | 917, 920, 923, 929, 930, 935, 936, 946, 951, 956, 959, 962, 964, 1066, 1197 |
| AP Units 3 and 4 | 968, 969, 970, 972, 974, 975, 980, 982, 985, 987, 989, 990, 993, 1121 |

I found no structural separation between the four courses. The application uses one graph.

I did not find a new prerequisite path that independently justifies withholding approval. The evidence assignments remain the larger problem.

### Daily Practice question bank

I generated all available forms from the question generators.

| Check | Result |
|---|---:|
| Possible skill and form pairs | 72,000 |
| Excluded forms | 6,023 |
| Available forms | 65,977 |
| Minimum available forms for one skill | 24 |
| Maximum fields in one generated question | 6 |

I independently reviewed **106 skills with at least two available seeds each**. I also examined additional forms for the earlier findings and the new findings.

The two-seed sample included the changed generators.

```text
7, 14, 17, 21, 22, 29, 30, 52, 68, 95, 107, 156,
159, 172, 174, 175, 176, 182, 187, 213, 216, 218,
225, 249, 251, 261, 303, 305, 431, 432, 433, 434,
436, 439, 446, 447, 456, 515, 519, 522, 527, 528,
535, 544, 563, 564, 565, 576, 598, 607, 664, 666,
667, 668, 669, 670, 676, 677, 678, 679, 680, 682,
688, 691, 692, 694, 699, 700, 715, 720, 756, 760,
762, 770, 771, 783, 786, 808, 809, 815, 818, 826,
845, 846, 849, 852, 860, 880, 928, 995, 996, 999,
1003, 1015, 1025, 1026, 1066, 1089, 1115, 1141,
1145, 1146, 1160, 1162, 1165, 1172, 1176
```

I compared the mathematical solutions with the generated fields. I examined field labels where the prompt alone did not specify the requested value.

#### Selected calculations

| Skill and form | Independent result | Key |
|---|---|---|
| 431, form 0 | \(y=1\pm4=-3,5\) | Correct |
| 515, form 1 | \(x=6,\ y=2(6)-8=4\) | Correct |
| 522, form 1 | Centroid \((16/3,0)\) | Correct |
| 564, form 1 | Midpoint \((65,31.5,24)\), half-distance \(7.5\) | Correct |
| 670, form 7 | \(c=3,d=8,m=5,k=1\) | Correct under the new condition |
| 677, form 0 | \(\sqrt3-4\sqrt7\), then \(3-4\sqrt{21}\) | Correct |
| 692, form 1 | \(-12u-9=-3u-27\), so \(u=2\) | Correct |
| 720, form 2 | \((-2,1),(3,6)\) | Correct |
| 756, form 1 | \(5i/(3+2i)=(10+15i)/13\) | Correct |
| 760, form 1 | \(36x^2+25=(6x+5i)(6x-5i)\) | Correct |
| 783, form 0 | \((4x+3y)(16x^2-12xy+9y^2)\) | Correct |
| 808, form 0 | \(3(x-6)=4x-7\), so \(x=-11\) | Correct |
| 818, form 1 | \(-4+8-16+32-64=-44\) | Correct |
| 845, form 0 | Exclude −4 and 3. The only zero is −6. | Correct |
| 846, form 1 | Oblique asymptote \(y=x/2+7/4\) | Correct |
| 860, form 1 | \((-\infty,-6)\cup(2,3)\) | Correct |
| 1015, form 0 | \(e^{1.7347}=5.667227\ldots\) | Correct |
| 1115, form 0 | \(P=(-\sqrt3/2,1/2)\), tangent \(=-\sqrt3/3\) | Correct |
| 1165, form 0 | \(2p(5p-2q)(25p^2+10pq+4q^2)\) | Correct |
| 1176, form 1 | Candidate \(61/3\). The original left side is 15. Reject it. | Correct |

I found no incorrect numerical key in this sample.

I also recalculated the four side slopes and classifications for all 60 available forms of 1141 and all 44 available forms of 1145. All matched.

The changed question generators have these available counts.

| Skill | Available forms |
|---:|---:|
| 670 | 51 |
| 760 | 47 |
| 783 | 48 |
| 1115 | 35 |
| 1141 | 60 |
| 1145 | 44 |
| 1146 | 28 |
| 1165 | 60 |

#### Reproduction of the earlier fraction failure

I submitted `6, 16, 5, 1` to skill 670, form 7.

The checker still returns:

```text
[false, false, true, true]
```

The result is now correct. The prompt explicitly excludes the common factor 2.

I checked the affected coefficient pairs. The stored pairs satisfy the new restriction.

#### Reproduction of the earlier repeated exercises

| Skill | Earlier forms | Current result |
|---:|---|---|
| 36 | 2 and 44 | 44 excluded |
| 1029 | 0 and 30 | 30 excluded |
| 1149 | 34 and 46 | 46 excluded |
| 818 | 3 and 4 | 4 excluded |
| 768 | 2 and 30 | 30 excluded |
| 1021 | 0, 18, 36, 54 | 18, 36 and 54 excluded |

All six reported examples are fixed.

The earlier geometric-series repetition cannot supply the final result for IM3 objective 5g through form 4.

My complete-bank comparison found no identical prompt, chart and answer combination after simple variable normalization.

A second comparison that preserved the correspondence between geometric point names found the proof repetitions in finding 2. A comparison across skill identifiers found the binomial repetitions in finding 1.

### AP checks

I generated **1,356 scheduled attempts** for all 112 checks. This included the additional 12 attempts of check 776.

I passed the generated part identifiers through `checkResults`.

| Check | Observed evidence |
|---:|---|
| 776 | 24 distinct prompts and 24 distinct results for 790 |
| 865 | Eight credited attempts |
| 881 | Two credited attempts |
| 916 | Eight credited attempts |
| 918 | Eight credited attempts |
| 920 | Nine credited attempts |
| 921 | Eight results for 969 and four for 1023 |
| 923 | Eight results for 970 |
| 925 | Six results for 1079 and six for 972 |
| 930 | Twelve results for 977 |
| 931 | Twelve results for 1036 |
| 933 | Four results for 981 and eight for 1117 |
| 940 | No credit |
| 968 | No credit |

The changed assignments remove the earlier matrix failure.

For check 968, attempt 1, the scalar relation remains

\[
A_{\text{next}}=\frac12 A+40.
\]

It gives 48 liters and then 64 liters from the initial 16 liters. Applying the inverse relation twice to 70 liters gives 40 liters.

The question remains useful practice. The complete answers now produce zero mastery results.

Six such correct attempts cannot establish 4.14.B.

I also inspected selected multi-skill checks, including 870, 891, 899, 906, 935 and 938.

I did not independently solve every field of all 1,356 AP attempts. The complete attempt check verifies assignment and identity behavior. The mathematical review was a sample.

### Earlier lesson evidence

I reconstructed first-attempt submissions from the independent lesson data.

| Source | Questions | Without mastery credit |
|---|---:|---:|
| IM1 independent work | 372 | 114 |
| IM1 checkpoints | 93 | 42 |
| IM2 independent work | 384 | 106 |
| IM2 checkpoints | 96 | 45 |
| **Total** | **945** | **307** |

The excluded proportion is approximately 32.5%.

I also verified these earlier corrections.

| Earlier example | Current mapping |
|---|---|
| IM1 13.3, question 1 | 1083 |
| IM1 14.6, questions 3 and 4 | No credit |
| IM2 11.1, question 3 | 686 |
| IM2 11.1, question 4 | 1088 |
| Earlier IM3 practice 359 | All three forms give no credit |
| Earlier IM3 practice 360 | All three forms give no credit |
| Earlier IM3 practice 810 | All three forms record 262 |

These corrections remain in place.

## 5. Student simulations

I used the application’s graph, state, scheduling, selection and reporting functions.

I supplied lesson assignments and answer histories in memory. I used 4 January 2027 as the first simulated school day. I allowed up to 12 Daily Practice answers per day.

### Strong students and students with large gaps

| Course and assignment | Student | Days | Answers | Objectives mastered |
|---|---|---:|---:|---:|
| IM1 1.1 | All correct | 3 | 24 | 3 |
| IM1 1.1 | First 36 incorrect | 11 | 85 | 3 |
| IM2 1.1 | All correct | 5 | 18 | 1 |
| IM2 1.1 | First 36 incorrect | 6 | 72 | 1 |
| IM3 complete Module 6 | All correct | 12 | 144 | 10 |
| IM3 complete Module 6 | First 36 incorrect | 20 | 239 | 10 |
| AP 3.1 and 3.2 | All correct | 4 | 36 | 3 |
| AP 3.1 and 3.2 | First 36 incorrect | 9 | 95 | 3 |
| AP complete Unit 3 | All correct | 21 | 245 | 20 |
| AP complete Unit 3 | First 36 incorrect | 35 | 413 | 20 |

The IM3 student with large gaps received work from 20 distinct skills outside IM3.

The AP student with large gaps in the complete Unit 3 simulation received work from 34 distinct skills outside AP.

The selector reached earlier courses and returned to the assigned material.

### Repeated uncertainty

An empty answer array produces an incorrect result for every field.

I used consecutive incorrect results to represent repeated selections of *I do not know this yet*.

The students recovered when subsequent answers were correct.

The long recovery period for a student with many gaps requires teacher attention. I found no permanent scheduling failure in these histories.

### Missed reviews

I repeated the missed-review check after the objective and link corrections.

For every objective and required skill, I established a successful history. I advanced the date by 90 days. I supplied an incorrect review and one correct return.

I then searched for the next opportunity to answer that skill.

| Course | Objective and skill pairs | Failures |
|---|---:|---:|
| IM1 | 358 | 0 |
| IM2 | 266 | 0 |
| IM3 | 203 | 0 |
| AP Precalculus | 144 | 0 |
| **Total** | **971** | **0** |

All 971 pairs passed within the simulated search period.

The correction to the scheduling defect from review 4 remains effective.

### Later-day requirement

I checked the objective calculation with skill 781.

| History | Report |
|---|---|
| Eleven correct answers | Not enough evidence |
| Twelve correct answers on one day | Proficient |
| One additional correct answer on the next day | Mastered |

Both IM3 2i and AP 1.11.C produced these states.

### Concurrent enrollment and a long break

I supplied eight AP answers before starting IM3 on the same day.

The IM3 daily answer count remained zero. The shared history remained available.

The student subsequently reached all ten Module 6 objectives and the three initial AP Unit 3 objectives.

In another history, the student completed Module 6, completed AP work, and returned to IM3 on simulated day 140. After one incorrect answer, the student restored the ten IM3 objectives in three practice days.

### Question exhaustion

I exhausted all available forms of the required skills of the first objective in each course. All simulated answers were incorrect.

| Course | Exhausted required skills | Initial state | State after additional correct paper evidence |
|---|---:|---|---|
| IM1 | 1 | Difficulty | Mastered |
| IM2 | 3 | Difficulty | Mastered |
| IM3 | 3 | Difficulty | Mastered |
| AP Precalculus | 4 | Difficulty | Mastered |

The teacher-help calculation identified the exhausted skills.

I supplied 50 correct paper results per exhausted skill to establish that recovery remained possible. I did not determine the minimum number required.

This recovery path can require substantial teacher work. It prevents a permanent dead end in the cases I tested.

## 6. Worked-step notation

**DOES NOT BLOCK for the renderer change**

**Repository file**

`packages/activity-components/src/components/algebraic/StepByStepper.tsx:80–150`

I executed the `plainTex` conversion function and compared its output with stored expressions.

| Stored expression | Converted mathematics | Meaning |
|---|---|---|
| `sqrt(-9)` | \(\sqrt{-9}\) | Preserved |
| `x^(4/3) = sqrt[3](x^4)` | \(x^{4/3}=\sqrt[3]{x^4}\) | Preserved |
| `log4 x = 5/2` | \(\log_4x=5/2\) | Preserved |
| `r = (32/243)^(1/5) = 2/3` | \(r=(32/243)^{1/5}=2/3\) | Preserved |
| `y = 2e^(-0.0000092(1500))` | \(y=2e^{-0.0000092(1500)}\) | Preserved |

The converter correctly groups the sampled exponents and roots.

In `convex/seed/seed_lesson_1_3.ts:78`, `sqrt(-9)` is the stored equation. Its teaching step contains `3i`. That result is correct.

The incorrect intermediate expression in Lesson 7.1 remains a separate instructional defect.

## 7. Student, parent and teacher pages

**DOES NOT BLOCK on the inspected displays**

I inspected the result-handling paths in the following areas.

- Student lesson and prerequisite pages
- Student Daily Practice
- Parent portal
- Teacher student list
- Teacher lesson progress
- Checkpoint history
- AP teacher competency ratings
- Activity submission interface
- Daily Practice submission interface

The displayed result descriptions use the permitted vocabulary.

The Daily Practice route validates the student account, enrollment, form number and answer fields. The server checks the currently selected question before it saves the answer.

The stored Daily Practice record includes the skill identifier, form, version, answers, correctness, reason and submission time.

The numerical activity interface remains as described in finding 9.

### Export and deletion

**DOES NOT BLOCK on code inspection**

`convex/studentData.ts:15–231` includes the following protections.

- The export includes `skill_answers` and `im3_skill_attempts`.
- Large tables support paginated export.
- The export filters credential and secret fields.
- Deletion checks the supplied username.
- Deletion checks account ownership and organization consistency.
- Deletion removes student references from roster imports.
- Deletion supports repeated calls for large histories.
- Paper evidence uses the same answer storage.

I did not delete an account or execute a live export.

## 8. Known limits

| Limit | Decision | Reason |
|---|---|---|
| No teacher has checked every prerequisite link | DOES NOT BLOCK | The teacher can inspect the remaining links after release. Confirmed errors still require correction. |
| No real class has used Daily Practice | DOES NOT BLOCK | The first classroom use can follow release. Monitor practice and recovery. |
| The app cannot assess a drawing or written justification | DOES NOT BLOCK | The teacher can assess this work. The automatic evidence must accurately represent the checked operation. |
| About one third of IM1 and IM2 lesson questions give no credit | DOES NOT BLOCK | My count confirms 307 of 945 questions. Excluding incomplete evidence is appropriate. |
| Some skills prove no reported objective | DOES NOT BLOCK | I counted 292 such skills. They can support instruction, diagnosis and repair. |

## 9. Exact conditions for approval

### IM1 — NOT APPROVED

1. Remove the repeated correspondence exercise in skill 500, forms 15 and 30.
2. Remove the repeated proofs in skill 505, forms 7 and 47 and forms 15 and 55.
3. Remove the repeated histogram exercise in skill 358, forms 0 and 54.
4. Search the remaining geometry banks with consistent point-name substitution.
5. Verify that the selector excludes the completed exercise in each confirmed pair.
6. Preserve all 145 objectives and the corrected lesson evidence assignments.

### IM2 — NOT APPROVED

1. Resolve the repeated binomial expansions shared by skills 1090 and 781.
2. Remove unsupported rhombus evidence from skill 1146.
3. Verify that two rectangle-only questions cannot complete the rhombus objective.
4. Preserve all 123 source objectives.
5. Preserve the corrected coefficient restrictions in skill 670.
6. Preserve separate addition and subtraction evidence.

### IM3 — NOT APPROVED

1. Resolve all three repeated binomial expansions shared with IM2.
2. Verify that previously completed IM2 expansions cannot establish objective 2i as fresh results.
3. Correct the denominator and explanation in Lesson 7.1, Worked Example 3.
4. Check the remaining rational-expression steps for incorrect cancellation.
5. Preserve all 105 objectives and the corrected older practice assignments.
6. Repeat the complete Module 6 simulation after the corrections.

### AP Precalculus — NOT APPROVED

1. Resolve the repeated binomial expansions shared with IM2.
2. Verify that AP 1.11.C requires sufficient fresh evidence after earlier-course practice.
3. Preserve zero credit for check 968.
4. Preserve all 24 distinct attempts of check 776.
5. Preserve all 90 AP objective codes.
6. Repeat the complete Unit 3 simulation with earlier-course gaps, missed reviews and concurrent IM3 enrollment.

## 10. Review limits and release decision

This review used local, read-only calculations. I supplied database records and assignments in memory. I did not run a deployed Convex server or sign in through live student, parent or teacher accounts.

I inspected the complete graph structure and generated the complete available question bank. The mathematical review was a sample. It does not certify every generated answer or every prerequisite link.

**I would not release any of the four complete courses for mastery reporting in the reviewed state.**

The author fixed the earlier matrix-credit problem, the ambiguous fraction prompt, the IM2 objective list and both disputed prerequisite links. The revised scheduler also passed all 971 missed-review checks.

The remaining defects are specific and reproducible. They affect the independence of mastery evidence, the accuracy of an IM2 objective report, and the mathematics that an IM3 student learns.