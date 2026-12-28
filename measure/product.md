# Product Definition — RA Math Advantage Monorepo

## Overview

This monorepo hosts high school math course applications built on a shared platform. Each app delivers course-specific curriculum through a common architecture: Convex backend, Vinext frontend, phase-based lesson system, and teacher monitoring tools.

This document gives the current state. A direction item of 2026-11-14 has the marker
`(planned: <track id>)`. `README.md` lists the full direction.

## Shared Product Vision

- **Course-agnostic platform**: The technical infrastructure (auth, progress tracking, teacher dashboards, SRS practice) is shared across all courses.
- The math app uses one course registry. Each course has its own curriculum and practice.
  AP Calculus and AP Statistics remain future courses.
- **Classroom-ready**: Every app targets real classroom use — not demos or prototypes.
- **Students across years**: one student account and one history across courses and
  years (planned: math-app-student-history_20261114), and a license for each seat and
  year (planned: math-app-seat-licensing_20261114).

## Apps

| App | Course | Status |
|-----|--------|--------|
| `apps/math/` | Integrated Math 1–3 and AP Precalculus | One app and Convex schema. The live synthetic classes passed. |
| `apps/bus-math-v2/` | Math for Business Operations v2 | Migrated, maintained |
| `apps/danielson/` | Danielson Teacher Growth | Active development |

### Math classroom scope

The four course keys select content in `apps/math/curriculum/`.
The school deployment includes 299 lessons and topics.

| Key | Course | Seeded content | Classroom use |
|-----|--------|----------------|---------------|
| `im1` | Integrated Math 1 | 93 lessons | Checkpoint scores record individual responses. |
| `im2` | Integrated Math 2 | 96 lessons | A teacher must assign the lesson before a student can open it. |
| `im3` | Integrated Math 3 | 52 lessons | Supplemental skill questions save practice history without changing grades or mastery. |
| `precalc` | AP Precalculus | 58 topics | Topic 1.15 is a graph placeholder for review. It has no seeded lesson. |

Optional prerequisite practice covers 139 pairs in 92 lessons.
A student can try the target first. A missed response can suggest an earlier step to check.
The student can open an example, try another question and return to the original skill.
The teacher can review the latest missed fields in the last 24 course attempts.
The teacher can see the earlier attempts after a correction.
A draft link cannot block progression or grant mastery.
The [school release](./archive/math-pilot-fastlane_20261126/evidence.md#four-live-classes) passed a live test with 40 synthetic students in each course.
The school must approve the privacy terms, retention rule and the first real class.

### App status

- Verify the course imports before retiring the original apps
  (planned: math-app-course-im1_20261114) (planned: math-app-course-im2_20261114)
  (planned: math-app-course-precalc_20261114) (planned: math-app-retire-old-apps_20261114).
- BM2 stays a separate app.
- `apps/danielson`, the Danielson Framework professional development site, is in the tree
  since the merge of 2026-11-16.

## Shared Features (Platform-Level)

These features exist across the apps via shared packages in `packages/`:

- **Practice Contract** (`practice-core`): Unified submission envelope, timing telemetry, SRS rating
- **SRS Engine** (`srs-engine`): FSRS scheduler, review processor, queue primitives
- **Knowledge Space** (`knowledge-space-core`, `knowledge-space-practice`): graph schemas, readiness, knowledge state, placement, planner, projections. The contract is kst-srs.v2; the move to kst-srs.v3.2 is planned (planned: kst-srs-v3-2-im3-runtime-migration_20260710).
- **Auth** (`core-auth`): JWT sessions, password hashing, role-based access. Convex Auth v2 replaces it (planned: math-app-base_20261114, bm2-convex-auth-v2_20261114).
- **App Shell** (`app-shell`): Shared auth context, providers, layout, header components
- **Convex Infrastructure** (`core-convex`): Client config, admin auth, query helpers
- **Activity Runtime** (`activity-runtime`): Phase types, activity modes, completion tracking
- **Activity Components** (`activity-components`): Shared activity components
- **Lesson Renderer** (`lesson-renderer`): Lesson and textbook rendering
- **Component Approval** (`component-approval`): Content hashing, review queue assembly
- **Graphing Core** (`graphing-core`): Quadratic/linear parsers, canvas utilities
- **Math Content** (`math-content`): Problem families, algebraic logic, glossary
- **Practice Test Engine** (`practice-test-engine`): Shared test types and question utilities
- **Study Hub Core** (`study-hub-core`): Flashcard/review session primitives
- **Teacher Reporting Core** (`teacher-reporting-core`): Gradebook, course overview, competency heatmap
- **Efficacy Core** (`efficacy-core`): Efficacy metrics
- **Rate Limiter** (`rate-limiter`): Sliding-window rate limits
- **AI Tutoring** (`ai-tutoring`): OpenRouter provider, retry wrapper, lesson context. The move to `@openrouter/sdk` with one model variable for each role is planned (planned: openrouter-sdk-ai-layer_20261114).
- **Workbook Pipeline** (`workbook-pipeline`): Filename, manifest, and path utilities

## Global Competency Standard Codes

The math app uses Common Core State Standards (CCSS) codes across courses.
`apps/math/lib/courses/ccss.ts` normalizes high school codes such as `A-SSE.A.1` to `HSA-SSE.A.1`.
Grade-level codes such as `6.EE.A.1` keep their original form.
A checkpoint result records evidence for the task. It cannot establish mastery of a whole standard.

The graph matches direct evidence to the same canonical CCSS code across courses.
It keeps the score and date. It does not transfer that score to a related skill or a different part of a standard.
IM1 and IM2 checkpoint reports link to teacher review questions for exact standard matches.
Guided work does not change a checkpoint score. The app shows the Common Core notice with standard descriptions.

### Planned standards source

- The CCSS code of each skill comes from the released mastery-advantage graph, primary
  link first. A node on the PM-approved exception list shows its AP code only
  (planned: math-graph-consume_20261114).

## App-Local Scope

Each app owns:

- Curriculum content (lessons, phases, activities, standards)
- Design system (DESIGN.md, globals.css, tailwind.config.ts, UI components)
- Domain-specific practice families (algebraic vs. accounting)
- Convex schema and seed data
- Routes and pages

## Target Users

### Students
- Progress through course-specific curriculum
- Complete interactive activities and assessments
- Track progress via personal dashboard
- Access daily practice with SRS scheduling

### Teachers
- Monitor student progress across courses
- View gradebooks and competency heatmaps
- Review submissions and error analysis
- Assign lessons and intervene with struggling students

### Admins
- Access teacher-compatible dashboards
- Organization-scoped data isolation

## License Facts

- The curriculum content is reproducible material from various publishers (Daniel,
  2026-11-14).
- The repository stays public (Daniel, 2026-11-14).
- The school holds the license of the Danielson Framework (Daniel, 2026-11-14).

## Non-Goals

- General-purpose content management system. IM3 includes teacher lesson authoring and publication. Seed scripts provide the initial curriculum.
- Real-time collaboration
- Mobile native apps
- Third-party LMS integration (Canvas, Google Classroom)
