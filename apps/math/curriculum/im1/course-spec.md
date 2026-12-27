# Integrated Math 1 (Honors) Course Specification

Use the [180-day calendar](calendar.md) to schedule all 93 lessons in 14 modules.

## Course Overview

Integrated Math 1 (IM1) is a rigorous, honors-level secondary mathematics course designed to build students' understanding of algebra, functions, geometry, and statistical reasoning. The course emphasizes conceptual understanding, procedural fluency, and real-world application.

Students engage with linear and nonlinear functions, exponential functions, systems of equations and inequalities, geometry, and statistics. A strong emphasis is placed on mathematical reasoning, justification, and the use of multiple representations (graphical, algebraic, numerical, and verbal).

### Daily Instructional Routine

1. **Warm-Up** -- Skill activation
2. **Concept Development** -- Exploration or mini-lesson
3. **Guided and independent practice** — Use the paper task after guided work on the last day of each lesson.
4. **In-class check** — Use the separate lesson checkpoint before reflection. Check the reasoning on paper.
5. **CAP Reflection** -- Courage, Adaptability, Persistence

### Course Goals

By the end of the course, students will be able to:

- Model real-world situations using linear, exponential, and geometric relationships
- Solve equations and systems of equations using multiple strategies
- Interpret and analyze graphs, functions, and data distributions
- Justify mathematical reasoning using precise language
- Apply mathematics to unfamiliar and non-routine problems

### Assessment Philosophy

- All graded work is completed in class
- Homework supports learning but is assessed via in-class checks
- Retakes allowed (max score 85%)
- Emphasis on mastery, persistence, and growth

### Tests and retakes

Open **Review tests and retakes** on the teacher dashboard. Each of the nine test days has a draft test and a separate retake. Check the content and time before use. For Block 3, supply a calculator that can fit a line and give the correlation coefficient.

Print the student copy. Keep the scoring guide and the retake private. Score each item out of two points. Record both raw scores separately. Apply the 85% limit to the retake grade. Check the student's reasoning before you infer mastery of a standard.

## CAP Integration (Courage, Adaptability, Persistence)

- **Courage**: Attempt challenging problems and share thinking
- **Adaptability**: Revise strategies when solutions fail
- **Persistence**: Continue working through complex, multi-step problems

Students regularly reflect on these habits to build independence and resilience.

## Instructional Priorities

- Emphasize conceptual understanding before procedural fluency
- Use real-world modeling tasks whenever possible
- Promote mathematical discourse and justification
- Support multilingual learners with visual and contextual scaffolds
- Provide extension tasks for high-achieving students

## Planning Model for the App

The module plans give 260 reference periods. The [calendar](calendar.md) groups these periods into 180 class days. Use the reference periods to select objectives and examples. A lesson can span two class days.

### Why the Atomic Unit Is the Class Period

- Textbook lessons often contain more worked examples than can fit naturally in one class.
- The live course includes recurring non-textbook instructional structures such as mastery days, jigsaw/group-work days, review days, and tests.
- Course pacing is driven by instructional days, not by a one-to-one textbook lesson schedule.

### Canonical Day Types

Each class period should be labeled as one of:

- `instruction`
- `mastery`
- `jigsaw`
- `review`
- `test`

### Instructional Day Requirements

If a class period is labeled `instruction`, it must include:

1. The **class objectives** from the listed periods in the IM1 module plan
2. A reference to the **source textbook lesson** (`curriculum/modules/module-*-lesson-*`)
3. The specific **worked examples** used in that class period

This makes the planning structure deterministic:

- `instruction` days are defined by **objective + worked examples**
- `mastery`, `jigsaw`, `review`, and `test` days are defined primarily by **day type**

### Worked-Example Reference Format

Worked examples should be referenced with enough detail to be unambiguous across planning documents and future sessions.

Preferred format:

- textbook lesson id
- example number or range
- example title when practical

Examples:

- `1-1, Examples 1-3`
- `1-3, Example 2 — Evaluating Expressions`
- `2-4, Examples 1-2 — Solving Linear Equations`

When a planning document is meant to drive implementation, prefer explicit references over shorthand labels that rely on conversational context alone.

### Lesson Markdown Outline Convention

To keep lesson source files easy to inspect in a document outline or file tree, lesson markdown should use a consistent heading hierarchy:

- `#` lesson title only
- `##` major lesson sections such as `Today's Goals`, `Vocabulary`, `Explore`, `Learn`, `Example`, `Apply Example`, `Talk About It`, `Think About It`, `Objective Alignment`
- `###` substructure inside sections, such as `Key Concept`, `Study Tip`, `Watch Out`, `Part A`, `Step 1`
- `####` only when a substep needs one more level, such as a labeled list of graph features inside an example

Avoid using `#` for example headings or repeated top-level section titles. This keeps lesson files treeable and makes future source audits more reliable.

### Class-Period Planning Schema

Each planned class period should be representable with the following fields:

- `day_type`
- `module`
- `source_textbook_lesson` (required for `instruction`)
- `class_objective_code` (required for `instruction`)
- `class_objective` (required for `instruction`)
- `worked_examples` (required for `instruction`)
- `notes` (optional)

### Implementation Artifact Layer

The implementation bridge for this planning model lives in:

- `curriculum/implementation/class-period-packages/module-*.json`
- `curriculum/implementation/practice-v1/activity-map.json`
- `curriculum/implementation/exceptions.json`

Each class-period package uses a stable `periodId` in the format `m##-p##`. Instruction packages include the class objective, source lesson, worked examples, and daily routine fields:

- `warmUp`
- `conceptDevelopment`
- `guidedPractice`
- `independentPractice`
- `assessment`
- `capReflection`

Non-instruction packages include a `nonInstructionArtifact` object for `mastery`, `jigsaw`, `review`, or `test` periods.

The activity map lists candidate activities for reference periods. It does not confirm that a student can submit an answer or receive credit.

### Canonical Planning Documents

For module-level class-period planning, the canonical source of truth should be the audited files:

- `curriculum/module-*-class-period-plan.md`

Those audited plan documents should be kept aligned with:

- `curriculum/implementation/class-period-packages/module-*.json`
- `curriculum/modules/module-*-lesson-*`

If a lesson source file is repaired or renumbered, the corresponding audited module plan should be updated so the class-period plan remains the canonical planning layer for implementation work.

### Year-Level Planning Budget

The [180-day calendar](calendar.md) assigns one day type to each class. Of the 93 lessons, 78 use one instruction day and 15 use two.

| Day type | Days | Share |
|---|---:|---:|
| Instruction | 108 | 60% |
| Mastery practice | 36 | 20% |
| Jigsaw group work | 18 | 10% |
| Review | 9 | 5% |
| Test | 9 | 5% |
| **Total** | **180** | **100%** |

### Review and tests

Use nine assessment groups. Each group has one review day and one test day after its last lesson. For a pair of modules, include work from both. Use the earlier module's review and test periods for formative practice. The calendar shows the day type and scope.

### Example of a two-day lesson

Use [Module 1](module-1-class-period-plan.md) periods 1 and 2 for Lesson 1.1.

- Day 1 covers objective `1a`. Use Examples 1 and 2 to translate verbal descriptions into numerical expressions.
- Day 2 covers objective `1b`. Select from Examples 4 through 7 to evaluate expressions in the correct order. Give the paper task and then the checkpoint.

## IM1 Module Overview

IM1 is organized into 14 modules covering expressions, equations, functions, geometry, and statistics:

| Module | Title | Lessons |
|--------|-------|---------|
| 1 | [Expressions](module-1-class-period-plan.md) | 6 |
| 2 | [Equations in One Variable](module-2-class-period-plan.md) | 7 |
| 3 | [Relations and Functions](module-3-class-period-plan.md) | 6 |
| 4 | [Linear and Nonlinear Functions](module-4-class-period-plan.md) | 7 |
| 5 | [Creating Linear Equations](module-5-class-period-plan.md) | 6 |
| 6 | [Linear Inequalities](module-6-class-period-plan.md) | 5 |
| 7 | [Systems of Linear Equations and Inequalities](module-7-class-period-plan.md) | 5 |
| 8 | [Exponential Functions](module-8-class-period-plan.md) | 6 |
| 9 | [Statistics](module-9-class-period-plan.md) | 7 |
| 10 | [Tools of Geometry](module-10-class-period-plan.md) | 7 |
| 11 | [Angles and Geometric Figures](module-11-class-period-plan.md) | 8 |
| 12 | [Logical Arguments and Line Relationships](module-12-class-period-plan.md) | 10 |
| 13 | [Transformations and Symmetry](module-13-class-period-plan.md) | 6 |
| 14 | [Triangles and Congruence](module-14-class-period-plan.md) | 7 |

## Source Materials

- Reveal Integrated Mathematics 1 textbook (Table of Contents overview)
- IM1 Course Syllabus and Structure
