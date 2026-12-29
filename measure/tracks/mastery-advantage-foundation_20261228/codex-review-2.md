IM1: NOT APPROVED  
IM2: NOT APPROVED  
IM3: NOT APPROVED  
AP Precalculus: NOT APPROVED

## 1. Second review of the 19 findings

I reviewed commit `8615ed11f`. I read the implementation and curriculum data. I ran independent calculations and simulated student records in memory. I made no changes and contacted no outside services.

**Six findings are fixed. Thirteen are partly fixed.** The changes improve the application considerably. The remaining defects still prevent reliable use in a real class.

All paths below are relative to `apps/math` unless specified. Skill numbers are zero-based positions in `curriculum/skill-links.json`.

| # | First finding | Verdict | Severity of remaining problem | Independent evidence |
|---|---|---|---|---|
| 1 | Two early mistakes permanently prevent mastery | PARTLY FIXED | High | Skills 890 and 965 recovered after two mistakes and 12 subsequent correct answers. However, a student can still exhaust all 60 questions without becoming proficient. See Finding A. |
| 2 | Four failed reviews leave an objective mastered | FIXED | — | After 12 correct answers and a 100-day break, the first incorrect review removed mastery. The third incorrect review produced `difficulty`. `lib/mastery/state.ts:110–142`. |
| 3 | Students receive credit for unrelated objectives | PARTLY FIXED | Critical | The original incorrect associations for 808, 121, 724, 890, 885 and 899 were removed. Other incorrect associations remain. See Findings B and C. |
| 4 | Changing assignments removes established mastery | PARTLY FIXED | High | The required skills now come from the complete course. Adding Lesson 6.4 does not redefine earlier objectives. However, an earlier objective disappears from the report after a failed review. See Finding D. |
| 5 | Daily Practice repeats used exercises | PARTLY FIXED | High | All 61,200 public Daily Practice questions were distinct. However, I reproduced a lesson exercise returning in Daily Practice. The history limit also permits repeated seeds. See Findings E and F. |
| 6 | Incorrect prerequisite graph | PARTLY FIXED | High | Many original links were corrected. The graph still requires unnecessary mathematics for several assessed operations. See Finding G. |
| 7 | Repair consumes almost the entire session | PARTLY FIXED | Critical | Both AP 3.1 class skills now appear. However, repeated declarations of uncertainty produced ten earlier questions in twelve attempts. See Finding H. |
| 8 | One correct answer ends a failed prerequisite repair | FIXED | — | I reproduced the failure on skill 709 during repair of 826. After one correct answer, the queue requested 709 again. After two, it returned to 826 without requiring 718. `lib/mastery/next.ts:75–96`. |
| 9 | Practice continues after the objective is proven | FIXED | — | A strong student reached proficiency on 6b after 12 combined answers. Ordinary collection stopped. A later scheduled review resumed practice. `convex/mastery.ts:150–187`. |
| 10 | Missing questions and lesson evidence | PARTLY FIXED | High | All 1,020 graph skills have questions. I matched 372 IM1 and 384 IM2 independent question parts. Some checkpoint and IM3 exercise mappings remain incorrect or absent. See Findings C and I. |
| 11 | Different questions lose their identity | PARTLY FIXED | High | Daily Practice and AP transfer questions now have separate identities. AP transfer row 776 still combines two different questions under the same identity. See Finding J. |
| 12 | Teachers see grades and inconsistent reviews | PARTLY FIXED | High | The main class report now uses the shared mastery calculation. The AP gradebook and other score displays remain. Teacher review counts can also disagree with available work. See Findings A and K. |
| 13 | Course activity and review work are mixed | PARTLY FIXED | Medium | The daily count now uses the selected course and Bangkok school day. I reproduced an AP answer appearing as the last IM3 answer. See Finding L. |
| 14 | Seven later skills lack prerequisites | PARTLY FIXED | Medium | Skills 336 and 339 have deliberate root decisions. The other five now have links. Some links remain too broad or incomplete. See Finding G. |
| 15 | Question forms do not establish the requested mathematics | PARTLY FIXED | High | Skills 912, 874 and 914 have improved forms. Unequal-base inequalities now have skill 994. Some questions still omit required answers or establish a different operation. See Findings B and M. |
| 16 | A correct answer exceeds the API limit | FIXED | — | The longest answer I found was 90 characters. The route permits 200. The maximum skill ID was 111 characters. All generated keys passed the input checks. |
| 17 | Invalid input becomes mathematical difficulty | FIXED | — | Invalid numeric entries and nonexistent choices now return `invalid`. The route returns 422. The uncertainty button sends an empty list. The handling of repeated uncertainty still causes the separate problem in Finding H. |
| 18 | Regression example confuses correlation and determination | FIXED | — | My calculation gave \(a=23.323707\), \(b=17.747326\), \(r^2=0.986755\), and \(\hat y(15)=71.3844\). The corrected lesson gives the correct rounded values. `convex/seed/seed_lesson_6_4.ts:383`. |
| 19 | Evidence limit freezes practice and reports | PARTLY FIXED | High | The original 8,001-record failure is fixed. I reproduced lost evidence and a repeated question beyond 15,000 Daily Practice records. Export and deletion still have hard limits. See Finding F. |

## 2. Verified remaining and new findings

### Critical

#### H. Earlier work can still occupy almost the entire practice session

**Files** — `lib/mastery/next.ts:100–191`, `convex/mastery.ts:192–202`.

I simulated a student who entered AP Precalculus at Lesson 3.1 without earlier records. The student selected **I do not know this yet** for every question.

| Question | Skill | Work |
|---:|---:|---|
| 1 | 890 | Class |
| 2 | 30 | Earlier |
| 3 | 965 | Class |
| 4 | 2 | Earlier |
| 5–8 | 0 | Earlier |
| 9 | 896 | Earlier |
| 10 | 40 | Earlier |
| 11–12 | 26 | Earlier |

Earlier work occupied **83% of the first 12 questions**.

On the second simulated day, all 12 questions were earlier work. Each AP class skill still had only one answer.

The application excludes a missed class skill from `classStep`. The limit at line 135 applies only when `classStep` exists. Consequently, the limit disappears when the student misses both class skills.

I also tested a student with three overdue IM1 skills who entered IM3 Lesson 6.1. The first five questions were review, class, review, class, review. Three of five were earlier work.

**Effect.** Students with the largest gaps can spend days without another attempt at their class mathematics.

**Smallest correction.** Count earlier and class questions separately. Reserve at least half of available practice for class mathematics while class work remains open. Permit a fresh, supported return to a missed class skill. If the student cannot continue, identify the need for teacher help.

#### B. One combined skill can produce several incorrect objective reports

**Files** — `curriculum/skill-links.json`, skills 926 and 991. `convex/mastery.ts:78–83,301–321`. `lib/mastery/state.ts:108–130`.

Skill 991 supplies all evidence for three AP objectives.

| Objective | Required mathematics |
|---|---|
| 4.13.A | Associate a linear transformation with a matrix |
| 4.13.B | Compose linear transformations |
| 4.13.C | Determine an inverse transformation |

The questions do different work.

- Form 0 asks for an inverse transformation.
- Form 1 asks for a composition matrix.
- Form 2 compares two orders of composition.
- Form 3 calculates properties of a composition.

I supplied a correct answer to form 0 and incorrect answers to forms 1, 2 and 3.

The server reported the following results.

| Objective | Report |
|---|---|
| 4.13.A | Needs help |
| 4.13.B | Needs help |
| 4.13.C | Needs help |

The student correctly calculated the inverse. The three subsequent questions did not require the student to calculate another inverse.

The system therefore reported difficulty with inverse transformations without evidence of that difficulty.

Skill 926 has a related problem. It supplies evidence for both 1.3.B and 3.5.A. Of its 60 forms, 36 concern quadratic, linear or exponential functions. Those forms still contribute to the sine and cosine objective.

For example, form 29 requires successive rates of \(-3,-11,-21\) for a quadratic model. It requires no trigonometry.

**Effect.** A teacher or parent cannot determine which objective the student actually understands.

**Smallest correction.** Assign each question type to the objective it assesses. Keep shared evidence only for operations that establish both objectives.

### High

#### A. A student can exhaust the question bank without a recovery path

**Files** — `lib/practice/skill-questions/types.ts:7`, `lib/mastery/next.ts:53–60`, `convex/mastery.ts:187–202,363–377`, `app/student/[course]/practice/page.tsx:42–49`.

I simulated the two skills of IM1 Lesson 1.1. For each skill, the student gave 56 incorrect answers followed by four correct answers.

I distributed the answers over school days.

| Result | Observed value |
|---|---|
| Available forms per skill | 60 |
| Used forms per skill | 60 |
| Latest four answers | Correct |
| Objective state | Not yet proficient |
| Next question | None |
| Teacher reviews due | 1 |
| Teacher help list | Empty |

The student page says that the student finished the practice due now.

The teacher help calculation checks whether the last two answers meet the prerequisite. It does not check whether the student can still prove the objective.

I also simulated 60 correct answers to skill 890 and advanced the clock by 100 days. The objective required review. No unused review question existed.

**Effect.** A student can learn the mathematics and still have no way to demonstrate proficiency or retention.

**Smallest correction.** Provide additional unused forms when needed. Until they exist, identify exhausted objectives explicitly on the student and teacher pages. Do not report an unavailable review as available work.

#### C. Some checkpoint answers give credit to the wrong skill

**Files** — `curriculum/checkpoint-skills.json:85,191`, `curriculum/im1/lesson-practice.json:3353`, `curriculum/im2/questions.json:560`, `lib/mastery/lesson-evidence.ts:40–85`.

I passed the actual checkpoint identifiers through `lessonResults`.

| Checkpoint | Mathematics required | Recorded skill |
|---|---|---|
| IM1 13.3 | Rotate a point 90° about a specified center | 480 — Reflection in a horizontal or vertical line |
| IM2 13.3 | Use a difference identity to evaluate a trigonometric expression | 892 — Exact special-angle values |

For IM1, the question rotates \((8,-2)\) about \((2,1)\).

The displacement is \((6,-3)\). The rotated displacement is \((3,6)\). The new point is \((5,7)\).

The answer is 5. No reflection is necessary.

Skill 480 contributes to two reflection objectives. Skill 486 covers rotation.

For IM2, the question asks for \(\cos^2(60^\circ-30^\circ)\). The answer is \(3/4\). The recorded skill contributes to AP objective 3.3.A. It does not contribute to either IM2 Lesson 13.3 objective.

**Effect.** A rotation error can cause reflection repair. IM2 work can contribute to an AP objective while leaving the assigned IM2 objective unchanged.

**Smallest correction.** Map the rotation checkpoint to skill 486. For IM2, require and assess the difference-identity operation before crediting 734 or 735.

#### D. A failed review can remove an objective from all three reports

**File** — `convex/mastery.ts:295–321`.

I completed AP skill 890 correctly across three days. I changed the assigned lesson to 3.2. I advanced the clock by 100 days.

Before the review, the report contained both objectives.

| Objective | State |
|---|---|
| 3.1.B | Review due |
| 3.2.A | Not measured |

The server selected skill 890 for review. I supplied an incorrect answer.

The report then contained only 3.2.A.

The filter at line 321 retains an earlier objective only when the objective remains proficient, mastered or due for review. An unsuccessful review removes that qualification.

The student, parent and teacher objective pages use this calculation.

**Effect.** The objective disappears when the student most needs assistance. A parent or teacher can miss the loss of mastery.

**Smallest correction.** Keep previously measured objectives visible after a failed review. Show their current state.

#### E. Daily Practice repeats a completed lesson exercise

**Files** — `curriculum/im3/lesson-6-4-revised.ts:325`, `curriculum/im3/exercise-skills.json:58`, skill 1016 form 2, `convex/mastery.ts:187–190`.

IM3 Lesson 6.4, Example 5 asks the student to solve

\[
\ln(3x)+\ln(2x)=9.
\]

Daily Practice skill 1016, form 2 asks the student to solve the same equation.

Both require the combined logarithm, the algebraic candidates and the valid solution.

My calculation gives

\[
6x^2=e^9,\qquad x=\pm36.7493.
\]

The original logarithms require \(x>0\). The answer is \(36.7493\).

I supplied a correct independent lesson result. The server then selected forms 0, 1 and **2** of skill 1016 on the same simulated day.

The lesson exercise and Daily Practice exercise received separate identities. Both contributed to objective 6c.

**Effect.** A student receives repeated work. The report counts a previously solved equation as fresh evidence.

**Smallest correction.** Replace the duplicate Daily Practice form. Check the generated forms against the independent lesson exercises. Give identical exercises the same identity where they must remain available through different pages.

#### F. The history limit still loses evidence and permits repeated questions

**Files** — `convex/mastery.ts:38–42,52–74,187–190`, `convex/studentData.ts:18–25`.

The current calculation reads only the latest records in four categories.

| Evidence source | Maximum records read |
|---|---:|
| Daily Practice | 15,000 |
| AP submissions | 2,000 |
| IM3 specific-skill attempts | 2,000 |
| Other lesson submissions | 1,000 |

I supplied an earlier correct answer to AP skill 890, form 0. I then supplied 15,000 later Daily Practice records for other skills.

When I opened AP Lesson 3.1, the server selected **skill 890, form 0 again**.

I also ran the export and deletion handlers against simulated records.

| Student records | Export | Deletion |
|---:|---|---|
| 8,001 | Completed | Completed |
| 15,001 | Completed | Rejected |
| 30,001 | Rejected | Rejected |

The handlers rejected the larger requests before partial deletion. That protection is appropriate. The application still lacks a complete procedure for the larger records.

**Effect.** Long-term students can lose evidence. Previously used seeds become available again. The operator cannot always export or delete a complete account.

**Smallest correction.** Read complete relevant evidence in bounded batches. Retrieve used forms for the selected skill independently of the general history window. Provide complete, bounded export and deletion procedures.

#### G. The prerequisite graph still directs students to unnecessary work

**File** — `curriculum/skill-links.json`. The selection logic is in `lib/mastery/next.ts:64–98`.

I inspected 160 skill records and their incoming links. I concentrated on IM3 Modules 6–9 and AP Units 3–4.

The graph contains 1,020 skills and 2,595 links.

The following examples establish remaining problems.

| Target | Verified problem | Smallest correction |
|---|---|---|
| 502 — Construct a congruent triangle | Form 0 requires arc radii 7 and 4 and the SSS postulate. The graph also requires coordinate reflection 480, vector translation 484 and formal proof writing 505. | Require the construction and congruence operations used by the question. |
| 556 — Triangle midsegments and proportionality | Form 1 asks for lengths 90 and 150 from proportional segments. The graph requires two-column proof completion 468 and proving lines parallel 476. | Separate numerical proportionality from proof questions. |
| 730 — Reciprocal and quotient identities | Form 57 asks for three reciprocal ratios from given side lengths. Skill 669 checks division of powers with the same base. | Require exponent cancellation only where the expression requires it. |
| 881 — Directed angles | Form 44 requires a clockwise rotation of 70° and Quadrant IV. Skill 486 requires rotating a polygon around a specified point. | Check axis orientation and signed rotation directly. |
| 897 — Amplitude and period | The only prerequisite is absolute value 8. Form 16 requires calculating \(360^\circ/6\). Other forms require \(2\pi/b\) and division by fractions. | Include the applicable full-turn and division operation. |
| 914 — Trig equations and inequalities | Form 0 is \(6\cos\theta-3=0\). I reproduced checks of quadratic factoring 709 and polynomial sign charts 766 before return. | Require factoring and sign charts only for forms that use them. |
| 969 — Restricted inverse trig functions | Form 40 requires a restricted sine branch. The graph requires both sine/cosine graph construction 967 and tangent graph construction 968. | Select the prerequisite for the actual parent function. |
| 975 — Parametric motion | Form 22 requires solving \(t=25-4t\) and comparing two heights. The graph requires completing the square, factoring and the quadratic formula. | Separate linear collision questions from quadratic motion questions. |
| 990 — Matrix transformations | Form 37 requires two matrix-vector products. I reproduced a prerequisite check of 989, which includes finding a matrix inverse. | Remove the inverse requirement from forward transformations. |

The original graph defects were not all retained. I verified several important corrections.

- Skill 0 no longer requires translating verbal descriptions.
- Skill 808 no longer requires contextual model construction.
- Skill 826 accepts factoring or the quadratic formula.
- Skill 890 no longer requires polynomial composition.
- Skill 972 no longer requires completing the square.

**Effect.** Some students receive difficult repair work that does not explain their original mistake.

**Smallest correction.** Correct the links above. Where one generator assesses different operations, distinguish the operations before selecting repair.

#### I. Some excluded lesson exercises establish an identifiable skill

**Files** — `lib/mastery/lesson-evidence.ts:40–85`, `curriculum/im3/exercise-skills.json`.

I independently found the 13 excluded examples in the revised IM3 lesson files.

I disagree with the claim that none can establish a single skill.

| Exercise | Independent calculation | Existing skill |
|---|---|---|
| `curriculum/im3/lesson-2-3-revised.ts:124` | \((x^2-3x-3)+(2x^2+7x-2)=3x^2+4x-5\) | 686 — Add and subtract polynomials by combining like terms |
| `curriculum/im3/lesson-8-4-revised.ts:65` | The random variable is plant height. Height is continuous. | 873 — Classify a random variable |

I passed correct first submissions for both exercises to `lessonResults`. Both returned an empty result.

There is another incomplete mapping in Lesson 6.1, Example 3. The student evaluates \(\log_4(1/32)=-5/2\) by writing an exponential equation. The application records skill 808. It does not record the logarithm evaluation operation represented by skill 827.

**Effect.** Students can complete relevant independent work without receiving the corresponding evidence.

**Smallest correction.** Add the two clear mappings. Review the remaining exclusions individually. Leave ambiguous exercises uncredited when their graded parts cannot establish a single operation.

#### J. AP transfer questions still lose distinct evidence

**Files** — `lib/precalc/practice/transfer-questions.ts:104–111`, `convex/mastery.ts:94–103`.

I generated attempts 1 and 13 for AP transfer row 776.

| Attempt | Question |
|---:|---|
| 1 | Find the conjugate of \(-2-2i\) and consider its multiplicity. |
| 13 | Identify the unmatched zero among \(-4-3i,-4+5i,-4-5i\). Find its missing conjugate. |

The answers include \(-2+2i\) and \(-4+3i\), respectively.

The generator distinguishes the question types. The mastery calculation assigns both questions the identity ending in `.transfer.v1.0`.

I supplied both answers to `studentResults`. It returned two records. `freshResults` retained only one.

**Effect.** A student can complete a new question without receiving evidence. An earlier error can also conceal a later success.

**Smallest correction.** Include the actual transfer question type in the evidence identity. Use the stored question parts to distinguish older attempts.

#### K. Grades and score displays remain available

**Files**

- `app/teacher/[course]/review/page.tsx:27–29`
- `app/teacher/[course]/review/gradebook/[student]/page.tsx:175,296–440`
- `app/teacher/[course]/review/gradebook/[student]/GradeExport.tsx:20–40`
- `app/student/[course]/lesson/page.tsx:89–99`
- `app/teacher/[course]/checkpoints/CheckpointHistory.tsx:69–75`

The main class mastery page now displays objective states. That correction is appropriate.

However, the AP teacher review page still links to a gradebook. The gradebook supports grading, regrading and exporting grades.

The AP student lesson history displays numerical scores. The IM1 and IM2 teacher checkpoint history displays first and latest scores.

**Effect.** Teachers and students receive numerical assessment reports in a system that the teacher specified must report only skill mastery.

**Smallest correction.** Remove the gradebook and grade export from the course interface. Replace score summaries with the corresponding skill states and feedback. Preserve individual answer feedback where students need it to correct their work.

### Medium

#### L. The last-answer date can come from another course

**Files** — `convex/mastery.ts:363–369`, `components/teacher/ClassPractice.tsx:40–65`.

I supplied AP answers to a simulated student with no IM3 Daily Practice answers.

I requested the IM3 teacher practice report.

The report returned zero IM3 answers today. It also returned the latest AP submission time as the IM3 last-answer time.

The calculation uses all student results for `lastAt`. Those results include other courses and lesson submissions.

**Effect.** An IM3 teacher can believe that a student recently completed IM3 Daily Practice when the student worked only in AP.

**Smallest correction.** Read the latest Daily Practice answer from the selected course for this column. Keep the shared evidence calculation for mastery.

#### M. Some questions collect incomplete or unjustified answers

**Files** — `lib/practice/skill-questions/b15.ts:1383,1457–1469`, skills 914 and 965.

**Skill 133, form 48.** The prompt reports that people who use walking sticks have more knee pain.

The keyed conclusion says that the cause and effect are in the wrong order.

The observation does not establish that conclusion. Reverse causation is one possible explanation. The report also gives no evidence for the keyed statement that most people started using sticks because their knees hurt.

**Correction.** Ask for a possible explanation. State that the observation cannot establish the direction of causation.

**Skill 914, form 5.** The question asks for all solutions of

\[
2\cos^2\theta+\cos\theta-1=0,\qquad 0\leq\theta<2\pi.
\]

Factoring gives

\[
(2\cos\theta-1)(\cos\theta+1)=0.
\]

The solutions are

\[
\frac{\pi}{3},\quad \pi,\quad \frac{5\pi}{3}.
\]

The application asks for the number of solutions, the least solution and the greatest solution. It never checks the middle solution.

**Correction.** Collect all three solutions.

**Skill 965, form 32.** The lift completes a cycle in eight seconds. The second horizontal segment runs from 11 to 14 seconds. Its falling slope is \(-6\). Its height at nine seconds is 7.

The numerical key is correct. The student can enter every answer without constructing the two requested graph cycles.

**Correction.** Assess the ordered turning points of both cycles. Keep the drawing requirement for teacher review when the full graph is part of the objective.

#### N. One IM1 upstream objective has no separate report entry

**Files** — `curriculum/skill-links.json`, `lib/mastery/graph.ts:67–88`, and the upstream `hs-objective-coverage.csv`.

I compared the source objective lists with the graph reports.

| Course | Source entries | Report objectives | Result |
|---|---:|---:|---|
| IM1 | 145 | 144 | One source objective has no separate entry |
| IM2 | 130 | 128 | Two source entries are topic labels |
| IM3 | 105 | 105 | All requested codes present |
| AP Precalculus | 90 | 90 | All requested codes present |

IM1-M07-O05 requires students to write equations for parallel or perpendicular lines.

The graph contains the similar Module 5 objective. Skills 112 and 113 support that objective. The Module 7 report does not contain the specified objective.

The two IM2 differences are reasonable. The upstream file explicitly identifies Angle Bisectors and Medians and Altitudes of Triangles as topic labels.

**Effect.** The IM1 teacher cannot find the Module 7 objective in the report for that module.

**Smallest correction.** Connect the Module 7 objective to the appropriate existing evidence. Preserve its source identity and teaching location. Do not require a duplicate set of answers.

## 3. Independent question and graph checks

### Question coverage

I generated all 60 forms for every graph skill.

| Check | Result |
|---|---:|
| Graph skills | 1,020 |
| Skills with a generator | 1,020 |
| Generated Daily Practice questions | 61,200 |
| Identical complete public Daily Practice questions | 0 |
| Generated keys rejected by the answer checker | 0 |
| Questions with duplicate choice options | 0 |
| Independently examined question skills | 127 |
| Graph skill records inspected | 160 |

The complete generator check establishes input compatibility and question coverage. It does not establish mathematical correctness for every form.

For the independent sample, I used different seeds. I recalculated the requested answers and compared them with the generated keys.

I found no incorrect numerical key in the sample. I found the assessment and interpretation defects described above.

Selected calculations follow.

| Course | Skill and form | Independent result | Key |
|---|---|---|---|
| IM1 | 0.7 | 5 and 27 | Correct |
| IM1 | 19.30 | \(-5,9\) | Correct |
| IM1 | 137.56 | Regression slope 0.15 and intercept 10.15 | Correct |
| IM1 | 190.57 | \([-3,1)\) | Correct |
| IM1 | 351.34 | Upper whisker 82. Interquartile range 21. | Correct |
| IM2 | 563.38 | 12 m and 20 m | Correct |
| IM2 | 579.10 | \(11\pi/6,7\pi/15,110^\circ,-300^\circ\) | Correct |
| IM2 | 626.29 | Missing probability 0.15. Expected value 2.4. | Correct |
| IM2 | 718.33 | \((-1\pm\sqrt{73})/12\) | Correct |
| IM3 | 808.3 | \(x=-3\) | Correct |
| IM3 | 822.1 | Heights \(-6,-4,-2\). Asymptote \(x=6\). | Correct |
| IM3 | 829.0 | \(\log 395=2.5966,\ x=1.8145\) | Correct |
| IM3 | 830.17 | \(a=76.6964,\ b=137.7451,\ R^2=0.996155,\ \hat y(22)=502.4723\) | Correct |
| IM3 | 832.51 | \(t=22.8\) minutes | Correct |
| IM3 | 833.8 | Boundary 31.1852 hours. \(A>B\) above that boundary. | Correct |
| IM3 | 835.42 | 12,618 years using the supplied rate | Correct |
| IM3 | 857.56 | \((4,11)\) | Correct |
| IM3 | 869.20 | Mean 64. Population standard deviation 3.85. | Correct |
| IM3 | 874.45 | Probabilities 0.70, 0.20, 0.08, 0.02. Expected prize \$7.10. | Correct |
| IM3 | 912.31 | \(-5\pi/6,-\pi/6,7\pi/6,11\pi/6\) | Correct |
| IM3 | 994.45 | \(x<3.2431\), using the rounded boundary | Correct |
| AP | 890.17 | Period 10 seconds. Maximum 48 feet. Third maximum at 25 seconds. | Correct |
| AP | 966.49 | \((2\sqrt3,2)\) and \((8,5\pi/3)\) | Correct |
| AP | 969.40 | Restricted domain \([0,\pi]\). Inverse domain \([-5,7]\). | Correct |
| AP | 972.31 | Dimpled limaçon. Maximum distance 7. | Correct |
| AP | 973.48 | Average radial rate \(-0.5\). Average distance rate \(0.5\). | Correct |
| AP | 981.4 | Start \((2,-4)\). Counterclockwise. Rightmost point at \(\pi/2\). | Correct |
| AP | 989.20 | Determinant 10. Inverse rows \((-0.4,-0.2),(-0.1,-0.3)\). | Correct |
| AP | 993.28 | Previous amounts \(-20,220\). The previous physical state is impossible. | Correct |

### Student simulations

| Student | Verified behavior | Assessment |
|---|---|---|
| Strong student | IM3 6b reached proficiency after 12 combined answers on the first day. A later review established mastery. | Correct |
| Student with large gaps | After incorrect AP work, successful repair progressed through earlier arithmetic and function skills. The student returned to both AP targets. | Recovery works. The practice allocation fails. |
| Student who repeatedly selects uncertainty | Ten of the first twelve AP questions were earlier work. The next twelve were all earlier work. | Blocking defect |
| Late joiner | With Lesson 6.1 or 3.1 selected, the queue started with class mathematics without requiring completion of earlier courses. | Correct when the class start is configured |
| Student in two courses | The daily count separates courses. The last-answer date does not. Shared evidence can also give credit to unrelated objectives. | Incorrect reports |
| Student returning after a break | A 100-day break produced review due. An incorrect review removed mastery. Exhausted questions and disappearing objectives remain problems. | Partly correct |

I also checked the API route. It verifies student identity, checks enrollment and validates the submitted form and answers. The mutation checks the server-selected question before saving the answer.

The parent query checks the active parent link, account roles and organization. The three main objective reports use the same calculation.

These are positive changes. They do not correct errors in the evidence supplied to that calculation.

## 4. Judgment on the three known limits

| Known limit | Does it block approval? | Decision |
|---|---|---|
| No complete teacher review of links and no real classroom trial | No, by itself | I would accept a conditional classroom release after the verified defects are corrected. The teacher can review remaining links and practice duration during the first weeks. |
| The application cannot assess a complete drawing or written justification | No, with restrictions | Automatic evidence can establish numerical features, selected conclusions and intermediate steps. A full drawing or justification still requires teacher judgment when the objective explicitly requires it. |
| Thirteen IM3 exercises receive no credit | No, by itself | Excluding uncertain evidence is appropriate. However, at least two exclusions have clear existing skill matches. Correct those mappings before approval. |

I would not require the teacher to examine all 2,595 links before the first class. I would require correction of the verified incorrect links and a way to identify unsuitable repair work during the first weeks.

I did not test a deployed server, actual class rosters, browser transactions or classroom timing. The review was local and read-only.

## 5. Exact conditions for approval

### Conditions for all four courses

Each course must satisfy these conditions before approval.

- Enforce the half-practice limit while class work remains open.
- Give students a recovery path when they exhaust the available questions.
- Prevent previously used exercises from returning through another evidence source.
- Preserve complete evidence and used-seed history.
- Keep unsuccessful earlier objectives visible in reports.
- Assign evidence to the mathematical operation that the question actually assesses.
- Correct teacher review availability and course activity dates.
- Remove numerical grade reports from the course interface.
- Provide complete export and deletion procedures for larger student records.
- Repeat the six student simulations after the corrections.

### IM1 — NOT APPROVED

In addition to the shared conditions:

- Correct the rotation checkpoint mapping in Lesson 13.3.
- Restore the Module 7 parallel and perpendicular line objective.
- Correct the causation question in skill 133.
- Remove unnecessary prerequisites from triangle construction.
- Demonstrate successful recovery after repeated uncertainty in Lesson 1.1.

### IM2 — NOT APPROVED

In addition to the shared conditions:

- Correct the Lesson 13.3 difference-identity checkpoint.
- Separate numerical proportionality from formal proof repair.
- Correct the reciprocal trigonometry prerequisites.
- Demonstrate that IM1 repair returns the student to fresh IM2 class work.
- Verify that IM2 independent work supplies evidence for the intended IM2 objectives.

### IM3 — NOT APPROVED

In addition to the shared conditions:

- Remove the repeated Lesson 6.4 logarithmic equation from Daily Practice.
- Correct the identified independent exercise mappings.
- Correct the directed-angle and sinusoidal-period prerequisites.
- Check all required solutions in multi-solution questions.
- Verify that the actual January classes start at Module 6.
- Demonstrate that students with large gaps continue to receive Module 6 mathematics.

### AP Precalculus — NOT APPROVED

In addition to the shared conditions:

- Separate the evidence for objectives 4.13.A, 4.13.B and 4.13.C.
- Restrict 3.5.A evidence to relevant sinusoidal questions.
- Preserve the two distinct conjugate-zero transfer question types.
- Correct the prerequisites for skills 914, 969, 975 and 990.
- Remove the AP gradebook and grade export from the course interface.
- Verify that the actual January classes start at Unit 3.
- Demonstrate that repeated uncertainty does not displace Unit 3 practice.

**I would reconsider all four courses after these corrections.** I would permit teacher review of the remaining links and classroom timing during the first weeks. I would not use the present version for student mastery decisions on 4 January 2027.