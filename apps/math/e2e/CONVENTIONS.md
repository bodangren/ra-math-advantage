# E2E Conventions — Integrated Math 3

## Selectors

All `data-testid` values used in E2E specs are defined in `e2e/selectors.ts`.

- **Export from `SEL`** — never inline selector strings in specs or components.
- **kebab-case** — values must match `/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/`.
- **No duplicates** — each value is unique across the entire `SEL` object.
- **App components use inline strings matching `SEL` values** — app code must not import from `e2e/`.
- **E2E specs import `SEL`** — specs use `SEL.key` to locate elements.

### Adding a new selector

1. Add the key-value pair to `e2e/selectors.ts` under `SEL`.
2. Add `data-testid="<value>"` to the target component.
3. The unit test in `__tests__/e2e/selectors.test.ts` enforces kebab-case and uniqueness automatically.

## Seed

Run the commands from `apps/math`. Check the selected Convex deployment
before you run each command. Keep `IM3_SEED_DEMO` unset for classroom use.

### Load the curriculum

```bash
npx convex run seed:seedAll '{}'
```

Check the lesson counts for all four courses.

| Course | Result field | Lessons |
| --- | --- | ---: |
| Integrated Math 1 (IM1) | `integrated.im1` | 93 |
| Integrated Math 2 (IM2) | `integrated.im2` | 96 |
| Integrated Math 3 (IM3) | `lessons` | 52 |
| AP Precalculus | `precalc.lessons` | 58 |

Read each message in `integratedWarnings`. A lesson count can include a lesson with an unavailable checkpoint.
If setup kept a local edit, compare that section with the course text. Open the affected lesson as a student.
Check Independent work and the checkpoint. Keep the original response when a question changes.

Check each IM3 lesson result, the standards and the lesson links.
Check `objectivePolicies` and `problemFamilies` for errors.
The `practiceItems` results describe only the older
practice links. See the [IM3 setup checks](../../../measure/tracks/graph-node-practice-program_20260907/hs-curricular-coherence-review.md#check-the-im3-curriculum-load-on-27-december)
for the expected skips. Check that both `demo.skipped` and `progress.skipped` are true.

### Load local test accounts

Use a fresh, disposable local database. Load the curriculum first.
Never enable the demo setting on a school deployment.

```bash
npx convex env set IM3_SEED_DEMO true
npx convex run seed/seed_demo_e2e:seedDemoE2E '{}'
npx convex env remove IM3_SEED_DEMO
```

Remove the setting even if the test command fails. While the setting is true,
`seed:seedAll` also loads the demo class and sample progress. Removing the setting
leaves existing records in place. The action returns a seed key. It does not reset records.

Check that both `demo.success` and `progress.success` are true. Check the class
and the Lesson 1.1 assignments before you run the browser tests.
The sample progress uses Lesson 1.1 version 1. The current student lesson uses
version 2. Submit an answer in the student view to test the current gradebook.

### Auth credentials

A fresh demo load creates these active accounts.

| Username | Password | Role |
|----------|----------|------|
| `teacher@demo` | `Demo1234!` | teacher |
| `student1@demo` | `Demo1234!` | student |
| `student2@demo` | `Demo1234!` | student |
| `student3@demo` | `Demo1234!` | student |
| `student4@demo` | `Demo1234!` | student |
| `student5@demo` | `Demo1234!` | student |

## File layout

```
e2e/
├── selectors.ts          # SEL constants + E2E_SEED_KEY
├── fixtures.ts           # studentPage / teacherPage Playwright fixtures
├── seed-smoke.spec.ts    # Phase 1 smoke spec
├── auth.spec.ts          # Auth E2E specs
├── lesson-navigation.spec.ts
├── daily-practice.spec.ts
├── accessibility.spec.ts
└── CONVENTIONS.md        # This file
```
