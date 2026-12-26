# Business Math capability graph

The graph covers 88 unit lessons and 13 capstone weeks. It has 56 reviewed skills and 45 tasks. The tasks include 24 project stages, eight assessments and 13 capstone workbooks. Use the node kind to distinguish a skill from a task.

Each capstone week uses standard `CAP-9.1`. The final task keeps its original ID, `math.bm2.skill.9.1`, and supplies the standard heading. Use the lesson number in the metadata to find the week. A student can use the practice links to review individual skills. A team task gives no mastery credit.

The five prerequisite edges describe required operations. Lesson order, project order and use of the same dataset do not establish a prerequisite. The [review of the original 147 edges](../../../../measure/tracks/graph-node-practice-program_20260907/bm2-prerequisite-review.csv) records the decisions. The readiness tests use the shared knowledge space engine to check direct entry, missing operations and independence between units.

The published lesson provides the example, the activity IDs and the grading criteria. Run `../../node_modules/.bin/tsx scripts/project-business-practice.ts` from the app directory after a lesson change. Run `npm test -- __tests__/curriculum`. Check the resulting diff. Keep the review documents out of student responses.

The activity map has 168 rows for 56 skills. Each of 55 skills has a worked example in the blueprint. Each also has one guided activity, one independent activity and one assessment.

Lesson 1.1 version 3 has three required event activities. Students study a loan, compare two purchases and analyze an owner investment. The server scores the structured answers. A teacher must review the model and explanation before they can count toward mastery. The earlier notebook activities and the exit ticket cannot establish event mastery. The adaptive pilot remains inactive. The graph excludes project scores and aggregate assessments from individual evidence.

Use a numerical answer only for the calculation the question asks. Use the submitted cells and the rubric to evaluate a model. A submission records participation. A teacher decides the grade. No workbook grade activates adaptive practice or spaced review.
