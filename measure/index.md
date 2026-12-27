# Measure Index — RA Math Advantage

> Universal File Resolution Protocol: Named references resolve to paths below.

| Name | Path |
|------|------|
| **Current State and Planned Direction** | `../README.md` |
| **Agent Rules** | `../AGENTS.md` |
| **Current Directive** | `./current_directive.md` |
| **Product Definition** | `./product.md` |
| **Product Guidelines** | `./product-guidelines.md` |
| **Tech Stack** | `./tech-stack.md` |
| **Workflow** | `./workflow.md` |
| **Tracks Registry** | `./tracks.md` |
| **Track Sets Directory** | `./sets/` |
| **Lessons Learned** | `./lessons-learned.md` |
| **Tech Debt Registry** | `./tech-debt.md` |
| **Architecture** | `./architecture.md` |
| **Knowledge Space Architecture** | `./knowledge-space.md` |
| **Knowledge Space Contract** | `../kst-srs.v3.2/SPECIFICATION.md` |
| **Tech Specs** | `./tech-specs.md` |
| **Code Styleguides** | `./code_styleguides/` |
| **Practice Component Contract** | `./practice-component-contract.md` |
| **Modules 3-9 Roadmap** | `./modules-3-9-roadmap.md` |
| **Daily Practice SRS Roadmap** | `./daily-practice-srs-roadmap.md` |
| **Practice Primitives Roadmap** | `./practice-primitives-roadmap.md` |
| **Curriculum** | `../apps/<app>/curriculum/` |

## Per-App Definitions

Each app owns its own product vision, guidelines, and design system. The root-level `measure/product.md` and `measure/product-guidelines.md` cover the monorepo-wide platform; app-specific docs cover course-specific details.

Use `../apps/math/` for Integrated Math 1–3 and AP Precalculus.
The four curriculum folders are `im1/`, `im2/`, `im3/` and `precalc/` under `../apps/math/curriculum/`.
Use `../apps/math/DESIGN.md` for all four course themes.
The app uses JSON Web Token (JWT) sessions. The switch to Convex Auth v2 is pending (planned: math-app-base_20261114).
Use the original app documents for comparison (planned: math-app-retire-old-apps_20261114).
`apps/danielson` is in the tree since the merge of 2026-11-16.

### Product Definition

| App | Path |
|-----|------|
| **Monorepo (shared)** | `./product.md` |
| **Integrated Math 1** | `../apps/integrated-math-1/product.md` |
| **Integrated Math 2** | `../apps/integrated-math-2/product.md` |
| **Shared math app and Integrated Math 3** | `../apps/math/product.md` |
| **Bus Math v2** | `../apps/bus-math-v2/product.md` |
| **AP Precalculus** | `../apps/pre-calculus/product.md` |
| **Danielson Teacher Growth** | `../apps/danielson/product.md` |

### Product Guidelines

| App | Path |
|-----|------|
| **Monorepo (shared)** | `./product-guidelines.md` |
| **Integrated Math 1** | none (the shared guidelines apply) |
| **Integrated Math 2** | `../apps/integrated-math-2/product-guidelines.md` |
| **Shared math app and Integrated Math 3** | `../apps/math/product-guidelines.md` |
| **Bus Math v2** | `../apps/bus-math-v2/product-guidelines.md` |
| **AP Precalculus** | `../apps/pre-calculus/product-guidelines.md` |
| **Danielson Teacher Growth** | `../apps/danielson/product-guidelines.md` |

### Design Definitions

| App | Path |
|-----|------|
| **Integrated Math 1** | `../apps/integrated-math-1/DESIGN.md` |
| **Integrated Math 2** | `../apps/integrated-math-2/DESIGN.md` |
| **Shared math app and Integrated Math 3** | `../apps/math/DESIGN.md` |
| **Bus Math v2** | `../apps/bus-math-v2/DESIGN.md` |
| **AP Precalculus** | `../apps/pre-calculus/DESIGN.md` |
| **Danielson Teacher Growth** | `../apps/danielson/DESIGN.md` |
