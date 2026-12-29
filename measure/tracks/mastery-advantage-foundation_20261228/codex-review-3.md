IM1: NOT APPROVED  
IM2: NOT APPROVED  
IM3: NOT APPROVED  
AP Precalculus: NOT APPROVED

## 1. Earlier findings

I reviewed commit `c4b45a7997612d77b18a05af54662db4cfd5ce8c`. I compared the implementation with `8615ed11f`, both earlier reviews, and the source objectives.

I ran the application functions locally with simulated student records. I did not change files, install software, or contact an outside service.

### Review 2

| Finding | Decision | Evidence |
|---|---|---|
| A. Exhausted question bank | **PARTLY FIXED** | Both users now receive a warning. I exhausted IM1 skills 0 and 1 with 56 errors and four correct answers each. The student still had no next question and no way to prove mastery. |
| B. Combined skills give incorrect objective reports | **PARTLY FIXED** | Skills 991, 1040 and 1041 now separate the three matrix objectives. Skill 926 no longer proves 3.5.A. I reproduced other incorrect reports with skills 265, 686 and AP check 940. |
| C. Incorrect checkpoint credit | **PARTLY FIXED** | IM1 13.3 now records 486. IM2 13.3 now records 734. I found other answers that receive credit for an operation the student did not perform. |
| D. A failed review removes an objective | **FIXED** | After 12 correct answers, a 100-day break and a failed review of 890, objective 3.1.B remained visible with 13 answers and the state `not yet proficient`. |
| E. A completed lesson exercise returns | **PARTLY FIXED** | The original IM3 example has changed. I reproduced the same failure with IM1 Lesson 3.4, question 3, and skill 37, form 0. |
| F. History limits lose evidence | **PARTLY FIXED** | The separate seed lookup prevented the original repeat. The objective still lost its evidence after 15,000 subsequent records. Export and deletion now support multiple calls. |
| G. Incorrect prerequisites | **PARTLY FIXED** | Most named links have changed. I found remaining unnecessary and missing prerequisites in skills 489, 740, 1016, 1036, 1054, 1057 and 1062. |
| H. Earlier work occupies most of the session | **PARTLY FIXED** | An uncertain AP student now receives a class question on the second day. Earlier work can still exceed half when class work is available. I reproduced seven earlier questions in twelve with AP 3.2. |
| I. Missing lesson evidence | **FIXED** | The three named IM3 exercises now return 686, 873 and 827 respectively. Four IM1 independent questions remain excluded. |
| J. AP transfer question identity | **FIXED** | Row 776, attempts 1 and 13, now have distinct identities. The first uses `real.imaginary.multiplicity.guaranteed`. The second uses `unmatched.partnerReal.partnerImaginary`. |
| K. Grades and score displays | **PARTLY FIXED** | The original numerical gradebook displays have changed. I found a student score display, parent correct-answer totals and other numerical results. |
| L. Last-answer date from another course | **FIXED** | With only AP answers, the IM3 teacher report returned zero answers today and `lastAt: null`. |
| M. Incomplete or unjustified answers | **FIXED** | Skill 133 now asks for a possible explanation. The quadratic trigonometric questions collect all solutions. Skill 965 collects ordered corners across two cycles. |
| N. Missing IM1 objective | **FIXED** | All 145 source objectives have report entries. Skills 112 and 113 now supply the Module 7 objective. |

### Review 1 findings that review 2 left partly fixed

| Finding | Decision | Evidence |
|---|---|---|
| 1. Early mistakes prevent mastery | **PARTLY FIXED** | Two errors followed by 12 correct answers produced mastery for 890. Exhaustion still prevents recovery. |
| 3. Credit for unrelated mathematics | **PARTLY FIXED** | The original mappings have improved. A polynomial addition error still removes subtraction mastery. |
| 4. Changing assignments removes mastery | **FIXED** | Objective 6a remained mastered after changing from Lesson 6.1 to 6.4. The failed AP review also remained visible. |
| 5. Repeated exercises | **PARTLY FIXED** | I found no identical complete public questions among the 63,863 available forms. Different wording and different skill IDs still permit the same mathematical exercise. |
| 6. Incorrect prerequisite graph | **PARTLY FIXED** | The graph has fewer unnecessary links. The remaining examples below still affect repair. |
| 7. Excessive repair | **PARTLY FIXED** | The new first-question rule improves repeated uncertainty. The calculation still counts some earlier work as class work. |
| 10. Missing questions and evidence | **PARTLY FIXED** | All 1,069 skills generate questions. I obtained evidence for 368 of 372 IM1 independent parts and all 384 IM2 parts. Some evidence has the wrong meaning. |
| 11. Different questions lose their identity | **PARTLY FIXED** | AP transfer identity is corrected. The Daily Practice version remains 2 across changes to question content and skill meaning. |
| 12. Grades and inconsistent reviews | **PARTLY FIXED** | The main reports share the mastery calculation. I reproduced a teacher review count of one when the practice queue had no question. |
| 13. Course activity and review work are mixed | **PARTLY FIXED** | Course counts and dates are correct. Earlier objectives can still receive the class-work label. |
| 14. Seven later skills lack prerequisites | **FIXED** | Skills 336, 339 and 881 have reasonable documented root decisions. Skills 626, 730, 884 and 988 have incoming links. Every root has an explanation. |
| 15. Question forms omit required mathematics | **PARTLY FIXED** | The original examples have improved. AP check 940 still permits mastery without demonstrating the required matrix operations. |
| 19. Evidence limits freeze or lose work | **PARTLY FIXED** | The former export and deletion row limits are substantially improved. The mastery calculation still discards older records. |

## 2. Findings that block approval

All file paths below are relative to `apps/math/` unless stated otherwise. Skill numbers are positions in `curriculum/skill-links.json`.

### 1. An addition error removes subtraction mastery

**Critical — BLOCKS IM2 and IM3**

**Files**

- `curriculum/skill-links.json`, skill 686
- `curriculum/im2/independent/module-11.json:35`
- `lib/mastery/lesson-evidence.ts:40–85`
- `lib/mastery/state.ts:98–142`

IM2 has separate objectives for adding and subtracting polynomials.

Skill 686 contributes to both. It also contributes to IM3 objective 2e.

I gave a student 12 correct answers on 686 and 12 correct answers on 687. I then submitted an incorrect answer to IM2 Lesson 11.1, question 3.

The question is

\[
(6x^2-5x+8)+(2x^2+9x-3).
\]

The correct answer is

\[
8x^2+4x+5.
\]

The question contains no subtraction of one polynomial from another.

The actual report changed as follows.

| Objective | Before the addition error | After the addition error |
|---|---|---|
| Add polynomials | Mastered, 24 answers | Not yet proficient, 25 answers |
| Subtract polynomials | Mastered, 12 answers | Not yet proficient, 13 answers |

The teacher receives an incorrect diagnosis of the student's subtraction skill.

The problem also works in the other direction. Addition-only evidence contributes to the subtraction objective.

**Smallest correction**

Separate addition and subtraction evidence. Assign the result of each independent question to the operation it checks. A question that checks both operations can supply both results when the application checks the operations separately.

**Search for the same defect**

List every skill with more than one objective. Compare the operations in each generated form, independent question, checkpoint and AP check part with each objective.

Start with skills 262, 263, 265, 507, 663, 664, 675, 686 and 903.

### 2. AP check 940 can prove two objectives without the required mathematics

**Critical — BLOCKS AP Precalculus**

**Files**

- `lib/precalc/practice/matrices-transfer.ts:147–183`
- `curriculum/precalc/check-part-skills.json`, row 940
- `lib/mastery/lesson-evidence.ts:96–121`
- Skills 1040, 991 and 1041

The split of skill 991 is useful. The AP check does not maintain the same distinction.

Attempt 1 gives

\[
S(x,y)=(2x,y)
\]

followed by a counterclockwise rotation of 90 degrees.

The complete matrices are

\[
S=\begin{pmatrix}2&0\\0&1\end{pmatrix},\qquad
R=\begin{pmatrix}0&-1\\1&0\end{pmatrix}.
\]

Therefore,

\[
RS=\begin{pmatrix}0&-1\\2&0\end{pmatrix},
\qquad
(RS)^{-1}=\begin{pmatrix}0&1/2\\-1&0\end{pmatrix}.
\]

The separate evidence for 4.13.A uses only the top entry of the first column of \(S\). The student can copy **2** from the given rule.

The separate evidence for 4.13.C asks for the original \(x\) when the output is \((6,6)\). The answer is **3**.

I generated all 12 attempts. The answer to the inverse part alternates between 3 and −3.

I supplied correct answers to only `column` and `undo`. I marked the other four parts incorrect on every attempt. I distributed the attempts across different days.

The actual mastery calculation returned these results.

| AP objective | Report |
|---|---|
| 4.13.A — Associate a transformation with a matrix | **Mastered** |
| 4.13.B — Compose transformations | Needs help |
| 4.13.C — Determine the inverse transformation | **Mastered** |

The student never supplied a complete transformation matrix or an inverse transformation.

**Smallest correction**

Remove the separate mastery credit for `column` and `undo` until the check collects enough information to establish each operation. The existing Daily Practice skills can provide that evidence.

**Search**

Inspect all 18 entries in `check-part-skills.json`. For each resulting evidence group, assume the student fails every other part. Determine whether that group alone proves its assigned skill.

### 3. Growth and decay always receive the same IM1 result

**High — BLOCKS IM1**

**File:** `curriculum/skill-links.json`, skills 262, 263 and 265.

The objectives **Graph exponential growth** and **Graph exponential decay** use exactly the same three skills.

The report receives the same answers, guess adjustment, memory calculation and latest result for both objectives.

I supplied 12 correct answers across the three skills. Both objectives became mastered.

I then supplied a correct answer to skill 265, form 4, followed by an incorrect answer to form 5.

Form 4 is growth.

\[
y=2(3)^x
\]

Form 5 is decay.

\[
y=(1/6)^x+1
\]

For form 5, the asymptote is \(y=1\). The graph decreases and becomes flatter.

Both objectives changed to `not yet proficient`.

A teacher cannot use this report to distinguish difficulty with growth from difficulty with decay.

**Smallest correction**

Use separate growth and decay evidence. The application already has skills 807 and 806 for these operations. Check their suitability for IM1 before reusing them.

**Search**

Group the objectives of each course by their complete set of required skill IDs. Examine every group that contains more than one objective. Shared evidence is reasonable for equivalent source objectives. Distinct operations need distinguishable results.

### 4. Students still receive exercises they have completed

**High — BLOCKS all four courses**

**Files**

- `curriculum/im1/independent/module-3.json:242`
- `curriculum/repeated-questions.json`
- `lib/mastery/questions.ts:10–17`
- `convex/mastery.ts:217–224`
- Skills 37, 1021, 1024, 1032 and 1062

The exclusion list contains 277 forms. It prevents many repeats. It misses some exercises that use the same mathematics with different wording.

#### IM1 example

Lesson 3.4, independent question 3, asks for the intersection of

\[
y=2x-5,\qquad y=-x+7.
\]

Solving gives \(3x=12\). The intersection is \((4,3)\).

Daily Practice skill 37, form 0, gives the same equations and asks for the same solution with an additional check.

I supplied the successful lesson submission to the actual server calculation. Daily Practice selected skill 37, form 0, as the fourth question.

The student's history subsequently contained both identities.

- `math.im1.lesson.3.4.independent.q3`
- `daily.2.0`

Both counted as independent evidence for skill 37.

The exclusion list for skill 37 contains form 2. It does not contain form 0.

#### IM2 and AP example

Skill 1062, form 19, and skill 1021, form 3, ask students to solve the same equation over the same interval.

\[
2\sin^2\theta-3\sin\theta+1=0,
\qquad 0\leq\theta<2\pi.
\]

Factoring gives

\[
(2\sin\theta-1)(\sin\theta-1)=0.
\]

The solutions are

\[
\frac{\pi}{6},\quad\frac{\pi}{2},\quad\frac{5\pi}{6}.
\]

The AP form also asks for the two quadratic roots. The underlying equation and its complete solution are unchanged.

I found two more matching equations between those skills.

| IM2 skill 1062 | AP skill 1021 |
|---:|---:|
| Form 1 | Form 15 |
| Form 19 | Form 3 |
| Form 38 | Form 46 |

Skill 1032, form 0, also contains the complete problem from skill 1024, form 0.

**Smallest correction**

Replace the repeated exercises or exclude their repeated forms. Extend the existing comparison to include equations, numerical inputs, domains and requested results. Compare across skill IDs.

The existing exclusion mechanism can handle these corrections.

### 5. A student can exhaust all proof and review questions

**High — BLOCKS all four courses**

**Files**

- `lib/practice/skill-questions/types.ts:7`
- `convex/mastery.ts:217–240`
- `app/student/[course]/practice/page.tsx:42–57`

I repeated the exhaustion experiment from review 2.

| Student history | Actual result |
|---|---|
| IM1 skill 0, 56 errors followed by four correct answers | Not yet proficient |
| IM1 skill 1, 56 errors followed by four correct answers | Not yet proficient |
| Next question | None |
| Teacher help list | Both skills identified |
| Student message | Ask the teacher for help |

The warning is correct. The application still has no recovery procedure that records fresh proof.

I also used all 59 available forms of skill 890. Form 3 is reserved for lesson work. I supplied correct answers and advanced the clock by 300 days.

Objective 3.1.B became `review due`. The teacher received a warning. The application could not supply a review question.

The teacher can explain the mathematics. The teacher cannot make a fresh question available through the existing recovery process.

**Smallest correction**

Provide additional distinct forms when the original bank runs out. Alternatively, provide a supported way to record a new independent teacher assessment against the same skill.

Keep the original seed history. Do not reset the student's evidence.

### 6. The history limit still removes established mastery

**High — BLOCKS all four courses**

**File:** `convex/mastery.ts:31–91,191–209`.

I supplied 12 successful answers to skill 890 over different school days. Objective 3.1.B became mastered.

I then supplied 15,000 subsequent Daily Practice records for other skills.

| Measurement | Before | After |
|---|---|---|
| Objective 3.1.B | Mastered | Not measured |
| Evidence count | 12 | 0 |
| Next form for skill 890 | 12 | 12 |

The additional lookup correctly prevented reuse of form 0. The report still lost the earlier evidence.

The function has four separate limits.

| Source | Records read |
|---|---:|
| Daily Practice | 15,000 |
| AP submissions | 2,000 |
| IM3 specific-skill attempts | 2,000 |
| Other lesson submissions | 4,000 |

The AP and lesson queries also read attempts that do not establish new mastery. Those attempts can displace valid earlier evidence.

The database retains the records. The report discards their effect.

**Smallest correction**

Calculate mastery from the complete relevant evidence. Use indexed reads for the required skills and activities, or process records in bounded pages.

A count limit must not silently change the meaning of a report.

### 7. The teacher's review count can describe unavailable work

**High — BLOCKS all four courses**

**Files**

- `convex/mastery.ts:325–342`
- `lib/mastery/next.ts:163–185`
- `components/teacher/ClassPractice.tsx:40–66`
- `components/teacher/ClassObjectives.tsx:48–67`

I supplied one incorrect answer to IM1 skill 0. I advanced the clock by 100 days. I opened IM3 Lesson 6.1 and supplied correct answers until the application stopped.

The result was

| Measurement | Value |
|---|---|
| IM3 objectives 6a and 6b | Mastered |
| Next question | None |
| Unavailable skills | None |
| Teacher reviews due | **1** |
| Teacher help list | Empty |

The teacher calculation counts a skill when it has an unused question and its scheduled date has passed.

The student calculation excludes a skill with a recent error from ordinary review. An earlier missed skill also needs a previous `met` state to enter that repair path.

The two calculations disagree.

There is a second display issue. `ClassObjectives.tsx` shortens the state label at the first period. Both of these labels become **Proficient**.

- `Proficient. Answer correctly on another day to master it.`
- `Proficient. A review is due.`

The teacher cannot distinguish the two groups from the heading.

**Smallest correction**

Use the same review eligibility rule for the teacher and student. Give the class report separate labels for `proficient` and `review due`.

### 8. Earlier work can exceed half while current class work is available

**High — BLOCKS all four courses**

**Files**

- `convex/mastery.ts:139–185`
- `lib/mastery/next.ts:100–162`
- `components/student/DailyPractice.tsx:18–32`

The cause is the combination of report visibility and class target selection.

The calculation retains earlier objectives after failed reviews. That is correct for reporting. It also adds their skills to the class targets.

I established mastery of AP skills 890 and 965. I advanced the clock by 100 days and supplied an incorrect review for each. I assigned AP Lesson 3.2.

The actual Lesson 3.2 skills are 885 and 891.

I then supplied only correct answers.

| Question | Skill | Application reason | Actual work |
|---:|---:|---|---|
| 1 | 885 | Class | Current |
| 2 | 30 | Check | Earlier |
| 3 | 885 | Class | Current |
| 4 | 896 | Check | Earlier |
| 5 | 891 | Class | Current |
| 6 | 890 | Return | Earlier |
| 7 | 890 | Repair | Earlier |
| 8 | 42 | Check | Earlier |
| 9 | 891 | Class | Current |
| 10 | 965 | Return | Earlier |
| 11 | 965 | Class | Earlier |
| 12 | 885 | Class | Current |

The student received **seven earlier questions and five current questions**.

The application counted two earlier returns and one earlier class question as current work.

**Smallest correction**

Keep the report objectives visible. Build the set of current class skills from the assigned lessons. Count earlier returns and repairs against the earlier-work allocation.

### 9. The graph still sends students to unnecessary work and omits required work

**High — BLOCKS the courses identified below**

**Files:** `curriculum/skill-links.json` and `lib/mastery/next.ts:54–99`.

I traced both incoming links and their earlier dependencies. The following examples remain.

| Course and skill | Evidence and student effect | Smallest correction |
|---|---|---|
| IM1 **489** | Form 0 translates a triangle and reflects it across \(y=-2\). The student can complete it without rotating a polygon. The graph requires rotation 486. | Select the transformations used by the form. |
| IM2 **740** | Form 0 compares \(\cos\theta\) with \(1/2\). The student must reject \(2\pi/3\), where cosine is \(-1/2\). The required skill 233 solves linear equations with a system of two lines. | Require graphical intersection and trigonometric graph reading. |
| IM2 **1054** | Form 37 uses the Triangle Proportionality Theorem. The graph has no path to skill 555. It requires the SSS and SAS similarity skill 554. | Require the theorem used in the selected proof. |
| IM2 **1057** | Form 37 gives radius 10 and an outside segment of 16. The tangent length is \(\sqrt{26^2-10^2}=24\). No prerequisite path reaches the Pythagorean calculation in 563. | Include the Pythagorean operation for length questions. |
| IM2 **1062** | Form 0 asks for the solutions of \(2\sin\theta=\sqrt3\). They are 60° and 120°. The graph requires factoring 709 or the Square Root Property 710. Neither is necessary. | Separate basic and quadratic trigonometric equations. |
| IM3 **1016** | Form 3 asks students to combine \(\ln x+\ln(x-4)=\ln12\). The algebraic candidates are −2 and 6. Only 6 is valid. No prerequisite path reaches 825, 709, 718 or 1020. | Use the existing logarithm property and quadratic-equation skills for these forms. |
| AP **1036** | Form 37 uses \(y=\sqrt{x^2+144}\) near \((5,13)\). At \(x=5.5\), \(y\approx13.200\). The estimated slope is 0.40. The path through 978 requires polynomial sign charts or quadratic inequalities by graphing. | Require branch selection, substitution and change in values for this form. |
| AP **1040** | Form 0 identifies a reflection and constructs a 90° rotation matrix. Its complete prerequisite path contains only 990, 988 and 0. It gives no repair for a student who cannot identify the rotation. | Connect geometric transformations to the forms that use them. |

Several of these errors affect a student who enters the course late. A missing prerequisite can cause repeated attempts at a target the student cannot yet solve.

**Search**

For each skill, group the forms by mathematical operation. Compare each group with all mandatory prerequisite paths. Check both directions.

- Can a student solve the form without the proposed prerequisite?
- Does the form require an operation that has no path in the graph?

Use the existing separate skills where possible.

### 10. Some checkpoint and independent answers still prove too much

**High — BLOCKS IM1 and IM2**

**Files**

- `curriculum/checkpoint-skills.json:27,151`
- `curriculum/im2/independent/module-8.json:328–352`
- `lib/mastery/lesson-evidence.ts:40–85`

The original rotation and trigonometric identity errors are corrected.

I verified the replacement calculations.

- IM1 13.3 rotates \((8,-2)\) about \((2,1)\). The result is \((5,7)\). The application records 486.
- IM2 13.3 now asks for \(\cos80^\circ\cos20^\circ+\sin80^\circ\sin20^\circ\). The answer is \(\cos60^\circ=1/2\). The application records 734.

Other mismatches remain.

| Question | What the student demonstrates | Recorded skill |
|---|---|---|
| IM1 4.6 checkpoint | Select the correct branch and evaluate \(f(3)=5\). | 74 — Graph piecewise-defined functions |
| IM2 8.2 checkpoint | Solve \(2x-6=0\). The answer is 3. No graph is supplied or required. | 37 — Use graphs to solve equations, an IM1 objective |
| IM2 8.6 independent question 1 | Evaluate the second branch at \(x=2\). The answer is 5. | 75 — Graph piecewise, step and absolute value functions |
| IM2 8.6 independent question 2 | Evaluate \(2\lfloor-1.5\rfloor=-4\). | 75 — The same graphing objective |

The second example can change an IM1 graphing report after an IM2 algebra question.

**Smallest correction**

Map each question to a skill that checks the operation actually required. Exclude the answer from mastery when there is no suitable existing skill.

### 11. Changed questions retain the old Daily Practice identity

**High — BLOCKS courses with existing records from the earlier bank**

**Files**

- `convex/mastery.ts:31–35,73–81,217–224`
- `lib/practice/skill-questions/b21.ts:2125–2137`
- Earlier `b21.ts:1881–1894` at `8615ed11f`

The application uses the same version number, 2, before and after the changes.

I compared the earlier and current generator code for skill 991.

| Earlier question | Current question |
|---|---|
| 991, form 0 — Find an inverse transformation | 991, form 0 — Compose two transformations |
| Earlier inverse question | 1041, form 0 — The same inverse question |

The skill ID for 991 has not changed.

I supplied an earlier version-2 answer for skill 991, form 0. The current report credited objective 4.13.B. It gave no evidence to 4.13.C.

The queue subsequently offered 1041, form 0.

This produces two errors. An old inverse answer becomes composition evidence. The student can receive the old inverse exercise again.

**Smallest correction**

Preserve the meaning of existing attempts when a question moves between skills. Distinguish changed forms from unchanged forms. Prevent the moved exercise from becoming available again.

If no real student has used the earlier bank, confirm that fact before release. In that case, this historical defect does not prevent a clean start.

### 12. Numerical results remain in the course interface

**High — BLOCKS IM3 under the teacher's reporting rule**

**Medium — DOES NOT BLOCK the other courses by itself**

**Files**

| Location | Remaining result |
|---|---|
| `components/student/SpeedRoundGame.tsx:181–188` | Displays **Final Score**, the number correct and the best streak. |
| `app/student/[course]/study/speed-round/page.tsx:8–16` | Makes the game available through the IM3 study area. |
| `components/parent/ParentPortalClient.tsx:103–110` | Displays counts correct on the first try and after review. |
| `components/precalc/Dashboard.tsx:249` | Displays the number of correct step answers out of three. |
| `components/precalc/student/TransferPractice.tsx:466` | Displays the same numerical step result. |
| `components/teacher/StudentCompetencyDetailGrid.tsx:93–96` | Converts a stored percentage into an individual-answer verdict for a standard. |
| `app/api/practice-tests/complete/route.ts:28–37`, `convex/study.ts:645–668` | Returns a numerical score and question count to the browser. |
| `app/api/activities/submissions/route.ts:352–371` | Returns `score` and `maxScore`. |

The IM3 Final Score is an explicit student score report. It conflicts directly with the teacher's rule.

The AP and parent counts are less serious. They remain numerical summaries of correct answers. They should use skill states or progress descriptions.

The main mastery pages use the shared objective calculation. I found no numerical grade export in the revised AP response interface. The teacher feedback selector now uses the three permitted answer results.

**Smallest correction**

Remove the visible Final Score. Show the skills that need further practice. Replace aggregate correct-answer totals with skill states where appropriate.

Keep the numerical values required for internal checking. Do not send aggregate scores to a browser that does not need them.

## 3. Other findings and release conditions

### 13. The new practice exception is reasonable

**DOES NOT BLOCK**

I accept the author's decision to relax the half-practice limit after the student has missed every available class skill.

I independently simulated repeated uncertainty.

| Starting lesson | Day | Current class questions | Earlier questions |
|---|---:|---:|---:|
| IM3 6.1 | 1 | 6 | 6 |
| IM3 6.1 | 2 | 1 | 11 |
| AP 3.1 | 1 | 2 | 10 |
| AP 3.1 | 2 | 1 | 11 |

The AP student's second day now starts with skill 890. The IM3 student's second day starts with 824.

I also simulated a student who starts with no known skills. The student learns a skill after its required prerequisites are known.

My AP student established both Lesson 3.1 objectives within the ten simulated days. My IM3 student established 6a and still needed help with 6b.

I did not reproduce the author's exact 13-versus-27 or 12-versus-14 totals. Those results depend on the assignment schedule, the simulation period and the learning model.

The educational reason for the exception is sound. Six questions that a student cannot yet solve can consume time needed for prerequisite instruction.

I would retain these rules.

1. Start each day with an available class question.
2. Keep earlier work at or below half while current class work is available.
3. Permit additional repair after all available class skills have been missed.
4. Return to the class skill when the necessary repair is complete.

Finding 8 must still be corrected. It concerns the incorrect classification of earlier work.

### 14. Some excluded lesson questions have identifiable mathematics

**DOES NOT BLOCK**

I obtained the following counts by passing complete first submissions through `lessonResults`.

| Course | Independent question parts | Parts receiving evidence |
|---|---:|---:|
| IM1 | 372 | 368 |
| IM2 | 384 | 384 |

All three IM3 examples identified in review 2 now receive the requested evidence.

Some of the four excluded IM1 questions have useful mathematical content.

For example, `curriculum/im1/independent/module-14.json:394` gives

\[
P=(0,0),\quad Q=(8,0),\quad R=(0,6).
\]

The midpoint of \(QR\) is \((4,3)\). Its distance from \(P\) is 5.

This exercise uses both midpoint and distance calculations. The application receives only the final distance.

Excluding it from mastery is reasonable. A single incorrect final answer cannot identify which operation failed.

**Correction**

Keep uncertain evidence excluded. Collect separate intermediate results only when the teacher needs separate skill evidence.

### 15. Export and deletion have improved

**DOES NOT BLOCK for the tested student record sizes**

**File:** `convex/studentData.ts:12–257`.

I ran the actual export and deletion handlers against in-memory records. No real student records were accessed or deleted.

| Student records | Exported | Deletion calls | Remaining records |
|---:|---:|---:|---:|
| 8,001 | 8,001 | 1 | 0 |
| 15,001 | 15,001 | 2 | 0 |
| 30,001 | 30,001 | 3 | 0 |

The handlers now support the record sizes that failed review 2.

Two limitations remain.

- `studentData.ts:63–64` rejects an account operation when the entire database contains more than 1,000 roster imports.
- The export retains numerical assessment fields from the source records. It is an operator data export. It must remain separate from the parent and teacher mastery reports.

The first issue needs correction before the installation approaches that roster limit. Read the roster imports in pages.

My simulation did not test actual Convex transaction byte limits or an interrupted production deletion.

### 16. A complete teacher review of the graph can follow release

**DOES NOT BLOCK**

I counted the graph directly.

| Measurement | Result |
|---|---:|
| Skills | 1,069 |
| Prerequisite links | 1,761 |
| Skills without a reported objective | 254 |
| Cycles found | 0 |
| Roots without an explanation | 0 |
| Objective placements outside the skill's lesson list | 0 |
| Mandatory links from a later first teaching location | 0 |

The graph is structurally much better than the earlier version.

I do not require the teacher to inspect every link before the first class. The incorrect links identified in this review need correction first.

### 17. Graph drawings and written justifications require teacher judgment

**DOES NOT BLOCK with a clear assessment limit**

I checked skill 965, form 32.

The lift begins at height 3. It reaches height 15 after three seconds. It remains there for three seconds and returns in two seconds.

The first two cycles have these corners.

| Time | Height |
|---:|---:|
| 0 | 3 |
| 3 | 15 |
| 6 | 15 |
| 8 | 3 |
| 11 | 15 |
| 14 | 15 |
| 16 | 3 |

The submitted fields now collect important ordered features from both cycles.

That is useful mathematical evidence. It does not establish the student's ability to draw the complete graph accurately.

The same limit applies to constructed proofs, written explanations and mathematical arguments.

**Correction**

Explain that the automatic result covers the checked mathematical features. The teacher must inspect the complete drawing or justification when the course objective requires it.

### 18. The 254 skills without reported objectives are reasonable in principle

**DOES NOT BLOCK**

A progressive graph needs intermediate skills.

For example, selecting an elimination method and solving a complete system are different operations. The first can support the second without needing its own course objective.

I accept the use of unreported skills for prerequisite checks and practice.

The teacher still needs the reported objective to cover the mathematics in the source list. The application must not move a required assessed operation into an unreported skill and then omit that operation from proof.

## 4. Independent verification

### Objective coverage

I compared the source lists with the current graph.

| Course | Source entries | Report objectives | Result |
|---|---:|---:|---|
| IM1 | 145 | 145 | All normalized source names present |
| IM2 | 130 | 128 | Two topic labels excluded. Some source names are rewritten or corrected. |
| IM3 | 105 | 105 | All source codes present |
| AP Precalculus | 90 | 90 | All source codes present |
| **Total** | **470** | **468** | Correct total after the two exclusions |

The IM2 naming changes include spelling corrections and changes from topic names to statements of student capability. I did not establish a separate missing IM2 objective.

The objective count does not establish that the evidence proves each objective. Findings 1–3 demonstrate that distinction.

### Graph sample

I inspected the lesson positions, objectives and incoming links of more than 100 skills. I included all 49 new skills, 1020–1068.

The existing-skill sample included the following groups.

| Area | Skill IDs |
|---|---|
| IM1 arithmetic and algebra | 0, 2, 7, 14, 17, 26, 30, 36, 37, 49, 74, 99, 112, 113, 121, 137, 138, 149, 174, 176, 178, 241, 242, 262, 263, 265, 288 |
| IM1 geometry | 425, 433, 437, 443, 468, 480, 483, 486, 489, 497, 498, 500, 502, 503, 507 |
| IM2 geometry and probability | 514–517, 538, 542, 543, 548, 551, 552, 554–556, 562, 567, 568, 570, 580, 591, 617, 626 |
| IM2 algebra and trigonometry | 663, 664, 669–671, 675, 682, 686, 687, 703, 709, 710, 717, 718, 724, 730, 731, 734, 739, 740 |
| IM3 | 766, 783, 806–809, 811, 814, 821–827, 829, 832, 836, 873, 874, 881, 884, 890, 897, 912–914, 994, 1013–1016 |
| AP Precalculus | 885, 891, 899, 903, 926, 957, 965, 966, 968, 969, 974, 975, 978, 988–991 |

### Question sample

I generated all **64,140** forms from the 59 question files.

| Check | Result |
|---|---:|
| Skills with generators | 1,069 |
| Forms per skill | 60 |
| Forms excluded from Daily Practice | 277 |
| Available forms | 63,863 |
| Identical complete public questions among available forms | 0 |
| Generated keys rejected by their own checker | 0 |
| Longest skill ID | 111 characters |
| Longest answer | 90 characters |
| Largest number of fields | 6 |

The Daily Practice API permits 180 characters for the skill ID, 200 for an answer and 16 answer fields. The generated questions fit these limits.

I independently solved a sample of **104 skills with two seeds each**. I compared my calculations with the generated keys. I also examined additional forms for the earlier findings and suspected evidence errors.

| Seeds | Skills |
|---|---|
| 1 and 22 | 0, 2, 7, 14, 17, 30, 49, 112, 113, 137, 138, 149, 174, 176, 241, 288, 433, 437, 480, 486, 497, 498, 538, 543, 548, 555, 556, 562, 567, 568, 617, 669, 709, 710, 717, 718, 730, 731, 783, 808, 809, 811, 814, 825, 826, 827, 829, 832, 881, 897, 912, 913, 914, 994, 1016 |
| 0 and 37 | Every new skill from 1020 through 1068 |

I also checked all 60 forms of skill 1021 and all 60 forms of skill 1022 against independently evaluated trigonometric equations and inequalities. I included interval boundaries.

**I found no confirmed incorrect mathematical answer key in this sample.** I found questions that establish less mathematics than their assigned reports claim.

Some independent calculations follow.

| Skill and form | Calculation | Key |
|---|---|---|
| 137, 1 | Least-squares line gives slope −1.618280 and intercept 49.462366. | Correct |
| 137, 22 | Least-squares line gives slope 7.763441 and intercept 61.924731. | Correct |
| 486, 22 | Rotation of \((-6,4)\) about \((0,4)\) by 270° gives \((0,10)\). | Correct |
| 718, 22 | \(7x^2+6x-2=0\) gives \(x=(-3\pm\sqrt{23})/7\). | Correct |
| 811, 1 | \(450e^{0.057(1.5)}=490.1677\). | Correct |
| 874, 0 | Probabilities are 0.20, 0.48 and 0.32. The expected value is 2.12. | Correct |
| 914, 22 | \(2\cos(4\theta)=-\sqrt3\) gives \(5\pi/24,7\pi/24,17\pi/24,19\pi/24\) on the stated interval. | Correct |
| 1016, 2 | \(\ln(2x)+\ln(11x)=9\) gives \(x=e^{4.5}/\sqrt{22}=19.1917\). | Correct |
| 1020, 0 | \(x(x+7)=8\) gives −8 and 1. Only 1 is valid. | Correct |
| 1025, 37 | \(w-1/6=7/8\) gives \(w=25/24\). | Correct |
| 1030, 37 | The diameter endpoints give center \((1,2)\) and squared radius 40. | Correct |
| 1038, 0 | Vector \((-3,5)\) has length \(\sqrt{34}\) and direction approximately 121°. | Correct |
| 1041, 0 | The determinant is −2. The inverse has rows \((-1,1.5)\) and \((2,-2.5)\). | Correct |
| 1055, 37 | The altitude is \(\sqrt{5\cdot180}=30\). | Correct |
| 1056, 0 | The horizontal distance is 6 m. The height is \(6\sqrt3+1.7\approx12.1\) m. | Correct |
| 1060, 0 | \(9\pi/(24\cdot14)=0.08415\). | Correct |
| 1063, 37 | \(63x^3=7875\) gives \(x=5\). The remaining quadratic has discriminant −75. | Correct |
| 1068, 37 | \(2^{3x-1}\geq7^x\) gives \(x\geq\ln2/\ln(8/7)\approx5.191\). | Correct |

The exhaustive checker test establishes that the application accepts its own answer keys. Independent solution of the sample provides the separate mathematical check.

### Student simulations

I used the actual `nextFor`, `saveAnswer`, `studentResults`, `objectiveReports` and teacher practice calculations with an in-memory database substitute. The school-day calculations started on 4 January 2027.

| Student | Observed result | Judgment |
|---|---|---|
| Strong IM1 student | The first two skills reached three reported objectives with 12 answers each. | Correct |
| Strong IM2 student | The three required initial skills supplied 12 combined answers on one day. The result remained proficient. | Correct |
| Strong IM3 late joiner | Both 6a and 6b reached mastery with 12 combined answers each. | Correct |
| Strong AP late joiner | Both 3.1.A and 3.1.B reached mastery after three days. | Correct |
| Student with large gaps | Earlier skills received practice. The student could return to the target. Some prerequisite paths remain incorrect. | Partly correct |
| Repeated uncertainty | Each new day began with a class attempt when one was available. | Acceptable exception |
| Student in two courses | The daily count and last-answer date remained separate. Shared evidence still permits incorrect objective credit. | Partly correct |
| Student after a long break | An incorrect review removed mastery and retained the objective in the report. | Correct |
| Student with exhausted questions | The teacher received a warning. No fresh proof remained. | Failed |
| Student with older evidence beyond the history limit | The skill's next seed was preserved. Established mastery disappeared. | Failed |

### API and page review

The Daily Practice route checks student identity, course enrollment, input size and the selected form. The mutation checks the server-selected question before recording an answer.

`convex/dailyPractice.ts` now imports and checks the question bank separately. The main mastery report module does not directly import that bank. This is a useful improvement.

The student, parent and teacher objective pages share the objective-state calculation. They also share any incorrect evidence supplied to that calculation.

I did not run a deployed Convex server, browser sessions, production rosters or classroom timing tests. The review was local and read-only. I did not use the repository test results as evidence of approval.

## 5. Exact conditions for approval

### Conditions for all four courses

I would require these corrections before students use the application for mastery decisions.

1. Preserve established evidence when the history exceeds a query limit.
2. Provide fresh proof and review after the student exhausts a skill.
3. Prevent completed exercises from returning under different wording, skill IDs or evidence sources.
4. Separate current class work from earlier objective repair.
5. Make the teacher's review count agree with available review work.
6. Distinguish proficiency from review due in the teacher report.
7. Correct the verified prerequisite and evidence errors that affect the course.
8. Preserve the meaning of earlier question records if those records exist.
9. Repeat the student simulations after these corrections.

I do not require a strict half-practice limit after every available class skill has been missed.

### IM1 — NOT APPROVED

In addition to the common conditions:

- Separate growth and decay evidence.
- Correct the repeated Lesson 3.4 exercise.
- Correct the piecewise-function checkpoint mapping.
- Remove unnecessary rotation repair from transformation questions that do not use rotation.
- Keep all 145 objectives, including the restored Module 7 objective.

### IM2 — NOT APPROVED

In addition to the common conditions:

- Separate polynomial addition and subtraction evidence.
- Correct the Lesson 8.2 and 8.6 evidence mappings.
- Correct the prerequisite paths for 740, 1054, 1057 and 1062.
- Prevent repeated trigonometric equations across IM2 and AP.
- Preserve the 128 objective reports and the two topic-label exclusions.

### IM3 — NOT APPROVED

In addition to the common conditions:

- Correct the missing logarithm-property and quadratic-equation prerequisites for skill 1016.
- Prevent earlier polynomial evidence from producing incorrect IM3 results.
- Remove the visible Final Score and numerical assessment summaries.
- Verify the complete Module 6 progression with a late joiner who lacks earlier algebra.
- Preserve all 105 objectives from `measure/course-objectives.md`.

### AP Precalculus — NOT APPROVED

In addition to the common conditions:

- Correct AP transfer row 940 before it can establish 4.13.A or 4.13.C.
- Inspect the other split AP checks for the same evidence problem.
- Correct the unnecessary inequality repair for 1036 and the missing transformation dependencies for 1040.
- Prevent earlier AP objectives from entering the current class allocation.
- Preserve the distinct identities of row 776 and the 90 AP objective codes.

**I would not authorize the 4 January 2027 release for mastery reporting.** The current version is substantially improved. The remaining incorrect reports and exhausted-question dead ends are sufficient to withhold approval.

A complete teacher inspection of the graph and a real classroom timing trial can follow a corrected release. Neither is a reason to delay the corrections identified here.