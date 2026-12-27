# Knowledge Space Architecture

This document is the **repo-architecture summary** for the Knowledge Space plan. It captures the package boundaries, vocabulary, and visualization projection rules used across the monorepo. Read it before implementing any Skill Graph, Knowledge Space, blueprint, generator, SRS, practice projection, or cross-domain learning graph work.

> **Canonical KST+SRS contract:** [`../kst-srs.v3.2/SPECIFICATION.md`](../kst-srs.v3.2/SPECIFICATION.md). The vendored snapshot is hash-stamped in [`../kst-srs.v3.2/provenance.json`](../kst-srs.v3.2/provenance.json), with `../mastery-advantage` remaining upstream. Mastery, readiness, calibration, planner, placement, SRS, and projection semantics live there; this document defers to that file for theoretical authority and reproduces only the repository architecture invariants below.

## Purpose

The project is moving from lesson-local activity maps toward a Knowledge Space Theory inspired model: learner-facing activities are generated from a directed graph of learning states, not hand-maintained as the canonical skill model.

In this project:

- A knowledge space is a directed, weighted graph of learnable nodes and typed relationships.
- A learner's current state is inferred from evidence against those nodes.
- Readiness is computed from prerequisites, support relationships, prior evidence, confidence, and practice history.
- Runtime artifacts such as practice maps, SRS inputs, teacher evidence, visualization payloads, component props, and seed payloads are projections from the graph.

## Generalization Rule

The mechanism is domain-neutral. Math, English/GSE, science, coding, and future domains can share the same graph validation, traversal, readiness, blueprint, generator, evidence, and projection machinery.

The domain content is not shared:

- Math graphs, standards mappings, curriculum catalogs, generator bindings, and activity maps are proprietary domain/app artifacts.
- English/GSE graphs, Pearson descriptor text, CEFR/GSE mappings, task contexts, and language-function maps are proprietary domain/app artifacts.
- Reusable npm packages must ship mechanisms, schemas, validators, adapters, and synthetic examples only.

## Package Boundaries

### `@math-platform/knowledge-space-core`

Owns domain-neutral mechanisms:

- `knowledge-space.v2` graph document schemas and TypeScript types
- node, edge, provenance, confidence, weight, review, and exception schemas
- domain adapter interfaces for metadata validation
- graph validation helpers
- edge suggestion and edge calibration mechanisms
- traversal and prerequisite closure utilities
- learner-state and readiness primitives
- an evidence-only adapter accepting already-aggregated objective retention and proficiency
- synthetic fixtures and examples only

Must not import app code, Convex generated files, math content, GSE content,
curriculum files, standards catalogs, or proprietary graph maps. Its v3
evidence boundary accepts pre-aggregated objective retention. A deprecated
compatibility alias delegates legacy stability calls to `srs-engine`; no FSRS
formula is implemented in core, and new consumers must use the evidence adapter.

### `@math-platform/knowledge-space-practice`

Owns reusable practice mechanisms:

- worked-example, guided-practice, and independent-practice blueprint contracts
- deterministic generator interfaces
- generic evidence and grading metadata contracts
- projection utilities for activity maps, SRS inputs, teacher evidence, visualization payloads, component props, and seed-ready payloads
- adapters that can map generic evidence/projections to `practice.v1`
- synthetic fixtures and examples only

Must not bundle actual math graphs, English/GSE descriptors, domain standards catalogs, or generated app outputs.

### `@math-platform/srs-engine`

Owns FSRS scheduling and retention, card/review state, practice-variant and
objective proficiency aggregation, placement synthesis/provenance, and daily
queue/backlog behavior. It receives structural graph adapters from apps or
domains and does not import `knowledge-space-core`, app code, Convex generated
files, or proprietary content.

### `@math-platform/practice-core`

Owns `practice.v1`, timing, rating, error analysis, and the misconception
lifecycle. It does not own graph traversal, FSRS scheduling, or domain content.

### Domain Packages and App Content

Domain packages and app curriculum folders own proprietary data:

- `packages/math-content` and app curriculum folders own IM1, IM2, IM3, AP Precalculus graph artifacts, standards mappings, generator bindings, and component/runtime mappings.
- A future English/GSE content package or app folder owns GSE-aligned graph artifacts, descriptor mappings, CEFR metadata, modality/task context, and English-specific generators.
- Domain packages consume `knowledge-space-core` and `knowledge-space-practice`; they do not redefine the core theory or reusable contracts.

The math app reads one graph from the four local course sources.
`courseView()` follows the course containers and context links.
A prerequisite can connect courses without adding the earlier course to the student's enrollment.
The loader keeps the inventory nodes. It uses the standards in the IM2 edge file to resolve missing references.
Draft links do not give students mastery credit.

### Planned graph release
- The mastery-advantage repository releases one merged domain for IM1 to AP Precalculus
  (default name `math.us-hs`), with course-neutral skill IDs and a mapping file from the old
  node IDs. Each learnable node has a CCSS link. The app takes the release unchanged after
  a SHA-256 check, and the graph data files of the apps go away
  (planned: math-graph-consume_20261114).

## Visualization Projections

User interfaces should not expose the raw knowledge graph. Raw nodes and edges are implementation evidence; users need role-specific projections with clear labels, readiness states, blockers, and recommended next actions.

Visualization projection rules:

- Student views should emphasize the learner's path: mastered nodes, ready next nodes, blocked nodes, prerequisite trails, review-due nodes, and one or two next recommended activities.
- Parent views should translate graph state into plain-language progress: what the learner can do, what is next, what is blocking progress, and how progress is changing over time.
- Teacher views should support classroom decisions: class heatmaps, bottleneck skills, prerequisite gaps, misconception clusters, intervention groups, and standards/objective coverage.
- Visualization data should be prepared by projection utilities, not computed ad hoc in React components.
- Role-specific projections must hide internal/proprietary details unless the target role has a clear need to see them.
- The same underlying graph can produce different student, parent, teacher, admin, and audit views.

## Vocabulary

- **Node:** A learnable or reference entity such as a skill, concept, standard/objective, worked example, task blueprint, renderer, generator, or misconception.
- **Edge:** A typed directed relationship such as prerequisite, supports, extends, equivalent, aligned-to-standard, rendered-by, generated-by, evidenced-by, or misconception-related.
- **Weight:** Relationship strength from `0` to `1`; not difficulty, confidence, or importance.
- **Confidence:** Evidence confidence for a node, edge, or alignment.
- **Provenance:** Source reference or derivation record explaining where a node or edge came from.
- **Readiness:** Computed estimate that a learner can productively attempt a node or task.
- **Blueprint:** Domain-supplied plan for turning a node into worked, guided, or independent practice.
- **Projection:** Generated runtime artifact derived from the knowledge space and blueprints.
- **Visualization Projection:** Role-specific visual payload derived from graph state, learner evidence, and recommendations; not the raw graph.
- **Domain Adapter:** Validation and mapping boundary where math, English/GSE, or another domain interprets metadata without changing the core package.

## Implementation Rules

1. Keep reusable packages domain-neutral.
2. Use synthetic fixtures in reusable packages.
3. Keep proprietary maps and descriptor text in app/domain content packages.
4. Treat activity maps, SRS inputs, teacher evidence, component props, and seed payloads as generated projections.
5. When a track or implementation needs domain meaning, put that meaning behind a domain adapter or in a domain package.
6. Do not make `knowledge-space-core` depend on `knowledge-space-practice`; core must remain the lowest-level graph/state package.
7. Do not make shared packages import from `apps/` or `convex/_generated/`.
8. Render student, parent, and teacher graph visualizations from role-specific projections; do not have UI components infer canonical graph truth.

## Practice and evidence target identity

A concept can describe a group of capabilities. A concept blueprint does not
establish that one activity assesses every capability in that group.

The activity projector accepts a `skill` or `task_blueprint` target. It keeps
the blueprint node ID as the activity node ID. It does not select a child skill
or copy concept work to all children. Each assessed child needs its own
blueprint and grading contract. Concept blueprints produce no activity rows.

The existing graph endpoint rules still control valid containment. This
practice correction does not add a concept containment exception or modify the
vendored KST+SRS specification. Source review must resolve each concept's meaning
before graph authors change its type or relationships.

The projector validates each mode specification with its existing schema.
An empty object cannot create a practice row. For each valid mode, it uses the
matching `rendererModeMap` entry, then `rendererKey` as a fallback. A missing
renderer produces no row. The stable activity ID remains the node ID followed
by the practice mode.

SRS identity links and teacher equivalence groups require an approved
`equivalent_to` edge and two approved skill endpoints in the supplied catalog.
Draft and reviewed suggestions remain source-review inputs. They do not
establish accepted capability identity. Cross-course consumers must supply the
complete endpoint catalog. A missing foreign endpoint produces no identity
link. This restriction does not approve other graph relationships or activate
new practice targets.

## Current Measure Tracks

- Track 1 (`wire-kst-pipeline_20260521`) completed the v2 production wiring. `kst-srs-v3-core-correctness_20260710` delivered the v3 correctness layer; the remaining evidence/calibration, planner/session, and runtime cutover work continues in the ordered v3.1/v3.2 tracks.
- The IM3 runtime migration track defines the remaining runtime work (planned: kst-srs-v3-2-im3-runtime-migration_20260710).
- `math-graph-consume_20261114` switches the math app to the released mastery-advantage graph (planned: math-graph-consume_20261114).
- Track 2 defines `knowledge-space-core`.
- Track 6 defines reusable blueprint and generator contracts in `knowledge-space-practice`.
- Track 7 defines reusable practice and visualization projection adapters in `knowledge-space-practice`.
- Course rollout tracks create proprietary domain graph artifacts that consume those reusable packages.
