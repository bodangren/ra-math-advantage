# Unified Math pilot deployment

Release is blocked until the operator confirms the production deployment, region, domain and zone.
Only the orchestrator runs the commands. Use the local Convex and Wrangler logins.
Keep credentials out of commands, files and logs.

## Targets

| Item | Selection |
|---|---|
| App | `apps/math` |
| Worker | `integrated-math-3` |
| Existing Convex team and project | [bodangren / integrated-math-3](https://dashboard.convex.dev/t/bodangren/integrated-math-3) |
| Production Convex deployment and region | Pending selection of the new production deployment |
| Proposed site | `https://math.reading-advantage.com` |
| Parent domain | `reading-advantage.com` |
| Cloudflare zone | No matching zone in the current account. T4.4 is open. |
| Checked commit and Worker version | Record each release in [evidence.md](./evidence.md) |

The source `wrangler.jsonc` has no public route or remote backend.
Keep `workers.dev` and preview URLs off. Do not deploy the source configuration or use the manual CI workflow.
The release build writes the selected route and public variables into `dist/server/wrangler.json`.

On 28 December, the Convex CLI confirmed project access. It found no deployment with the reference `school`.
Select a new production deployment in this project. Confirm the [hosting region](https://docs.convex.dev/production/regions) before creation.
Daniel selected a subdomain of the existing Reading Advantage site. Do not buy a domain.
The [DNS checks](./evidence.md#reading-advantage-subdomain-on-28-december) found a wildcard alias to the main site.
Keep the main site, wildcard, email records and nameservers unchanged.
The [Worker custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) requires an active Cloudflare zone.
The build checks the hostname format. It cannot confirm control of the domain.
Do not deploy until the operator verifies the active zone and the approved hostname.

The [local Pages test](./evidence.md#local-pages-test-on-28-december) used a separate site and a private Worker.
This option would keep the current DNS provider. The release configuration does not yet support this option.
Wait for a hosting decision before changing the configuration.
Do not point the math alias at a Worker or at an unregistered Pages domain.

## Before the build

1. Complete T7.1, T7.2 and T7.4. Keep artificial intelligence tutoring and demo accounts off.
2. Run `npx wrangler whoami` in `apps/math`. Check the Cloudflare account and its active zones.
   Select a custom hostname within an existing zone. Stop if no suitable zone exists.
3. In the IM3 project, confirm the new school deployment and its region.
   Check that it is the project's default production deployment.
   Stop if another deployment is the default. Do not change an existing default.
   Use the deployment name from the dashboard. A reference such as `school` is not the deployment name.
   Never use the old development deployment `accurate-labrador-817`.
4. Record both targets above. Use a clean checkout of checked master with Node 24.
   Use no local environment files or deployment key overrides.
   From `apps/math`, verify the branch and commit. Stop on any failure.

```sh
test "$(git branch --show-current)" = master &&
test -z "$(git status --porcelain)" &&
git merge-base --is-ancestor 472fd719 HEAD &&
git rev-parse HEAD
```

Set these nonsecret variables in the operator shell. Use the confirmed values.

| Name | Required value |
|---|---|
| `CONVEX_DEPLOYMENT` | `prod:` followed by the production deployment name |
| `NEXT_PUBLIC_CONVEX_URL` | Exact HTTPS origin of that deployment on `convex.cloud`, without a trailing slash |
| `NEXT_PUBLIC_SITE_URL` | HTTPS origin of the custom domain, without a trailing slash |
| `MATH_CLOUDFLARE_ZONE` | Verified zone name, without a scheme |

The build binds `CONVEX_URL` and `NEXT_PUBLIC_CONVEX_URL` to the same origin. It also binds `NEXT_PUBLIC_SITE_URL`.
Leave `OPENROUTER_API_KEY`, `OPENROUTER_MODEL_STUDENT_TUTOR` and `IM3_SEED_DEMO` unset.

## Build and deploy

Run the following commands from `apps/math`. Stop on any failure.
Keep the same checkout, shell variables and build through the release.

```sh
MATH_RELEASE=1 npm run build &&
node scripts/pilot/release.ts
```

Record the checked commit and the React Server Components (RSC) marker result.
The offline check verifies the generated Worker, browser URL and both D13 markers in the same server chunk.
With the local login, [Convex deploy](https://docs.convex.dev/cli/reference/deploy) uses the project's default production deployment.
The build checks the configured name. The next command checks the actual default with [Convex dashboard](https://docs.convex.dev/cli/reference/dashboard).
Run the entire block. Stop if the lookup fails or the addresses differ.
If Convex asks to switch to a different deployment, decline and stop.

```sh
node scripts/pilot/release.ts &&
default_dashboard=$(npx convex dashboard --prod --no-open) &&
test "$default_dashboard" = "https://dashboard.convex.dev/d/${CONVEX_DEPLOYMENT#prod:}" &&
npx convex deploy
```

Confirm the deployment name in the result. Keep `IM3_SEED_DEMO` unset.
Run the curriculum seed once. Use the same checked name for each operation.

```sh
node scripts/pilot/release.ts &&
npx convex run --deployment "${CONVEX_DEPLOYMENT#prod:}" seed:seedAll '{}' &&
npx convex run --deployment "${CONVEX_DEPLOYMENT#prod:}" public:getCurriculum '{"courseKey":"im1"}' &&
npx convex run --deployment "${CONVEX_DEPLOYMENT#prod:}" public:getCurriculum '{"courseKey":"im2"}' &&
npx convex run --deployment "${CONVEX_DEPLOYMENT#prod:}" public:getCurriculum '{"courseKey":"im3"}' &&
npx convex run --deployment "${CONVEX_DEPLOYMENT#prod:}" public:getCurriculum '{"courseKey":"precalc"}'
```

Review the seed results. Check that the seed skipped demo accounts and sample progress.
Confirm 93 Integrated Math 1 lessons, 96 Integrated Math 2 lessons, 52 Integrated Math 3 lessons and 58 AP Precalculus topics.
Check each course separately. Exclude custom class assignments from the counts.
Check for unsuccessful lesson, standard and policy results even if the command succeeds.
Keep the 87 unsupported Integrated Math 3 activity links out of mastery. Check practice by topic separately.
If this deployment already holds AP answers without course keys, check the older records before relying on the history.
The history can miss an unmarked answer outside the last 100 submissions.
Preserve existing student work on subsequent releases. Record the schema changes and recovery procedure before an update.

### Create the first teacher

Use the empty school database only. Set `MATH_SCHOOL_NAME`, `MATH_TEACHER_USERNAME` and `MATH_TEACHER_PASSWORD` in the Convex dashboard.
Use the approved secret entry method. Run this block once.

```sh
node scripts/pilot/release.ts &&
npx convex run --deployment "${CONVEX_DEPLOYMENT#prod:}" seed:createFirstTeacher '{}'
```

Remove all three settings. The operation stops if a school, profile or credential already exists.

### Worker secrets and release

The Worker needs `AUTH_JWT_SECRET` and `CONVEX_DEPLOY_KEY`.
Use the approved secret entry method for the session secret.
For the deployment key, pipe the new production token directly to Wrangler.
Disable shell tracing. Never print, save or log the token. Set each secret only when provisioning or rotating it.

```sh
set -o pipefail
node scripts/pilot/release.ts && npx wrangler secret put AUTH_JWT_SECRET --name integrated-math-3
node scripts/pilot/release.ts && npx convex deployment token create math-worker --deployment "${CONVEX_DEPLOYMENT#prod:}" | npx wrangler secret put CONVEX_DEPLOY_KEY --name integrated-math-3
```

Deploy the checked Worker. Do not override the generated configuration.

```sh
node scripts/pilot/release.ts && npx wrangler deploy --tag "$(git rev-parse --short HEAD)"
```

Verify the domain and both disabled preview settings. Record the version.
Sign in as the first teacher. Open Classes. Use a synthetic student for the first lesson.
Complete a phase of Integrated Math 3 Lesson 1.1. Reload and compare the teacher gradebook.
Record the result. Repeat the checks for each release. Use the same backend and domain for AP Precalculus.

## Class rehearsal

Run the checks separately for `im1`, `im2`, `im3` and `precalc` on the checked release.
Use one network. Record the network route. Each run adds a class and synthetic accounts.
Use a dedicated synthetic teacher with access to the course. Do not use a school roster.

1. Set `PILOT_ORIGIN` to the verified HTTPS origin without a trailing slash. Set `PILOT_COURSE` to the course key.
2. Use a new `PILOT_RUN_ID` of 5 to 10 lowercase letters or digits. Set `PILOT_SIZE` to `1` for the first run. Use `40` for the class run.
3. Supply `PILOT_TEACHER_USERNAME` and `PILOT_TEACHER_PASSWORD` through the approved secret entry method. Do not write the password to a file or log.
4. Check the target, course, run identifier and size. Set `PILOT_LIVE_CONFIRM` to those four values in that order. Separate them with a slash.
5. From `apps/math`, run `node scripts/pilot/classroom.mjs` with Node 24. Record the counts, the 95th percentile save time, errors and provider limits.
6. Check that every student signed in, saved and reloaded. Check the same number of results in the teacher view. Stop on any mismatch.

For IM1 and IM2 the script assigns Lesson 1.1 and checks **Checkpoint results** for the selected class.
For IM3 and AP Precalculus the script checks the restored work and the lesson gradebook.
Use a separate synthetic student to check a correction. In **Checkpoint results**, select the student and **Export this module**.
Open the private report from the teacher dashboard. In **Student progress**, review the matching course.
Check the dates of the first answer, the guided answers and the correction. A correction alone does not establish mastery.

## Failure procedure

Follow D13 in [the deployment specification](../prod-deploy-pipeline_20261114/spec.md).
Restore only a verified fixed version. If no safe version exists, disable the custom-domain route.
Keep `workers.dev` and previews off. Report the failure to the project manager.
