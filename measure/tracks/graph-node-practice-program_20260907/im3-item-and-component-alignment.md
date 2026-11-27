# Integrated Math 3 item and component alignment

The review covers all 52 lessons at app baseline `dcd4857c3` and graph
baseline `af29a758bbc4593b6ba59dbe0cd0bf261df1b258`. The companion
inventories record 662 groups of numbered Word responses, 286 canonical
Worked example IDs, and 386 activity sections from the lesson seeds.
The review uses the Reveal textbook, Word practice sets, and the Common
Core State Standards. It also checks the actual seed output, projection,
renderer, and grade path for the available activities.
[Prerelease graph and source crosswalk](https://github.com/Reading-Advantage-Thailand/mastery-advantage/tree/af29a758bbc4593b6ba59dbe0cd0bf261df1b258/math/us-hs/review/prerelease-20261127)
· [Common Core Mathematics](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf)

## Apply an exact-skill check

1. Identify the learner action in each source item. Separate construction,
   reading, computation, and justification when one item requires several.
2. Match each response to the smallest graph skill that describes it.
   Record missing targets and placements. Keep concept and standard
   associations as curriculum evidence.
3. Inspect the learner surface. Check what the component shows, what the
   student can enter or place, and what the server grades. A Worked item
   can demonstrate a method and record acknowledgement.
4. Require a separate response for each exact practice claim. Grade a
   supplied graph reading separately from creating the graph. Attach the
   evidence to the skill that the response actually demonstrates.

The graph records 286 lesson-to-example links and 446 example-to-standard
links. It has zero example-to-skill edges. The Worked inventory gives
reviewed proposals, including partial or split mappings. Six example
records still lack an exact skill proposal. The 34 unplaced activities
are a count from a simulated clean run of the lesson seeds. A seed record
needs a learner route before it counts as practice.

Of 386 attached seed activities, 286 occur in Worked phases. Eight
attached activities carry an explicit mastery node ID. All eight are
in Lessons 1-1 or 1-2. The 58 distinct concrete projected or seed
activity IDs include draft, queue, and missing attachments. The other
240 saved projections are placeholders. These are counts from the app
source and local seed execution.

## Graph construction

Reuse the shared coordinate plane for point entry and the current
quadratic placement and grading path. Keep the student response until the
server returns a result. Give the student a keyboard or coordinate-entry
alternative. For Guided practice, check features one at a time. For
Independent practice, keep points, asymptotes, and the completed curve
on the grading side until the response is submitted.

| Source and skill | Student work | Grade |
|---|---|---|
| 1-1 and 1-2 quadratic graph construction. Reveal pp. 4, 13–16. Word 0101 Example 1 and Word 0102 Examples 1–5. F-IF.C.7a and A-REI.D.11 as applicable. | Place the vertex and another point, or place three points with distinct x-values for a short construction task. Complete the table and report roots when the source requires those parts. | Check the vertex and selected points against the assigned parabola. Grade roots separately. For an estimate, require a bracket or a reasonable approximation when the prompt calls for one. |
| 7-4 rational graph construction. Word 0704 Examples 1–4. F-IF.C.7d. | Mark the applicable asymptotes and place two points in each requested region of the domain. Mark holes and intercepts when the prompt requires them. | Check asymptote orientation and position. Check each point against the assigned function and its branch. Preserve domain exclusions. Include slant asymptotes in the item variants that require them. |
| 9-4 sine and cosine graph construction. Reveal pp. 446–448. Word 0904 Examples 3–4, items 11–16. F-IF.C.7e. | Place the midline and five quarter-period points. For Word item 11, graph `y = 3 sin θ` on one period starting at zero. | Check the midline and periodic features. The points are `(0,0)`, `(π/2,3)`, `(π,0)`, `(3π/2,-3)`, and `(2π,0)`. Grade the angle units and the requested period. |

The current quadratic grader already checks points as a set. The 7-4
rational adapter checks selected features and has no graph response. The
9-4 Worked example asks for a graph. Its attached teaching quiz displays
answers to amplitude and period questions. Build the actual learner
response for those graph skills.
[Point input](../../../packages/activity-components/src/primitives/coordinate-plane/CoordinatePlane.tsx#L39)
· [Quadratic grading](../../../apps/integrated-math-3/lib/activities/server-grading.ts#L435)
· [Rational adapter](../../../packages/math-content/src/knowledge-space/generators/advanced-math-adapters.ts)
· [Sine Worked lesson seed](../../../apps/integrated-math-3/convex/seed/seed_lesson_9_4.ts#L204)

## Priority alignment decisions

| Lesson and source | Finding and action |
|---|---|
| 1-2, Reveal pp. 15–16 and Word Examples 3–5 | The Worked renderer teaches exact roots where the source asks for an estimate by graphing. Restore crossing intervals or sign changes. Keep the landing context and require the learner to explain the relevant root. |
| 1-6, Reveal pp. 43–46 and Word Examples 1–5 | The fourth formula attempt in both modes has a negative discriminant. Bind that work to the nonreal-root skill. Keep discriminant classification and solving via the formula as separate responses. |
| 1-7 and 1-8, Word 0107 and 0108 | Add shaded regions for two-variable quadratic inequalities. The two-quadratic system in Worked 6–7 needs a two-curve renderer. The current second-equation helper expects a line or a constant. Word 0108 item 33 also needs a source correction before grading. |
| 2-1 and 2-3, Word 0201 and 0203 | Match graph reading to a graph-reading component. Include both displayed rules or graphs when comparing functions. Preserve all factors in a polynomial product. The polynomial generator now selects the correct operation for the exact skill. |
| 3-3, Word 0303 item 4 | The supplied identity fails when both variables are 1. Correct the expression or require a counterexample. |
| 4-1 and 4-4, Word 0401 items 7–8 and 0404 | Keep the online teaching pointer separate from a printed Worked solution. A pointwise sum or difference does not establish composition. Add a response for shading radical inequalities with the correct domain. |
| 5-1 and 5-4, Word 0501 item 34 and Reveal pp. 243–244 | Verify the intended grouping of the negative-base expression before grading real-valued graphs. Keep the geometric-series derivation open. The checked-in practice uses or extends formulas and needs a direct derivation task. |
| 6-3 and 6-4, Word 0603 items 9–20 and 0604 items 28–39 | Serve an exponential equation when the skill requires taking common or natural logarithms. Ask for the transformed equation if the method matters. Give inequalities and logarithmic regression distinct targets. |
| 7-4, Word 0704 items 11–12 | Support the slant-asymptote variants and grade graph construction. An asymptote-only response covers one part. Keep the horizontal asymptote at zero distinct from the absence of a horizontal asymptote. |
| 8-1 through 8-5, Word 0801–0805 | Grade study design, simulation event and trial model, graph construction, and interpretation separately. Expected counts do not establish the probability-weighted mean. A confidence interval for a mean gives no bound on one observation. |
| 9-6 and 9-7, Reveal pp. 465 and 473–474, Word Examples 2–3 | Repair tangent domain exclusions and distinguish principal angles from all solutions on an interval. For inverse-trig composites, check the argument domain, principal range, and exact or rounded result as requested. |

## Corrections and testing

- The exact Lesson 1-2 one-real-root card now opens in Guided mode and
  submits Guided evidence. The renderer still checks the component,
  exact activity ID, node ID, and eligibility.
- Legacy and canonical polynomial IDs now select addition or subtraction,
  or multiplication, as applicable. Existing operands and already
  appropriate operators keep their seed values.
- The Lesson 8-2 seed simulates the stated event with 20 spins per run.
  The Lesson 9-6 seed gives the correct tangent branch and asymptotes.
  The Lesson 9-7 seed and quiz use the open inverse-tangent range.
  The local 8-5 and 9-7 sources also correct the commute interpretation
  and the exact inverse-trig calculation.
- The focused runs pass 242 checks, including all 52 lesson seeds and the
  shared graph interaction tests.
  Formatting, scoped lint, and Measure Doctor pass. Three unrelated
  queue assertions still expect the old selected-pilot publication
  behavior. Full type checking and the app build require the missing
  local Vinext types, type-aware linter, and OpenRouter SDK.
- The fixes apply in source and clean seeds. Existing seeded lesson
  phases are skipped by these seed functions. A live data refresh
  and a signed-in browser run remain open.
