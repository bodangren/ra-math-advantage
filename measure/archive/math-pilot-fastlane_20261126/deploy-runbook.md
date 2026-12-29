# Unified Math pilot deployment

Use the Sydney deployment and the private school Worker. Keep the old IM3 deployment and Worker unchanged.
Only the orchestrator runs the commands. Use the local Convex and Wrangler logins.
Keep credentials out of commands, files and logs.

## Targets

| Item | Selection |
|---|---|
| App | `apps/math` |
| Private Worker | `ra-hsmath-app` |
| Pages project | `ra-hsmath` on branch `master` |
| Existing Convex team and project | [bodangren / integrated-math-3](https://dashboard.convex.dev/t/bodangren/integrated-math-3) |
| Production Convex deployment | [school](https://dashboard.convex.dev/d/reliable-bullfrog-377) in Sydney, `aws-ap-southeast-2` |
| School site | `https://hsmath.reading-advantage.com` |
| DNS alias | `hsmath` CNAME `ra-hsmath.pages.dev` |
| Checked commit and Worker version | [da62dcca8 on Workers Paid](./evidence.md#school-release-on-workers-paid) |

The Worker has no public route. Keep `workers.dev` and preview URLs off.
Use the [Pages service binding](https://developers.cloudflare.com/pages/functions/bindings/#service-bindings) named `MATH`.
The Pages entry accepts only the exact school origin. It forwards the original request.
Keep the main site, wildcard, mail, DNS security settings and nameservers unchanged.

## Before the build

1. Complete the unified app checks in T7.1, T7.2 and T7.4. Keep artificial intelligence tutoring and demo accounts off.
2. Check the Cloudflare account with `npx wrangler whoami`. Verify the Pages project and its assigned address.
3. In the IM3 project, check the `school` reference and its deployment name and region.
   Stop on a mismatch. Do not change the project default. Never use an unqualified production deployment command.
4. Use a clean checkout of checked master with Node 24.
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
| `CONVEX_DEPLOYMENT` | `prod:reliable-bullfrog-377` |
| `NEXT_PUBLIC_CONVEX_URL` | `https://reliable-bullfrog-377.ap-southeast-2.convex.cloud` |
| `NEXT_PUBLIC_SITE_URL` | `https://hsmath.reading-advantage.com` |
| `WRANGLER_WRITE_LOGS` | `false` |

The build binds `CONVEX_URL` and `NEXT_PUBLIC_CONVEX_URL` to the same origin. It also binds `NEXT_PUBLIC_SITE_URL`.
Leave `OPENROUTER_API_KEY`, `OPENROUTER_MODEL_STUDENT_TUTOR` and `IM3_SEED_DEMO` unset.

## Protect school records before a deployment, seed or migration

1. Obtain Daniel's approval for the school export. Confirm the school deployment in the target table. The default production deployment is a different database.
2. Schedule the update outside class hours. Stop submissions until the data checks pass. An older IM3 worksheet can reject saves between the backend update and the lesson seed.
3. Use a new private directory on an encrypted volume outside this repository. Set `BACKUP_DIR` to that directory. Disable shell tracing. From `apps/math`, export the named school database once. Use the installed Convex command line interface (CLI).

```sh
umask 077
CONVEX_CLI="$PWD/../../node_modules/.bin/convex"
test -x "$CONVEX_CLI" &&
test -z "$CONVEX_DEPLOY_KEY$CONVEX_SELF_HOSTED_URL$CONVEX_SELF_HOSTED_ADMIN_KEY" &&
test "$CONVEX_DEPLOYMENT" = prod:reliable-bullfrog-377 &&
test "$("$CONVEX_CLI" dashboard --deployment bodangren:integrated-math-3:school --no-open)" = https://dashboard.convex.dev/d/reliable-bullfrog-377 &&
test -d "$BACKUP_DIR" && test ! -e "$BACKUP_DIR/school.zip" &&
"$CONVEX_CLI" export --deployment reliable-bullfrog-377 --include-file-storage --path "$BACKUP_DIR/school.zip"
```

4. Start an empty local Convex instance with a separate database and storage directory. Bind only to loopback. Use separate ports from the development app. Set `RESTORE_PORT` to the port of the empty instance. Verify the instance name and address before import.
5. In a separate shell, select only that local instance. Set `CONVEX_SELF_HOSTED_URL` and provide `CONVEX_SELF_HOSTED_ADMIN_KEY` in memory. Clear any deployment name or deploy key. Set `CONVEX_CLI` to the same absolute path. Copy only `apps/math/package.json` to the empty working directory. Change to that directory. Check that no project environment files are present.

```sh
test -z "$CONVEX_DEPLOYMENT$CONVEX_DEPLOY_KEY" &&
test -n "$CONVEX_SELF_HOSTED_ADMIN_KEY" &&
test -n "$RESTORE_PORT" &&
test "$CONVEX_SELF_HOSTED_URL" = "http://127.0.0.1:$RESTORE_PORT" &&
"$CONVEX_CLI" import "$BACKUP_DIR/school.zip" &&
"$CONVEX_CLI" export --include-file-storage --path "$BACKUP_DIR/restored.zip"
```

6. Compare the table names, counts and documents by ID in both archives. Compare the stored files. Check profiles, accounts, classes, enrollments, submissions, progress and skill answers. Record counts and elapsed time only. Stop on any unexplained difference.
7. Stop the isolated instance. Remove the temporary database and comparison export. Keep the verified source backup under school access controls until rollback is no longer necessary. Keep credentials, records and backups out of Git and logs.
8. After the release, check class access, lesson assignments, previous answers and progress before reopening the site. Repeat the seed check. A second run must keep the same records.

### If recovery is necessary

Keep submissions closed. A Worker rollback does not restore the database. Preserve any work after the snapshot separately. Restore the snapshot to an isolated instance first. Compare the changes and plan how to recover later submissions. Obtain separate authorization for any production restore. A replacement can erase work saved after the snapshot. Verify the named school deployment again before recovery. Recheck records and class access before the school resumes work.

## Build and deploy

Run the following commands from `apps/math`. Stop on any failure.
Keep the same checkout, shell variables and build through the release.

```sh
MATH_RELEASE=1 npm run build &&
npm run typecheck &&
node scripts/pilot/release.ts
```

Record the checked commit and the React Server Components (RSC) marker result.
The offline check verifies the generated Worker, browser URL and both D13 markers in the same server chunk.
The project default is a separate production deployment. With a local login, [Convex deploy](https://docs.convex.dev/cli/reference/deploy) normally selects that default.
Check the school reference first. Use a temporary key for the named deployment only.
The command checks the destination before the upload. It revokes the temporary key on exit.
Stop on any failure. Confirm revocation before continuing. Run this block with shell tracing off.

```sh
(
  set -eu
  set +x
  node scripts/pilot/release.ts
  school_name=${CONVEX_DEPLOYMENT#prod:}
  school_url=$(npx convex dashboard --deployment bodangren:integrated-math-3:school --no-open)
  test "$school_url" = "https://dashboard.convex.dev/d/$school_name"
  key_name="ra-hsmath-release-$(git rev-parse --short HEAD)-$$"
  school_key=$(npx convex deployment token create "$key_name" --deployment "$school_name")
  trap 'npx convex deployment token delete "$key_name" --deployment "$school_name"' EXIT
  test "${school_key%%|*}" = "$CONVEX_DEPLOYMENT"
  test "${school_key#*|}" != "$school_key"
  test -n "${school_key#*|}"
  CONVEX_DEPLOY_KEY="$school_key" npx convex deploy --cmd-url-env-var-name SCHOOL_TARGET --cmd 'test "$SCHOOL_TARGET" = "$NEXT_PUBLIC_CONVEX_URL"'
)
```

Confirm the deployment name in the result. Keep `IM3_SEED_DEMO` unset.
Run `npx convex env list --names-only --deployment reliable-bullfrog-377` on the school deployment.
Stop if the deployment has `IM3_SEED_DEMO` or a tutor setting. The local shell cannot disable a remote setting.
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
Read `integratedWarnings` for IM1 and IM2. Check each listed lesson before students resume work.
Compare the saved Independent questions and their lesson links with the course copy. Keep any edits and saved answers.
For IM3, confirm that all 52 lessons have a published version 2. The course count can include an older lesson.
If Lesson 1.1 has only the 12 phases of the earlier pilot, check the [pilot upgrade](../../tracks/graph-node-practice-program_20260907/plan.md#change-of-28-december-2026) on the isolated restore first.
Confirm that the new lesson has 24 phases. Check that the original submissions and progress still refer to version 1.
Expect 59 ambiguous standard and component matches and 28 with no eligible activity. Investigate any other failure.
Keep these 87 older IM3 links out of mastery. Check practice by topic separately.
If this deployment already holds AP answers without course keys, check the older records before relying on the history.
The history can miss an unmarked answer outside the last 100 submissions.
Preserve existing student work on subsequent releases. Record the schema changes and recovery procedure before an update.

### Create the first teacher

**Sydney already has its [first teacher](./evidence.md#first-synthetic-teacher-on-28-december). Skip this step on subsequent releases.** Use the approved test login in macOS Keychain for the rehearsal.

Use the following procedure only for an empty school database. Choose a synthetic school name and a username that starts with `pilot_`. Set `MATH_SCHOOL_NAME`, `MATH_TEACHER_USERNAME` and `MATH_TEACHER_PASSWORD` on the verified deployment.
Use the approved secret entry method. For command line setup, pass the password through standard input. Keep it out of arguments and logs. Run this block once.

```sh
node scripts/pilot/release.ts &&
npx convex run --deployment "${CONVEX_DEPLOYMENT#prod:}" seed:createFirstTeacher '{}'
```

Remove all three settings even if the command fails. Check the setting names again. The operation stops if a school, profile or credential already exists.

### Worker secrets and release

Deploy the checked private Worker first. Check the upload size with the dry run.
Keep the Pages site disconnected until both secrets are in place.

```sh
node scripts/pilot/release.ts &&
npx wrangler deploy --dry-run &&
npx wrangler deploy --tag "$(git rev-parse --short HEAD)"
```

Confirm that the Worker has no route, public address or preview.
Only on first setup, generate the session secret in memory and bind the school deployment key.
Never log either value. Repeat these steps only for an authorized rotation.

```sh
(
  set -eu
  set +x
  set -o pipefail
  export WRANGLER_WRITE_LOGS=false
  node scripts/pilot/release.ts
  session_secret=$(node -e 'process.stdout.write(require("node:crypto").randomBytes(48).toString("base64url"))')
  test "${#session_secret}" -eq 64
  printf '%s' "$session_secret" | npx wrangler secret put AUTH_JWT_SECRET --name ra-hsmath-app
  unset session_secret
  school_name=${CONVEX_DEPLOYMENT#prod:}
  worker_key=$(npx convex deployment token create ra-hsmath-worker --deployment "$school_name")
  trap 'npx convex deployment token delete ra-hsmath-worker --deployment "$school_name"' EXIT
  test "${worker_key%%|*}" = "$CONVEX_DEPLOYMENT"
  test "${worker_key#*|}" != "$worker_key"
  test -n "${worker_key#*|}"
  printf '%s' "$worker_key" | npx wrangler secret put CONVEX_DEPLOY_KEY --name ra-hsmath-app
  trap - EXIT
  unset worker_key
)
```

Use a separate folder for Pages. This prevents Wrangler from reading the app build configuration in the parent folder. Stop if the project or service differs.
Verify the binding and the 404 response at the default and preview addresses.

```sh
(
  set -eu
  node scripts/pilot/release.ts
  pages_dir=$(mktemp -d)
  commit=$(git rev-parse HEAD)
  wrangler="$PWD/../../node_modules/.bin/wrangler"
  cp -R cloudflare-pages/public cloudflare-pages/wrangler.json "$pages_dir/"
  cd "$pages_dir"
  "$wrangler" pages deploy --project-name ra-hsmath --branch master --commit-hash "$commit"
)
```

The school alias is active. Skip DNS setup on subsequent releases.
For initial setup, confirm that [Pages lists the custom hostname](https://developers.cloudflare.com/pages/configuration/custom-domains/#add-a-custom-subdomain) before adding the alias.
At the existing DNS provider, add only the `hsmath` alias in the table above. Stop if an explicit record conflicts.
Check for an active certificate and the school sign-in page. Record both deployment identifiers.
Sign in as the first teacher. Open Classes. Use a synthetic student for the first lesson.
Complete a phase of Integrated Math 3 Lesson 1.1. Reload and compare the teacher gradebook.
Record the result. Repeat the checks for each release. Use the same backend and domain for AP Precalculus.

## Class rehearsal

Run the checks separately for `im1`, `im2`, `im3` and `precalc` on the checked release.
Use one network. Record the network route. Each run adds a class and synthetic accounts.
Use a dedicated synthetic teacher with access to the course. Do not use a school roster.

Check the [Worker CPU limit](https://developers.cloudflare.com/workers/platform/limits/#cpu-time) for the deployed version. If the account plan changes, deploy a new version. A Pages HTTP 500 response can hide a Worker resource limit. Check the Worker outcome before you interpret the limit count. Record aggregate counts only.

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

Follow D13 in [the deployment specification](../../tracks/prod-deploy-pipeline_20261114/spec.md).
Restore only a verified fixed version. If no safe version exists, remove only the new school alias before disconnecting the Pages domain. Confirm that the existing wildcard still works.
Keep `workers.dev` and previews off. Report the failure to the project manager.
