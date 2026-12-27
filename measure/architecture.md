# Architecture — RA Math Advantage

The shared math app is `apps/math/`. It serves Integrated Math 1–3 and AP Precalculus.
One Convex schema stores the courses, classes and student work.
The server uses JSON Web Token (JWT) sessions from `packages/core-auth`.

## Course selection

- `lib/courses/registry.ts` defines `im1`, `im2`, `im3` and `precalc`. Integrated Math uses modules. AP Precalculus uses units.
- `lib/courses/paths.ts` builds student and teacher paths. Use the course key and lesson slug together. Two courses can have the same slug.
- The course layouts set `data-course`. See `app/themes/courses.css` and the [course themes](../apps/math/DESIGN.md#course-themes).
- `lib/curriculum/skill-graph-loader.ts` combines the four local graph sources with `loadMathGraph()`. Use `courseView()` to select a course.
  The shared view does not authorize transfer of mastery.

## Planned Direction

- Verify the three imports (planned: math-app-course-im1_20261114)
  (planned: math-app-course-im2_20261114) (planned: math-app-course-precalc_20261114).
  Retire the original apps (planned: math-app-retire-old-apps_20261114).
- **Convex Auth v2:** username and password through the Convex Auth v2 components, with
  `profiles` as the users table and server reads with the access token. It replaces the
  custom JWT auth below (planned: math-app-base_20261114)
  (planned: bm2-convex-auth-v2_20261114).
- Use a reviewed Mastery Advantage release (planned: math-graph-consume_20261114).
- **Deploys:** local deploys to Cloudflare Workers with a smoke test and a rollback
  (planned: prod-deploy-pipeline_20261114).

## Monorepo Architecture Contract

`scripts/architecture/architecture.manifest.json` is the human-approved source
of truth for all 6 apps and 20 non-template packages. It records ownership,
layers, domain classification, allowed dependencies, public exports, quality
commands, and exact expiring debt. `scripts/check-monorepo-boundaries.mjs`
resolves real imports against that contract and rejects app-to-app,
package-to-app, generated Convex, undeclared, prohibited-layer, domain-leak,
private-export, and package-cycle violations.

Generated views live under `measure/generated/`:

- `architecture.json` — complete machine-readable workspace graph
- `package-dag.md` — package dependency edges and cycle count
- `ownership.md` — workspace ownership and domain classification
- `exports.md` — package public entry points
- `quality-gates.md` — lint, test, typecheck, and build coverage

Run `npm run generate` after changing the manifest. `npm run doctor` fails when
these reports are stale or the live dependency graph violates the contract.

## Knowledge Space Package Boundaries

See [Knowledge Space Architecture](./knowledge-space.md) for the full project-wide doctrine. The short version: reusable packages own the domain-neutral learning mechanism, while app/domain packages own proprietary maps and generated outputs.

| Package / Location | Owns | Must Not Own |
|---|---|---|
| `packages/knowledge-space-core` | `knowledge-space.v2` graph/state schemas, validation, traversal, gated readiness, objective-evidence adapters, domain adapter interfaces, synthetic fixtures | FSRS formulas, queues, Math curriculum maps, English/GSE descriptors, standards catalogs, app code, Convex generated files |
| `packages/knowledge-space-practice` | reusable blueprint/generator contracts, generic evidence, practice and visualization projection utilities, `practice.v1` adapters, synthetic fixtures | Proprietary graph maps, domain descriptor text, generated app activity maps, app component registries |
| `packages/srs-engine` | `srs.contract.v3`, FSRS retention, reviewed-variant aggregation, placement-card synthesis, review processing, and reviews-first backlog-aware queues | App code, Convex generated files, proprietary curriculum, duplicate graph/readiness logic |
| `packages/math-content` and app curriculum folders | IM1/IM2/IM3/AP Precalculus graph artifacts, standards mappings, generator bindings, component/runtime mappings | Re-definitions of core graph theory or reusable cross-domain contracts |
| future English/GSE content package or app folder | proprietary GSE-aligned graph artifacts, CEFR/GSE metadata, modality/task context, English-specific generators | Pearson/GSE descriptor redistribution through reusable packages |

Runtime artifacts such as activity maps, SRS inputs, teacher evidence maps, student/parent/teacher visualization payloads, component props, and seed payloads are generated projections from knowledge-space artifacts and blueprints. They are not the canonical model for skills or learner readiness.

User-facing graph views must render role-specific projection data. Student views should show path/readiness/next steps, parent views should show plain-language progress and blockers, and teacher views should show class heatmaps, bottlenecks, prerequisite gaps, misconception clusters, intervention groups, and standards/objective coverage. React components should not infer canonical graph state directly from raw graph files.

## Directory Structure

```
math/
├── app/                        # Next.js App Router pages
│   ├── layout.tsx              # Root layout (providers: Convex → Auth → Theme)
│   ├── page.tsx                # Landing page (public)
│   ├── globals.css             # Tailwind + oklch CSS custom properties
│   ├── auth/                   # Auth pages
│   │   ├── login/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   ├── update-password/page.tsx
│   │   ├── confirm/page.tsx
│   │   └── error/page.tsx
│   ├── api/                    # Next.js API routes
│   │   └── auth/               # Auth endpoints (login, logout, session, change-password)
│   ├── curriculum/[course]/    # Public catalog and preface
│   ├── student/                # Student-facing pages (protected)
│   │   ├── page.tsx            # Redirects to /student/dashboard
│   │   ├── dashboard/page.tsx  # Student dashboard with unit/lesson progress
│   │   └── [course]/           # Lessons, practice and prerequisites
│   ├── teacher/                # Teacher-facing pages (protected)
│   │   ├── dashboard/page.tsx
│   │   ├── gradebook/
│   │   ├── students/
│   │   └── [course]/           # Lessons, units and course reports
│   ├── admin/                  # Admin pages (protected)
│   │   └── dashboard/
│   └── settings/page.tsx       # User settings (change password, etc.)
├── components/
│   ├── auth/                   # AuthProvider (React context)
│   ├── activities/             # Activity components (domain-specific, NOT scaffolded)
│   ├── lesson/                 # Lesson rendering (shared, reusable)
│   ├── student/                # Student-facing UI components
│   ├── teacher/                # Teacher-facing UI components
│   ├── dashboard/              # Dashboard shared components
│   ├── ui/                     # shadcn/ui components (generated)
│   ├── ConvexClientProvider.tsx # Convex client provider
│   ├── header-simple.tsx       # Site header with navigation
│   ├── footer.tsx              # Site footer
│   ├── login-form.tsx          # Login form with demo accounts
│   ├── user-menu.tsx           # User dropdown menu
│   └── theme-switcher.tsx      # Dark/light mode toggle
├── curriculum/                 # im1, im2, im3 and precalc
├── convex/                     # Convex backend functions
│   ├── schema.ts               # Shared math schema
│   ├── auth.ts                 # Auth credential CRUD
│   ├── public.ts               # Public queries (curriculum stats, units)
│   ├── student.ts              # Student queries (dashboard, progress, phase completion)
│   ├── teacher.ts              # Teacher queries (dashboard, gradebook, student details)
│   ├── activities.ts           # Activity CRUD, spreadsheet ops, submissions
│   ├── practice_submission.ts  # Practice submission envelope validator
│   ├── dashboardHelpers.ts     # Shared helper functions
│   └── seed.ts                 # Database seeding
├── lib/                        # Shared libraries
│   ├── auth/                   # Auth utilities
│   ├── convex/                 # Convex client config, server helpers
│   ├── courses/                # Course registry, paths and access
│   ├── curriculum/             # Curriculum presentation, standards
│   ├── student/                # Student dashboard, navigation, lesson runtime
│   ├── teacher/                # Teacher tools (gradebook, course overview)
│   ├── progress/               # Progress tracking
│   ├── phase-completion/       # Phase completion client
│   ├── practice/               # Practice engine, error analysis
│   ├── activities/             # Activity registry, spreadsheet validation
│   ├── api/                    # API client utilities
│   ├── assessments/            # Assessment utilities
│   └── utils.ts                # cn() helper
├── hooks/                      # Custom React hooks
├── types/                      # Shared TypeScript types
└── public/                     # Static assets
```

## Provider Hierarchy

The root layout wraps children in this order:

```
<html>
  <body>
    <ConvexClientProvider>
      <AuthProvider>
        <ThemeProvider>          {/* next-themes, class-based */}
          <HeaderSimple />
          <main>{children}</main>
          <Footer />
        </ThemeProvider>
      </AuthProvider>
    </ConvexClientProvider>
  </body>
</html>
```

- **ConvexClientProvider** — Creates `ConvexReactClient` using `getConvexUrl()`, wraps children in `<ConvexProvider>`
- **AuthProvider** — Client component; `components/auth/AuthProvider.tsx` re-exports it from `packages/app-shell`; fetches `/api/auth/session` on mount; exposes `{user, profile, loading, signIn, signOut}`
- **ThemeProvider** — next-themes with `attribute="class"`, `defaultTheme="system"`

## Authentication Architecture

### Custom JWT Auth (No third-party provider)

Auth is fully self-contained using Convex as the credential store and Web Crypto API for hashing/signing. The code is in `packages/core-auth`. Convex Auth v2 replaces this auth (planned: math-app-base_20261114, bm2-convex-auth-v2_20261114).

### Data Model

```
organizations → profiles → auth_credentials
                      ↕
                 class_enrollments ← classes
```

- **organizations**: Multi-tenant grouping
- **profiles**: User profiles with role (student/teacher/admin)
- **auth_credentials**: Username, hashed password, salt, iterations, linked to profile
- **classes** / **class_enrollments**: Teacher creates classes, enrolls students

### Password Hashing

```
PBKDF2(password, salt, 120000 iterations, SHA-256) → base64url-encoded 256-bit hash
```

### JWT Session

```
Header:  {alg: "HS256", typ: "JWT"}
Payload: {sub: profileId, username, role, organizationId, iat, exp}
Signature: HMAC-SHA256(header.payload, AUTH_JWT_SECRET)
```

- Cookie name: `bm_session`
- TTL: 12 hours
- Flags: httpOnly, secure (production), sameSite=lax

### API Endpoints

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/auth/login` | POST | Verify credentials, set JWT cookie |
| `/api/auth/session` | GET | Return current user + profile from JWT |
| `/api/auth/logout` | POST | Clear JWT cookie |
| `/api/auth/change-password` | POST | Change password (requires current password) |

### Server-Side Auth Helpers

```typescript
// lib/auth/server.ts
getServerSessionClaims()        // Reads cookie → verifies JWT → returns claims or null
requireServerSessionClaims()    // Same, but redirects to login if no session
requireStudentSessionClaims()   // Opens a teacher preview or the teacher dashboard for staff
requireTeacherSessionClaims()   // Redirects non-teachers to /student/dashboard
getRequestSessionClaims(req)    // Reads claims from request (for API routes)
requireRequestSessionClaims(req) // Returns 401 if not authenticated
```

### Client-Side Auth

```typescript
// components/auth/AuthProvider.tsx
const { user, profile, loading, signIn, signOut } = useAuth();
```

- `signIn(username, password)` — POSTs to `/api/auth/login`, then fetches session
- `signOut()` — POSTs to `/api/auth/logout`, clears state
- On mount, fetches `/api/auth/session` to hydrate

## Course Page Structure

### Curriculum Hierarchy

```
Course
└── Module or unit
    └── Lesson
        └── LessonVersion (draft/review/published/archived)
            └── Phase (1-N, variable count: Explore, Vocabulary, Learn, Key Concept, Worked Example, Guided Practice, Independent Practice, Assessment, Discourse, Reflection)
                └── PhaseSection (text | callout | activity | video | image)
```

### Student Lesson Flow

1. Open `/student/[course]/lesson/[lessonSlug]`. The server checks course access before it reads the lesson.
2. For `im1` and `im2`, `IntegratedLesson` loads the published checkpoint. Integrated Math 2 also requires a current assignment.
3. For `im3`, `internal.student.getLessonProgress` supplies the phases for `LessonRenderer`.
4. For `precalc`, `components/precalc/Lesson.tsx` opens the topic and the selected exercise.

### Dashboards and reports

- `/student/dashboard` lists available courses. Use `?course=im2` to select Integrated Math 2.
- `/teacher/classes` handles class setup. The teacher dashboard, roster and gradebook use class filters.
- `/teacher/[course]/lessons` lists course lessons. Integrated Math 1 and 2 use `/teacher/[course]/checkpoints` for checkpoint results.
- `/student/[course]/prerequisites` offers optional practice. It gives no grade or mastery credit.

## Route Protection

Each protected course page calls `requireCourse` in `lib/courses/access.ts`.
It checks the session role and `internal.auth.listCourseAccess`.
The course must be active. Students need an active or completed enrollment.
Teachers need a class that they teach and have not archived. Authorized administrators can open all active courses.
Individual actions can require active enrollment or an assignment.


- **Student routes**: `requireStudentSessionClaims()` — redirects to `/auth/login` if unauthenticated. Teachers and administrators see a preview or their dashboard.
- **Teacher routes**: `requireTeacherSessionClaims()` — redirects to `/auth/login` if unauthenticated, `/student/dashboard` if student
- **API routes**: `requireRequestSessionClaims()` — returns 401 JSON if unauthenticated
- The public catalog at `/curriculum/[course]` and its preface show published courses only.

## Activity System

Activities are stored in the `activities` Convex table with:
- `componentKey` — maps to a React component in `components/activities/`
- `props` — JSONB configuration
- `gradingConfig` — optional grading rules
- `standardId` — optional link to competency standards

The activity registry (`lib/activities/registry.ts`) maps component keys to lazy-loaded React components.

## Convex Function Visibility

- **Public queries** (`query`): Fetch curriculum, stats — no auth required
- **Internal queries** (`internalQuery`): Require server-side admin auth key
- **Internal mutations** (`internalMutation`): Require server-side admin auth key

Server-side code uses `fetchInternalQuery` / `fetchInternalMutation` which resolve admin auth from either `CONVEX_DEPLOY_KEY` env or local `.convex/` admin key.

## Deployment

- **Current state:** each app has a `wrangler.jsonc` for a Cloudflare Worker. The Workers
  `integrated-math-3` and `bus-math-v2` exist on workers.dev with no traffic. No deploy has
  run from this repository. `.github/workflows/cloudflare-deploy.yml` is a dispatched
  workflow.
- **Planned:** the orchestrator runs `npm run deploy:app -- <app>` locally with the OAuth
  logins of `wrangler` and `convex`: a preflight, the Convex deploy, the Worker deploy, a
  smoke test, and a rollback on failure. Deploy keys go through a pipe into
  `wrangler secret put` (planned: prod-deploy-pipeline_20261114).

## Key Conventions

1. **oklch colors** — All theme colors defined as oklch triplets in CSS custom properties
2. **Font families** — `font-display` (Lora), `font-body` (DM Sans), `font-mono-num` (Fira Code)
3. **Utility classes** — Custom CSS classes for financial/accounting theming (`.ledger-bg`, `.card-workbook`, `.gradient-financial`, etc.)
4. **Path aliases** — `@/*` maps to project root
5. **"use client"** — Applied to interactive components (AuthProvider, login form, user menu, etc.)
6. **RSC** — Page components are server components by default; data fetching happens server-side

## Activity schema ownership (2026-09-07)

`packages/activity-components/src/schemas` owns the activity props schemas and registry. Components use local schema imports. `math-content` re-exports these schemas for existing consumers. Content can depend on the feature package. The feature package must not depend on content. Graphing components declare graphing-core. Precalculus declares its activity-components and math-content dependencies. Math generators declare knowledge-space-practice.
