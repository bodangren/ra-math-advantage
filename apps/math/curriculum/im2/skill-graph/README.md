# IM2 graph status

The graph contains the 96 source lessons and 403 worked-example headings. Source inclusion does not establish complete teaching coverage. The inventory includes 53 restored objectives from the 14 previously missing lessons. These objectives still require review for separate mastery decisions.

All 236 active skills cite published lessons. The 301 draft skill links include 119 direct links and 182 components. A component covers part of a standard. The proof method in Lesson 1.5 has no single matching content standard. Keep the two indirect proof skills outside the symmetry report. Check the missing trigonometric ratio in Lesson 13.1 and the identity verification in Lesson 13.2.

Module 7 follows the eight published probability lessons. The skill identifiers retain their original numbers. Use the lesson links for placement. Skill 7c belongs to Lesson 7.1. Skill 7d belongs to Lesson 7.4. In Lesson 7.6, use the addition rule for core work. Skills 7i and 7j cover expected value in the optional extension.

One perpendicular-bisector generator has valid questions, hints, solution steps, grading, and deterministic replay. Its blueprint refers to Lesson 1.1, Example 1. The question applies the perpendicular-bisector theorem. It does not assess the proof required for full [G-CO.C.9](https://www.thecorestandards.org/Math/Content/HSG/CO/C/9/) mastery.

The other 235 active skills have draft blueprints with no supported practice modes. The 22 new skills identify separate tasks in Modules 8 through 12. Use the lesson links and metadata for placement. The original identifiers stay the same when a skill moves.

Two rejected blueprints keep their identifiers for earlier records. Exclude them from teaching and mastery reports. Lesson 10.5 uses given measurements to evaluate formulas. Check radical equations with unknown measurements in Integrated Math 3 Lesson 4.6. Lesson 11.6 asks students to factor expressions. Check quadratic equations in Lesson 12.4 and general polynomial equations in Integrated Math 3 Lesson 3.2.

The graph activity projection contains no placeholder activities. Graph practice is not connected to the runtime. All graph skills remain ineligible for spaced review.

The implemented lesson checkpoints are listed in `../implementation/practice-v1/activity-map.json`. They are separate from graph practice.

Run the app tests to validate source coverage, blueprint schemas, and the generator. Review teaching prerequisites and standards alignment before enabling graph practice. The old root inventory extractor reads an older class-period table format. The extractor rejects IM2 and --all before it writes any file. Select each supported course separately.
