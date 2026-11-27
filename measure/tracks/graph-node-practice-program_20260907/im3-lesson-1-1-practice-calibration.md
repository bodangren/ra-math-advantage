# IM3 Lesson 1-1 practice calibration

Use the [practice component rubric](./practice-component-review-rubric.md). The score is the number of passed checks divided by the number of applicable checks.

## Evidence and limits

- Source objectives and source citations: `measure/tracks/graph-node-practice-program_20260907/im3-module-1-phase-audit.json`.
- Current phase payloads: `apps/integrated-math-3/curriculum/lesson-1-1-revised.ts`, as served by `http://127.0.0.1:4177/review/catalog`.
- Six Worked sequences have visible Chrome verification in the approval report: numbered steps and TeX render; table rows/outputs match on Examples 1 and 5; graph point counts and conclusions are present on Examples 1, 2, and 6; no KaTeX errors or page overflow.
- The 39 focused app tests passed. Relevant tests include `apps/integrated-math-3/__tests__/review/lesson-1-1-practice.test.ts` and `apps/integrated-math-3/__tests__/convex/seed/lesson-1-1-practice-v2.test.ts`. The first builds synthetic answers and envelopes, then calls server grading; the second uses a fake database and calls the query handler directly. These tests do not establish signed-in student rendering, entry, submission, or review.
- Preview lint passed all 36 phase and viewport checks. It verified the rendered formats and visible controls. A signed-in student browser submission and grading run is still open. Therefore mark Check 3 and Check 5 U for every Guided and Independent phase. Check 5 is — for read-only Worked.
- F means an observed failure. U means the required evidence is absent. No critical content defect was observed. A U score does not mean a pass. The rubric accepts a phase only when all applicable checks pass.

## Ratings

Marks are ordered: **Source objective / Mathematics / Representation / Phase role / Response and grading**.

| Example and student objective | Phase | Marks | Score | F or U evidence |
|---|---|---:|---:|---|
| 1. Find the axis and vertex; choose symmetric inputs; calculate outputs; graph; state domain and range. Source: Reveal p. 4 Example 1; Int3_0101_practice items 1–6, 27–32; F-IF.C.7a, F-IF.B.5. | Worked | P / P / P / P / — | 4/4 | — |
| 1. Same objective with a new quadratic. | Guided | P / P / U / P / U | 3/5 | **U3:** prompt/payload requests a table and graph, but student-view rendering is not verified. **U5:** only mocked submission grading is covered by tests. |
| 1. Same objective with a new quadratic and no copied Guided values. | Independent | P / P / U / P / U | 3/5 | **U3:** student-view table and graph are not verified. **U5:** signed-in entry and grading are not verified. |
| 2. Read one graph maximum; sketch a second parabola from its vertex/intercept/reflected point; compare maxima and explain. Source: Reveal p. 4 Example 2; Int3_0101_practice items 7–10, 44–45; F-IF.C.9, F-IF.B.4, F-IF.C.7a. | Worked | P / P / P / P / — | 4/4 | — |
| 2. Same objective with p and q. | Guided | P / P / U / P / U | 3/5 | **U3:** graph and plotted response controls are in the payload; student-view rendering is not verified. **U5:** signed-in entry and grading are not verified. |
| 2. Same objective with new functions r and s. | Independent | P / P / U / P / U | 3/5 | **U3:** graph and plotted response controls are in the payload; student-view rendering is not verified. **U5:** signed-in entry and grading are not verified. |
| 3. Build and expand a price-times-sales model; find and interpret its vertex; state feasible inputs and outputs. Source: Reveal p. 5 Example 3; Int3_0101_practice items 11–12, 39–41; F-BF.A.1a, F-IF.B.4, F-IF.B.5. | Worked | P / P / P / P / — | 4/4 | — |
| 3. Same objective with a theater model and continuous domain. | Guided | P / P / U / P / U | 3/5 | **U3:** response fields and their display are not verified in the student view. **U5:** signed-in entry and grading are not verified. |
| 3. Same objective with a museum model and continuous domain. | Independent | P / P / U / P / U | 3/5 | **U3:** response fields and their display are not verified in the student view. **U5:** signed-in entry and grading are not verified. |
| 4. Evaluate a quadratic at both interval endpoints; divide output change by input change. Source: Reveal p. 6 Example 4; Int3_0101_practice items 13–18; F-IF.B.6. | Worked | P / P / P / P / — | 4/4 | — |
| 4. Same objective with g on [−2, 3]. Expected endpoint outputs 18 and 13; rate −1. | Guided | P / P / U / P / U | 3/5 | **U3:** input display is not verified in the student view. **U5:** signed-in entry and grading are not verified. |
| 4. Same objective with h on [−1, 2]. Expected endpoint outputs −5 and −2; rate 1. | Independent | P / P / U / P / U | 3/5 | **U3:** input display is not verified in the student view. **U5:** signed-in entry and grading are not verified. |
| 5. Read two endpoint values from a table; calculate average rate of change. Source: Reveal p. 6 Example 5; Int3_0101_practice items 19–24; F-IF.B.6. | Worked | P / P / P / P / — | 4/4 | — |
| 5. Same objective from a p table on [1, 5]. Expected outputs 8 and 48; rate 10. | Guided | P / P / U / P / U | 3/5 | **U3:** table and response display are not verified in the student view. **U5:** signed-in entry and grading are not verified. |
| 5. Same objective from a q table on [−2, 4]. Expected outputs 30 and 6; rate −4. | Independent | P / P / U / P / U | 3/5 | **U3:** table and response display are not verified in the student view. **U5:** signed-in entry and grading are not verified. |
| 6. Estimate average rate from a graph; verify with labeled values; interpret interval, direction, and units. Source: Reveal pp. 7–8 Example 6; Int3_0101_practice items 25–26, parts a–b; F-IF.B.6. | Worked | P / P / P / P / — | 4/4 | — |
| 6. Same objective with annual electric bicycle sales, 2012–2020. Expected exact rate 0.2125 million units/year. | Guided | P / P / U / P / U | 3/5 | **U3:** graph and student plotting/response display are not verified in the student view. **U5:** signed-in staged estimate, exact verification, and grading are not verified. |
| 6. Same objective with annual city water use, 2014–2022. Expected rate −1.5 million cubic meters/year. | Independent | P / P / U / P / U | 3/5 | **U3:** graph and student response display are not verified in the student view. **U5:** signed-in staged estimate, exact verification, and grading are not verified. |

## Mathematical checks

- Example 1: Worked rule is `x² + 2x − 3`, with vertex (−1, −4), outputs 0, −3, −4, −3, 0, domain all real numbers, and range y ≥ −4. Guided vertex is (2, −3). Independent vertex is (3, 4).
- Example 2: Worked maxima are 5 and 2, and the reflected point is (2, −1). Guided reflected point is (−2, 1); maxima are 4 and 3. Independent reflected point is (4, −3); maxima are 6 and 1.
- Example 3: Worked revenue is −100x² + 1000x + 81,600, maximized at x = 5, price $145, revenue $84,100, feasible x from 0 to 34. Guided and Independent models, maxima, prices, feasible domains, and revenue ranges agree with their prompts. The lesson calls this revenue, consistent with the source audit.
- Example 4: Guided endpoint outputs are 18 and 13, so rate is −1. Independent outputs are −5 and −2, so rate is 1.
- Example 5: Guided rate is (48−8)/(5−1) = 10. Independent rate is (6−30)/(4−(−2)) = −4.
- Example 6: Worked estimate is about 0.55 billion dollars/year; exact rate is 0.527. Guided exact rate is 1.7/8 = 0.2125 million units/year. Independent rate is (74−86)/8 = −1.5 million cubic meters/year.

## Result

There are 60 observed passes across 84 applicable checks: 24/24 for Worked and 36/60 for Guided and Independent. The score is 71.4%. All six Worked phases pass. No Guided or Independent phase is accepted yet because its student-view representation and response/grading checks remain U. No critical defect was observed in the supplied content, catalog payload, or inspected mocked-test evidence. Repeat the 12 practice checks in a signed-in student view, including a correct answer, a plausible error, and allowed equivalent forms.
