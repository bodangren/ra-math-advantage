# Findings in detail

Date: 28 December 2026. Commit: `b4b9c0782`. Read the [engineering review](../../reports/mastery-advantage-engineering-review-2026-12-28.md) first.

These are the records of the reviewers and the two checkers. Each title gives the first severity, the result of the second check and the final severity.
Read "Correction" before you use a finding. "[working files]" names temporary scripts that are not in the repository. The three tables of proposed links are in [proposed-links](./proposed-links/).

One statement in these records is wrong. R1, SF-2 and ALG-5 report that no relation from skills to objectives exists. The upstream release holds one in `objective-and-standards-crosswalk.json`. The app does not read it.


## ALG-1 [critical → reproduced, major] The review rule removes real prerequisites, so about four of five true dependencies of the strand are not in the graph

**What happens.** 1. The project compared 1,735 candidate pairs. It called 1,195 of them 'check this method', 454 'related skill', 19 'skip' and only 67 'prerequisite'. 2. The rule was: if a part can be supplied, or another method exists, the pair is not a prerequisite. 3. The 1,735 pairs stay in a CSV in measure/. The graph and the app do not hold them as links. 4. In this strand the CSV lists 450 such pairs. The upstream graph has 60 prerequisite links into the 265 strand skills. 5. I solved one real question for each of 55 skills. 58 fixed operations have no hard link: 51 have no link and 7 are stored only as 'supports'. Only 12 are present and right. 6. 42 of these 58 pairs are in the project's own 'Conditional check rows'. The project saw them and did not use them. 7. computeWeightedReadiness returns score 1 when no prerequisite edge exists.

**Test.** compare.py: H missing 51, H wrong strength 7, H present 12. Estimate for the strand: 286 fixed hard links missing or too weak (95% sampling range 235 to 339). ready.test.ts used the real computeWeightedReadiness on the upstream graph. State: all skills mastered except the four factoring skills at 0.1. Output now: 'simplify rational expressions' score 1 ready, 'factor cubes' score 1 ready. With my proposed links: 0.1 blocked for both.

**Example.** Maya scores 0.1 on all four factoring skills. The upstream graph gives readiness 1.00 for IM3 7a. The first 7a question needs y^2+2y-24 = (y+6)(y-4) and y^2-12y+32 = (y-4)(y-8) before anything can cancel. She cannot start it.

**Argument against.** The recorded decision says 'Do not create links to meet a target percentage', and a student can use another method. The first part is right, and I propose only links that a solved step proves. The second part does not support 'no link'. In 7a every credited question needs a factored polynomial. 'Several methods exist' means 'at least one of these methods is necessary', not 'nothing is necessary'. The same review also says that it found no basis to remove a link only because one part permits another method. That contradicts the first result. Some of my 58 decisions are judgement, so a strict reader can lower the count. If only the 42 pairs that the project also listed are kept, the estimate is about 200.

**Cause.** The test for a hard link was 'can any student avoid this step on any version of the task?' It must be 'must this student use this step to do the target as it is taught and assessed?' The graph has no place for the rejected but real dependencies.

**Required result.** Each target skill has a decision for every operation in its worked solution: required, one of several methods, support, or no node. A skill with no reviewed decision is shown as 'prerequisites not known', never as ready.

**Sources.** ['measure/tracks/graph-node-practice-program_20260907/hs-prerequisite-review.csv', 'measure/tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md:5684', 'measure/tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md:6297', 'packages/knowledge-space-core/src/weighted-readiness.ts:52', 'kst-srs.v3.2/SPECIFICATION.md:170', 'kst-srs.v3.2/SPECIFICATION.md:1197']

**Second check.** I drew 24 fresh skills at random (8 for each strand, none in an author's sample). I solved each one before I read the proposed links, then compared with the graph (reproduce-1/draw.py, sample.py). Result: 28 fixed operations that have a node. 7 are stored as prerequisites, 3 only as supports and 18 are absent. So 75% are not hard links. 17 of 24 targets have a gap. I also counted the CSV: 1,735 pairs, 450 of them in this strand, 60 hard links into the strand. 42 of the author's 58 pairs are in the CSV.

**Correction.** The gap is real, but the title names the cause too widely. Across the three author samples, 114 of 198 gaps (algebra 42 of 58, functions 29 of 76, geometry 43 of 64) were in the project's conditional list. In my sample it was 5 of 21. The rule rejected about half of the gaps. Nobody compared the others. In my small algebra sample 2 of 7 operations were present, against 12 of 70 for the author. The app does not load this graph today, so the harm is a blocked function and not a wrong decision now.

## ALG-2 [major → reproduced, major] The specification cannot express 'one of these methods', so method choice in algebra gives either a false block or a false ready

**What happens.** Section 2.5 uses the minimum over hard links and a weighted average over soft links. Neither means 'at least one'. In the sample, 12 dependencies in 11 of the 55 targets are of this type and none is usable: 10 have no link and 2 are stored as supports. Examples: factoring methods for 1h and 7k, a method for the reduced 2x2 system in three-variable systems, and direct or synthetic evaluation for the Factor Theorem.

**Test.** ready.test.ts, block anyOf, target 'solve quadratic equations by factoring'. No link and all four methods failed: 1.0 ready. Four hard links and trinomials mastered: 0.1 blocked. Four links of weight 0.5 and trinomials mastered: 0.325 blocked. Correct answers: blocked, ready, ready. Estimate for the strand: 51 such groups (95% sampling range 27 to 80).

**Example.** Leo has mastered trinomial factoring at 1.0 and scores 0.1 on GCF, grouping and difference of squares. The equation is x^2-5x+6 = 0. He can solve it. With four hard links the engine gives 0.1 and blocks him. With no link the engine also calls a student ready who fails all four methods.

**Argument against.** The graph can use one broad factoring node, 11h. That node exists, but it is four methods as one skill, so one weak method spoils it. It moves the problem and does not solve it. The specification can also stay simple if targets are split by equation type. That costs many more skills and more practice time.

**Cause.** The specification took a KST with only 'and' relations. Method choice is an 'or' relation. Because the model had no such relation, reviewers correctly refused hard links and the information was lost.

**Required result.** A prerequisite can be a group. The group is satisfied when the student has at least one method that is enough for the tasks of the target. Readiness takes the best member of the group and then the minimum over groups.

**Sources.** ['kst-srs.v3.2/SPECIFICATION.md:170', 'kst-srs.v3.2/SPECIFICATION.md:301', 'packages/knowledge-space-core/src/weighted-readiness.ts:59']

**Second check.** I read SPECIFICATION.md 165-190 and weighted-readiness.ts 40-85 in full. I calculated the case by hand from that code: four hard links give min 0.1, four links of 0.5 give 0.325, no link gives 1. The 13 edge types in section 3.2 contain no 'one of' relation. My own 20 fresh targets had one clear 'one of' case (radical equations then need a linear or a quadratic method).

**Correction.** The effect is latent today: the app readiness graph has 0 prerequisite links, so no student gets the false block now. The count of 51 groups is an estimate. My sample does not confirm the number.

## ALG-3 [critical → reproduced, critical] A blank student is 'ready' for 236 skills, and evidence uses skill IDs that the app graph does not contain

**What happens.** 1. The student screen builds its list from projectApprovedReadinessGraph. This keeps only approved skills and approved links. 2. It returns 236 skills and 0 links. 3. Every one of the 236 has readiness 1 for a student with no work. 4. 105 are in the IM1 view and 131 in the IM2 view. IM3 and AP have 0. 5. The 126 skills that IM3 questions credit use math.us-hs IDs. The app graph uses math.im1, math.im2, math.im3 and math.precalc IDs. 0 of the 126 IDs exist in the app graph. A learned skill therefore cannot satisfy a link in that graph, even after the links are approved. 6. Adding a link as 'draft' does not help. It removes the target skill from the list. 7. If links are added without entry evidence, the opposite error occurs, because an unknown prerequisite counts as mastery 0.

**Test.** ready.test.ts: approvedSkills 236, approvedPrereqEdges 0, readyForStudentWithNoWork 236, creditedSkills 126, creditedIdsInAppGraph 0. ready2.test.ts: my proposals added as draft reduced the list from 236 to 227 with 0 links. Upstream graph with no evidence: 891 of 1,012 skills ready; 46 of my 55 targets ready now, 6 of 55 with the proposed links. The screen filters the list to published lessons; I read that step and did not run it.

**Example.** A new IM2 student with zero answers gets readiness 1.0 for each of the 131 approved IM2 skills. An IM3 student with three perfect answers on factoring gets a card for math.us-hs.skill.solve-quadratic-equations-by-factoring. No link in the app graph starts at that ID.

**Argument against.** The project decided to keep draft links out of placement until curriculum review ('Keep automatic transfer off'). That is a safe choice for blocking. It is not safe for the word 'ready'. With no approved links the honest output is 'not known', and the screen says 'Ready to learn'.

**Cause.** Absence of data has a favorable default in one place (no link = 1) and an unfavorable default in another (no evidence = 0). There are also two ID systems for one graph and no translation in the readiness path.

**Required result.** One skill ID for one skill in all courses. Readiness has a separate 'not known' value for a missing review and for missing evidence. A short entry check or a proved later skill supplies the missing evidence before a gate can block.

**Sources.** ['apps/math/convex/student/knowledge_state.ts:97', 'apps/math/convex/student/knowledge_state.ts:144', 'apps/math/lib/curriculum/skill-graph-loader.ts:170', 'packages/knowledge-space-core/src/weighted-readiness.ts:70', 'apps/math/app/student/[course]/knowledge-state/page.tsx:306', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json']

**Second check.** a.rep.test.ts ran the real loader and projection. Output: 936 skills, 27 links (20 reviewed, 7 draft), 236 approved nodes, 0 approved links, IM1 105 and IM2 131. 0 of the 126 credited IDs are in the app graph. Upstream with no evidence: 891 ready. c.rep.test.ts: a student with 12 correct IM1 checkpoints and a student with 12 wrong ones both got ready 105.

**Correction.** I read, but did not run, the change from 236 to 227 when links are added as draft. The page shows only skills with a published, open lesson, so a student sees a shorter list. The page has the same filter in all courses.

## ALG-4 [major → reproduced, major] Real algebra evidence is discarded because a question must show one whole skill to count

**What happens.** 1. The audit rule is: 'A hold means the response does not show the full skill or has no exact current skill.' A held question gives no credit. 2. Objective 1f (complex operations) has four Independent questions: equal parts, add and subtract, multiply, divide. All four are held. 1d, 1r and 1u also have questions and no credit. 3. Objective 4j has three questions. One is credited, and it goes to 4i (simplify radicals). 4. The three credited questions in Lesson 2.3 under 2e test 'is this a polynomial'. The add question 2.3-2 is held because 'Addition alone covers only part of the combined addition-and-subtraction skill'. The subtract question 2.3-3 is also not credited. The add-and-subtract skill gets its credit from Lesson 4.1 (operations on functions), a module later. 5. Objectives 1h, 1i and 1j all credit one skill, 'solve quadratic equations by factoring' (2, 1 and 2 questions), so the data cannot separate them. 6. The app has a separate practice set for complex operations. It saves to im3_skill_attempts and gives no mastery evidence.

**Test.** Read only. Python count over the credit file and the IM3 question list for the 21 algebra lessons: 45 objectives, 180 Independent questions, 144 credited. Zero credited: 1d (4 questions), 1f (4), 1r (1), 1u (1).

**Example.** Ana answers all four complex-number questions correctly: 5+y+(3x-7)i = 9-3i, one add and subtract set, one product and one quotient. Her evidence for 1f is 0 of 0. Ben gets all four wrong. His evidence for 1f is also 0 of 0.

**Argument against.** The hold protects against credit for a skill that the question does not show. That is right for a full mastery decision. But the hold also deletes the evidence. A partial answer can count for its part without a claim about the whole. Without this, 1f can never be reported as mastered or not mastered.

**Cause.** The credit map allows only one skill for each whole question. There is no way to record 'this question covers part A of objective 1f'.

**Required result.** Each objective lists its required parts, and each question type names the part that it tests. Mastery needs independent evidence for every required part. No Independent question ends without an objective, and an objective without evidence is visible to the teacher.

**Sources.** ['measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:7', 'measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:90', 'measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:92', 'measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:141', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json', 'apps/math/convex/study.ts:701']

**Second check.** credit.py joins the 476 seeded Independent questions to the credit file. 1.3-4 to 1.3-7, 2.3-2 and 2.3-3 have no credit. Audit lines 90-93 and 141-142 give the quoted hold reasons. a.r2.test.ts D: perfect answers to 1.3-5, 1.3-6 and 1.3-7 made 0 cards.

**Correction.** Solve by factoring has 5 credited questions (1.4-1, 2, 4, 5, 6), as claimed. The four holds for 1f have different recorded reasons: two say no exact or narrow skill exists, one says the operation skill is draft, one says the product question is compound. The cause is thus both the one-skill rule and missing part skills.

## ALG-5 [major → reproduced, major] One idea is stored as several unconnected skills, so evidence does not add up to the class objective or move to the next course

**What happens.** 1. In IM1 Modules 6 and 7 the coded objectives (6a, 6c, 6e, 6g, 6i, 7a, 7c, 7e, 7g) and their small parts are separate skill nodes. 2. I found 16 groups in one course where one node is the union or a copy of others. 15 have no link of any type between them. 3. I found 19 groups across courses. 12 have no link. Example: 'Binomial Theorem' is one node in IM3 2.5 and another in AP 1.11 with no link. 4. The graph has 0 equivalent_to links. 5. The two modules have 99 skills in 10 lessons. Many are too narrow to report, such as 'Evaluate a graphical claim when an intersection is outside the viewing window' and 'Represent a two-digit number and its digit reversal'. 6. Other nodes are too broad for one decision: 11h (four factoring methods), 9g (three system methods) and 10g (add, subtract and multiply radicals). The default rule for an essential objective needs three variants.

**Test.** dup.py: same course 15 of 16 groups without a link, cross-course 12 of 19 without a link, equivalent_to 0. Time check: Module 6 has 59 skills. 59 x 3 = 177 independent items in 11 instruction periods = 16 items per 43-minute period, before instruction.

**Example.** An IM3 student has three correct Binomial Theorem results in Lesson 2.5. In AP Topic 1.11 the skill is a different node with 0 evidence. An IM1 student who masters 'solve and compound inequalities' and 'solve or compound inequalities' has 0 evidence for 6e, which is exactly these two.

**Argument against.** The project keeps courses apart on purpose, because a later course can ask for more ('Compare the two courses can check different parts'). That is true for some pairs, such as exact against extraneous radical equations. It does not explain copies such as 9b and 2h, or a union with no link to its parts. My duplicate list is a judgement from titles and tasks. It needs teacher review.

**Cause.** Skills were made from each source separately and at two sizes. No relation 'is part of objective' exists between a class objective and its parts.

**Required result.** One node for one skill across courses. Two levels only: the reported class objective and its parts, joined by an explicit part-of relation. The number of parts must fit the practice time of the course.

**Sources.** ['../mastery-advantage/math/us-hs/review/prerelease-20261127/math-us-hs-knowledge-space.json', 'packages/srs-engine/src/srs/objective-proficiency.ts:126', 'apps/math/curriculum/im1/module-6-class-period-plan.md:18']

**Second check.** I checked links directly in the upstream graph. 'Binomial Theorem' IM3 to AP: no link. 6e to its 'and' and 'or' parts: no link. 9b to 2h: no link. equivalent_to links: 0. I grouped the author's list: 15 of 16 groups in one course and 12 of 19 across courses have no link.

**Correction.** By home module the graph has 98 skills in IM1 Modules 6 and 7 (59 and 39), not 99. The list of groups is a judgement from titles, and I did not check each group. The IM1 part of the student example has a second cause: IM1 work writes no skill evidence at all (EI-1).

## ALG-6 [major → reproduced, major] The first two years of the strand give no skill evidence, so a gap at the bottom cannot be found from the top

**What happens.** 1. 125 of the 265 strand skills are first taught in IM1. The IM3 credit map gives evidence for 0 of them. 2. 14 skills first taught in IM2 have evidence, only because IM3 questions use them again. 3. The IM1 and IM2 checkpoint function writes activity_submissions only. It names no skill and writes no card. There is one checkpoint for each lesson. 4. In AP, 2 of the 18 strand skills have credit, and both come from IM3 questions. The AP matrix, zeros and rational skill checks give no automatic mastery evidence. 5. In total 49 of 265 strand skills can receive lesson credit in the app.

**Test.** skillscsv.py and a count script: strand skills 265, credited 49; first taught in IM1 125, credited 0; first taught in IM2 credited 14; AP-placed 18, credited 2. The integrated.ts path was read, not run. AP Unit 1 pilot activities exist for a few skills with math.precalc IDs; I did not count them as credit.

**Example.** Sam writes 13y+52-12y+36 = 18 in IM3 7.6-1. He did not give the minus sign to 36. The skill is IM1 1.4, 'use the Distributive Property'. His result lowers 'solve rational equations' only. IM1 1.4 has no evidence from any lesson, so the system cannot name it.

**Argument against.** The plan already has a launch requirement to grade IM1 and IM2 Independent work, and 139 optional prerequisite worksheets exist. The worksheets help the teacher. Their results are 'separate from grades, placement, mastery decisions'. The new grading solves this only if each question names its skill and objective.

**Cause.** Credit was built course by course and started with IM3 lessons. The lower half of the graph has questions but no connection from an answer to a skill.

**Required result.** Every graded Independent answer in every course names the objective part that it tests. A failed step in a later course can point to the earlier skill, and a short independent check there writes evidence to that same skill.

**Sources.** ['apps/math/convex/integrated.ts:297', 'apps/math/convex/integrated.ts:353', 'apps/math/curriculum/precalc/skill-checks/matrices.json', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json']

**Second check.** Read integrated.ts 140-370: the checkpoint requires srsEligible false and no masteryNodeId, and submit writes only a submission and progress. Ran 20 IM1 checkpoints all right, all wrong and none: 0 cards and the same 105 ready skills in each case. inv.py recounted the author's table: 125 IM1 skills with 0 credited, 77 IM2 with 14. b.r2.test.ts O: a student who misses the IM1 1.4 checkpoint and then misses parts in IM3 7.6 gets one IM3 teacher row, 'solve rational equations'. The IM1 page still lists a Distributive Property skill as ready.

**Correction.** The list of 265 strand skills is the author's choice. Over the full graph, 19 of the 126 credited skills are IM1 nodes and 8 are IM2 nodes, all credited only by IM3 questions.

## ALG-7 [major → reproduced, major] The three variants for a skill are often one question type with new numbers

**What happens.** The proficiency code calls its measure 'breadth of problem types practiced' and needs three variants for an essential objective. It counts variant keys. For 27 of the 49 credited strand skills, all three variants come from the same textbook example type. The extra two were written with new numbers.

**Test.** Read only. skillscsv.py, pairs of (credited questions, different example types): (3,1) 27 skills, (3,2) 14, (3,3) 4, (4,4) 2, (5,5) 2.

**Example.** 'Solve quadratics with nonreal roots by factoring' has x^2 = -196, x^2 = -289 and x^2 = -529. A student who writes +-i times the square root gets 3 of 3. The student never factors a trinomial and never sees a middle term.

**Argument against.** Repeats with new numbers do reduce doubt about careless errors, and some skills have only one form. That is true for 'find c that completes the square'. It does not support the claim of breadth for skills that have several forms.

**Cause.** A variant is identified by its question ID, not by its question type.

**Required result.** The rule counts different question types that the objective requires. Repeats add certainty inside one type but do not replace a missing type.

**Sources.** ['packages/srs-engine/src/srs/objective-proficiency.ts:7', 'packages/srs-engine/src/srs/objective-proficiency.ts:126', 'packages/srs-engine/src/srs/objective-proficiency.ts:228', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json']

**Second check.** qt.py read the 'after' field of each extension from the running code and compared it with the credit map. Strand result: (3,1) 27, (3,2) 14, (3,3) 4, (4,4) 2, (5,5) 2, equal to the finding.

**Correction.** The problem covers all of IM3. For 75 of the 126 credited skills, all three variants come from one source task. Only 13 skills have three questions from three source tasks. A shared source task is a proxy. A teacher must decide if two versions ask for different operations.

## ALG-8 [minor → partly correct, minor] Key operations of the strand have no skill node, so no link and no diagnosis can point to them

**What happens.** 13 operations in the 55 solutions have no node. The important ones are: the Zero Product Property (it is class objective 1i, but it exists only inside larger solving skills); the least common denominator of polynomial denominators (used in 7c, 7d and 7k); the largest perfect-power factor of a number; interval notation; and splitting a fraction with a sum in the numerator. Others are grade 5 to 7 skills, such as signed subtraction and the meaning of an exponent. The graph starts at IM1, so a gap below IM1 appears as no gap.

**Test.** Read only. solved.py and proposed-links.csv, rows with kind 'no skill node' (13 rows).

**Example.** For 3/(y^2+y-12) - 2/(y^2+6y+8) a student factors both denominators correctly and uses (y+4)^2(y-3)(y+2) as the common denominator. The error is the LCD step. The graph can report only '7c not mastered'.

**Argument against.** More nodes make ALG-5 worse. I agree for reporting. These can be parts inside 7c and 1h, or entry checks. They do not need to be reported objectives.

**Cause.** Nodes were taken from lesson titles and not from the steps of the solutions.

**Required result.** Each required step of a target is a node, a named part of a node, or an entry skill that is checked once and is outside the reported list.

**Sources.** ['measure/course-objectives.md', '../mastery-advantage/math/us-hs/review/prerelease-20261127/math-us-hs-knowledge-space.json']

**Second check.** Searched the IDs and titles of all 1,012 skills. No node for common denominator, interval notation, sigma notation or sign by quadrant. Course objective 1i 'Use the Zero Product Property' has no node with its code.

**Correction.** The Zero Product Property is in the title of one IM3 node: 'solve polynomial equations by factoring using the zero product property'. It has no node of its own. I did not check all 13 operations.

## SF-1 [critical → partly correct, critical] The graph holds about 1 in 14 of the true prerequisites of this strand, and the app uses none of them on the skills page, so 'no link' is shown as 'ready'

**What happens.** 1. I solved one problem for each of 48 skills, taken at equal steps through the 425 skills of the strand. I named each operation that has a skill of its own. This gave 82 hard prerequisites. The upstream graph has 6 of them as prerequisites and 7 only as optional support. 69 are absent. 42 of the 48 skills have no prerequisite at all. 2. The app does not load the upstream graph. It merges four older local graphs. These have 936 skills and 27 prerequisites. Of the 27, 20 are 'reviewed', 7 are 'draft' and 0 are 'approved'. 3. projectApprovedReadinessGraph keeps only 'approved' links, so the readiness graph has 236 skills and 0 links. 4. computeWeightedReadiness returns score 1 and state 'ready' if a skill has no prerequisite link. 5. A student with no evidence therefore gets 'ready' for each approved skill of IM1 (105) and IM2 (131), and no skill at all for IM3 and AP. 6. Approval of the present upstream links would not repair this. With all 139 upstream prerequisites and all skills treated as approved, a new student is still ready for 891 of 1,012 skills. That includes 53 of the 69 AP skills in this strand.

**Test.** [working files]/strand-functions/ready.test.ts, then ready_report.py. Input: one student with no evidence, and the real handler getStudentKnowledgeStateHandler on an in-memory database. Output: {skills: 936, prereq: 27, readinessNodes: 236, readinessEdges: 0}; im1 ready 105, nearlyReady 0, blocked 0; im2 ready 131, nearlyReady 0, blocked 0; im3 ready 0; precalc ready 0; upstream links and skills all treated as approved: ready 891 of 1012, strand 369 of 425, AP strand 53 of 69. The sample is solve.py + link.py: gates 82, missing 69, only support 7, present 6. The worked solutions are my own reading, not a program result.

**Example.** An IM2 student has answered 0 questions. The knowledge state returns 131 ready skills and 0 blocked skills. One of them is 'Solve radical equations by isolating the radical and squaring both sides'. An AP student who cannot factor x^2-5x-6 would be 'ready' for log2(x-4) <= 3 and ln(x-1)+ln(x-4)=ln 10, even if every upstream link were approved.

**Argument against.** The upstream README records a decision: 'A draft link cannot block a direct attempt or grant credit.' A false link would block a student who can do the work. That rule is right, and I do not propose that draft links block. The error is the opposite inference. With no approved link, the app says 'ready'. It should say 'not checked'. The resolver also shows only skills with a published, open lesson, so a student sees part of the 105 or 131. That limits the list but does not make the label true.

**Cause.** Links were added when somebody reviewed a pair of skills. No process took each skill, solved a problem and listed every operation. No field records that this work was done for a skill, so the absence of a link carries no information.

**Required result.** Each skill has a recorded prerequisite status: 'examined, list complete' or 'not examined'. The system gives a readiness value only for an examined skill. It shows 'unknown' for the others. Each hard link carries the solved step that uses it. Links that follow through another skill are not stored.

**Sources.** ['apps/math/lib/curriculum/skill-graph-loader.ts:168', 'apps/math/lib/curriculum/skill-graph-loader.ts:215', 'packages/knowledge-space-core/src/weighted-readiness.ts:52', 'apps/math/convex/student/knowledge_state.ts:99', 'apps/math/convex/student/knowledge_state.ts:144', 'kst-srs.v3.2/SPECIFICATION.md:180']

**Second check.** The app counts were reproduced in a.rep.test.ts: 936 skills, 27 links, 236 nodes, 0 links, 105 and 131 ready, 891 ready upstream. The fresh function targets came from sample.py.

**Correction.** The readiness part is correct. The rate '1 in 14' (6 of 82) is not stable. In my 8 fresh function skills, 2 of 11 operations were present. In all 24 fresh skills it was 7 of 28, about 1 in 4. State the rate as a range from about 1 in 14 to 1 in 4 until a second person solves a larger sample. The missing-link part repeats ALG-1.

## SF-2 [critical → reproduced, critical] Ten IM3 class objectives of this strand have no question that credits them, although the app has questions on nine of the ten and students answer them

**What happens.** 1. The only map from an IM3 Independent question to a skill is im3-independent-practice-credit.json. It assigns 388 of 476 questions. 88 questions have no credit. 2. No credited question supports 1f (complex operations), 4a (four operations on functions), 5e (natural base), 6a (log and exponential form), 6d (properties of logarithms), 7i, 7j (variation), 9a, 9b (angles, radians, arc length) and 9g (periodic values). All 5 questions of Lesson 7.5 and all 6 of Lesson 9.1 give no credit. 3. Some questions credit an earlier operation instead of the objective. 4.1-1, 4.1-7 and 4.1-8 ask for (f+g)(x) and (f-g)(x), but they credit the IM2 skill 'add and subtract polynomials'. Products, quotients and their domains earn no credit. 6.1-3 evaluates log4(1/32), but it credits 'solve exponential equations' (5c). 1.3-3 solves 5x^2+125=0 with imaginary roots (1g), but it credits the square root property of IM2. The questions on base e in Lesson 5.3 credit laws of exponents, graphs, growth models and exponential equations, not 5e. 4. No field in the app joins a skill to an IM3 objective code. The code occurs only inside some skill titles. 34 of the 105 IM3 codes are in Module 8 or have no title of their own; 23 of the 105 have no skill with that code.

**Test.** dump.test.ts (runs the real seed) wrote seed.json. inv.py joined the seeded credits to the skills and wrote strand-skills.csv. Output for the coded skills: 1f 0, 4a 0, 5e 0, 6a 0, 7i 0, 7j 0, 9a 0, 9g 0; 6d and 9b have no skill with their code, and the Lesson 6.2 questions on properties and all Lesson 9.1 questions have no credit. A second script counted 476 Independent questions and 88 without credit. I read the prompts named here.

**Example.** A student answers all 6 Independent questions of Lesson 9.1 correctly, including s = r*theta = 5*(2*pi/3) = 10*pi/3. The credit map has 0 rows for Lesson 9.1. Objectives 9a and 9b receive no skill credit, and the skill evidence is the same as for a student who did not open the lesson.

**Argument against.** The project holds links back on purpose. The plan mentions 84 held and 4 withdrawn skill links, because a wrong credit is worse than no credit. Teacher-written checks also exist for 4a, 5e, 6a, 7i, 7j, 9a, 9b and 9g. But the teacher page says: 'These checks do not change grades or placement.' So they do not supply mastery evidence to the app. The caution is right for one question. It is not a reason for an objective to stay without evidence and without a warning.

**Cause.** Credit was assigned question by question to the nearest existing skill title. Nobody started from the list of class objectives and asked which question types test each one. The objective list is not data that the credit map must satisfy.

**Required result.** The class objective list is the starting data. Each objective names its skills and the question types that test it. A check fails if an objective has no crediting question type. A question that uses an earlier operation can also supply weaker evidence for it, but its main credit goes to the objective that it tests. An objective without evidence is reported as 'no evidence possible'.

**Sources.** ['apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:25', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:135', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:215', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:245', 'apps/math/convex/seed/authored_practice_credit.ts:1', 'apps/math/app/teacher/assessments/StandardCheck.tsx:44', 'measure/course-objectives.md']

**Second check.** credit.py: 476 Independent questions, 388 credited, 88 not. Lessons 7.5 (5) and 9.1 (6) have no credit. 23 of 105 IM3 codes have no node with that code. Coded nodes 1f, 4a, 5e, 6a, 7i, 7j, 9a and 9g have zero credit. I read the prompts and credits of 4.1-1, 4.1-7, 4.1-8, 6.1-3, 1.3-3 and Lesson 5.3. Ran perfect answers on 9.1, 7.5 and three 1.3 questions: 14 full scores, 0 cards.

**Correction.** Fourteen coded nodes have zero credit, not ten: also 1b, 1j, 4j, 8a, 8c and 8f. For 1b and 8a, narrower part skills do have credit. For 6a the state is worse than 'no evidence': the change-of-base questions of Lesson 6.3 credit a skill whose title says 'convert between forms' (see R2-3).

## SF-3 [major → reproduced, major] The skills that IM3 questions credit do not exist in the graph that the app uses for readiness

**What happens.** 1. IM3 questions credit 126 skills with IDs of the form math.us-hs.skill.*. 2. The app graph has only math.im1.*, math.im2.*, math.im3.* and math.precalc.* IDs. 0 of the 126 credited IDs are in it. 3. No source skill of the 27 local prerequisites has a question with a math.us-hs ID. 4. For AP, 94 of the 112 skill checks use math.us-hs IDs and 18 use math.precalc IDs. Only those 18 are in the app graph. 5. Two AP skills (polynomial degree and end behavior from the leading term) are the same upstream skill as an IM3 credited skill, but AP stores them with a different ID. The handler adds practised upstream skills to the display 'without adding readiness edges', so the page can show the skill but cannot use it.

**Test.** ready.test.ts + ready_report.py. Output: app ids math.im1 500, math.im2 238, math.im3 110, math.precalc 88; IM3 credited ids 126, in app graph 0, in upstream 126; app prerequisites 27, source has a us-hs credited question 0; AP ids in app graph 18 of 112.

**Example.** A student masters 'determine end behavior from the leading term' in IM3 Lesson 2.1 with 3 correct question types. In AP Topic 1.4 the same skill has the ID math.precalc.skill.1.4.determine-end-behavior-from-leading-term. AP finds 0 cards for that ID and starts from zero.

**Argument against.** The upstream README states this: 'The current apps still use local graphs and bindings.' So it is a known middle state. But the credit map has already moved to the new IDs and the readiness graph has not. If the owner approves local links now, IM3 evidence still cannot reach them.

**Cause.** The shared graph was adopted for credit in IM3 and for most AP checks, but not for readiness or for the 18 AP review skills. No step translates old IDs, although an upstream ID map exists.

**Required result.** One graph and one ID for each skill serve credit, readiness and reports in all four courses. An old ID is translated at one boundary, and a check fails if a credited ID is not in the readiness graph.

**Sources.** ['apps/math/lib/curriculum/skill-graph-loader.ts:79', 'apps/math/convex/student/knowledge_state.ts:98', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:2']

**Second check.** a.rep.test.ts: 126 credited IDs, 0 in the app graph, 126 upstream. Code read: includePracticedSkills adds nodes and no links. In the walk from IM1 to IM3 to AP, one IM3 mastery changed no list in AP.

**Correction.** I did not count the 94 and 18 AP check IDs again. The README records that the apps still use local graphs. It does not record that credit moved to new IDs before readiness did. With 0 approved links, the mismatch changes no readiness value today. It would make approval useless.

## SF-4 [major → partly correct, major] The AP readiness gate can never open: it needs two question types, but the code accepts only one

**What happens.** 1. masteryProblemFamilies returns one question type for each AP skill: '<skill>.independent_practice'. 2. masteryCards removes all other cards. 3. getPracticeReadiness then calls computeObjectiveProficiency with minVariants 2. 4. One type is less than two, so isProficient is always false, with reason 'insufficient_problem_families'. 5. Thus each AP skill with a reviewed prerequisite is 'blocked' for each student, always. getPracticeKnowledgeState uses the same two values, so the AP progress status can never be 'mastered'. Three of the affected targets are among the 18 AP skills with review cards: least pointwise rate, end behavior from the leading term, and least polynomial degree from zeros. The prerequisite of the last one has no review card route at all.

**Test.** gate.test.ts. Input for each of the 9 reviewed AP links: a teacher introduction and a perfect source card (20 reviews, 0 lapses, stability 400 days, reviewed yesterday). I also ran it with a second card for Guided work. Output: 'blocked' before and 'blocked' after in all 18 cases. control.test.ts shows that the card ID is accepted and that the count is the cause: one type with minimum 2 gives false, ['insufficient_problem_families']; two types with minimum 2 give true; one type with minimum 1 gives true.

**Example.** A student answers the 'compare pointwise rates' review correctly 20 times, with estimated retention 1.00. The next skill, 'identify the least pointwise rate', still says: 'You can try this problem. The app cannot confirm the earlier skill.'

**Argument against.** The block is only a message. The student can still try the problem, so no work is lost. Two question types are also a sensible safeguard against one memorised problem. But then the skill needs two admitted types. With one, the message is false for every student who has shown the skill, and mastery cannot be reported.

**Cause.** The minimum number of question types and the list of admitted types were set in separate places. No check compares them.

**Required result.** The minimum number of question types for a skill is never more than the number of admitted types that exist for it. If a skill has too few types, the report says 'mastery cannot be measured yet'.

**Sources.** ['apps/math/convex/precalc/learningEvidence.ts:1659', 'apps/math/convex/precalc/learningEvidence.ts:1690', 'apps/math/convex/precalc/learningEvidence.ts:1762', 'apps/math/convex/precalc/learningEvidence.ts:1766', 'packages/srs-engine/src/srs/objective-proficiency.ts:285', 'apps/math/lib/precalc/practice/submission-client.ts:29']

**Second check.** Read learningEvidence.ts 1655-1770 and 2291-2305. a.r2.test.ts K: for the 9 reviewed AP links, with an introduction and a card at stability 200 and 15 repetitions on each source, the result was blocked in 9 of 9.

**Correction.** The rule cannot be satisfied: confirmed. The student example cannot occur now. All 181 rows of the AP activity map have srsEligible false, so canUpdatePracticeReview returns false for all but the Topic 1.1 pilot, and new AP work makes no review card. dashboardIntroduction returns 'draft' for sources that are not approved. The usual state is 'Practice only' or 'Complete the classroom introduction'. Two families are a recorded requirement: plan.md 442, 'Keep the two-family AP requirement'. The report of 28 December already lists this as A5-graph-04.

## SF-5 [major → reproduced, major] Most practice in this strand gives no evidence that later courses can use

**What happens.** 1. IM1 and IM2 checkpoints save an activity_submissions row with a score. They write no skill credit and no review card. 2. The AP transfer checks cover all 69 AP skills of the strand by title. saveTransfer writes only activity_submissions. Review cards exist only for 18 AP skills, all in Topics 1.1 to 1.6. 3. The IM3 on-screen skill sets save to im3_skill_attempts, and pages state that this practice does not change mastery. 4. Result by course of first placement, skills that can receive evidence for a review schedule: IM1 15 of 154, IM2 9 of 57, IM3 80 of 145, AP 14 of 69. Total 118 of 425. The 15 IM1 skills and 8 of the 9 IM2 skills get evidence only from IM3 questions.

**Test.** inv.py on seed.json, ap.json and im3sets.json. Output: IM1 154 schedule credit 15; IM2 57 schedule credit 9; IM3 145 schedule credit 80; AP 69 schedule credit 14; credited total strand 118. The three write paths were read, not run.

**Example.** An IM1 student scores 5 of 5 on the slope checkpoint in Lesson 4.2. The app stores a score of 5. It stores no evidence for 'compute the slope of a line through two points'. In IM3 the next course knows nothing about this skill.

**Argument against.** The code says this on purpose: 'These checks are practice evidence only.' A check that shows help or lets a student correct answers is weak evidence for mastery, so the exclusion is honest. The result is still that 307 of 425 skills cannot be mastered in the app by any work. The app does not tell the student or the teacher this. The specification lets weak evidence count with less weight; the app gives it no weight.

**Cause.** Each course received its own practice store. The review cards were connected only to IM3 Independent work and an 18-skill AP pilot.

**Required result.** Each independent first attempt, in any course, names the skill that it tests and supplies dated evidence for it. Assisted work is recorded with its help level. A skill that has no evidence route is shown as 'not measured'.

**Sources.** ['apps/math/convex/integrated.ts:353', 'apps/math/convex/precalc/transferPractice.ts:664', 'apps/math/convex/study.ts:671', 'apps/math/lib/practice/im3-skills.ts:34', 'apps/math/app/student/[course]/knowledge-state/page.tsx:50']

**Second check.** I ran the write paths that the author only read. 24 IM1 checkpoint submissions (12 right, 12 wrong) gave 0 review cards and 0 reviews. The AP transfer attempts on rows 885 and 904 gave 0 new reviews. I recounted the strand by first course: IM1 154, IM2 57, IM3 145, AP 69.

**Correction.** My count of strand skills with lesson credit is IM1 15, IM2 8 and IM3 74, total 97. The author's total of 118 also includes the IM3 and AP pilots. I did not recount the pilots.

## SF-6 [major → reproduced, major] The graph cannot say 'same skill', 'part of' or 'either method', so evidence splits and some objectives look empty

**What happens.** 1. The graph has 0 equivalent_to links and 0 links in which one skill contains another. 2. At least 10 groups of skills in this strand repeat one ability in two or more courses. Example: IM1 3i 'intervals of increase and decrease' and the AP 1.1 skill. Such a pair has at most an optional support link. 3. At least 7 umbrella skills are stored beside their own parts. In IM3 the class objective 1b has 0 question types, while its three parts have 3 each. Objective 7l has 3, while its two parts have 0. 4. Alternative methods, for example point-slope form or slope-intercept form for a line, cannot be stored as 'one of these'. 5. Four operations in the sample have no skill that a prerequisite could name at that point: the Zero Product Property (an IM3 class objective, 1i), sigma notation, the sign of a trigonometric function by quadrant before IM3, and open and closed endpoints before IM1 Lesson 6.1. 6. Two true prerequisites are first taught after their target: domain intervals for piecewise functions (IM1 6.1, used in 4.6) and negative exponents (IM2 10.3, used in IM1 8.1).

**Test.** dup.py. Output: equivalent_to 0; skill contains skill 0; edge types aligned_to_standard 3644, contains 2787, supports 344, appears_in_context 221, prerequisite_for 139; question types for 1b and its parts [0, 3, 3, 3]; for 7l and its parts [3, 0, 0]. link.py printed the four missing operations and the two late links [(180, 83), (685, 273)]. The duplicate groups are my reading of titles and tasks.

**Example.** A student answers 9 question types on average rate of change correctly: 3 from tables, 3 from equations and 3 from graphs. The three part skills have evidence. The class objective 1b, stored as a separate skill, has 0 question types and stays empty.

**Argument against.** Small skills are useful because they show which step failed. The upstream project also keeps draft cross-course candidates apart until review. Both are correct. But the specification already defines equivalent_to, and small skills help only if their results combine into the reported objective.

**Cause.** Skills were extracted from the lesson objectives of each textbook, course by course. Course titles, class objectives and small steps all became skills of the same rank.

**Required result.** Each ability is stored once and placed in several courses. A class objective is a separate level that lists its skills, and its result comes from them. A requirement can be 'one of these methods'. Broad AP objectives, such as all identities or all polar graphs, are split into skills that one problem can test.

**Sources.** ['../mastery-advantage/math/us-hs/review/prerelease-20261127/math-us-hs-knowledge-space.json', 'kst-srs.v3.2/SPECIFICATION.md:308', '[working files]/strand-functions/duplicates-and-grain.csv']

**Second check.** Counted edge types: contains 2787, supports 344, prerequisite_for 139, no equivalent_to. The specification defines equivalent_to at line 311. The three part skills of 1b have 3 questions each and the 1b node has 0. I read the author's list of same-skill groups.

**Correction.** The groups are a judgment from titles. After removal of the code prefix, no two upstream skills have the same title, so each pair needs a person to decide. I did not check the two late prerequisites.

## SF-7 [major → reproduced, major] The specification has no place for an unknown prerequisite, so its rules give a clean result on an incomplete graph

**What happens.** 1. Section 2.5 sets readiness(B) = 1 if B has no prerequisites. It does not separate 'none needed' from 'none recorded'. 2. Section 10.4 handles a graph with few prerequisites only if less than 5% of its skills have one. The upstream graph has 121 of 1,012, which is 12%. It passes the test and is treated as normal, although about 9 in 10 skills of my sample lack at least one true link. 3. Section 6 calculates the necessity of each stored prerequisite from student results. In the parts that I read, it has no step that searches for a link that is not stored. 4. Section 5.3 makes links from lesson order with weight 0.5. Section 6 states that such links 'are not the same as true prerequisite structure', and lesson order alone proves no use of an operation. 5. Section 11 passes inferred mastery down hard links. A missing link therefore also stops this inference.

**Test.** dup.py. Output: skills with in-edge 121 1012 0.12. I read sections 2.5, 3.2, 5.3 to 5.6, 6.1 to 6.7, 10.4 and the evidence closure part of section 11.

**Example.** A student fails log6(6x^2-3)=log6(7x) because she cannot factor 6x^2-7x-3. The graph has no link from factoring to this skill. Readiness stays 1, and the calibration has no row that could show the pattern.

**Argument against.** The specification says that the graph is reviewed by people, so completeness is their duty. This is fair. But the specification gives them no signal that a skill was never examined, and its only test for sparse graphs passes this one.

**Cause.** The specification models uncertainty for each stored link, but not for the set of links of a skill.

**Required result.** The completeness of the prerequisite list is stored for each skill. Readiness has the value 'unknown' when the list is not complete. Calibration also looks for pairs with no link in which failure on one skill goes with failure on the other, and sends them to a person.

**Sources.** ['kst-srs.v3.2/SPECIFICATION.md:180', 'kst-srs.v3.2/SPECIFICATION.md:493', 'kst-srs.v3.2/SPECIFICATION.md:532', 'kst-srs.v3.2/SPECIFICATION.md:1205']

**Second check.** I read sections 2.5 and 10.4. The formula sets readiness to 1 with no prerequisites. The sparse test uses less than 5%. My count gives 121 of 1,012, or 12%.

**Correction.** I did not read section 6 in full, so I do not confirm that the specification has no search for absent links. The app does not run the v3.2 planner. This is a design fault and not a current screen error.

## SGD-1 [critical → reproduced, major] About 570 required links are missing from this strand. A tested definition of "prerequisite" rejected them. They were not overlooked.

**What happens.** 1. The strand has 448 skills. Only 37 have any prerequisite link. There are 45 links into the strand and 377 skills have no link in either direction. The longest existing chain that ends in the strand has 3 skills.
2. I took every 9th skill in course order (50 skills), solved one problem for each and matched each operation to a node. The 50 skills need 72 direct hard gates. The graph has 8 of them. 5 more exist only as optional support. 59 have no link of any type.
3. All 8 links that exist in the sample are correct. None is wrong or reversed. The error is omission.
4. The project had already reviewed this. Its review table lists 1,735 "conditional checks" for 848 skills, 763 of them into this strand. In the review of 20 December, 1,195 became "Check this method", 454 "Related skill", 19 "Skip" and only 67 became candidate prerequisites. 43 of my 64 missing gates are in that table.
5. The rejection rule was that a link fails if one part of the target supplies the value or permits another method. The edge model has only AND links, so an "either method" relation has no form except absence.
6. The table is a CSV and a teacher report. I found no app or server code that reads it.

**Test.** Ran solve.py. Input: the prerelease graph and 50 solved problems. Output: hard_gate missing 59, present_as_support_only 5, present_right 8. The mean is 1.28 missing gates per skill, which gives 573 for 448 skills (95% bootstrap 475 to 663). If I count only gates that the project's own table also lists, the result is 385 (305 to 466). The interval covers sampling error only. My judgment of hard or support adds error of about the difference between the two estimates.

**Example.** In IM2, a student cannot solve 3/2 = 6/EC. The target "Triangle Proportionality Theorem" has a link to the proportions skill, but as support only. Support does not count in readiness. The skill reads as ready with score 1. The student fails every item and the graph cannot name the IM1 Lesson 2.6 skill as the cause.

**Argument against.** The project recorded a decision: "Never follow all conditional checks automatically" and "A missed final answer cannot establish an earlier weakness on its own." That is right for diagnosis. It does not justify a readiness score of 1. For example, 3h cannot be done without solving a proportion, and the inscribed angle skill cannot be done without arc measures. Both are support only.

**Cause.** The accepted test for a prerequisite is "needed in every part under every supplied value". The correct test is "needed to do the skill without help". The edge model also cannot express alternatives.

**Required result.** Every operation needed to do the full skill without help is a gate. Alternatives are represented as alternatives. A skill with no reviewed gates reports "prerequisites unknown" and not "ready". Entry skills are marked as entry skills.

**Sources.** ['measure/tracks/graph-node-practice-program_20260907/hs-prerequisite-review.csv:1', 'measure/tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md:5684', 'measure/tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md:1689', 'measure/tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md:2519', 'kst-srs.v3.2/SPECIFICATION.md:170', 'kst-srs.v3.2/SPECIFICATION.md:489']

**Second check.** I drew 20 fresh skills (5 for each course, none in the three author samples) and listed the needed operations before I read any links. My count was about 27 hard gates. The graph has 4 as prerequisites, about 4 as optional support, and about 19 have no link: about 1.15 missing for each skill, near the author's 1.28. I recounted the review table: 1,735 conditional checks for 848 skills. The decision table gives 67, 1,195, 454 and 19. No app or server code reads the CSV.

**Correction.** The number 570 is an estimate that depends on what the judge calls hard. The project recorded a reason for the rejection: a missed final answer cannot establish an earlier weakness. No mastery decision is wrong from this alone. It makes readiness and diagnosis unusable, so I rate it major.

## SGD-2 [critical → reproduced, critical] The running app uses 0 prerequisite links. It calls 236 skills ready for a student with no evidence, and mastery does not change that list.

**What happens.** 1. The app joins its four older course graphs: 936 skills and 27 prerequisite links (20 reviewed, 7 draft, 0 approved).
2. projectApprovedReadinessGraph keeps only approved links and approved skills. It returns 236 skills and 0 links.
3. getOuterFringe gives readiness 1 to a skill with no prerequisite, so all 236 are "ready".
4. Scored work credits IDs that start with math.us-hs.skill. The app graph uses math.im1, math.im2, math.im3 and math.precalc IDs. None of the 126 credited IDs is in the app graph.
5. includePracticedSkills adds the credited skill as a separate node with no links. The old copy of the same skill stays "ready".

**Test.** Ran t/fringe.test.ts and t/map.test.ts on the real loader, bridge and fringe functions. New student: readiness graph 236 nodes, 0 links, 236 ready. The list includes Law of Sines, Law of Cosines, double-angle identities, sphere volume and inscribed angle proofs. Student with all 126 credited skills mastered: still 236 ready. Nine skills are mastered under one ID and ready under the old ID. I called the functions directly and did not run the page.

**Example.** A new IM1 student with zero answers has the graph state "ready" for the Law of Cosines. A student who has mastered factoring quadratics (IM3 1.4) still has the IM2 12.4 copy of the same skill as "ready".

**Argument against.** The rule that only approved links may block a student is a deliberate safety decision ("This draft cannot block a student"). Safety against false blocking is good. The same rule reports "ready", which is a positive claim with no evidence. The ID mismatch is not covered by that decision.

**Cause.** Missing and unapproved prerequisite data are converted to "ready", and scored evidence uses a different ID system from the graph.

**Required result.** One skill has one identity in evidence, graph and report. An unreviewed prerequisite gives "unknown". Only checked prerequisites give "ready".

**Sources.** ['apps/math/lib/curriculum/skill-graph-loader.ts:168', 'apps/math/convex/student/knowledge_state.ts:62', 'apps/math/convex/student/knowledge_state.ts:144', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:1']

**Second check.** The counts are equal in a.rep.test.ts. The readiness graph contains 'Apply the Law of Cosines' (IM2 4.8) and the radical equation skill (IM2 10.5). In c.rep.test.ts, IM1 readiness is the same for a perfect and a failed IM1 student.

**Correction.** The Law of Cosines is in the IM2 view and not in the IM1 view, so an IM1 student does not see that card. I found 10 credited IM3 skills with an approved old copy, not 9. The pair in the example is 'solve quadratic equations by factoring', not factoring alone.

## SGD-3 [critical → partly correct, critical] Six of the 24 IM3 objectives in Modules 8 and 9 can never be shown as mastered, although their questions are scored

**What happens.** 1. The skill for 9a is "draw angles AND identify coterminal angles". Each question tests one part.
2. The credit rule accepts a question only if it shows the full skill. All six scored questions of Lesson 9.1 are on "hold", so they credit nothing.
3. The result is that 9a (standard position), 9b (degrees, radians, arc length) and 9g (periodic events) have 0 credited questions.
4. 8f (random variables and probability distributions) has 0. Its three expected value questions credit an IM2 skill.
5. 8a has 0. Its questions credit two narrower IM1 skills and nothing combines them.
6. 8c has 0. Its only credit was withdrawn.
7. In total, 24 of 63 scored Independent examples in Modules 8 and 9 give no credit. Narrower skills were added later (rows 974, 975, 1003, 1004), but the review says they "carry no new automatic credit".

**Test.** Ran t/im3items.test.ts and t/ext.test.ts. They load all Module 8 and 9 Independent questions and join them to the credit file. 9.1-1 to 9.1-6: NONE. 8.4-1: NONE. 8.4-2, 8.4-9, 8.4-10: calculate-expected-value (IM2 7.6). 8.2-1: withdrawn.

**Example.** A student answers all six Lesson 9.1 questions correctly: 185 degrees drawn, two coterminal angles, two conversions, one arc length. The mastery record for 9a and 9b stays empty. A teacher cannot tell this student from one who did not try.

**Argument against.** The hold is recorded and has a sound motive: "The combined node also requires coterminal values." One question must not prove a two-part skill. The answer is to combine the parts, not to discard both. With the present rule, no set of these questions can ever satisfy 9a.

**Cause.** Class objectives are composite, questions test one part, and the system has no rule to build objective evidence from its parts.

**Required result.** Every scored question gives evidence for the exact part it tests. The objective is mastered when each required part has evidence. An objective with no possible evidence is reported as "not measured".

**Sources.** ['measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:7', 'measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:34', 'measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:309', 'measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:315', 'measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:327', 'apps/math/convex/seed/authored_practice_credit.ts:113', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:1']

**Second check.** credit.py: 9.1-1 to 9.1-6, 8.2-1 and 8.4-1 have no credit. 8.4-2, 8.4-9 and 8.4-10 credit the IM2 expected value skill. The nodes for 8a, 8c, 8f, 9a and 9g have 0 credit and 9b has no node. Audit lines 327-332 give the hold reasons. Ran six perfect answers in 9.1: 0 cards.

**Correction.** The denominator is wrong. Modules 8 and 9 have 104 seeded Independent questions, 80 with credit and 24 without. '24 of 63' is not correct at this commit. For 8a, narrower sampling and bias skills do get credit. The finding is a part of SF-2.

## SGD-4 [major → reproduced, major] For 15 of 26 credited skills in IM3 Modules 8 and 9, the three required "question types" are one question with new numbers

**What happens.** 1. An essential objective needs 3 practice variants.
2. Each skill was given exactly 3 credited questions, or 5 for sine and cosine graphs. The extensions repeat an earlier task with new numbers.
3. A variant is counted by its question key, so a copy counts as a new type.
4. For 8g, all three questions ask for the cutoff of the upper 2.5% (mean 186.4 and SD 48.9, mean 86.3 and SD 7.8, mean 135 and SD 16.5). No credited question uses 68% or 99.7%.
5. For 8h, all three ask for P(X > a). No credited question compares two distributions or finds an area between bounds.
6. A better generated question exists. The normal distribution practice family asks for the z-score and uses 68, 95 and 99.7. Its answers are saved in im3_skill_attempts, which only the practice list, the teacher student page and data export read. The proficiency code does not read it.

**Test.** Ran t/prof.test.ts. Input: cards for 8.4-5, 8.4-15 and 8.4-16, all reviewed at the same instant. Output from computeObjectiveProficiency: 1 card not proficient; 2 cards not proficient, reason insufficient_problem_families; 3 cards isProficient true, retention 1, confidence high. The count of source tasks comes from the "after" field of each extension. I called the engine directly and did not run the server handler.

**Example.** A student learns only "mean + 2 x SD". She computes 284.2, 101.9 and 168 in one sitting. The engine reports 8g proficient with high confidence. She cannot say what percent lies within one SD.

**Argument against.** New numbers prevent copying an answer, so the copies have value. They do show that the student can repeat the step. They do not show the other parts of the objective, which reads "within one, two, or three standard deviations".

**Cause.** The system counts question keys and has no record of which operation or part of the objective each question tests.

**Required result.** The required number of types counts distinct operations or parts of the objective. Copies strengthen evidence for one part and never increase coverage.

**Sources.** ['packages/srs-engine/src/srs/objective-proficiency.ts:126', 'apps/math/curriculum/im3/independent-extensions-distributions.ts:1', 'apps/math/lib/practice/families79.ts:311', 'apps/math/convex/study.ts:688', 'apps/math/convex/study.ts:701']

**Second check.** qt.py: 26 credited skills in Modules 8 and 9, and 15 have one source task. For 8g the keys are 8.4-5, -15 and -16. For 8h they are 8.4-8, -17 and -18. I read the prompts: all 8g questions ask for the highest 2.5%, and all 8h questions ask for a score greater than a value. d.rep.test.ts: three fresh variants give isProficient true with confidence 'high'.

**Correction.** None on the numbers. It is the same fault as ALG-7 in another strand.

## SGD-5 [critical → reproduced, critical] IM1 and IM2 collect no mastery evidence for this strand, so later courses cannot learn anything from earlier work

**What happens.** 1. IM1 and IM2 lessons have one short checkpoint each. The activity must have srsEligible false and no masteryNodeId. An answer changes lesson completion only.
2. Of 233 IM1 skills in the strand, 4 have a credited question, and those questions are in IM3. Of 132 IM2 skills, 1 has one, also in IM3.
3. In AP Units 3 and 4, 1 of 40 skills has a credited question, from IM3 Lesson 9.7. The AP activity map has no Independent activity for these units. All 40 have paper checks for the teacher.
4. Many checkpoints also test only a small part of the lesson. IM2 7.8 teaches conditional probability and independence from two-way tables. Its checkpoint adds 12 + 9 bus riders. IM2 5.7 teaches writing a circle equation. Its checkpoint reads the radius from r squared = 25. IM1 12.4 teaches proofs. Its checkpoint counts six lines.
5. Prerequisite check answers are saved in prerequisite_attempts. The proficiency code does not read that table.

**Test.** Ran inventory.py. Output: im1 233 skills, 4 credited; im2 132, 1 credited; im3 43, 20 credited; AP 40, 1 credited. Checkpoint content and table use were read.

**Example.** A student gets sin(theta) = 3/5 correct in IM2 4.5 and passes all of IM2. In IM3 9.2 the system has no trigonometry evidence for her. She has the same record as a student who never took IM2.

**Argument against.** The plan keeps automatic transfer of credit off on purpose, and paper checks exist. A paper check that nobody enters is not evidence in the system. Automatic transfer is a separate decision: the evidence must first exist.

**Cause.** IM1 and IM2 were built as lesson completion courses. Their questions were never connected to skills or objectives.

**Required result.** Every scored answer in every course is stored as evidence for a skill. Later courses can read that evidence with its date and limits, even if a teacher decides that it gives no automatic credit.

**Sources.** ['apps/math/convex/integrated.ts:156', 'apps/math/convex/seed/integrated.ts:1', 'apps/math/convex/study.ts:823', 'apps/math/curriculum/im2/questions.json:1', 'apps/math/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json:1']

**Second check.** Recounted the inventory: 233 IM1 skills with 4 credited, 132 IM2 with 1, 43 IM3 with 20, 40 AP with 1. Ran IM1 checkpoints all right, all wrong and none: 0 cards and the same state. The AP transfer practice code contains no write to srs_cards or learning_evidence (read).

**Correction.** The same cause as ALG-6 and R9. I did not check the claim that several checkpoints test a small part of the lesson.

## SGD-6 [major → partly correct, minor] Some skills need operations that the graph first teaches in a later lesson or course

**What happens.** I found five true gates in the 50 solved skills whose only node is in a later course:
1. IM1 10.4 derives the distance formula from the Pythagorean Theorem. The only node for that theorem is IM2 4.2.
2. IM1 13.5 needs the interior angle of a regular polygon (108 degrees). The node is IM2 2.1.
3. IM2 13.1 finds cos from sin = 12/37 in Quadrant II. It needs square roots of both sides (node IM3 1.5) and signs by quadrant (node IM3 9.2).
4. IM2 13.5 checks trigonometric equations on a sine or cosine graph. The node is IM3 9.4.
IM2 4.7 also needs sin 135 = sin 45 for the ambiguous case. No node in IM2 covers the sine of an obtuse angle.
The existing links hide this. The 11 skills of IM2 Module 13 have no prerequisite and no skill support at all.

**Test.** Ran solve.py. Column source_in_later_course is "yes" for five rows of proposed-links.csv. The solved steps are in the same rows.

**Example.** An IM2 student sees "Angle in Quadrant II, sin = 12/37, find cos". He writes +35/37. The error is the quadrant sign. The graph first teaches quadrant signs in IM3 9.2, so it has no earlier lesson to send him to.

**Argument against.** The Pythagorean Theorem and square roots are Grade 8 content, so a student can know them. That is true for two of the five. The graph has no entry skill for them, so the system still cannot check. Quadrant signs and sine graphs are not Grade 8 content.

**Cause.** Placement follows the textbook order of each course. Dependencies were not checked across courses, and Grade 8 entry skills have no nodes.

**Required result.** No skill is placed before an operation that it needs. Knowledge from before IM1 exists as entry skills that can be checked.

**Sources.** ['apps/math/curriculum/im2/questions.json:1', 'apps/math/curriculum/im1/lesson-practice.json:1', 'measure/tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md:6308']

**Second check.** I read the placements of each named node in the upstream graph and the app questions for IM1 10.4, IM1 13.5, IM2 13.1, IM2 13.5 and IM2 4.7.

**Correction.** One of the five gates is wrong. The Square Root Property node has four placements: IM2 12.4, IM2 12.5, IM3 1.3 and IM3 1.5. IM2 12.4 comes before IM2 13.1. Four gates remain: the Pythagorean Theorem for IM1 10.4 (node in IM2 4.2), the regular polygon angle for IM1 13.5 (node in IM2 2.1), quadrant signs for IM2 13.1 (nodes in IM3 9.2) and sine graphs for IM2 13.5 (node in IM3 9.4). The IM1 13.5 checkpoint uses only equilateral triangles, so it does not need the general polygon rule. The paper task does. IM2 Module 13 has 11 skills with 0 prerequisites and 0 skill supports: confirmed.

## SGD-7 [major → reproduced, major] The same skill exists several times, while other skills are too broad or too narrow to master or report

**What happens.** Duplicates or near duplicates across courses:
- Right-triangle ratios: IM2 4.5 and IM3 9c.
- Radians and arc length: IM2 5.2, IM3 9.1 conversion and IM3 9.1 arc length.
- Special-angle values: IM3 9e and 9f with AP 3.2 and 3.3.
- Sine and cosine graphs: IM3 9h with AP 3.4 to 3.6. Tangent: 9j and AP 3.8. Reciprocal: 9k and AP 3.11. Inverse: 9n and AP 3.9.
- Trigonometric equations: IM2 13.5, IM3 9.7 and AP 3.10. Identities: IM2 Module 13 and AP 3.12.
- Area and volume: IM1 11.3 and 11.5 with IM2 5.1, 6.3, 6.4, 6.6 and 6.7.
- Two-way tables: IM1 9.7 and IM2 7.8. Survey bias: IM1 9d and IM3 8a. Expected value: IM2 7.6 and IM3 8f.
Duplicates in one course: regression with technology twice in IM1 5.5; center after adding a constant in IM1 9.3 and 9.6; the IM2 13c and 13d Pythagorean identities.
Too broad: IM1 11.5 (surface area and volume of all solids), AP 3.12 (five identity families), AP 4.6 (all conics).
Too narrow: "Count represented categories", "Identify the category with the greatest frequency", "Calculate a difference between named frequencies".
The graph has no equivalent_to link. Candidates exist only in a review file marked notRuntimeData.

**Test.** Ran a title comparison on the 448 skills: 143 pairs share at least 40% of their content words. I read the leading pairs and the cross-course pairs and judged the list above by hand. Title similarity is only a filter.

**Example.** IM1 Module 9 has 107 skills. With 3 question types each and 2 minutes per question, first evidence alone needs 642 minutes. The plan has 12 instruction periods of 43 minutes, which is 516 minutes, and 17 periods (731 minutes) in total. No student can finish it.

**Argument against.** A later course can ask for more depth, so some pairs differ. For example, IM3 9c adds reciprocal ratios. Then the later skill needs the earlier skill as a gate and only the new part needs new evidence. Neither relation exists for most pairs.

**Cause.** Skills were taken from textbook examples lesson by lesson. No common rule sets their size, and no step merges or orders the same ability across courses.

**Required result.** One ability is one skill with several course placements. A later, deeper version depends on the earlier one. The number of skills multiplied by the evidence that each needs fits the class time.

**Sources.** ['../mastery-advantage/math/us-hs/review/prerelease-20261127/math-us-hs-knowledge-space.json:1', '../mastery-advantage/math/us-hs/review/prerelease-20261127/equivalence-candidates.json:1', 'kst-srs.v3.2/SPECIFICATION.md:1707', 'apps/math/curriculum/im1/module-9-class-period-plan.md:12']

**Second check.** IM1 Module 9 has 107 skills in the graph. 107 x 3 x 2 minutes = 642 minutes. The module plan lists 12 instruction periods (516 minutes) and 17 in total (731 minutes). Title search shows the bias, tangent, two-way table and expected value groups in several courses. There are 0 equivalent_to links.

**Correction.** The 642 minutes assume that each graph skill is an essential, reported skill with three questions. IM1 has no such rule in operation, because it collects no skill evidence. 'No student can finish it' is thus a forecast. Some pairs differ in depth.

## SGD-8 [minor → reproduced, minor] Several practice families in this strand are attached to the wrong standard

**What happens.** - IM3 normal distribution: S-IC.B.4 and S-IC.B.5 (confidence intervals and experiments). It tests S-ID.A.4.
- IM3 probability simulations: S-ID.A.1 and A.2 (data displays, center). It should be S-IC.A.2.
- IM3 inverse trigonometry: F-TF.A.1 and A.2 (radians, unit circle). It should be F-TF.B.6 and B.7.
- IM2 permutations, combinations and counting: S-CP.A.1 (events as subsets). It should be S-CP.B.9.
- IM2 expected value: S-CP.A.2 and B.6. It should be S-MD.A.2.
The practice item seed uses the first listed standard to select activities to link.

**Test.** read only

**Example.** A student who can find that 95% lies within 2 SD gets work attached to "margin of error". A student who cannot build an interval has work that says the opposite.

**Argument against.** The generated IM3 practice does not change proficiency today, and I found no seed that links IM2 families to practice items. The effect is limited now. It becomes major if these families start to give credit, which SGD-4 suggests they should.

**Cause.** Standards were assigned to families by topic name and were not checked against the generated question.

**Required result.** The standard of a family follows from the operation in its question, and the same check covers the class objective.

**Sources.** ['packages/math-content/src/problem-families/im3/module_8.ts:51', 'packages/math-content/src/problem-families/im3/module_8.ts:20', 'packages/math-content/src/problem-families/im3/module_9.ts:1', 'packages/math-content/src/problem-families/im2/unit_07.ts:1', 'apps/math/convex/seed/seed_practice_items.ts:33']

**Second check.** Read module_8.ts, module_9.ts, unit_07.ts, the normal distribution generator and seed_practice_items.ts. Each listed code is as stated.

**Correction.** The seed links a family only to an activity that has a standardId. The report author found no seeded activity with one, so these codes reach no student evidence today. The permutations and combinations codes are the clearest errors.

## GD-1 [critical → reproduced, major] The engine reads a missing prerequisite link as proof that the student is ready

**What happens.** 1. computeWeightedReadiness finds no in-edge and returns score 1, state ready. 2. The skill node has no field that separates 'examined, needs no earlier skill' from 'not examined'. 3. In the app, projectApprovedReadinessGraph keeps only approved links. The app graph has 27 prerequisite links and 0 are approved, so 236 skills enter the readiness graph with 0 edges. 4. A student with no evidence is ready for all 105 IM1 and all 131 IM2 skills in that graph. No skill can be nearly ready or blocked. 5. The page then removes skills whose lesson is locked. The lesson lock limits the list, not readiness. 6. The full upstream graph does not repair this. With every link treated as approved, a student with no evidence is ready for 891 of 1,012 skills: 470 IM1, 212 IM2, 146 IM3 and 63 AP.

**Test.** fringe.test.ts and app.test.ts. Input: a student with no evidence. Output: app graph ready 236 with 0 edges (My skills: im1 ready 105, nearly 0, blocked 0; im2 ready 131, nearly 0, blocked 0). Upstream treated as approved: ready 891. Denser graph from the review table: ready 270.

**Example.** An IM3 student knows every skill before Module 7 except four IM2 factoring skills (IM2.11.5 and IM2.11.6). On the 139 upstream links, the engine reports 24 of the 25 Module 7 skills as ready, and no factoring skill is in the five recommendations. On the denser graph it reports 13 of 25 as ready, and factoring is recommendation 1. The app itself shows an IM3 student no ready skill at all (GD-3).

**Argument against.** Entry skills truly need no link, and the upstream plan says 'Entry skills and optional methods need no artificial link.' That is correct for a true entry skill. But 63 AP skills cannot all be entry skills, and no record says which ones were judged so. The review table itself records an earlier method for many of them.

**Cause.** The graph has no coverage state for each skill, and the engine maps absence of data to the best possible value.

**Required result.** Each skill states whether its prerequisites were examined. Readiness has a third value, unknown. No screen or rule turns unknown into ready.

**Sources.** ['packages/knowledge-space-core/src/weighted-readiness.ts:51', 'packages/knowledge-space-core/src/weighted-readiness.ts:53', 'apps/math/lib/curriculum/skill-graph-loader.ts:168', 'apps/math/convex/student/knowledge_state.ts:99', 'apps/math/convex/student/knowledge_state.ts:144', 'apps/math/app/student/[course]/knowledge-state/page.tsx:306']

**Second check.** Read weighted-readiness.ts 51-54 and projectApprovedReadinessGraph. The app edge files hold 1, 11, 4 and 11 prerequisite links, and 0 are approved. The real state function gave 105 ready IM1 skills to a student with no answers, one with all correct and one with all wrong. The upstream graph has 891 skills with no incoming prerequisite.

**Correction.** One detail makes it worse: a skill with an unapproved prerequisite is removed from the readiness graph, so recorded knowledge hides a skill and absent knowledge shows it as ready. The effect is on the IM1 and IM2 lists only. The page filters locked lessons, and IM3 and AP lists are empty. It changes no mastery decision, so I rate it major.

## GD-2 [critical → reproduced, major] One link type serves blocking, credit and diagnosis, so 1,200 reviewed dependencies stay outside the graph

**What happens.** 1. The December 2026 review examined skill pairs. The table holds 1,845: 78 required, 1,200 'check this method', 548 support and 19 remove. 2. The rule was: 'Require a prerequisite only when the target requires that operation. Keep alternatives and broader skills as support.' If another method exists, the pair is not a prerequisite. 3. The method pairs stayed in the review report. The converter only carries links from seed files and never derives them. 4. The result is 139 links, 875 separate parts, a largest part of 12 skills and a depth of 4. 5. The required and method pairs together give 1,333 links without cycles, 742 skills with an earlier skill, depth 12 and 421 links between courses. 6. No running app function uses support links to choose work.

**Test.** stats.py, method.py, fringe.test.ts. Of 4,485 ancestor pairs in the denser graph, 158 can be reached with the 139 links. Of 1,116 pairs that go two or more courses down, 22 can be reached. IM3 skills with an ancestor in an earlier course: 112 of 177 on the denser graph and 19 of 177 on the 139 links. AP: 74 of 81 and 14 of 81.

**Example.** A student fails 'Simplify rational expressions' (IM3.7.1). Upstream has no prerequisite for it. The review table names two IM2 skills: factoring trinomials (IM2.11.6) and one in IM2.11.7. The knowledge exists, but the engine cannot see it.

**Argument against.** The earlier release had 146 links that mostly followed lesson order. The review removed 131, and 88 became support. A false link blocks a capable student, so strictness was right for blocking. The answer is not to make 1,200 hard gates. They need a separate role that can direct a check and can never block or grant credit. The denser graph is my construction from review records. It is not an approved graph, and I did not check each pair mathematically.

**Cause.** The data model has one meaning for three uses, and the review applied the strictest test to all three.

**Required result.** Links have a stated role: necessary, used by a method, or related. Blocking and credit use only necessary links. Diagnosis and repair use method links. Student errors then confirm or remove a method link.

**Sources.** ['../mastery-advantage/measure/tracks/hs_curriculum_coherence_20261215/spec.md:8', '../mastery-advantage/measure/tracks/hs_curriculum_coherence_20261215/plan.md:164', '../mastery-advantage/math/us-hs/contracts/converter.md:88', 'outputs/hs-curriculum-review.html:1']

**Second check.** pairs.py read the table in outputs/hs-curriculum-review.html: 1,845 rows, 78 required, 1,200 method, 548 support, 19 remove. Graph now: 875 parts, largest 12, depth 4. With required and method pairs: 743 targets and a largest part of 790. Earlier-course ancestor on present links: IM3 19 of 176, AP 14 of 81. A code search found no planner that reads support links.

**Correction.** My union has 1,339 links and a depth of 15, because I did not remove pairs that make a cycle. The author did, and got 1,333 and 12. The dense graph is not complete either. 84 of the 198 gaps in the author samples are not in the CSV list of 1,735 pairs. Promotion of the method pairs alone would leave many real dependencies out. The app does not load this graph, so major fits better than critical.

## GD-3 [major → partly correct, major] IM3 and AP skills have no usable place in the app graph, so My skills can never recommend for them

**What happens.** 1. IM3 credit goes to 126 skills with math.us-hs.skill IDs. 2. None of the 126 is in the app graph, which has 936 skills under course-specific IDs. No app skill ID equals an upstream ID. 3. The My skills code adds a credited skill as a separate history node with no links. 4. All 110 IM3 skills in the app graph are drafts. AP has 87 drafts and one rejected skill. Thus neither course has a skill in the approved readiness graph. 5. Ready and recommended are empty for every IM3 and AP student.

**Test.** app.test.ts. A student with every Independent form correct for two IM3 skills: mastered lists both skills, ready 0, recommended 0. AP: ready 0, recommended 0. stats.py: 0 of 126 credited skills are in the app graph.

**Example.** An IM3 student masters 'Graph quadratic functions' with three correct forms. The skill moves to the Mastered list. No skill opens, no recommendation appears, and the list still says 'No recommendations yet.'

**Argument against.** The empty list is safer than a false one, and the app falls back to the next lesson. The track math-graph-consume_20261114 plans to load the released graph. That solves identity only. With 0 approved upstream links and the empty-link rule of GD-1, the new graph would change 'none' into 'nearly everything is ready'.

**Cause.** The credit file moved to the upstream IDs before the app graph did.

**Required result.** One released graph is the only source of skill IDs for credit, state, links and reports in the four courses.

**Sources.** ['apps/math/convex/student/knowledge_state.ts:171', 'apps/math/lib/student/skill-lessons.server.ts:28', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:1', 'apps/math/app/student/dashboard/page.tsx:117']

**Second check.** credit.py: 0 of 126 credited IDs exist among 2,943 app node IDs. The code comment says 'Add stored skills to the history without adding readiness edges'. I ran an IM3 student with one mastered skill: mastered 1, ready 0.

**Correction.** 'Can never recommend' is too strong. The IM3 page also has 'Next scored question', 'Continue practice' and 'Review a recent answer', which offer unused questions of the same skill or the missed step. What cannot occur is a recommendation of a new skill from the graph.

## GD-4 [major → reproduced, major] IM1 and IM2 recommendations are constants because IM1 and IM2 answers cannot change the state

**What happens.** 1. The proficiency code rejects every review variant whose key starts with im1, im2, precalc or appc. 2. The same function supplies My skills in all courses. Thus an IM1 card never counts, even for an IM1 skill. 3. With no links, unlock value is 0 for each skill and planner readiness is equal. 4. The tie-break is the alphabetical skill ID. 5. The first five IDs become the recommendation.

**Test.** gap.test.ts. Student A has no work. Student B has three Good forms with five reviews each on all 105 approved IM1 skills. Both have mastered 0, ready 105 and the same five recommendations, from Lessons 1.2, 1.3, 1.4, 1.5 and 1.6. I ran this for IM1. For IM2, I read the same rejection rule and saw the constant first-five list.

**Example.** In May, an IM1 student who answered every form correctly still sees 'Translate between algebraic expressions and verbal expressions' from Lesson 1.2 as the first recommendation.

**Argument against.** The code comment says another course's variant is 'not a verified transfer'. That protects an IM3 skill from IM1 evidence. But the function has no course argument, so it also rejects IM1 evidence for an IM1 skill. I inserted the cards directly. I did not verify that a current IM1 lesson writes such cards. If none does, the state is still constant.

**Cause.** An IM3 filter became the filter for all courses.

**Required result.** Evidence counts for the skill that it measures, in every course. A change in evidence can change the recommendation.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:47', 'apps/math/convex/objectiveProficiency.ts:57', 'packages/knowledge-space-practice/src/projections/visualization.ts:196', 'packages/knowledge-space-practice/src/projections/visualization.ts:243']

**Second check.** Read currentReviewVariant: the pattern rejects im1, im2, precalc and appc for every caller, and there is no course argument. Ran 12 correct and 12 wrong IM1 checkpoints through the real submit function. No card was written. Both students had ready 105, mastered 0 and 5 recommendations.

**Correction.** The filter is a second barrier. The first is that no IM1 or IM2 path writes a card. Both must change. Plan task 3.6 lists 'Use IM1 and IM2 work to update My skills' as open, so the owner knows of the gap.

## GD-5 [major → reproduced, major] Daily Practice chooses new work from a fixed list and never reads the graph or the student's gaps

**What happens.** 1. The queue loads policies only for the two IM3 course keys. 2. A card without a policy is removed. Policies use standard codes, while lesson credit uses skill IDs. The credit seed states: 'The activity stays outside daily practice.' 3. New work is a nested condition over about 22 activities on about 10 IM3 Module 1 pilot skills. 4. That choice does not read readiness, recommendedNext or a prerequisite result. 5. IM1 and IM2 practice shows a list of lesson checkpoints. AP opens a separate dashboard. 6. No path puts an IM1 or IM2 skill in the queue of an IM3 or AP student.

**Test.** read only for this finding. A sister agent's simulation (chain/decisions/sim.out.json, 20 IM3 periods) reported dailyPracticeOffered 0 each day for a student with lesson cards. I read that result and did not rerun it.

**Example.** An AP student cannot solve quadratics from IM2.12.4. The course dashboard shows a due AP review, the assigned lesson or the first unfinished lesson. The IM2 skill never enters a queue. For an IM3 student in Module 7, the only new Daily Practice items are Module 1 pilots.

**Argument against.** The pilot limit is deliberate because each item needs a teacher check. That limits which items are safe. It does not justify an order that ignores the student. Skill practice exists for IM3, but the page says it does not change the mastery level.

**Cause.** The queue was built as a pilot for ten skills. The graph, the lesson credit and the repair pages were added beside it.

**Required result.** One queue serves all courses. Each item has a stated reason: due, unproven, or repair for a named later skill. The skill can come from any course.

**Sources.** ['apps/math/convex/queue/queue.ts:410', 'apps/math/convex/queue/queue.ts:453', 'apps/math/convex/queue/queue.ts:612', 'packages/srs-engine/src/srs/queue.ts:126', 'apps/math/convex/seed/authored_practice_credit.ts:11', 'apps/math/app/student/[course]/practice/page.tsx:35', 'apps/math/app/student/[course]/practice/page.tsx:40']

**Second check.** Read queue.ts 410-760: the policies load two IM3 keys only, and new work is a fixed nested list of pilot activities. Ran the queue for all test students: 0 lesson items each time, including on days 11 and 20. The practice page gives IM1 and IM2 a checkpoint list and AP a separate dashboard.

**Correction.** My IM3 students got 0 items of any type, because pilots also need a teacher confirmation. The example 'Module 1 pilots are the only new items' holds only after confirmation. The exclusion of lesson work is a recorded decision.

## GD-6 [major → partly correct, major] The app records a prerequisite gap, but the result changes no decision

**What happens.** 1. The student can open 139 optional pairs with a check, practice and a retry. 2. The server stores each answer in prerequisite_attempts. 3. The readers are the study page, the teacher student view and the student data export. 4. No code sends the result to proficiency, readiness, a memory card or the queue. 5. The check goes back one link. A gap two or three courses below needs a chain, and the page has no search over a chain.

**Test.** read only: every use of prerequisite_attempts in apps/math/convex

**Example.** A student misses the earlier-skill check on Monday, practices, and misses the retry. On Tuesday the readiness state, the recommendations and the queue are identical to those before the check. The gap returns only if the teacher opens the student record.

**Argument against.** product.md says 'A draft link cannot block progression or grant mastery.' This is correct, and the finding does not ask for either. A wrong answer is direct evidence on the earlier skill itself. It can schedule work on that skill even if the link is a draft.

**Cause.** The rule against credit from draft links was applied to all use of the answers, including repair.

**Required result.** An answer to an earlier-skill question is evidence for that skill. A miss creates repair work in the one queue, then the student gets a new form of the target.

**Sources.** ['apps/math/convex/study.ts:823', 'apps/math/convex/teacher.ts:721', 'apps/math/convex/studentData.ts:78', 'apps/math/convex/schema.ts:1326']

**Second check.** Ran the real recordPrerequisite with 72 wrong answers on all 36 IM3 pairs (check and retry). Knowledge state, queue, cards and reviews did not change. Then ran getPrerequisiteReview: 72 missed rows.

**Correction.** The statement that the gap returns only if the teacher opens the record is false. My skills shows a section 'Saved steps to review' with a link to each missed step, and a correction clears it. The prerequisites page also shows a matching earlier check from another course. What remains true: the result does not change readiness, proficiency, a card or the queue, and there is no search over a chain.

## GD-7 [major → partly correct, major] The AP rule needs two activity families, but each AP skill has one

**What happens.** 1. masteryProblemFamilies returns exactly one Independent activity for each skill. 2. The proficiency call requires minVariants 2. 3. evidenceCount can be at most 1, so isProficient is always false. 4. Status can be not started or in progress, never mastered. 5. getPracticeReadiness uses the same test on each reviewed prerequisite. A target with such a prerequisite stays blocked after the classroom introduction. Three pilot targets have one: least pointwise rate from graphs (1.2), end behavior from the leading term (1.4), and least degree from zeros (1.5).

**Test.** app.test.ts: prerequisite with stability 300 and 20 repetitions, introduction recorded, result 'blocked'. gap.test.ts: a Good Independent card with 5 repetitions, status 'in_progress' for both 1.4 skills.

**Example.** A student answers the degree and leading coefficient task correctly 20 times. The end behavior task still says 'You can try this problem. The app cannot confirm the earlier skill.'

**Argument against.** The word blocked does not lock the activity, and the requirement for two forms correctly prevents mastery from one memorized item. The effect is therefore a permanent false status and an extra-practice link, not a closed door. The rule is sound only if a second form can count, and none can.

**Cause.** The breadth threshold was set without a check against the number of creditable forms.

**Required result.** For each skill, the number of creditable forms is at least the number that the rule requires. A skill that fails this test shows 'not assessable yet', not 'in progress'.

**Sources.** ['apps/math/convex/precalc/learningEvidence.ts:1655', 'apps/math/convex/precalc/learningEvidence.ts:1690', 'apps/math/convex/precalc/learningEvidence.ts:1762', 'apps/math/convex/precalc/learningEvidence.ts:1766', 'apps/math/lib/precalc/practice/submission-client.ts:31']

**Second check.** The same code and the same run as SF-4: 9 of 9 blocked with strong source cards.

**Correction.** The two-family rule is a recorded requirement, and new AP work makes no card at this commit. The false 'blocked' message appears only for data that already exists or for the Topic 1.1 pilot. The missing second family is the defect, not the threshold.

## GD-8 [major → reproduced, major] Readiness uses present memory as the mastery level, which departs from the specification

**What happens.** 1. The engine sets mastery = retention x (1.0 if proficient, else 0.6). 2. Retention comes from card memory, not from corrected correctness. 3. An unproven skill reviewed today gives its target readiness 0.60, nearly ready. By the specification, one form with 3 of 3 correct gives at most 0.53, and a failed form gives less. 4. A mastered skill at memory 0.79 lowers its target from ready to nearly ready, though the skill is still mastered. The specification keeps it at 1.0 until it enters decay at 0.70.

**Test.** app.test.ts with one hard link. Not proficient, memory 1: score 0.60, nearly_ready. Proficient, memory 0.79, state mastered: score 0.79, nearly_ready. Scheduler trace, all Good: after review 1 the target falls below ready in 5.75 days, after review 2 in 33.25 days.

**Example.** A student gets one easy form of factoring right today and fails the other two forms. If card memory is 1.0, the target shows as nearly ready. A student who mastered factoring and is at 0.79 memory gets the same label.

**Argument against.** With 0 approved links in the app graph, the formula changes no screen today. It takes effect when links are approved. It should be corrected before then, because the two students above need different work.

**Cause.** The field name retentionStrength has two meanings: card memory in the code and corrected correctness in the specification.

**Required result.** Proficiency and memory are separate inputs with separate names. Readiness uses proficiency. Memory decides when a review is due.

**Sources.** ['packages/knowledge-space-core/src/knowledge-state-engine.ts:238', 'packages/knowledge-space-core/src/srs-bridge.ts:237', 'packages/srs-engine/src/srs/objective-proficiency.ts:255', 'kst-srs.v3.2/SPECIFICATION.md:99', 'kst-srs.v3.2/SPECIFICATION.md:1588']

**Second check.** d.rep.test.ts with one hard link. Not proficient with memory 1: 0.60, nearly_ready. Proficient, state mastered, memory 0.79: 0.79, nearly_ready. Memory 0.72: 0.72, nearly_ready. Section 2.1 gives 1.0 for a mastered skill.

**Correction.** No screen changes today because no approved link exists. The specification has its own fault: a decaying skill passes live memory to the next skill (see RP1-3).

## GD-9 [major → reproduced, major] No running path places a student or finds a gap several courses below

**What happens.** 1. No page or server function outside migrations and tests calls the placement flow, adaptive placement, the placement seeding, the v3.2 planner or the teacher prerequisite-gap projection. Decay risk for later skills has no implementation, and no scheduled job runs edge calibration. They have no effect. 2. If called on the 139 links, placement stops in a part of at most 12 skills. The first engine starts at the first node in the file and uses 1 probe. 3. A passed probe has estimate 0.85, below the 0.90 entry level for mastery. A pass alone therefore cannot place a skill as mastered in that handler.

**Test.** gap.test.ts: 186 of the 1,116 gap-target pairs that are two or more courses apart. The student fails the gap and everything above it. Adaptive placement starts at the target with a 24-probe budget. 139 links: found the root gap in 2 of 186, median 2 probes. Denser graph: 97 of 186, median 22 probes when found, budget exhausted in 135 of 186.

**Example.** An AP student has an IM1 equation gap and enters Unit 3. On the 139 links, two probes usually end the search at the AP skill. On the denser graph the search finds such a gap about half of the time and uses about 22 probes, or 44 minutes at an assumed 2 minutes each.

**Argument against.** The recorded decision is 'Keep automatic placement and credit transfer off.' That is right for credit. It does not explain why no diagnosis exists. The denser-graph result favors that graph, because the simulated gaps follow its links. It also shows that more links alone are not enough: the search order must improve.

**Cause.** The algorithms were built as libraries before the graph could support them, and no product path uses them.

**Required result.** Diagnosis starts from an observed error and tests the most probable earlier cause first. It works in short sets over several days and grants no credit from inference.

**Sources.** ['packages/knowledge-space-core/src/placement-engine.ts:78', 'apps/math/convex/placement.ts:51', 'apps/math/convex/student.ts:1162', 'packages/srs-engine/src/srs/adaptive-placement.ts:1', 'apps/math/convex/crons.ts:1']

**Second check.** Searched callers with file filters. runPlacementTraversal is used only in lib/placement/placement-flow.ts, and nothing in app, components, convex or scripts imports that file. seedPlacementResults has no caller. crons.ts holds two cleanup jobs. A pass gives 0.85. On the graph, the largest connected parts have 12 skills, 799 skills are isolated, and only 22 ancestor pairs are two or more courses apart.

**Correction.** I did not rerun the 186-pair simulation, so 2 of 186 and 97 of 186 are not confirmed. The small number of ancestor pairs supports the first result. An earlier-skill check page does exist, but its results change no decision (GD-6).

## GD-10 [minor → reproduced, minor] The specification tests for a sparse graph with a limit that this graph passes by mistake

**What happens.** 1. Section 10.4 calls a graph sparse if less than 5% of skills have a prerequisite. 2. Upstream has 121 of 1,012, or 12.0%, so it is not sparse. 3. Yet 891 skills (88%) have constant readiness and 911 skills (90%) have unlock value 0. 4. The planner would stay in the prerequisite mode, although its two main terms are constant for about nine of ten skills. 5. The running app does not call the v3.2 planner.

**Test.** stats.py and fringe.test.ts: 121/1,012 = 12.0%; unlockZero 911, unlockMax 9. Denser graph: unlockZero 538, unlockMax 392.

**Example.** For the IM3 student with the factoring gap, the current ranking gives first place to 'Compute and interpret average rate of change' in AP Unit 1. No term says that Module 7 is the current work.

**Argument against.** Sparse mode ranks by a utility score, and no math utility source exists, so sparse mode would also give no order. This is true. It means that neither mode has the information to rank math skills today.

**Cause.** The limit came from the vocabulary example, where almost no links exist by design.

**Required result.** The mode depends on how many candidates the terms can separate. The current class objective is an explicit goal term.

**Sources.** ['kst-srs.v3.2/SPECIFICATION.md:1197', 'kst-srs.v3.2/SPECIFICATION.md:1205', 'packages/knowledge-space-practice/src/planner/v3-2-domain-utility-contract.ts:172']

**Second check.** g.py: 121 of 1,012 have a prerequisite (12.0%), 891 have none, and 911 have no outgoing prerequisite link.

**Correction.** None on the numbers. No running page calls this planner.

## GD-11 [major → partly correct, major] The practice that the rules require is more than the course time

**What happens.** 1. The default rule needs three forms for each essential skill, and each form has its own memory card. 2. Each card returns on its own schedule. 3. The IM3 plan has 36 mastery periods. At 43 minutes this is 1,548 minutes. All 180 periods are 7,740 minutes. 4. At an assumed 2 minutes for each question and no errors, IM1 needs 11,310 minutes, IM2 5,030, IM3 3,838 and AP 1,754. 5. The limit of 5 new cards for each school day admits 900 cards, or 300 skills with three forms. IM1 has 522 skills. 6. The specification adds a 95% lower bound on correctness. With all answers correct, a form needs 12 attempts to reach 0.80. Three forms need 36 attempts. For the 126 credited IM3 skills this is 4,536 questions, or 9,072 minutes, more than the full year.

**Test.** load.test.ts with the real createCard and reviewCard, 180 school days, skills introduced evenly. Questions with no errors: IM1 5,655; IM2 2,515; IM3 1,919; AP 877; the 126 credited IM3 skills 1,365. With 20% random misses: 14,590; 6,551; 4,970; 2,265; 3,436. gap.test.ts: first attempt count with bound 0.80 or more is 12.

**Example.** An IM3 student who never misses needs 1,365 questions for the 126 credited skills: 2,730 minutes at 2 minutes each. The 36 mastery periods give 1,548. With 20% misses, the need is 6,872 minutes.

**Argument against.** Homework adds time, lesson questions can count as first evidence, and some skills need only two forms. These help, but do not close the gap for IM1 or under the 95% rule. The 2 minutes and the 20% independent misses are my assumptions. At 1 minute, the IM3 case with no errors fits (1,365 minutes), and the 95% rule still needs 4,536.

**Cause.** Thresholds and form counts were set for one skill, without a total for a course. No rule credits an earlier skill when a later task uses it.

**Required result.** A course budget comes first: skills x forms x reviews x minutes is less than the stated practice time. Forms of one skill share one review schedule. The evidence rule can be met with the budgeted number of answers.

**Sources.** ['packages/srs-engine/src/srs/objective-proficiency.ts:126', 'apps/math/convex/queue/queue.ts:453', 'apps/math/curriculum/im3/course-spec.md:225', 'kst-srs.v3.2/SPECIFICATION.md:1588']

**Second check.** My own simulation uses ts-fsrs directly (load.mjs, load95.mjs), one start day for each of 252 calendar days, no errors. At target retention 0.90: IM1 5,680, IM2 2,524, IM3 1,926, AP 881, credited 1,371 questions. This is within 1% of the author. A perfect record needs 12 answers for a 0.80 lower limit.

**Correction.** The author used the wrong retention target. submissionSrs.ts gives essential skills the priority default of 0.95. At 0.95 the loads are 8,004, 3,557, 2,714, 1,242 and 1,932 questions, about 41% more. The 126 credited skills then need 3,864 minutes at 2 minutes each, against 1,548 mastery minutes. The conclusion becomes stronger. At present the load is not real, because lesson cards never enter the queue. The 2 minutes are an assumption.

## EI-1 [critical → reproduced, critical] Almost all independent work in the four courses never becomes evidence

**What happens.** 1. Only one regular path makes a card and a review: the first answer to one of 388 linked IM3 lesson exercises (submitActivity schedules processSubmissionSrs). 2. IM1 and IM2 checkpoints insert an activity_submissions row and stop. The seed makes no practice item for them. 3. AP skill checks insert a submission and stop. 4. IM3 skill practice, module tests, short step checks and prerequisite checks write to their own tables or fields and stop. 5. My skills, class proficiency and the queue read only srs_cards and srs_review_log. 6. The AP Unit 1 pilots do make cards, but the rule needs 2 independent variants and only 1 exists, so mastery is impossible. 7. Another 88 of the 476 live IM3 independent exercises have no skill link. All exercises of Lessons 7.5 and 9.1 are in this group.

**Test.** f.exp.test.ts test 1: one student solves all 93 IM1 and all 96 IM2 checkpoints correctly the first time. Output: activity_submissions 189, srs_cards 0, srs_review_log 0, learning_evidence 0, student_competency 0, scheduled jobs 0, proficiency rows 0. My skills shows 105 IM1 and 131 IM2 skills as ready, the same numbers as for a student with no IM1 or IM2 work. d.exp.test.ts: 252 perfect AP Unit 3 attempts gave 0 cards and 0 evidence. b.exp.test.ts test 8: 20 of 20 skill practice sets and 20 of 20 on the Module 6 test changed nothing. g.exp.test.ts test 3: 3 correct step checks gave 0 new reviews. h.exp.test.ts: a failed prerequisite check on a mastered IM3 skill left it mastered.

**Example.** A student masters 'find inverses of exponential and logarithmic functions' in IM3. The student then scores 0 on six AP Topic 2.13 checks of the same graph skill. The app adds 0 reviews. My skills changes from mastered to review due only because 9 days passed. If the six checks were perfect, the result would be the same.

**Argument against.** This is a recorded decision. The pages say 'This practice does not change your grade or mastery level' and 'It gives no mastery credit'. Plan line 418 says 'Require a verified identity before transferring evidence'. Answer: caution is right for a doubtful link or for help. But the AP checks and the IM3 skill practice already carry exact graph skill ids, and all 101 earlier steps in the prerequisite checks match a graph skill by title. The result is not caution. It is an empty estimate that the screen shows as 'ready'. Plan line 434 lists IM1 and IM2 evidence as open work, so the gap is known and not finished.

**Cause.** Evidence is a side effect of one IM3 activity type. There is no common step that turns any graded independent answer into an observation of an objective.

**Required result.** Each graded answer gives one observation with a skill, a class objective, the help used, the question type and the time. The estimate decides the weight. Practice-only work is a stated weight of zero for a stated reason, not a missing route.

**Sources.** ['apps/math/convex/integrated.ts:353', 'apps/math/convex/precalc/transferPractice.ts:664', 'apps/math/convex/study.ts:303', 'apps/math/convex/study.ts:701', 'apps/math/convex/study.ts:823', 'apps/math/convex/activities.ts:2661', 'apps/math/convex/srs/submissionSrs.ts:69', 'apps/math/convex/precalc/learningEvidence.ts:1690', 'apps/math/curriculum/im3/exercise-checks.json']

**Second check.** c.rep.test.ts used the real submit functions. IM1 checkpoints: 24 submissions, 0 cards, 0 reviews. AP transfer on rows 885 and 904: 0 new reviews. 72 prerequisite answers: no change. Code read: skill practice inserts only im3_skill_attempts. exercise-checks.json has 88 entries with no skill credit.

**Correction.** I did not rerun the 189 checkpoints, the 252 AP attempts or the module test. The decision not to give mastery credit is recorded in the code, on the pages and in the plan. The error is that the skill screen shows no sign of the missing measurement.

## EI-2 [critical → reproduced, critical] A lesson exercise can be observed only once, so a first miss is permanent and memory cannot be refreshed

**What happens.** 1. submitActivity marks any second answer to the same lesson exercise as repeatedLesson and does not send it to the review step. This applies after 5 minutes and after 5 weeks. 2. The daily queue excludes all lesson exercises. 3. reviewEvidence uses the latest review of each exercise, so a missed exercise keeps coverage 0. 4. An essential skill needs 3 variants, coverage 0.7 and retention 0.8. 119 of 126 skills have exactly 3 exercises, 4 have 4, and 3 have 5. One miss gives coverage 0.67 with 3 exercises, or average retention of at most 0.75 with 4. 5. With no miss, a card has stability 2.31 days and retention falls below 0.70 on day 11. Nothing can raise it. 6. A teacher reset does not help: the exercise already has an answer, so new answers do not count. No screen calls the reset.

**Test.** g.exp.test.ts test 2: one field wrong in the first exercise, then the same exercise answered perfectly once a week for 5 weeks. In every measured skill with 3 exercises: not proficient the same day, not proficient after the 5 weeks, coverage 0.67. Skills with 4: not proficient, coverage 0.75. Skills with 5: proficient the same day, not proficient after 5 weeks. b.exp.test.ts test 1: three perfect answers gave mastered, then review due on day 11 with 0 queue items. b.exp.test.ts test 7: after a teacher reset, three perfect answers made 0 scheduler calls.

**Example.** On Monday a student gets 3 of 4 parts on exercise 6.3-3 and all parts on 6.3-7 and 6.3-8. The student then answers 6.3-3 perfectly each week. The skill stays not proficient. A friend with three perfect answers sees review due after 11 days and has no question to do.

**Argument against.** The code comment says a second response 'is a correction', and the page says 'A correction on the same problem does not prove mastery'. Plan line 128 keeps lesson exercises out of the queue by design. Answer: this is right for an immediate correction. It is wrong for a repeat after a week, and no other question replaces it. Plan line 442 is still open: 'Do not offer unreachable mastery or reviews'. The report of 28 December already lists both effects as A5-graph-01 and A5-graph-02. My tests confirm them and show that weekly repeats and a teacher reset do not help.

**Cause.** The identity of a question is used in place of the independence of an observation. Time and a fresh form are not considered.

**Required result.** Any student can always produce a new valid observation of an objective. An immediate correction adds none. A delayed success on an equivalent question does, and it can outweigh an older miss.

**Sources.** ['apps/math/convex/activities.ts:2619', 'apps/math/convex/queue/queue.ts:182', 'apps/math/convex/objectiveProficiency.ts:480', 'apps/math/convex/teacher/srs_mutations.ts:172', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json', 'measure/reports/complete-review-hs-math-2026-12-28.md:130']

**Second check.** a.r2.test.ts A used the real submitActivity on 20 different 3-question skills, two with 4 and one with 5. One wrong field, then a perfect repeat of that question each week for 5 weeks: 0 of 20 proficient on day 0 and 0 of 20 after 5 weeks. No repeat made a review. B: three perfect answers gave mastered, review due on day 11, 0 queue items. G: after a teacher reset, three perfect answers made 0 reviews and the skill stayed not proficient.

**Correction.** In my run the 5-question skill with one miss stays proficient in the class report but never appears as mastered on My skills, because 0.80 is below the entry level 0.90. So one miss blocks mastered on My skills for all 126 skills.

## EI-3 [critical → reproduced, critical] Three correct answers in one sitting count as mastery

**What happens.** 1. Each of three exercises makes its own new card with one review. 2. The entry rule asks for retention of at least 0.90 now. Retention after 0 minutes is 1.0, so a first correct answer always meets it. 3. No rule looks at the time between answers. 4. For ordinary lesson skills the app stores no date on which the skill was taught. The teacher confirmation applies only to 10 pilot skills. So the app cannot tell work in class from later work. 5. In 44 of the 46 credited skills in Modules 6 to 9, all exercises are in one lesson.

**Test.** b.exp.test.ts test 1: exercises 6.3-3, 6.3-7 and 6.3-8 answered at minutes 0, 3 and 6. Output after the third: page mastered, proficient true, retention 1, evidence confidence high, class proficient count 1. e.exp.test.ts: 44 of 46 skills are in one lesson.

**Example.** A student copies the method of the worked example and gets three exercises right in 6 minutes. The app shows mastered. If the chance of a perfect exercise is 0.9 right after the example, 73% of such students show as mastered. If it is 0.5 a week later, only 12.5% of them would pass the same test.

**Argument against.** Three different exercises, all correct, are real evidence, and the decay rule moves the skill to review due by day 11. Answer: the decay is a timer and not a test. The report already said mastered to the student and the teacher, and EI-2 shows that no later test can happen. The specification has the same weakness: section 2.2 uses current retention as the entry test, and sections 12 and 13 ask for no gap. The corrected estimate of section 13.1 would not add a gap either.

**Cause.** Retention predicted by the scheduler is used as if it were observed memory.

**Required result.** The memory part of mastery comes from an observed success after a gap. Until then the state is 'correct so far, not yet confirmed'.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:480', 'apps/math/convex/lib/teacher_confirmation.ts:41', 'kst-srs.v3.2/SPECIFICATION.md:128']

**Second check.** c.rep.test.ts: three correct answers on 7a at minutes 0, 1 and 2 gave 'mastered' and class proficient 1. The same three answers on days 0, 4 and 8 never gave 'mastered'. qt.py: 44 of 46 credited skills in Modules 6 to 9 are in one lesson.

**Correction.** None. The specification has the same weakness, as the author states.

## EI-4 [major → reproduced, major] One wrong part fails the target skill, and the earlier skill that caused it gets no record

**What happens.** 1. Each IM3 exercise has one card for one skill. 2. The rating is Again if any part is wrong. The parts are not kept in the review. 3. So 3 of 4 correct and 0 of 4 correct give the same state. 4. The app already finds the likely earlier step for the feedback text, but it does not store it as evidence. 5. The IM2 checkpoint review names a graph skill for a specific error. That name is also not stored. 6. Success on the advanced exercise adds nothing to the earlier skills. The average exercise in Modules 6 to 9 has 7.9 parts, so all-or-nothing scoring is strict.

**Test.** b.exp.test.ts test 3: 3 of 4 gave Again, stability 0.212; 0 of 4 gave Again, stability 0.212. g.exp.test.ts test 4: I made each of the 2,979 parts in the 388 linked exercises wrong, one at a time, and read the review of the app. For 1,092 parts the review points to an earlier course (572 to IM1, 520 to IM2), in 236 exercises. e.exp.test.ts: with 95% accuracy on each part, the mean chance that a Modules 6 to 9 skill can ever be mastered is 0.398.

**Example.** In exercise 1.5-8 a student makes one error when dividing the equation, and the rest is right. The app tells the student to check IM1 Lesson 2.2. The record says only that the student failed 'solve quadratic equations with nonreal roots by completing the square'. That skill can no longer be mastered. Nothing is recorded for the IM1 skill.

**Argument against.** The review text is a guess about the cause. A guess must not lower an earlier skill. Answer: correct, so its weight must be small and it should lead to a check. But the present rule is also a guess: it blames the target skill with full weight. For a right step there is no such doubt. The specification is unsound here too. Its section 8.4 rates 1 of 8 correct as Hard, which the scheduler treats as successful recall.

**Cause.** The unit of evidence is the whole exercise and one skill. The parts have no skill.

**Required result.** Each part names the skill that it tests. A miss lowers the skill of that part and makes the target uncertain, not failed. Correct use of an earlier skill inside advanced work can refresh its memory, but only through a reviewed part link or prerequisite link.

**Sources.** ['packages/practice-core/src/practice/srs-rating.ts:133', 'apps/math/convex/srs/submissionSrs.ts:63', 'apps/math/lib/activities/lesson-review.ts:18', 'apps/math/curriculum/im2/checkpoint-review.json', 'kst-srs.v3.2/SPECIFICATION.md:894']

**Second check.** Read computeBaseRating: any wrong part gives Again. Ran one miss of 7 and seven misses of 7: both gave stability 0.212, state review, the same log. The IM1 to IM3 walk gave a record for 'solve rational equations' only.

**Correction.** I did not rerun the count of 1,092 parts that point to earlier courses, or the 0.398 estimate. The comment in srs-rating.ts states the rule 'Any incorrect part -> Again', so it is deliberate, but it differs from specification section 8.4 (partly correct gives Hard).

## EI-5 [major → reproduced, major] Student evidence and the prerequisite graph use different skill ids

**What happens.** 1. IM3 lesson evidence uses ids such as math.us-hs.skill.X. 2. The graph in the app uses math.im1, math.im2, math.im3 and math.precalc ids. None of the 126 credited skills is in it. 3. includePracticedSkills adds the skill to the history 'without adding readiness edges'. 4. The other course views remove skills that are not in their own list, so an IM3 mastery is not visible in AP. 5. For 5 skills the pilot uses a math.im3 id and the lesson uses a math.us-hs id. One ability then has two separate records. 6. Upstream, 155 of 1,012 skills belong to more than one course, so the shared identity exists.

**Test.** graph2.py: credited skill ids present in the app graph: 0 of 126. f.exp.test.ts test 3: after one and two IM3 skills are mastered, the counts are IM1 105 ready, IM2 131 ready, IM3 0 ready, AP 0 ready, exactly as before. The AP view shows 0 mastered. g.exp.test.ts test 1: 5 pilot skills also exist as lesson skills under another id.

**Example.** A student masters 'solve quadratic equations by completing the square' in IM3 Lesson 1.5. In the upstream graph this is also an IM2 skill. The IM2 view does not change, no later skill becomes ready, and AP shows nothing.

**Argument against.** The move to one graph is planned (math-graph-consume and math-app-student-history), and the code comment says that another course's variant 'is not a verified transfer'. Answer: the plan is sound and not built at this commit. The planned student-history step only reads evidence from earlier courses. IM1 and IM2 write none (EI-1), so that step alone would find nothing. New links also have no effect until the ids agree.

**Cause.** Three id systems are in use at the same time, and evidence was moved to the new one before the graph.

**Required result.** One permanent id for each skill in evidence, prerequisite links, course views and reports. A course is only a list of skills. A student who changes course keeps one state.

**Sources.** ['apps/math/convex/student/knowledge_state.ts:62', 'apps/math/convex/student/knowledge_state.ts:182', 'apps/math/convex/objectiveProficiency.ts:45', 'apps/math/lib/curriculum/skill-graph-loader.ts:79']

**Second check.** a.rep.test.ts: 0 of 126 credited IDs are in the app graph. In the IM1 to IM3 to AP walk, IM3 mastery left the AP view with 0 in every list. The completing-the-square skill has placements in IM2 12.5 and IM3 1.5, as stated.

**Correction.** The upstream graph has 106 skills with lessons in two courses, not 155. The upstream README also says 106.

## EI-6 [major → reproduced, major] The teacher has no way to enter or correct evidence

**What happens.** 1. The standard and exercise checks for IM3 are printed with keys. The page tells the teacher to record the date and help 'separately'. There is no form. 2. I found no entry for module tests, mastery days, jigsaw work or ALEKS topics in app, components or convex. 3. AP has a 0 to 4 rating for a standard. It has its own table, and its comment says it is 'separate from all scored evidence'. 4. An AP written response can get a teacher score, but the score stays on the response. 5. The reset function exists but no screen or server function calls it. 6. The IM3 standards table can receive a score only from an activity with a standard link. No live activity has one.

**Test.** Read and search for callers. One part ran: g.exp.test.ts test 1 seeded all 52 IM3 lessons and found 0 of 969 live activities with a standard link.

**Example.** A student misses one IM3 exercise in class (EI-2). A week later the student gets 5 of 5 on a paper check of the same skill, watched by the teacher. The teacher cannot enter it. The app and the parent view still show a gap.

**Argument against.** The page says 'These checks do not change grades or placement', so this is deliberate, and a teacher entry can contain mistakes. Answer: a dated entry with the teacher's name is still better evidence than an answer at home. It is also the only possible repair for the permanent miss.

**Cause.** The design treats evidence as something that only the app's own exercises can produce.

**Required result.** A teacher can record an independent result for an objective with a date and the help given. It enters the same estimate as other evidence and shows its source.

**Sources.** ['apps/math/app/teacher/assessments/StandardCheck.tsx:32', 'apps/math/convex/teacher.ts:1096', 'apps/math/convex/precalc/course.ts:1384', 'apps/math/convex/teacher/srs_mutations.ts:252', 'apps/math/convex/activities.ts:2625']

**Second check.** Read StandardCheck.tsx, recordCompetency, gradeResponse and resetStudentCards. The AP rating has its own table and the comment 'separate from all scored evidence'. resetStudentCards has no caller. All seeded activities have no standardId.

**Correction.** The page also says 'Enter each decision in the Common Core review'. The app only serves that review as an HTML download (api/teacher/curriculum-review). The file is not in this copy, so I could not check if it stores decisions. It does not write to the app.

## E1 [critical → reproduced, critical] The mastery decision uses memory in place of proficiency. The function that computes proficiency has no caller.

**What happens.** 1. aggregateCardsToEvidence sets retentionStrength to the live retention of the card from FSRS (Free Spaced Repetition Scheduler). This is memory. 2. It sets practiceCoverage to reviewed cards / existing cards. For one question type this is 0 or 1. It does not measure how much of the objective the student tried. 3. computeObjectiveProficiency averages these two numbers and compares them with 0.8 and 0.7. The specification wrote these limits for corrected correctness. 4. computePracticeVariantEvidence does the specified calculation (recent-answer weight, Wilson lower bound, guess correction). Only packages/srs-engine/src/index.ts exports it. No app, server function or package calls it. 5. In IM3, reviewEvidence sets reps to 0 if the latest review of a card was not a full success. The result becomes the fraction of cards whose last answer was right, multiplied by a memory number. 6. In AP, no such filter exists. 7. The caps on confidence for few answers are only set by the function with no caller, so three answers give confidence 'high'.

Symptom A: spacing is punished. Three correct answers on one day give mastery. Three correct answers on days 0, 4 and 8 are proficient, but memory of the oldest answer is too low, so the skill never enters mastery. On days 0, 10 and 20 the skill is never even proficient.
Symptom B: in AP, five wrong answers give the same numbers as five right answers (retention 1, coverage 1).

**Test.** im3sim.test.ts runs the real processSubmissionSrsHandler, getKnowledgeProficiencyInputs and getStudentKnowledgeStateHandler against a memory database. Input: 3 correct answers on one Module 6-9 skill. Output: same day -> 'mastered' on days 0-10. Days 0,4,8 -> isProficient true on day 8, retention 0.86, skill absent from the student lists on every day to day 30. Days 0,10,20 -> isProficient never true, retention 0.76. apcalc.test.ts output for five wrong answers and for five right answers: retention 1, coverage 1. With minVariants 1, isProficient is true for both. A search of apps and packages found no caller of computePracticeVariantEvidence.

**Example.** Ana answers three sinusoid questions correctly on 4 January. The app shows mastery. Ben answers the same three correctly on 4, 8 and 12 January. The app never shows mastery for him. Ben gave the stronger evidence. The lower limit of a 95 % one-sided Wilson interval for 3 of 3 is 0.53, so three answers cannot support a limit of 0.8 for either student.

**Argument against.** Specification section 2.2 also requires live retention of 0.90, and the IM3 code removes wrong answers, so the result is close to correctness. Answer: the live-retention test in section 2.2 is a second condition. It does not replace proficiency. The filter in IM3 changes the wrong quantity from 'always about 1' to 'share of last answers that were right, reduced by time'. Time still changes a value that must not depend on time. AP has no filter.

**Cause.** One field name, retentionStrength, has two meanings. The specification uses it for corrected correctness (section 13.1). The app fills it with FSRS retention.

**Required result.** Two separate numbers exist for each objective. Proficiency uses only independent right and wrong answers and does not change with time. Memory uses only review times and stability. The mastery decision reads both. A wrong answer can never increase either result. The same correct answers on more days never give a worse proficiency result.

**Sources.** ['packages/srs-engine/src/srs/srs-proficiency.ts:135', 'packages/srs-engine/src/srs/srs-proficiency.ts:152', 'packages/srs-engine/src/srs/objective-proficiency.ts:215', 'packages/srs-engine/src/srs/objective-proficiency.ts:285', 'packages/srs-engine/src/srs/proficiency-evidence.ts:190', 'packages/srs-engine/src/index.ts:98', 'apps/math/convex/objectiveProficiency.ts:472', 'apps/math/convex/precalc/learningEvidence.ts:1686', 'kst-srs.v3.2/SPECIFICATION.md:1590', 'kst-srs.v3.2/SPECIFICATION.md:1640']

**Second check.** A search of all apps and packages found no caller of computePracticeVariantEvidence outside its index export. c.rep.test.ts: same-day work gives mastered, and days 0, 4 and 8 give class proficient and nothing on the student page to day 150. d.rep.test.ts: five right and five wrong reviews give the same evidence, 1 and 1. By calculation, the one-sided 95% Wilson bound for 3 of 3 is 0.526.

**Correction.** The AP symptom has no effect on a decision today, because an AP skill has one family and the rule needs two (E4). In IM3 the filter stops a wrong answer from raising the result.

## E2 [critical → partly correct, critical] IM3 mastery needs a full score on every fixed exercise at the first attempt. One error is permanent for 123 of 126 skills.

**What happens.** 1. A skill has 3, 4 or 5 fixed exercises (119, 4 and 3 skills). Each exercise makes one card. 2. If any answer field is wrong, computeBaseRating returns Again. The specification gives Hard for a partly correct answer. 3. reviewEvidence then gives that card retention 0 and coverage 0. 4. The student corrects the exercise or answers it again. Code comments call this a correction, and no review is scheduled (repeatedLesson). 5. Thus the card keeps its zero. With 3 exercises the average is at most 0.67. With 4 it is at most 0.75. The limit is 0.8. 6. Only the 3 skills with 5 exercises permit one error. 7. Fresh questions in the '3 of 3' recovery path are recorded for the teacher, but they do not enter the mastery decision. 8. The exception is a small set of Daily Practice activities for skills in Lessons 1.1 and 1.2.

**Test.** im3sim.test.ts, all right/wrong patterns: 3 exercises -> mastered only for 111. 4 exercises -> only 1111. One wrong field in 18 fields (3 exercises x 6 fields) -> ratings Again, Good, Good -> not proficient. expect.py and specrule.test.ts: probability of mastery for a 3-exercise skill is 1.6 % (guesser at 25 %), 12.5 % (50 % student), 34.3 % (70 %), 61.4 % (85 %), 85.7 % (95 %). A student who misses the first three and then learns the skill: 0 %, always. The second-attempt gate was read, not run. The plan record at line 669 reports the same result from Chrome: 'Three correct first attempts gave mastery. An initial miss, correction and two successes did not.'

**Example.** Modules 6-9 have 46 credited skills with 144 exercises and a mean of 6.9 answer fields each. A student who answers each field correctly 95 % of the time is expected to master 17 of 46 skills. At 98 % it is 30 of 46. A student who scores 85 % of exercises fully correct is expected to master 28 of 46. A 70 % student gets 15 of 46 by chance.

**Argument against.** A strict rule prevents false mastery, and a second try at the same question is not independent. Both points are correct. The guesser result of 1.6 % is good. But the 70 % student still passes 34 % of the time, so the rule is not accurate in that direction. The rule for the same question does not justify the loss of fresh independent questions. The recorded decision covers how the rule acts. It does not state that recovery must be impossible.

**Cause.** The evidence unit is a fixed exercise that can count only once. The pool has almost exactly the minimum number of exercises. Thus the number of authored exercises, not the student, sets the pass rule.

**Required result.** Each objective has a supply of independent questions that continues after an error. The proficiency estimate uses all independent answers, with more weight on recent ones. A student who learns later reaches mastery in a known and practical number of answers. The rule does not depend on how many exercises an author wrote. The effect of one wrong field is a deliberate, stated decision.

**Sources.** ['apps/math/convex/activities.ts:2619', 'apps/math/convex/activities.ts:2620', 'apps/math/convex/objectiveProficiency.ts:490', 'packages/practice-core/src/practice/srs-rating.ts:134', 'packages/srs-engine/src/srs/objective-proficiency.ts:126', 'apps/math/convex/lib/independent_history.ts:34', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:1', 'kst-srs.v3.2/SPECIFICATION.md:894', 'measure/tracks/graph-node-practice-program_20260907/plan.md:669']

**Second check.** The runs under EI-2, plus calc.py. Pass probabilities for three questions: 1.6%, 12.5%, 34.3%, 61.4% and 85.7% for 25, 50, 70, 85 and 95% students. Read the plan entry at line 669.

**Correction.** 'Only the 3 skills with 5 exercises permit one error' is true for the class report only. On My skills and the parent page one miss in five gives 0.80, below the 0.90 entry level, so the skill never shows as mastered. The permanent block thus covers 126 of 126 skills there and 123 of 126 in the class report. The two screens then disagree for those three skills. I did not check the expected totals of 17 and 30 of 46 skills.

## E3 [critical → partly correct, critical] All IM3 lesson mastery expires on day 11, and the app has no review that can restore it

**What happens.** 1. A correct first answer makes a card with stability 2.31 days. 2. The app curve falls below the exit limit 0.70 after 10.3 days. The skill moves from 'Mastered skills' to 'Review due'. 3. Lesson exercises have srsEligible false. The Daily Practice queue excludes them (isCourseOnlyActivity). 4. A second lesson attempt does not schedule a review (E2). 5. The state thus stays 'Review due'. 6. The specification rule 're-enter mastered by a successful review' can never operate. 7. The teacher page still counts these cards as overdue and ranks students by that count. A student who does more work gets a higher place on the list. A student who does nothing does not appear.

**Test.** gap.test.ts seeds all 52 lessons and the pilot activities, then one student answers all 388 credited exercises correctly on day 0. Output: day 0 -> 126 mastered. Day 5 -> 388 cards due, queue items [], dueReviewCount 0. Day 14 -> 0 mastered, 126 review due, 388 cards due, queue items []. Day 60 -> the same. Control: when the test sets srsEligible true on these exercises, the queue load estimate changes from 0 to 14.3 reviews a day. The queue still returned no items in that control, so at least one more condition applies. im3sim.test.ts, class view on day 5: overdue counts are 28 (all correct), 28 (two thirds correct), 9 (one exercise each), 3 (all wrong). The student who did nothing is absent. The all-correct student ranks above the all-wrong student.

**Example.** A student masters all nine Module 6 skills in one week. Two weeks later the app shows zero mastered skills and nine 'Review due'. Daily Practice shows nothing to do. The teacher page shows 28 overdue cards beside the name.

**Argument against.** The lesson exercises are fixed, so a repeat would measure memory of the answer. The exclusion is deliberate. Answer: that reason is correct for the same question. It does not remove the need for another question on the same skill. 20 of 414 practice items are eligible, all for nine skills in Lessons 1.1 and 1.2. For other skills no source of review exists.

**Cause.** The state rule assumes a review loop. The content rule removes these cards from that loop. No rule connects the two decisions.

**Required result.** For each objective that can become 'Review due', at least one new question is available in Daily Practice, and a correct answer restores the state. A teacher count includes only work that the student can do. A list of students who need help uses errors and missing work, not the number of cards.

**Sources.** ['apps/math/convex/queue/queue.ts:165', 'apps/math/convex/queue/queue.ts:182', 'apps/math/convex/activities.ts:2619', 'apps/math/convex/student/knowledge_state.ts:155', 'apps/math/convex/teacher/srs_queries.ts:427', 'apps/math/convex/teacher/srs_queries.ts:423', 'apps/math/convex/teacher/srs_queries.ts:476', 'apps/math/app/teacher/dashboard/srs/page.tsx:113', 'kst-srs.v3.2/SPECIFICATION.md:134']

**Second check.** c.rep.test.ts: day 10 mastered 3, day 11 review due 3 and mastered 0, and the same to day 150. The queue had 0 items on every day. The teacher count reached 12 overdue cards for each student who had answered all 12 exercises.

**Correction.** The expiry and the missing review are correct. The ranking example is misleading. The author's all-wrong student did only 3 exercises. When both students do the same 12 exercises, the all-wrong student is first from day 3, and on day 8 both have 12 and the lower stability breaks the tie. The list measures amount of work plus time. It does not reverse right and wrong at equal work.

## E4 [critical → partly correct, major] AP skills need evidence from two question types, but each skill has one. No AP skill can be proficient or mastered.

**What happens.** 1. masteryProblemFamilies returns one question type for each skill. 2. getPracticeKnowledgeState and getPracticeReadiness call computeObjectiveProficiency with minVariants 2. 3. The evidence count is at most 1, so isProficient is always false. 4. The status is always 'in_progress' after the first answer. 5. A skill with a reviewed prerequisite is always 'blocked' after the classroom introduction. The page then says 'You can try this problem. The app cannot confirm the earlier skill.' and shows a link to earlier practice. It does not lock the exercise. 6. A change from 2 to 1 alone would be worse. The code has no success filter (E1), so wrong answers would give mastery.

**Test.** apcalc.test.ts runs two real state handlers and getPracticeReadiness. Input: 1, 5 and 20 correct answers, 1 and 5 wrong, and three right then one wrong. Output in every case: status 'in_progress', isProficient false, retention 1, coverage 1. With minVariants 1, every case gives isProficient true, including five wrong. All 9 AP skills with reviewed prerequisites return 'blocked' after 10 correct answers on each prerequisite.

**Example.** A student answers 20 of 20 questions correctly on intervals of increase in Topic 1.1. The status is 'in progress'. A student with 0 of 5 has the same status.

**Argument against.** measure/tech-debt.md:17 records that AP handlers do not show 'decaying' and rates it Low. That record concerns aged cards that were already proficient. It assumes that a card can become proficient. The calculation shows that this never occurs. The limit 2 is a reasonable aim, but only when two question types exist.

**Cause.** The limit and the list of question types are set in two places, with no check that the limit can be reached.

**Required result.** The number of question types that a rule requires is never larger than the number that exist and are available for that objective. An objective without enough question types reports 'not measured', not 'in progress' or 'blocked'.

**Sources.** ['apps/math/convex/precalc/learningEvidence.ts:1655', 'apps/math/convex/precalc/learningEvidence.ts:1690', 'apps/math/convex/precalc/learningEvidence.ts:1762', 'apps/math/convex/precalc/learningEvidence.ts:1685', 'apps/math/lib/precalc/practice/submission-client.ts:31', 'measure/tech-debt.md:17']

**Second check.** The same run as SF-4 and the source of canUpdatePracticeReview, dashboardIntroduction and the activity map.

**Correction.** The rule cannot pass: confirmed. 'Status is always in progress after the first answer' is not the normal state now. All 181 activities have srsEligible false, so new work makes no card and the page says practice only. The AP student has no mastery report of any kind, which is R9. The warning that a change from 2 to 1 would give mastery for wrong answers is correct by reading: this path has no success filter.

## E5 [critical → reproduced, critical] IM1, IM2 and AP work never reaches the skill screen. The screen shows this as 'no skills mastered'.

**What happens.** 1. IM1 and IM2 checkpoints store a score of 0 or 1 and a label such as first, recovered or open. They write no review card, no proficiency and no objective result. 2. The function that prepares evidence for 'My skills' drops each card whose question type starts with im1, im2 or precalc (otherCourseVariant). 3. AP cards thus give no result there, although AP has its own calculation (E4). 4. 'Mastered skills' and 'Review due' are always empty for these three courses. The text is 'No skills are marked as mastered yet.' and 'No skills need review today.' 5. For a student with no evidence the same screen lists 105 IM1 skills and 131 IM2 skills as 'Ready to learn', because the approved graph has no prerequisite links. No link means a full readiness score. 6. For IM3 and AP the ready list is always empty. 7. The parent page uses the same handler. 8. The class proficiency function returns an empty list for every course but IM3.

**Test.** apskills.test.ts: one student has a correct reviewed card on each of the 20 AP skills that have prerequisite links. Output: cards in 20, cards kept 0, assessed 0, mastered 0 and review due 0 in all four courses. seed.test.ts, student with no evidence: ready = IM1 105, IM2 131, IM3 0, AP 0. fam.test.ts: 236 approved nodes, 0 approved prerequisite links. The IM1 and IM2 checkpoint path was read: a search of convex/integrated.ts found no write to srs_cards or srs_review_log.

**Example.** An IM1 student completes all IM1 lessons with every checkpoint right at the first attempt. 'Mastered skills' is empty and 105 skills are 'Ready to learn', the same as on the first day. When this student starts IM3, no IM1 result informs a prerequisite.

**Argument against.** The course filter protects IM3 from false credit, and the plan records 'Keep automatic placement off'. The text 'marked as mastered yet' is also literally true. Answer: the filter is sound as a guard against unproved transfer. But no other path measures these courses, and the screen does not say so. A student cannot tell 'not measured' from 'not yet mastered'.

**Cause.** Only IM3 has a path from an answer to an objective result. The common screen treats absent evidence as an empty result and an absent link as readiness.

**Required result.** Each course sends independent answers to the same objective evidence, with the source course recorded. Each objective has one of these states: not measured, not proficient, proficient, mastered, review due. A skill with no reviewed prerequisite data is 'prerequisites unknown', not 'ready'.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:47', 'apps/math/convex/objectiveProficiency.ts:57', 'apps/math/convex/objectiveProficiency.ts:746', 'apps/math/convex/integrated.ts:1', 'apps/math/convex/student/knowledge_state.ts:93', 'apps/math/app/student/[course]/knowledge-state/page.tsx:313', 'apps/math/app/student/[course]/knowledge-state/page.tsx:318', 'apps/math/convex/parent/visualization.ts:131', 'packages/knowledge-space-core/src/weighted-readiness.ts:1']

**Second check.** c.rep.test.ts: IM1 with 12 of 12 right and with 0 of 12 right both show mastered 0, due 0, ready 105. At the start of IM3 both are empty. AP after 12 of 12 correct attempts is empty. getTeacherClassProficiency returned 0 rows for the AP class. The parent query calls the same handler (read).

**Correction.** This is the screen effect of EI-1 and ALG-3. AP has a separate practice report, so 'never reaches the skill screen' is exact, but 'no report' would not be.

## E6 [major → reproduced, major] The memory number uses a different forgetting curve from the scheduler. It falls below 0.70 at 10 days in place of 21.

**What happens.** 1. ts-fsrs 6.0.1 uses FSRS-6. Its decay is 0.1542 and its factor changes to match. 2. stabilityToRetention uses 19/81 and -0.5, the constants of an earlier version. 3. Both curves give 0.9 at one stability period. They separate after that. 4. The exit test (0.70) uses the app curve. The due date uses the scheduler curve.

**Test.** im3sim.test.ts, stability 2.3065, app value / ts-fsrs value: day 5 0.814 / 0.839. Day 10 0.704 / 0.774. Day 14 0.642 / 0.742. Day 21 0.565 / 0.702. Day 30 0.497 / 0.668. Below 0.70 at day 10.3 / day 21.5.

**Example.** A student answers correctly on Monday 4 January. On 18 January the app says that memory is 0.64 and moves the skill to 'Review due'. The model that scheduled the card gives 0.74, which is inside the band where mastery must stay.

**Argument against.** The difference is small in the first five days, and the specification itself names 19/81 and -0.5. Answer: the specification names both the constants and the rule that they must match the installed version. The two statements conflict. The first review of any new card occurs after two to three days, but the error is largest at the exit limit, where the decision is made.

**Cause.** The curve constants are copied into the app. They did not change when the scheduler library changed. A version label still says ts-fsrs v5.4.1.

**Required result.** One source gives stability, the due date and current recall. The app reads recall from the same model and parameters that computed stability.

**Sources.** ['packages/srs-engine/src/srs/srs-proficiency.ts:11', 'packages/srs-engine/src/srs/srs-proficiency.ts:14', 'packages/srs-engine/src/srs/srs-proficiency.ts:103', 'kst-srs.v3.2/SPECIFICATION.md:1693', 'kst-srs.v3.2/SPECIFICATION.md:1694', 'packages/srs-engine/src/srs/scheduler-policy-contract.ts:7']

**Second check.** calc.py with the FSRS-6 decay 0.1542 and stability 2.3065. Day 5: 0.814 and 0.839. Day 10: 0.704 and 0.774. Day 14: 0.642 and 0.742. Day 21: 0.565 and 0.702. Below 0.70 at day 10.2 and day 21.4. The installed ts-fsrs is 6.0.1 and the version label says v5.4.1.

**Correction.** 

## E7 [major → reproduced, major] Three screens use three different definitions of proficiency, and the class view counts unfinished work as failure

**What happens.** 1. The class view uses isProficient at the last review. The student view also requires retention of 0.90. For 4 of 5 correct, the teacher sees proficient and the student sees nothing. 2. In-progress skills are in no student list. A student with 2 of 3 correct sees no trace of the skill. 3. The class percentage divides by all students with any evidence. A student with 1 correct of 1 tried counts as 'struggling'. 4. A third number, student_competency.masteryLevel, is the score percentage of one activity: the latest one. The heatmap colors it green at 80. The write needs activity.standardId. No seeded activity has one, so automatic values never appear. 5. The objective priority is found by standard code. Lesson cards use skill identifiers, so the priority is always 'essential'. 6. For the same reason the 'Standard' column shows an internal skill identifier and the description is empty. The report does not show a course objective such as 6a. 7. The class row takes its base fields from the first student in the list.

**Test.** im3sim.test.ts: 5 exercises with one miss -> class view isProficient true, confidence 'high', retention 0.8. Student view -> absent. Class of five on Module 6, day 0 -> proficientPercent 25 for the nine skills, all nine listed as weak, standardDescription '', standardCode = skill identifier. The student with one correct answer of one is in the struggling list. gap.test.ts: 1,289 seeded activities, 0 with standardId. The student_competency rule and the first-student rule were read, not run.

**Example.** A class starts Lesson 6.1. Each of 25 students has done one exercise and has it right. The page lists the skill under 'Weak Objectives' at 0 % proficiency with 25 struggling students.

**Argument against.** The page also shows 'n of m students with evidence', and the text says 'below 50% proficiency'. Answer: the number of students with evidence does not show that the evidence is incomplete. The teacher can act on a false signal: reteach a skill that the class answered with no errors.

**Cause.** Each screen makes its own summary. No single objective result, with a state for 'not enough evidence', feeds all reports.

**Required result.** One calculation gives one state for each student and objective. Student, parent and teacher screens show that state with the course objective code (for example 6a or 3.1.A). The class summary counts proficient, not proficient, and not enough evidence as three separate groups.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:615', 'apps/math/convex/objectiveProficiency.ts:842', 'apps/math/convex/objectiveProficiency.ts:853', 'apps/math/convex/objectiveProficiency.ts:857', 'apps/math/convex/teacher/srs_queries.ts:333', 'apps/math/convex/student/knowledge_state.ts:152', 'apps/math/convex/activities.ts:2643', 'packages/teacher-reporting-core/src/teacher-reporting/competency-heatmap.ts:102', 'apps/math/components/teacher/srs/WeakObjectivesPanel.tsx:60']

**Second check.** c.rep.test.ts: on day 8 the class view counts the spaced student as proficient and the student page shows nothing. A student with 1 of 1 correct is in the 'struggling' list. The first weak row had the internal skill ID as its code and an empty description. The first-student rule and the student_competency rule were read.

**Correction.** None. The page shows the number of students with evidence, but not that the evidence is incomplete.

## E8 [major → reproduced, major] The proficiency rule in the specification cannot be used as written. It needs 36 perfect answers for each essential objective.

**What happens.** 1. Section 13.1 computes the lower limit of a 95 % one-sided interval for each question type. 2. Section 13.2 averages these limits over at least three types and requires 0.8. 3. A perfect student needs 12 free-response answers for one type to reach 0.8. A four-option question needs 18. A true/false question needs 36. 4. Three types thus need 36 perfect free-response answers. 5. The calculation splits the evidence into three small samples. Each sample pays the full penalty for uncertainty. 6. The weight for recent answers limits the effective sample to 28.9. A steady 90 % student has a long-run limit of 0.77 and does not pass on average. A perfect record cannot exceed 0.914. 7. If answers come only on SRS dates, a perfect student gets the 12th answer for one card after 2,003 days. 8. The coverage limit does not measure breadth, because the text gives no usable denominator. 9. The specification has no rule for a student who is checked many times. Repeated checks increase the chance of one false pass.

Thus a call to the existing function in place of the present number would remove false mastery and almost all true mastery.

**Test.** specrule.test.ts uses the real evidence function with 4,000 simulated students, three question types in turn, and up to 60 answers. Share called proficient at 12 / 36 / 60 answers.
Specification rule (each type, limit 0.8): 70 % student 0/0/0. 85 % student 0/0.002/0.010. 95 % student 0/0.150/0.462.
Pooled over types, limit 0.8: 70 % 0.015/0.002/0.002. 85 % 0.145/0.123/0.134. 95 % 0.553/0.691/0.753.
Pooled, limit 0.7: 70 % 0.046/0.042/0.043. 85 % 0.271/0.514/0.575. 95 % 0.690/0.970/0.982. Learns after three misses 0/0.938/0.978.
Pooled, z 0.84, limit 0.7, at least two answers for each type and the last one right: 70 % 0.162/0.141/0.143. 85 % 0.539/0.577/0.598. 95 % 0.853/0.855/0.853. Learns after three misses 0.639/0.859/0.842.
A 25 % guesser is about 0 in every design.

**Example.** IM3 has 105 course objectives. At 36 answers each, that is 3,780 perfect independent answers in one course. At 10 independent answers a day it is 378 school days. A real 95 % student who does 36 answers for one objective has a 15 % chance to pass.

**Argument against.** The rule is strict to prevent false mastery, and extension objectives need only 0.6 with one type (5 perfect answers). Answer: the strict rule protects against the 70 % student no better than the pooled rule at limit 0.7 with 36 answers (0 % against 4 %), but it rejects 85 % of the 95 % students in place of 3 %. Per-type evidence is still necessary to find a weak type: a student with 95/95/40 % passes the pooled 0.7 rule up to 9 % of the time at 60 answers, and 65 % at some moment. A simple check for each type is thus also needed.

**Cause.** The uncertainty correction is applied to each question type and then averaged. The limits 0.8, 0.7 and 0.6 were not recalculated for corrected values. The specification has no answer budget.

**Required result.** Evidence is combined for the objective before the uncertainty correction. A separate condition for each question type finds a weak type. The specification states the target accuracy, the permitted false-mastery rate and the expected number of answers. These three values are calculated together and fit the available time.

**Sources.** ['kst-srs.v3.2/SPECIFICATION.md:1594', 'kst-srs.v3.2/SPECIFICATION.md:1597', 'kst-srs.v3.2/SPECIFICATION.md:1609', 'kst-srs.v3.2/SPECIFICATION.md:1632', 'kst-srs.v3.2/SPECIFICATION.md:1640', 'kst-srs.v3.2/SPECIFICATION.md:132', 'packages/srs-engine/src/srs/proficiency-evidence.ts:190']

**Second check.** My own code for the recency weight, Wilson limit and guess rule: 12, 18 and 36 perfect answers for guess floors 0, 0.25 and 0.5. Effective sample limit 28.87, maximum 0.914, long-run 90% student 0.771. 4,000 simulated students: a 95% student passes the specification rule 15.8% at 36 answers and 47.2% at 60. The pooled rule at 0.7 passes 96.9%, and a 70% student 4.1%. The 12th answer falls on day 2,003 at retention 0.95.

**Correction.** I did not test the pooled variants with the extra conditions. No running code uses this rule, so it is a defect of the planned design, not of a present report.

## E9 [minor → reproduced, minor] Glossary 'mastery' is a running total of the student's own ratings

**What happens.** 1. A student rates each term again, hard, good or easy. 2. The score changes by -0.2, -0.05, +0.1 or +0.2 and stays between 0 and 1. 3. A score of 0.7 or more is stored as 'mastered'. Four 'easy' ratings are enough. 4. A query returns this value, but no page or route calls it. Today the effect is only stored data.

**Test.** read only. Arithmetic: 4 x 0.2 = 0.8, which is not less than 0.7.

**Example.** A student selects 'easy' four times on 'amplitude' and never writes a definition. The database stores 'mastered'.

**Argument against.** No screen shows the value, and vocabulary has a small role. This is correct, and the severity is thus minor. The risk occurs if a later design reads the stored band as evidence.

**Cause.** The word 'mastered' names a different quantity in this table.

**Required result.** Self-ratings affect only the review date of a term. Only a scored answer can change a proficiency or mastery value.

**Sources.** ['apps/math/lib/study/srs.ts:67', 'apps/math/lib/study/srs.ts:75', 'apps/math/convex/study.ts:140', 'apps/math/convex/study.ts:617']

**Second check.** Read lib/study/srs.ts and convex/study.ts. Easy adds 0.2, the 'mastered' band starts at 0.7, and four Easy ratings give 0.8. No app, component or library file names the query or the table.

**Correction.** Seven 'good' ratings also reach the band. No screen shows the value.

## R1 [critical → reproduced, critical] No screen reports the class objectives. Each screen reports a different unit.

**What happens.** 1. The gradebook and dashboards count lesson phases. 2. Scores by standard and the student detail page use CCSS codes. 3. My skills, the parent page and Practice review use graph skill ids. Practice review prints the raw id in the Standard column and leaves Description empty. 4. IM1 and IM2 screens use one checkpoint for each lesson. 5. Practice tests carry objectiveTags such as 6a, but no application code reads them. The assessment forms also carry the codes, but no result is stored against them. 6. The competency_standards table has 185 rows. None is an IM3 objective code or an AP objective code. No table links a graph skill to a class objective.

**Test.** Count over chain/decisions/db.json: 105 IM3 objective codes; 185 standard rows; 0 match an IM3 code; 0 match the AP pattern. chain/reports/table.py: '32 rows; with class objective code: 0'. A search for objectiveTags in app, components, convex and lib found only the type and the module data.

**Example.** Ana answers all 282 independent points of Lessons 6.1 to 6.5 correctly. No screen can say which of 6a to 6j she knows. The teacher sees 'Completed' for five lessons, 76 CCSS standards without scores, and raw ids such as math.us-hs.skill.solve-exponential-inequalities-in-one-variable.

**Argument against.** Some skill titles start with a code, for example '6j: Write and solve exponential decay equations'. The codes could be added later as labels. Answer: a title prefix is text, not a link. No total can be made from it, and AP, IM1 and IM2 have none.

**Cause.** The system has no stored relation from question type or graph skill to class objective, so each report uses the key of the table that it reads.

**Required result.** Every scored question resolves to exactly one known set of class objectives, and every report for a student, teacher or parent can be grouped by that objective. Graph skills and CCSS codes are secondary views that map to it.

**Sources.** ['measure/course-objectives.md', 'apps/math/lib/practice-tests/types.ts:22', 'apps/math/lib/practice-tests/modules/module-6.ts:22', 'apps/math/curriculum/im3/assessment-forms.json:582', 'apps/math/convex/teacher.ts:792', 'apps/math/convex/objectiveProficiency.ts:850']

**Second check.** misc.py: 185 standard rows, none with an IM3 objective code or an AP objective code. objectiveTags occurs only in its type and in the test data. No objective field exists in the app, convex or lib code that would join a skill to a class objective.

**Correction.** A title prefix is worse than a weak label. The prefixes repeat across courses: '1b' is three different upstream skills in IM1, IM2 and IM3, and '9g' occurs in IM1 and IM3. A label from the prefix without the course would be ambiguous.

## R2 [critical → reproduced, major] 'Scores by standard' can never show a score

**What happens.** 1. The class grid and the student detail page read student_competency. 2. The only writer is the activity submission code. It writes only when the activity has a standardId, and it sets standardId to undefined for the fixed lesson component. 3. In the seeded data, 0 of 1,644 activities have a standardId. 4. The table therefore stays empty. 5. An AP rubric rating of 0 to 4 goes to a second table. The rating form reads that table, but the grid does not. 6. If a score were written, the latest single activity percentage would replace the earlier value, so it would not measure mastery.

**Test.** chain/reports/screens.exp.test.tsx and more.exp.test.tsx. Output for every student and every moment: 'No scores yet. Lesson progress'. more.txt last line: 'srs_cards=37 student_competency=0 activity_submissions=310 prerequisite_attempts=61'. check_state.py: 0 of 1644 activities have standardId. 44 saved AP ratings of 4 left the grid at 'No scores yet'.

**Example.** Ana (282/282), Ben (0/282) and Cai (no work) all show 'No scores yet' and 'Standards without scores (76)'. For Ana, her scored independent work is listed lower on the same page.

**Argument against.** The empty state is a decision. The comment says 'Fixed lesson scores stay in practice history. Old standard links cannot grant mastery', and plan.md records 'Show No scores yet and a gradebook link when scores are absent'. Answer: the decision to refuse false credit is correct. But no other source replaced it, so a main teacher report has no possible content. The decision covers students without scores. It does not cover a table that nothing can fill.

**Cause.** The old score path was closed and the report was not moved to the source that now holds the evidence.

**Required result.** The standards or objectives report is a view of the same evidence that decides mastery. If a course has no such evidence, the screen says that the course does not collect it.

**Sources.** ['apps/math/convex/activities.ts:2621', 'apps/math/convex/activities.ts:2662', 'apps/math/convex/teacher.ts:792', 'apps/math/convex/teacher.ts:1121', 'apps/math/convex/teacher.ts:1239']

**Second check.** c.rep.test.ts called the real grid handler: 72 standards and 0 cells with a value after scored IM3 work. The only writer needs activity.standardId and sets it to undefined for lesson exercises. The AP rating writes to another table.

**Correction.** The report is empty and says so. It states nothing false about one student, so major fits the severity scale better than critical. The plan (HST-34) records the empty text as a decision.

## R3 [critical → reproduced, major] The parent page says 'No blockers - great progress!' for a student with 0 of 282 points

**What happens.** 1. The parent page prints 'No blockers - great progress!' when the list of blocked skills is empty. 2. A skill is blocked only through an unmet approved prerequisite link. 3. The graph has 0 approved links, so the list is always empty. 4. Missed skills have the internal state inProgress. The student query copies only mastered and decaying to the output, so missed skills disappear. 5. The nearly ready list is also left out of the parent list. 6. The trend receives an empty history each time, so it is always 'Not enough data yet to show a trend'.

**Test.** chain/reports/screens.exp.test.tsx (re-run, same output) and more.exp.test.tsx. Parent text for Ben, Cai, Fay, Dev and the AP students Ava, Bo and Cy: 'Areas to work on | No blockers - great progress! | Progress trend | Not enough data yet to show a trend'.

**Example.** Ben misses every point (0/282). Cai does no work. Their parents see the same page: 'No skills mastered yet', 'Continue current practice', 'No blockers - great progress!'. In AP, Ava (351/351) and Bo (0/351) also have identical parent pages.

**Argument against.** 'Blocker' has a technical meaning: an unmet prerequisite. The page does say 'No skills mastered yet'. Answer: a parent reads 'Areas to work on: great progress!' in plain English. Also, the technical claim is unsupported, because no approved link exists to test. I found no page or script that creates a parent link, so parents may not reach this page yet. The severity applies when the page opens.

**Cause.** The report treats an empty list from a check that cannot run as a passed check.

**Required result.** Each statement to a parent separates four cases: evidence of success, evidence of difficulty, too little evidence, and not measured. Praise appears only in the first case.

**Sources.** ['apps/math/components/parent/ParentDashboard.tsx:53', 'apps/math/components/parent/ParentDashboard.tsx:54', 'packages/knowledge-space-practice/src/projections/visualization.ts:338', 'apps/math/convex/student/knowledge_state.ts:153', 'apps/math/convex/parent/visualization.ts:74']

**Second check.** Read ParentDashboard.tsx 53-55 and the projection. a.r2.test.ts F with the real parent handler: a student with every credited Module 6 question fully wrong and a student with no work gave the same output: 'No skills mastered yet', no blockers, 'Continue current practice', trend unknown.

**Correction.** createParentLinkMutation has no caller in the app, so parents cannot reach this page by a normal route yet. The defect is real but not yet visible, so major now and critical when links open. The trend history is always empty (read).

## R4 [critical → reproduced, critical] The main teacher signals show the same green 'Completed' for all correct and all wrong

**What happens.** 1. The gradebook reads phase records only and passes an empty list for competency. 2. The colour rule returns green for every completed lesson. 3. The dashboard percentage is completed phases divided by all phases of the course. 4. 'Assigned work complete' and 'Check in' use the same records. 5. The CSV export contains status only. 6. A wrong answer completes a phase in the same way as a correct answer.

**Test.** chain/reports/screens.exp.test.tsx, day of Lesson 6.5. Ana 282/282 and Ben 0/282: both five times 'Completed', both 119/1173 = 10.1%, both 'Assigned work complete'. The Check in list names only Cai. Phase counts from db.json: Modules 6 to 9 hold 43.6% of IM3 phases; AP Units 3 and 4 hold 50.0%.

**Example.** Ben gets 0 of 282 points. The dashboard gives him the same line as Ana and does not ask the teacher to check in with him. A student who starts IM3 at Module 6 and completes everything assigned ends at 43.6%.

**Argument against.** The page says 'The table shows phase progress. Select a status to review answers and scores.' tracks.md says 'The gradebook export shows phase progress. Review scores by standard separately.' Answer: the text is honest, but the second screen that it names is always empty (R2). For AP, IM1 and IM2, Practice review gives no class report, so completion is the only class-wide signal except for the AP practice scores and the checkpoints.

**Cause.** Completion was made the only class-wide measure, and the measure of learning was removed from the same screens without a replacement.

**Required result.** A class view shows completion and proficiency as two separate quantities. A student who completed the work with poor results is visible without opening each answer. A percentage uses the assigned work as its base.

**Sources.** ['apps/math/convex/teacher.ts:1009', 'packages/teacher-reporting-core/src/teacher-reporting/gradebook.ts:50', 'apps/math/convex/teacher.ts:671', 'apps/math/app/teacher/dashboard/page.tsx', 'apps/math/components/teacher/GradebookExportButton.tsx']

**Second check.** c.rep.test.ts: Rosa 19 of 19 points and Ned 0 of 19 on skill 7a, with the same completed phases. Gradebook: both 'completed', no mastery value, green. Dashboard: both 46.7%, 0 answers to review. completePhase asks only for a graded submission and does not read the score. answersForReview lists only answers without a score.

**Correction.** The page text says that it shows phase progress. The fault is that no class view shows the poor score, and the colour looks like success. The 46.7% is for my small seed of two lessons.

## R5 [critical → reproduced, critical] Correct work that is spread over days never becomes 'mastered' and then disappears

**What happens.** 1. A skill enters mastered only if it is proficient and its present retention is 0.90 or more. 2. Present retention is the mean over the cards of the skill. Older cards have already decayed when the last required exercise is done. 3. After one correct answer the stability is 2.307 days, so R(5) = 0.814. 4. Two exercises on day 0 and one on day 5 give (0.814 + 0.814 + 1)/3 = 0.876, which is less than 0.90. 5. The skill was never mastered before, so the rule returns inProgress, not decaying. 6. The student query drops inProgress. The skill is not in Mastered, Review due or Ready. 7. Time then lowers retention further, so the state cannot improve without practice, and the practice is not served (R7). The specification has the same defect in a stronger form. It takes the minimum over the cards, which falls below 0.90 only 2.31 days after the first answer.

**Test.** chain/reports/fourth.exp.test.tsx. 'Fay days 0,0,0 scores 5/5 9/9 5/5 My skills mastered 1 review due 0 | class report proficient 1 retention 1'. 'Gus days 0,0,5 scores 5/5 9/9 5/5 My skills mastered 0 review due 0 | class report proficient 1 retention 0.87'. Separate calculation: the mean falls below 0.90 at 3.78 days; the specification's minimum falls below 0.90 at 2.31 days.

**Example.** Fay and Gus answer the same three exercises (6.3-5, 6.3-6, 6.3-9) with the same full scores. Fay does all three in one day and her parent reads 'Can Evaluate logarithmic expressions and convert between forms'. Gus does the third one five days later and his parent reads 'No skills mastered yet'. The teacher report counts both as proficient. In the lesson calendar, Ana lost 'solve logarithmic equations using properties of equality' in this way: 4 exercises in Lessons 6.2, 6.3 and 6.4, all correct, class proficient 1, absent from My skills.

**Argument against.** Mastery is proficiency and memory, so low memory should prevent mastery. Answer: then the correct word is Review due. The screen shows nothing at all, and the parent page denies the proven skill. Also, only 9 of the 126 credited skills cover more than one lesson. But any student who finishes one lesson over four or more days meets the same rule.

**Cause.** Entry to mastery tests proficiency and memory at one moment with one threshold, and the output has no state for 'proficient, memory low, never entered'.

**Required result.** Proficiency is decided from the answers alone and does not depend on the dates between them. Memory is a second value on the same skill. A proficient skill with low memory is always reported as proven and due for review, whatever path led there.

**Sources.** ['packages/knowledge-space-core/src/knowledge-state-engine.ts:103', 'packages/knowledge-space-core/src/knowledge-state-engine.ts:112', 'packages/knowledge-space-core/src/mastery-state.ts:51', 'apps/math/convex/student/knowledge_state.ts:153', 'kst-srs.v3.2/SPECIFICATION.md:95']

**Second check.** a.r2.test.ts B with a different skill (one real solution by graphing), three perfect answers. Days 0,0,0: mastered. Days 0,2,4: mastered. Days 0,0,4, 0,0,5 and 0,5,10: absent from My skills, class report proficient. My formula gives the crossing at 3.78 days.

**Correction.** The effect is larger than stated. At 0,0,11, 0,7,14 and 0,10,20 the class report also fails and shows the student as struggling (see R2-4). The report of 28 December (line 1404) already records part of this.

## R6 [major → reproduced, major] Memory loss removes proven skills from the parent report, and the class report hides the same loss

**What happens.** 1. The parent sentence lists only skills in the state mastered. When retention falls below 0.70, the skill moves to review due and leaves the sentence. With no new answer the page returns to 'No skills mastered yet'. 2. The class report uses proficiency at the last review, so the same skill stays proficient. 3. The Weak Objectives list shows only skills below 50% proficient, so it hides a skill with 28% retention. 4. The class Retention number is a mean over measured students. A missed exercise enters as 0, so the number mixes wrong answers with forgetting. 5. The specification makes the same mixture. Its mastery level m is 1 for mastered, live retention for decaying, and proficiency strength for in progress.

**Test.** chain/reports/screens.exp.test.tsx. Ana, no new answers after day 21: day 21 and 24 Mastered 4, Review due 4; day 28 Mastered 2, Review due 6; day 45 Mastered 0, Review due 8, parent 'No skills mastered yet'. Class report for the same days: proficient on 9 skills. On the day of the work, class Retention 50% = mean of Ana 1.0 and Ben 0. Day 120: nine skills with 28 to 30% retention are not in Weak Objectives.

**Example.** Ana has 282/282. On 25 January her parent reads four 'Can ...' skills. On 18 February the parent reads 'No skills mastered yet. Your student will build their skill map as they complete lessons'. The teacher report still counts Ana as proficient on 9 skills.

**Argument against.** Mastery is defined to need memory, so the fall is correct, and My skills does show Review due 8. The skill also appears in the parent's Skills overview. Answer: the fall is correct for mastery, but the words 'No skills mastered yet' say that it never happened. The teacher report gives no warning of the loss.

**Cause.** The reports use one state or one mean for two quantities, and each screen chose a different one.

**Required result.** Each report shows two separate facts for a skill: proved or not proved, with the date and amount of evidence; and the memory now. Forgetting never deletes the first fact, and a wrong answer never enters the second.

**Sources.** ['packages/knowledge-space-practice/src/projections/visualization.ts:373', 'apps/math/convex/objectiveProficiency.ts:837', 'apps/math/convex/objectiveProficiency.ts:846', 'apps/math/app/teacher/dashboard/srs/page.tsx:61', 'kst-srs.v3.2/SPECIFICATION.md:95']

**Second check.** c.rep.test.ts: day 10 parent text 'Can Simplify rational expressions...'. Day 11 parent text 'No skills mastered yet'. The class view kept 2 proficient students to day 150 while class retention fell to 0.19. The weak list did not add these skills.

**Correction.** None. I expected skills to leave 'Review due' after deep decay at about day 71. They did not, because the code starts again from the last review time on each call.

## R7 [critical → reproduced, critical] Too little evidence and one small slip are both reported as 'Struggling' and '0% proficiency'

**What happens.** 1. A skill needs 3 different exercises, coverage of 0.7 and retention of 0.8. 2. 'Struggling' is every student who has some evidence and is not proficient. So 1 correct exercise of 1 gives Struggling. 3. The rating is made for the whole exercise. One wrong part makes the exercise a failure with retention 0. 4. One failure of four gives a mean of 0.75, which is below 0.8. 5. The table shows 0% for both cases. It does not show how many exercises support the number. 6. For student and parent, the same skills are not shown (R3).

**Test.** chain/reports/third.exp.test.tsx: 'after 3 right ... prof=1 ret=1', then 'answer Gus 6.4-5 10/11', then 'prof=0 ret=0.75' and My skills mastered 0. more.exp.test.tsx: Fay 240/282 shows 0% on every skill where she is the only student with evidence, Retention 0%, My skills 0/0/0. screens.exp.test.tsx, day 120, Ana alone: 'solve-exponential-equations-in-one-variable 0% | 1 of 1 students with evidence | Retention 28% | Struggling 1'.

**Example.** Gus scores 4/4, 9/9, 7/7 and 10/11, a total of 30 of 31. The class report says 0% proficiency and Struggling for him. Ana has no wrong answer, but she is Struggling on two skills. Each of these has only one exercise in Module 6, and the other two are in Module 5. Every student who starts at Module 6 gets this result, however well they work.

**Argument against.** The rule is strict to prevent false mastery, and three exercises is a reasonable minimum. Answer: strictness about mastery is sound. The fault is the opposite claim. The absence of proof of mastery is reported as proof of difficulty. Fay is a constructed extreme, with one wrong part in every exercise. Gus and Ana are ordinary.

**Cause.** The class report turns a yes/no result into proficient or struggling, although the calculation already has a confidence value and an evidence count.

**Required result.** The report has at least three results: proved, evidence of difficulty, and not enough evidence. It shows the number of independent exercises. A skill whose required exercises lie in work that was never assigned cannot be reported as a weakness.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:850', 'apps/math/convex/objectiveProficiency.ts:458', 'packages/srs-engine/src/srs/objective-proficiency.ts:124', 'apps/math/app/teacher/dashboard/srs/page.tsx:41']

**Second check.** Read getTeacherClassProficiencyHandler: struggling is every student with evidence who is not proficient. Ran one perfect answer on 1.2-3 (7 of 7): class proficient 0, struggling 1, retention 1. One wrong field of many gave the same label as all wrong.

**Correction.** 

## R8 [critical → reproduced, critical] The teacher sees overdue reviews that the student cannot open

**What happens.** 1. Independent lesson examples create review cards. 2. All 476 independent example activities have srsEligible false. The queue removes such activities, so the student has nothing due. 3. The teacher query counts every card with a due date in the past, without that filter. 4. The teacher list sorts students by this count and prints 'Rank #1 by urgency'. 5. '0 practiced today' counts only completed Daily Practice sessions, which cannot start without due items.

**Test.** chain/reports/screens.exp.test.tsx: same day as Lesson 6.5, teacher 'Overdue Cards 48 across 2 students' (Ana 24, Ben 24), later 60. Student dashboard at the same time: 'No practice due today. Come back tomorrow!'. My skills for Ana: Review due 4 to 8. more.exp.test.tsx: Fay 'cards 30 due 24', Daily Practice 'No practice is due today.'

**Example.** On 25 January the teacher sees Ana with 24 overdue cards. Ana opens Daily Practice and reads 'No practice is due today.' Her skill list says 4 skills need review. On 18 February it is 30 overdue and 8 skills, and there is still nothing to practise.

**Argument against.** The exclusion is deliberate: a fixed lesson exercise must not be repeated as if it were new evidence. Answer: that is correct. But then the skill needs another question, or the teacher number must not call the card overdue. Each part follows its own rule and the three screens conflict.

**Cause.** The student queue filters cards by whether they can be served, but the teacher report and My skills do not. No substitute question exists for these cards.

**Required result.** One definition of 'due' supplies the queue, the student message and the teacher count. A skill whose memory is due always has a new question that can be served, or all screens say that no question exists.

**Sources.** ['apps/math/convex/queue/queue.ts:182', 'apps/math/convex/queue/queue.ts:165', 'apps/math/convex/teacher/srs_queries.ts:157', 'apps/math/convex/teacher/srs_queries.ts:477', 'apps/math/components/student/DailyPracticeCard.tsx:34']

**Second check.** c.rep.test.ts: from day 11 to day 150 the teacher count was 12 for a student, and that student's queue had 0 items and 0 due on each day. My skills showed 3 skills as review due.

**Correction.** None on the facts. It is the report side of E3.

## R9 [critical → partly correct, critical] In AP, IM1 and IM2, all correct, all wrong and no work give the same knowledge report

**What happens.** 1. AP skill checks and IM1 and IM2 checkpoints store scores but create no review card and no competency row. 2. The knowledge state reads only cards and reviews. It is therefore the same for every student. 3. In IM1 and IM2 the graph skills have no approved prerequisite, so all are 'ready', also for a student who missed them. 4. Practice review calls an AP class 'unavailable', because the class report returns nothing unless the course is IM3. 5. AP topic progress shows reflection status, not skill-check results. Only the AP practice list and the checkpoint counts show the difference.

**Test.** chain/reports/more.exp.test.tsx: Ava 351/351 and Bo 0/351 (63 submissions each) and Cy no work: 0 cards; state mastered 0, reviewDue 0, ready 0 for all three; same parent text; topic progress 'Not started' for all 15 topics. screens.exp.test.tsx: after 13 lessons all right, all wrong or none, IM1 'ready' 105 and IM2 'ready' 131 for all three students. AP Practice review: 'This class is unavailable.'

**Example.** Bo misses all 351 points on the 21 Unit 3 checks, three times each. His My skills page, parent page, standards page, gradebook row and topic progress are the same as Ava's, who got all 351. An IM1 student with 13 missed checkpoints is shown 105 skills as 'Ready to learn'.

**Argument against.** The pages say so: 'Skill check scores give no mastery credit' and 'Standard mastery requires separate evidence'. Bo's own dashboard shows 21 misses. Answer: refusing mastery credit for repeated checks can be correct. But then no separate evidence exists in these courses, and a wrong answer should still count against 'ready'. Honest labels do not make the knowledge pages useful.

**Cause.** Only IM3 lesson examples are connected to the evidence store that the reports read.

**Required result.** In every course, independent scored answers reach the same evidence store. The report for a student with wrong answers differs from the report for a student with no answers and from one with correct answers.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:746', 'apps/math/convex/student/knowledge_state.ts:97', 'apps/math/convex/precalc/course.ts', 'apps/math/convex/integrated.ts:593']

**Second check.** Ran IM1: 20 checkpoints right, wrong or none gave the same My skills result (105 ready, 0 mastered, the same five recommendations, 0 cards). The class report handler returns [] unless the course is IM3. An AP class gave 0 rows. The AP practice code has no evidence write (read).

**Correction.** 'Every knowledge report' is too broad. The IM1 and IM2 checkpoint lists and the AP practice list do change with the answers. The statement holds for My skills, the parent page and the class proficiency report. I ran IM1 only; IM2 and the AP pages were read.

## R10 [major → partly correct, major] A known gap from an earlier course is on no screen of the present course

**What happens.** 1. The knowledge state filters the graph to the members of the present course before output. 2. Recent prerequisite results are read for one courseKey. 3. The checkpoint report lists only active students of an IM1 or IM2 class. When the enrollment is completed, the student leaves it. 4. The readiness rule would use links between courses, but there are 0 approved links, so no warning is possible. 5. Only the parent page keeps a course selector with the old course.

**Test.** chain/reports/more.exp.test.tsx: Dev, 93 IM1 checkpoints wrong and 61 IM1 prerequisite checks wrong, IM1 completed, then active in IM3. IM3 My skills: Ready 0, Review due 0, Mastered 0. IM3 teacher pages: 'No scores yet', 0/1173, '5 unfinished assignments'. fourth.exp.test.tsx, 6 checkpoints: IM1 teacher rows with active enrollment [["Dev",["open",...]]]; after completion []. Parent query keeps {courseKey im1, first 0, recovered 0, open 6}.

**Example.** Dev missed all 93 IM1 checkpoints and 61 IM1 prerequisite checks. On his first day in IM3 Lesson 6.1, his IM3 teacher sees only unfinished assignments. My skills and the class pages look the same as for a new student with no history. I did not run the AP version with an IM1 history. The AP pages use the same filter (read).

**Argument against.** The prerequisite links are drafts, and an unapproved link must not block a student. AP missed steps do name an earlier lesson, for example 'Integrated Math 1, Lesson 1.5'. Answer: that note appears only after a new AP miss and does not use the stored IM1 result. Showing a stored result does not need an approved link.

**Cause.** Course is used as a boundary for evidence, although it should only be a way to group the display.

**Required result.** Evidence belongs to the student and the skill, not to a course enrollment. The present course can show each earlier skill that its objectives need, with the stored evidence, and it states when a link is not yet approved.

**Sources.** ['apps/math/convex/student/knowledge_state.ts:176', 'apps/math/convex/study.ts:890', 'apps/math/convex/integrated.ts:593', 'packages/knowledge-space-practice/src/projections/visualization.ts:63']

**Second check.** c.rep.test.ts: Ned missed 12 of 12 IM1 checkpoints. On his first IM3 day My skills was empty and equal to Rosa's. After the IM1 enrollment ended, the IM1 checkpoint report had 0 rows. 72 missed IM3 prerequisite answers gave 0 rows in the later AP list.

**Correction.** 'On no screen' is too wide. getPrerequisiteAnswers returns relatedChecks from other courses, and the student prerequisites page uses them when the same check question exists in both courses. No teacher page and no list on My skills shows an earlier-course gap.

## R11 [minor → reproduced, minor] 'No misconceptions flagged' appears although no misconception is recorded

**What happens.** 1. The panel counts misconception tags on recent reviews. 2. The lesson submission path I ran saves reviews without tags. 3. The panel then prints a statement about the class.

**Test.** chain/reports/screens.exp.test.tsx: Ben missed 474 parts; 0 of 60 review rows and 0 submissions have tags. Panel text: 'No misconceptions flagged in the past 7 days.'

**Example.** Ben gives a wrong answer on all of his independent work. The teacher reads 'No misconceptions flagged in the past 7 days.'

**Argument against.** 'Flagged' is literally correct, and other question families can carry tags. Answer: my wrong answers were one constant value, so a specific tag could not be expected for each. But no lesson review had a tag field at all, so for lesson work the panel cannot speak.

**Cause.** The panel does not know if the source collects tags.

**Required result.** The panel states a result only for work that can be tagged, and it gives the amount of that work.

**Sources.** ['apps/math/components/teacher/srs/MisconceptionPanel.tsx:118', 'apps/math/convex/teacher/srs_queries.ts:557']

**Second check.** Read MisconceptionPanel.tsx 118 and srs_queries.ts 540-600: the panel counts tags in review evidence. In my run the review rows of lesson answers have no misconceptionTags value. The lesson grading code I searched sets none.

**Correction.** Other practice families can carry tags, so the panel is not always empty. The app does find a likely earlier step for lesson feedback, but it does not store it as a tag.

## MISSED RP1-1 [major] One more correct answer removes a proven skill and puts the student in the 'struggling' list

**What happens.** 1. The proficiency result is computed at the time of the latest review of any card of the skill. 2. At that time the app reads the live memory of every other card of the skill. 3. A new correct answer moves this time forward. The three older cards now have memory of about 0.7, and the new card has 1.0. 4. The average is below 0.80, so isProficient becomes false. 5. Before the new answer, the result was computed at the old time, when all memory values were about 1. 6. The student page then shows the skill in no list, and the class view adds the student to the struggling list.

**Test.** [working files]/reproduce-1/c.rep.test.ts, output c.txt. Three full scores on day 0, then a fourth full score. Skill 7k: day 6 'mastered, class proficient 1' -> 'not shown, class proficient 1'. Day 10 'mastered, class proficient 1' -> 'not shown, class proficient 0, struggling 1'. Days 14 and 20 'review due, class proficient 1' -> 'not shown, class proficient 0, struggling 1'. The same result occurred for 4i, the Square Root Property and quadratic equations by factoring.

**Example.** Mia solves three rational equation questions correctly on 4 January. The app shows 7k as mastered. On 14 January she solves a fourth question, 5 of 5. The skill leaves her page, and her teacher sees her as struggling on 7k.

**Cause.** Proficiency is computed from memory at a moving time (the same cause as E1).

**Required result.** The proficiency result never falls because of a correct answer. One successful review of a skill restores its memory state without a repeat of every variant.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:671', 'apps/math/convex/objectiveProficiency.ts:842', 'packages/srs-engine/src/srs/objective-proficiency.ts:285', 'packages/knowledge-space-core/src/knowledge-state-engine.ts:101']

## MISSED RP1-2 [major] Approval of the present links would lock most linked skills, because their prerequisites have no question that can prove them

**What happens.** 1. The upstream graph has 139 links into 121 skills. 2. Of the 118 skills with a hard link, 100 have at least one source skill with no credited question in the app. 3. A skill without evidence has mastery 0. 4. A hard gate takes the minimum, so readiness is 0 and the target is blocked. 5. IM1 and IM2 work and the AP checks write no evidence, so the student cannot change this by any work.

**Test.** [working files]/reproduce-1/a.rep.test.ts, output a.json. Input: all 139 links and all skills marked approved, one ID system, and the best possible IM3 student with all 126 credited skills mastered at memory 1. Output: of the unmastered skills with a link, 10 ready and 91 blocked. Of the 20 credited skills with a link, 12 are blocked. data.py: 100 of 118 hard targets have a source without credit.

**Example.** Leo has a perfect record on every credited IM3 question. If the owner approves the links, 91 skills show as blocked for Leo. No question in the app can unblock them.

**Cause.** The links and the evidence routes were made as separate work. No check asks if the source of each link can be measured.

**Required result.** A link can block only if its source skill has an active evidence route. Missing evidence gives 'not known' and starts a short check. It never gives 'blocked'.

**Sources.** ['packages/knowledge-space-core/src/weighted-readiness.ts:70', 'apps/math/lib/curriculum/skill-graph-loader.ts:168', 'apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:1']

## MISSED RP1-3 [major] A summer without practice closes the next course, by the engine and in part by the specification

**What happens.** 1. Specification section 2.1 gives a decaying skill its live memory as its mastery level. 2. The engine gives a mastered skill its live memory too. 3. A hard gate passes the minimum of these values to the next skill. 4. After a break, all earlier-course skills lose memory together. 5. Every later skill with an earlier-course gate loses 'ready' on the first day of the course.

**Test.** [working files]/reproduce-1/a.rep.test.ts, output a.json. Input: all upstream links approved, all IM1 and IM2 skills mastered in June, no practice for 80 days. There are 25 skills that occur only in IM3 or AP and have a direct IM1 or IM2 source. In June 23 are ready. After 80 days: stability 2.31 days, memory 0.33, 25 blocked. Stability 10, memory 0.59, 0 ready and 23 nearly ready. Stability 20, memory 0.72, 0 ready and 23 nearly ready. Stability 40, memory 0.83, 23 ready.

**Example.** Omar masters every IM2 skill in June with one good review for each. In September his memory estimate is 0.33 for all of them. All 25 later skills that depend directly on IM1 or IM2 are blocked on his first day.

**Cause.** One readiness number contains both 'never learned' and 'learned, needs a short review'.

**Required result.** Readiness uses proven proficiency. Low memory of a prerequisite adds a short review before the new skill. A direct success on the later skill also refreshes the earlier one.

**Sources.** ['kst-srs.v3.2/SPECIFICATION.md:95', 'kst-srs.v3.2/SPECIFICATION.md:180', 'packages/knowledge-space-core/src/knowledge-state-engine.ts:238', 'packages/knowledge-space-core/src/weighted-readiness.ts:70']

## MISSED R2-1 [major] Eight of the ten IM3 Daily Practice pilot skills can never be mastered: they have two question variants and the rule needs three

**What happens.** 1. A pilot skill has one Guided and one Independent variant. Only 'graph quadratic functions' and 'state the domain and range' have four. 2. A pilot skill ID is not a standard code, so its priority is the default, essential. 3. Essential needs three variants. 4. Eight pilot skills, and the skill 'use the quadratic formula', have two. The result is always 'insufficient_problem_families'. 5. These are the skills that Daily Practice offers, so the one queue that can refresh memory serves skills that mostly cannot pass.

**Test.** [working files]/reproduce-2/b.r2.test.ts, block J. Input: teacher confirmation and, for each variant, a card with stability 60 and 8 Good reviews. Output: the two skills with 4 variants true, mastered 1. The nine others false, retention 1, 'insufficient_problem_families', mastered 0.

**Example.** A student answers both forms of 'compare maximum values of quadratic functions' correctly 8 times each. Recall is 1.00. The class report counts the student as struggling and My skills shows nothing.

**Cause.** The number of variants that a rule requires is not checked against the number that exist. This is the same cause as E4.

**Required result.** For each objective, the required number of question types is never larger than the number that can count. If it is, the report says 'not measurable yet'.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:575', 'packages/srs-engine/src/srs/objective-proficiency.ts:124', 'apps/math/convex/queue/queue.ts:612', 'apps/math/lib/practice/learning-evidence-pilot.ts']

## MISSED R2-2 [major] One skill has two IDs inside IM3, so the same class report can show the same student as proficient and as struggling on it

**What happens.** 1. Daily Practice pilots write to math.im3.skill.1.1.* IDs. 2. Lesson exercises write to math.us-hs.skill.* IDs. 3. Pairs such as 'calculate average rate of change from an equation', 'graph quadratic functions' and 'graph a quadratic from a vertex and y-intercept' exist under both. 4. Nothing joins them, so evidence is split and each half is judged against the full rule.

**Test.** b.r2.test.ts, block M. Input: perfect answers to 1.1-4, 1.1-11 and 1.1-12, and failed reviews on the pilot cards for the same skill. Output rows [skill, proficient, struggling]: us-hs ID [1, 0]; im3 ID [0, 1]. My skills: mastered 'Calculate average rate of change from an equation'.

**Example.** Mia gets three lesson questions on average rate right in September. In January she fails the Daily Practice review of the same skill. My skills still says mastered or review due from the lesson work. The teacher sees one row proficient and one row struggling. The new failure never lowers the lesson estimate.

**Cause.** Pilot and lesson credit were built with different skill IDs and no identity relation.

**Required result.** All evidence for one ability goes to one skill, whichever activity produced it.

**Sources.** ['apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json:3', 'apps/math/convex/objectiveProficiency.ts:850', 'apps/math/convex/student/knowledge_state.ts:60']

## MISSED R2-3 [major] The parent page can say that a student can convert logarithmic forms when the student missed every conversion question

**What happens.** 1. Questions 6.1-1 and 6.1-2 test conversion between logarithmic and exponential form (objective 6a). Both are held and give no evidence. 2. Questions 6.3-5, 6.3-6 and 6.3-9 test the change of base formula. 3. They credit the skill 'Evaluate logarithmic expressions and convert between forms'. 4. The student and parent pages print that title as a proven ability.

**Test.** a.r2.test.ts, block E. Input: 0 of 12 on 6.1-1, 0 of 12 on 6.1-2, then 5/5, 9/9 and 5/5 on 6.3-5, 6.3-6 and 6.3-9. Output: parent text 'Can Evaluate logarithmic expressions and convert between forms', no blockers.

**Example.** Leo cannot rewrite log_3 243 = 5 as 3^5 = 243 and misses all 24 fields. He later uses change of base with a calculator. His parent reads that he can convert between forms.

**Cause.** Credit was matched to the nearest existing title. The rule that a question must show the full skill was not applied to all parts of this title.

**Required result.** The text of a claim is limited to the parts that have evidence. A failed question on a named part prevents the claim.

**Sources.** ['measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:240', 'measure/tracks/graph-node-practice-program_20260907/im3-independent-mastery-audit.md:241', 'apps/math/curriculum/im3/skill-graph/prerelease-skill-titles.json:35', 'apps/math/convex/parent/visualization.ts:74']

## MISSED R2-4 [critical] A student with no wrong answer is reported as struggling when the three questions of a skill are more than ten days apart

**What happens.** 1. Proficiency uses the mean present recall of the three questions at the time of the last answer. 2. An older correct answer has recall below 0.70 after 10.2 days. 3. Two such answers and one new one give a mean below 0.80. 4. The class report then counts the student as struggling. 5. Each question counts once, so this is permanent. 6. Two skills have their questions in Modules 5 and 6: exponential equations (5.2-1, 5.3-4, 6.1-3) and exponential inequalities (5.2-4, 5.2-9, 6.3-4). Each student on the normal calendar meets this. Any student who is absent for eleven days in one lesson meets it too.

**Test.** b.r2.test.ts, block N. Input: 58 perfect answers in Lessons 5.1 to 6.4, with Module 6 starting 12 or 20 days after Lesson 5.2. Output: struggling on 'solve exponential equations' (0.67, 0.62) and 'solve exponential inequalities' (0.70, 0.65). a.r2.test.ts block B: days 0,0,11, 0,7,14 and 0,10,20 give proficient 0, struggling 1.

**Example.** Ana answers all 58 questions fully right. Her teacher sees her as struggling on two skills. Ben does three questions of one skill in ten minutes and is proficient.

**Cause.** Memory is used as the proficiency estimate (E1), and each question counts once (E2).

**Required result.** Proficiency depends on the answers and not on the days between them. A long gap can only lower the memory value.

**Sources.** ['apps/math/convex/objectiveProficiency.ts:670', 'packages/srs-engine/src/srs/objective-proficiency.ts:126', 'apps/math/convex/activities.ts:2619', 'measure/reports/complete-review-hs-math-2026-12-28.md:1404']

## MISSED R2-5 [major] Work on IM3 questions that prove an AP skill disappears when the student opens AP

**What happens.** 1. Seven of the 126 skills credited by IM3 questions belong to AP in the upstream graph, for example 'find inverses of exponential and logarithmic functions'. 2. My skills shows these stored skills only if the course is im3. 3. The AP practice code uses math.precalc IDs and does not look for the other ID. 4. The class report returns no rows for an AP class. The AP teacher and the AP pages thus have no trace of this work.

**Test.** a.r2.test.ts, block I. Input: perfect answers to 6.1-4, 6.1-9 and 6.1-10, then AP enrolment. Output [mastered, due, ready]: im3 [1,0,0], precalc [0,0,0]. AP class report rows: 0. inv.py: credited skills by course im3 92, im1 19, im2 8, precalc 7.

**Example.** Sara proves inverse functions of exponentials in IM3 Lesson 6.1. In AP Topic 2 she has the same empty record as a student who never took IM3, and her AP teacher sees nothing.

**Cause.** Reports filter evidence by course and by ID family. Course is treated as an owner of evidence and not as a path through the graph.

**Required result.** Evidence belongs to the student and the skill. Each course that uses the skill can show it with its date and source.

**Sources.** ['apps/math/convex/student/knowledge_state.ts:176', 'apps/math/convex/objectiveProficiency.ts:746', 'apps/math/convex/precalc/learningEvidence.ts:1655']

## MISSED R2-6 [minor] Guided practice counts as independent evidence for the pilot skills with four variants

**What happens.** 1. The submission handler schedules a review for each graded pilot activity, guided or independent. 2. independentSuccess checks the rating, hints and revealed steps. It does not check the practice mode. 3. Two guided variants and one independent variant reach the minimum of three.

**Test.** b.r2.test.ts, block Jg. Input: Good cards on two guided variants and one independent variant of 'state the domain and range'. Output: 3 variants, isProficient true. The cards were inserted directly. The guided submission path was read, not run.

**Example.** A student does two guided graph tasks and one independent task. The skill is proficient with one independent answer.

**Cause.** The mode of practice is not stored as a property of the evidence that the decision reads.

**Required result.** Only independent answers count toward the required number. Guided work is shown separately.

**Sources.** ['apps/math/convex/activities.ts:2621', 'apps/math/convex/objectiveProficiency.ts:462']

## MISSED R2-7 [minor] 'Due' has two meanings: the schedule asks for review at 95% recall and My skills says review due below 70%

**What happens.** 1. Essential skills are scheduled at a target recall of 0.95, so the first review is due about 3 days after the first correct answer. 2. The teacher's overdue load counts from that due date. 3. My skills keeps the skill as mastered until recall is below 0.70, on day 11. 4. Between these days the teacher sees overdue reviews and the student sees a mastered skill with nothing due.

**Test.** load95.mjs with ts-fsrs at 0.95: reviews on days 0, 3, 9, 24, 58, 130. a.r2.test.ts block B: My skills 'mastered' on days 3, 5 and 10, and 'review due' on day 11. I did not run the teacher overdue function between days 3 and 10.

**Example.** On day 7 the teacher's report has three overdue reviews for Tom. Tom's page says 'No skills need review today'.

**Cause.** The schedule and the mastery state use separate limits, and both use the label 'due'.

**Required result.** One statement of 'due' comes from the schedule. The loss of mastery has its own name.

**Sources.** ['packages/srs-engine/src/srs/scheduler-policy-contract.ts:21', 'apps/math/convex/srs/submissionSrs.ts:82', 'packages/knowledge-space-core/src/mastery-state.ts:52']
