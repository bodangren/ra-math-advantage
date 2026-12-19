# AP Precalculus Curriculum

This folder contains the canonical curriculum planning layer for the AP Precalculus application.

The curriculum model uses the CED for competencies and Passwater PDFs for scaffolding. The College Board Course and Exam Description defines what students must know, what evidence should count as competency, how the AP Exam samples the course, and what FRQ task models students need to practice. The local Passwater PDFs define how topics are introduced in class, how examples are scaffolded, how guided practice develops, and what independent AP-style practice should look like.

## Files

| File | Purpose |
|------|---------|
| `overview.md` | Current local course overview and public-facing unit/topic list |
| `course-spec.md` | Canonical source hierarchy, AP competency model, instructional model, and implementation rules |
| `APPC  Unit 1 Passwater.pdf` | Local instructional source for Unit 1 notes, worksheets, quizzes/tests, and pacing |
| `APPC  Unit 2 Passwater.pdf` | Local instructional source for Unit 2 notes, worksheets, quizzes/tests, and pacing |
| `APPC  Unit 3 Passwater.pdf` | Local instructional source for Unit 3 notes, worksheets, quizzes/tests, and pacing |
| `implementation/exceptions.json` | Machine-readable source gaps and known curriculum-definition exceptions |

## Source Precedence

1. College Board AP Precalculus Course and Exam Description: official competency and exam contract.
2. College Board AP Precalculus CED Clarification and Guidance: errata and interpretation source.
3. Local Passwater PDFs: instructional design, scaffolding, examples, practice, pacing, and assessment implementation evidence.
4. Local `overview.md`, `product.md`, and runtime curriculum pages: app-facing labels that must be reconciled against the official and instructional sources.

## Curriculum Summary

- 4 CED units and 58 listed AP topics.
- Units 1-3 are assessed on the AP Exam.
- Unit 4 is CED-defined but not assessed on the AP Exam.
- Unit 4 currently has no local Passwater source PDF in this repository.
- The app publishes all 58 lessons. Each lesson includes written responses for teacher review.
- Eighteen skills have automatic grading and review scheduling. Other skill blueprints contain lesson content and remain unavailable for automatic grading.
- `skill-graph/nodes.json` is the canonical node catalog. Other graph files retain matching node copies for compatibility.

## Relationship to Downstream Tracks

- `curriculum-authoring-precalc_20260425` should author student-facing lesson phases from this planning layer rather than inventing a parallel course outline.
- Standards/objective seeding should consume CED topics, learning objectives, essential knowledge, mathematical practices, and FRQ task expectations from `course-spec.md` and the later source artifacts.
- Lesson seeding should consume class-period packages after this definition track creates them.
- Problem-family work should use CED competency targets plus Passwater independent-practice shapes to define reusable `practice.v1` families.

## Current Status

The planning layer contains normalized sources, topic files, class-period plans, implementation packages, practice maps, and audit output. Lesson seeds consume the normalized lesson text.

## Teacher-reviewed blueprints

The app-local `lesson-written-response` renderer is `components/course/LessonWrittenResponse.tsx`. It renders the authored `content`. A lesson page supplies the phase identifier when it needs a response form. These blueprints do not claim automatic grading or generated independent practice.

## Lesson answer guides

Keep these guides with the teacher. Check the edition before you use a key. Review the first wrong step. Ask the check question without help. Model the step if the error repeats. Give the retry and return to the original task. Record evidence from the actual response.

- Unit 1 · [1.12](topics/unit-1-topic-1.12.md#lesson-answers) · [1.13](topics/unit-1-topic-1.13.md#lesson-answers)
- Unit 2 · [2.5](topics/unit-2-topic-2.5.md#lesson-answers) · [2.9](topics/unit-2-topic-2.9.md#lesson-answers)
- Unit 3 · [3.1](topics/unit-3-topic-3.1.md#lesson-answers) · [3.4](topics/unit-3-topic-3.4.md#lesson-answers)
- Unit 4 · [4.4](topics/unit-4-topic-4.4.md#lesson-answers) · [4.8](topics/unit-4-topic-4.8.md#lesson-answers) · [4.9](topics/unit-4-topic-4.9.md#lesson-answers) · [4.10](topics/unit-4-topic-4.10.md#lesson-answers) · [4.11](topics/unit-4-topic-4.11.md#lesson-answers) · [4.12](topics/unit-4-topic-4.12.md#lesson-answers) · [4.13](topics/unit-4-topic-4.13.md#lesson-answers) · [4.14](topics/unit-4-topic-4.14.md#lesson-answers)
