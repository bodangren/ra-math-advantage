# Business Math classroom acceptance

Daniel requested classroom readiness and direct OpenAI grading on 21 December 2026. Keep the [workbook requirements](./bm2-workbook-scope.md) and [verified course](./bm2-implementation-verification.md). Keep 13 weeks, eight units, 88 lessons and the capstone. Check the timetable before a schedule change. Keep files inside the app.

## Acceptance criteria

1. Save each attempt before grading. Send only relevant evidence to the selected provider. Reject invalid responses. Keep manual review available during an outage. Use simulated responses first. Request a replacement key by secure secret card and approval of the test cost before live use. Compare synthetic cases with teacher scores for all units and the capstone. Check privacy, latency, cost and scoring errors.
2. Restrict class results to the assigned teacher. Test transfers and inactive accounts. Show pending attempts. Support approval, individual criterion changes, a manual score, corrections and revisions. Record the observed defense separately from its plan.
3. Review the five required links and the evidence for 56 skills. Require event analysis in Lesson 1.1. Verify individual skills before enabling mastery. Record the introduction separately. Use eligible independent work after instruction. Require a teacher decision for graded workbooks. Exclude drafts, preliminary proposals, completion, aggregate grades and group results. Prevent duplicate credit.
4. Show students and teachers which skill needs work and why. Check prerequisite decisions, targeted practice, retention and spaced review. Verify a correction and a later independent success. Check keyboard access, school devices, timing and concurrent submissions.
5. Rehearse the data update and recovery on an isolated copy. Preserve previous evidence. Verify authentication, deployment and publication with the responsible release tracks. Check the deployed app as a student and teacher. Record manual acceptance and remaining limits.

## Workbook model settings

The server selects the provider with `BM2_WORKBOOK_PROVIDER`. Use `openai` for direct grading. Supply `OPENAI_API_KEY` through the runtime secret service. Set `BM2_OPENAI_GRADING_MODEL` to a model that supports [structured responses](https://developers.openai.com/api/docs/guides/structured-outputs). Leave the provider unset to retain the OpenRouter spreadsheet role. Use `manual` to disable model requests. The app never sends a failed request to another provider.

The server sends the assignment, locked values, rubric cells and their checks. It omits profile fields. Student explanations can still contain personal details. Use synthetic responses until the school has reviewed data handling. The direct request sets `store` to false. Test configuration, provider refusal, missing cells and the 15-second time limit before use.
