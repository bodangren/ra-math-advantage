# Business Math curriculum and knowledge graph audit

15 December 2026 · Graph Node Practice Program · Task 3.5 · Repository revision `0add618e5`

This report records the starting point. See the [implementation and verification report](./bm2-implementation-verification.md) for the changes, classroom checks and release limits.

## Decision at the start of the audit

**Keep the graph as a lesson index. Do not use it yet to decide individual mastery, placement or remediation.** It covers all 89 lessons. It can still direct a student to the wrong lesson after an error. Some published examples also give incorrect answers.

Start with the ledger in Lessons 1.2–1.6. Then resolve what each unit must produce. Use those decisions to align the worked examples, practice, assessments and graph.

- The [lesson review](./bm2-lesson-review.csv) gives all 267 objective statements, the current mapping counts and a proposed verification task for each of the 89 nodes. Read the three objectives together. A repeated objective is still one requirement in its lesson.
- The [prerequisite review](./bm2-prerequisite-review.csv) gives the source, target, alternate path, recommendation and reason for each of the 147 links. These are curriculum judgments. No link has changed.

## What the records establish

I used the [published seed plan](../../../apps/bus-math-v2/lib/curriculum/published-manifest.ts) as the record of what the repository would publish. I compared it with the [course overview](../../../apps/bus-math-v2/curriculum/accounting_excel_curriculum.md), eight lesson matrices, authored lessons, workbooks and data. I treated differences with the matrices as decisions for the course owner. This review checks the course against its own stated requirements. It does not certify alignment with an external standard or verify a deployed database.

| Check | Result | Meaning |
| --- | --- | --- |
| Lesson coverage | 56 core lessons, 24 project stages, 8 assessments and 1 capstone | Every lesson has exactly one node and one blueprint. |
| Standards | 85 distinct codes. All per-lesson sets agree. | Lessons 1.8–1.10 have empty sets in both sources. Agreement cannot establish completeness. |
| Graph structure | 89 unique nodes, 147 distinct links, no missing endpoint or cycle | 49 links have an alternate path. Removing one such link can leave the same restriction in place. |
| Activity records | 196 unique mappings for 208 published activities | All mapped lessons, renderers, inputs, grading settings and standard codes agree. None permits spaced review. |
| Practice | 55 guided, 74 independent and 67 assessment mappings | Of the 74 independent mappings, 71 reference journals. Of those, 22 are project or capstone checkpoints. |
| Numerical keys | All 98 results in Units 2–8 agree with independent calculations under the lesson assumptions. | Each unit quiz repeats seven earlier questions and answers. The 49 repeated items give no fresh test of transfer. |

The [graph](../../../apps/bus-math-v2/curriculum/skill-graph/) labels 87 nodes as skills and two as assessment tasks. All nodes and blueprints carry `reviewed`. The 12 unmapped activities are in 1.1, 1.8–1.10, 1.11 and 2.11. Keep the exclusions until an individual response supports the intended claim. The published activities still exist. The [accounting event pilot](../../../apps/bus-math-v2/lib/practice/accounting-equation-event-activities.ts) remains gated.

## 1. Correct the opening ledger before students use it

The sources below refer to [Unit 1 authored lessons](../../../apps/bus-math-v2/lib/curriculum/generated/unit1-authored.ts). I verified the conflicting statements in the published seed plan.

| Lesson and source lines | Reproducible result | Correction |
| --- | --- | --- |
| 1.2 · 571–605 | The pasted table plus three new rows gives assets of 8,760 and liabilities of 5,350. Equity is 5,000 + 960 + 340 − 500 = 5,800 after drawings. The difference is −2,390. The page gives 8,760, 5,150 and 3,800. | Reconcile the underlying entries and the sign of drawings. Reclassification alone cannot balance these rows. Keep the separate notebook examples distinct. |
| 1.3 · 1025, 1084, 1138–1144 | With this lesson's own opening balances, buying equipment for cash and collecting a receivable each move value between assets. Each has zero effect on total assets. The net change is 3,000 − 200 + 2,000 − 600 = 4,200. **12,960 = 7,850 + 5,110.** The published 13,260 leaves a difference of 300. | Ask for the affected accounts and net category changes. Check each event. Explain where the opening equity of 3,610 comes from. |
| 1.4 · 1450, 1498 | The narrative changes equity to 5,410. The exercise uses a separate balanced set with 12,260 = 6,250 + 6,010. Both claim the same prior close. | Identify a new case or carry one verified ledger forward. Update the worked example in the blueprint. |
| 1.5 · 1812, 1852, 2079 | The lesson claims a completely missing transaction breaks balance. Omitting both sides can preserve equality, as 2.5 correctly teaches. A quiz explanation treats a debit to Cash for a deposit as an error. | Contrast a missing side with a missing event. Trace a deposit using the Cash rule in 2.1. Test faults that a zero difference cannot detect. |
| 1.6 · 2213–2253 | The custom rule accepts negative Cash and rejects negative Accumulated Depreciation. The simple option names B6, but the pasted table puts the exception in B7 with headers in row 1. | Apply the exception to the named account. Verify both negative cases, a blank and a valid category. |

Lesson 1.5 also asks for at least three errors at line 1866. The corrected table at line 2213 changes only two entries. It supplies the missing Office Supplies category and moves Prepaid Rent to assets. Negative Accumulated Depreciation is valid here.

The six Unit 1 group datasets balance. The defect concerns the lesson examples and their handoff. Preserve the valid datasets.

## 2. Separate what students calculate from what they can build and explain

In all 49 core lessons in Units 2–8, the graph title matches the first published objective. The next two objectives require spreadsheet work and an explanation. The [publication code](../../../apps/bus-math-v2/lib/curriculum/published-manifest.ts) at lines 1852–1880 and 1934–1965 replaces much of the authored teaching text. It uses the first numerical question for guided practice. The check repeats that question, adds a second question and scores only the final answer. A workbook journal can supply useful evidence if a teacher checks the actual work.

Three examples show why the score needs a narrow meaning.

- In 2.6, the question gives the corrected amount of 640. A student can copy it without locating an error.
- In 5.4, the student can subtract the supplied accumulated depreciation of 6,000 from 16,000. A correct book value of 10,000 reveals nothing about depreciation per unit.
- In 6.5, a sale at 80 with cost 60 gives a profit of 20. The margin is 25%. The markup is 33⅓%. The final question asks for 20. A student who uses the wrong denominator can still pass.

The [blueprints](../../../apps/bus-math-v2/curriculum/skill-graph/blueprints.json) contain no `guidedPracticeSpec`. All 89 mode maps are empty. The 33 noncore records share a generic worked-example direction. This does not mean students have no guided activities. It means the graph cannot establish a complete worked, guided and independent sequence for the same skill. Lessons 1.1, 1.3, 1.5 and 1.6 have no independent mapping.

Keep 1.11 and 2.11 as assessment tasks. Use that pattern for 3.11–8.11. Separate the 24 project stages and the capstone from individual skills. Together these changes would separate **31 current skill records** from the 56 core candidates. Keep stable identifiers. Review each core candidate for independent errors before splitting it. A grade for a group workbook requires individual evidence before it can support a claim about a student.

## 3. Resolve the unit requirements

The table identifies the main differences between the [lesson matrices](../../../apps/bus-math-v2/curriculum/), [reviewed instruction](../../../apps/bus-math-v2/lib/curriculum/reviewed-instruction.json), [project objectives](../../../apps/bus-math-v2/lib/curriculum/generated/), [datasets](../../../apps/bus-math-v2/resources/datasets/) and [workbooks](../../../apps/bus-math-v2/resources/student-workbooks/). The lesson review covers the remaining checks.

| Unit | Decision and evidence needed |
| --- | --- |
| 1 · Balance sheet | Reconcile the case above. Test classification, transaction effects, validation, chart links and page layout separately. In 1.11, application prompt 3 targets 1.4 and prompt 4 targets 1.3. Follow the standard and response content. |
| 2 · Transactions | The matrix limits the trial balance to a conceptual check. The unit plan and 2.5 require preparation. Choose the product. The teacher workbook at `Ledger!E18:E20` checks the accounting equation. It cannot demonstrate posting to debit and credit columns. Locate the required account classification and spreadsheet rules. |
| 3 · Statements | The 3.8 objective specifies two statements. The unit plan at line 181 requires three. Define the scope of the cash summary and where students learn closing entries. The 3.6 student workbook contains no formula to repair. Give students a faulty link and verify the repair after an input change. |
| 4 · Payroll | The 4.11 objective names `IF` and `XLOOKUP`. The class data supplies one hourly case with no lookup table. Provide pay types and a rate table. Include the overtime threshold and multiplier in the standalone quiz. |
| 5 · Depreciation | The 5.5 questions cover only double-declining balance. Require a comparison with straight-line expense for the same asset. The guided schedule needs a link to the statements or an explicit instruction to create it. Check the cash add-back separately. |
| 6 · Costing | The 6.8 objective requires first-in, first-out and last-in, first-out costing plus work in progress. All six group files omit opening work in progress and completed transfers. Supply them or state the assumptions. Use unequal cost-of-sales and inventory results in 6.2. Both are 150 today. |
| 7 · Financing | Lesson 7.4 checks investor return. Its matrix and workbook cover loan interest and principal. Teach both explicitly. Locate member contributions and distributions. Test periodic rates, a complete schedule and a downside case before the financing defense. |
| 8 · Integration | The 8.8 objective calls for an audited three-statement model and storyboard. The guided workbook has one operating sheet. All six group files lack opening equipment, debt and equity. Specify prior balances to import or supply a balanced opening position. Test link repair and a dashboard rebuild in 8.11. |
| Capstone | The [two milestones](../../../apps/bus-math-v2/lib/curriculum/generated/capstone-authored.ts) require a linked model, evidence list, thesis, written plan, timed tour and defense. The journal repeats the Lesson 10 prompts. Review each deliverable and the student's own contribution. |

The [teacher files](../../../apps/bus-math-v2/resources/workbooks/) use identical formula locations and expressions across Lessons 4–7 within each unit. A common model can support less scaffolding over time. Verify that it also supports the different tasks. For example, the Unit 8 teacher file labels `Operating Model!E18` as profit margin. It uses 1,500 / 16,000 = **9.375% operating margin**. The capstone uses the same label at `Operations!B15` for 1,480 / 16,000 = **9.25% net margin**. The difference is 20 of interest. Label both measures and ask the student to reconcile them.

## 4. Test necessity before a link controls readiness

The test for a hard prerequisite is whether a student must use the earlier operation to do the target task independently. A supplied value, another valid method or an existing workbook can change that answer. I traced all paths with the current direction from `from` to `to`. The counts below are proposed treatments of the current links. They do not describe observed blocks in a live class.

| Recommendation in the link review | Count | Action |
| --- | ---: | --- |
| Candidate | 5 | Test as a required operation under the stated conditions. For example, preparing a journal entry requires assigning the debit and credit sides. |
| Conditional | 28 | Specify what the student receives. Require only the part the student must derive. |
| Support | 36 | Use for instruction or review. Permit direct entry. |
| Workflow | 21 | Check whether the prior artifact exists. Avoid a skill gate. |
| Project input | 8 | Check the required inputs for each project. |
| Assessment coverage | 42 | Map each response to its actual target. Keep a diagnostic test accessible. |
| Capstone evidence | 6 | Inspect the portfolio against the milestone criteria. |
| Review direction | 1 | In 7.6, convert annual rates and terms before constructing a schedule from annual inputs in 7.3. Keep later auditing separate. |

Of 147 rationales, 146 repeat the two titles in a standard sentence. Replace that sentence with the required operation, conditions and a counterexample. The local records use `prerequisite`, `from` and `to`. The [shared planner contract](../../../packages/knowledge-space-practice/src/planner/v3-2-contract.ts) uses `prerequisite_for`, `sourceId` and `targetId`. A direct import would fail that contract. Converting every link into a hard prerequisite would preserve the curricular errors.

### Missing connections to test

Use these operations to find the cause of an error. Check the conditions before adding a prerequisite. No student needs to repeat an entire earlier project to demonstrate one operation.

| Later task | Earlier operation to check | How to isolate the error |
| --- | --- | --- |
| Classify a financed purchase in 5.2 or a loan receipt in 7.1 | Classify the account in 1.2 and trace both effects in 1.3 | Give equal cash receipts from a loan, a sale and an owner. Ask which matching accounts change. Check the revenue rule from 2.1 separately. |
| Update equity in 3.3 and the capstone | Calculate profit in 2.7. Distinguish a distribution from an expense. | Supply correct income first. A remaining difference points to the equity calculation. If equity now agrees, inspect income instead. |
| Compare depreciation methods in 5.5 | Calculate straight-line expense in 5.3 and declining-balance expense in 5.5 | There is no path from 5.3 to 5.5. Supply both schedules to isolate interpretation. Then remove one schedule to test construction. |
| Find target volume in 8.6 | Calculate contribution per unit in 6.7 | No Unit 6 node reaches 8.6. Set target profit to zero. Check break-even volume first. Restore the target and verify the result in the model. |
| Explain margin on the dashboard in 8.7 | Choose the denominator in 6.5 and the profit measure in 8.2 | Hold revenue fixed. Compare operating profit with net income after interest. A denominator error calls for different practice from a numerator error. |

### Decisions to test during repair

| Student case | Current path | Expected result |
| --- | --- | --- |
| A student can multiply price by volume but has never repaired a statement. | 8.1 has 25 ancestors through 3.6, 5.7 and 7.7. | Permit the input and output exercise. Check a live link with a changed value. |
| A student knows pricing but cannot reconcile inventory or unfinished jobs. | The only input to 6.8 is 6.7. Its ancestry misses 6.2, 6.3 and 6.6. | Inspect both inventory methods and the work-in-progress transfer in the draft. Route a transfer error to 6.6. Preserve valid pricing evidence. |
| A student can reconcile debt but cannot evaluate a downside case. | The path to 7.9 bypasses coverage under stress in 7.5. | Ask for cash available and required payments. Test shortfall separately from schedule construction. |
| A student misstates the sign of an inventory increase in 8.4. | 8.4 depends directly on broad model review in 8.2. The path to 3.4 is indirect. | Check the sign of working-capital adjustments from 3.4. Distinguish that error from a missed depreciation add-back in 5.7. Recheck cash on a new case. |
| A student presents a balanced capstone without explaining payroll. | The capstone has 43 ancestors. It directly requires 4.7 and 6.7. No project presentation is an ancestor. | The supplied model reconciles to 3,080 ending cash and zero balance difference without either explanation. Inspect the actual plan, reconciliation and defense. Do not require unrelated work. |

## Repair and verification order

1. Reconcile the Unit 1 source tables, calculations and examples. Test the signed entries and zero difference after each event. Recheck the lesson text and blueprint against the same case.
2. Decide the required unit products. Identify where students learn each spreadsheet operation. Use actual data and formulas to verify that the work is possible.
3. Separate tasks from skills. Preserve correct partial work. Replace reused final checks with fresh cases. Require a specific teacher criterion for each artifact or explanation.
4. Test the proposed links with direct entry, a correct answer, an isolated error and a successful retry. Confirm that the student returns to the original task. Keep adaptive use off until these checks pass.

### Verification limits

The Business Math curriculum, learning evidence, event grader and event writer suites passed **265 tests in 32 files**. App lint passed. The repository format check could not find `oxfmt`. App type checking could not find `vinext/types`. The app build could not resolve `@openrouter/sdk`. No dependencies changed.

The audit used local files and the generated seed plan. It did not evaluate student performance, inspect live submissions or certify every workbook, guide or renderer. No graph, course content, student record or deployment changed.
