# Business Math first release

Claude Code runs the operator steps once. Daniel runs step 4 only if setup is incomplete. Use a private interactive Bash terminal with shell tracing and session recording off. Stop on any failed command or different result. Keep students out until step 6 passes. Do not use the old GitHub workflow.

**Retry on 30 December.** Commit `8759c9f2a` is already on master and on Convex. The old publication hit the one-second limit four times. Each failure rolled back. The Worker is off. Keep it off. Use the reviewed correction for one further Convex deployment. Do not retry the old mutation.

## 1. Verify the target and backup

Confirm the approved local master commit and the Cloudflare account `0f8cef508e69d2446315a1c80042da20`. In Workers & Pages, open **bus-math-v2 → Settings → Domains & Routes**. Confirm that workers.dev and previews are off and that no custom route exists. Copy the account subdomain. Stop if the full address does not match the disabled domain.

```bash
set -eo pipefail
set +x
unset PYTHONOPTIMIZE
BACKUP="$HOME/Backups/bus-math-v2/live-2026-12-30-2031-release.zip"
unzip -tq "$BACKUP"
printf 'Account subdomain only: '
read -r SUB
[[ "$SUB" =~ ^[a-z0-9-]+$ ]]
SITE="https://bus-math-v2.$SUB.workers.dev"
printf '%s\n' "$SITE"
```

Expect no archive errors. Confirm a write freeze on `quiet-swan-141` since this verified backup. The 20:31 backup contains 89 lessons, 89 versions at version 1, 460 phases, 980 sections, 24 activities, three demo profiles and two progress rows. It has no classes or submissions. If Daniel completed setup, expect one more school and teacher and three inactive demos. Skip step 4 in that case. If any data changed, stop. Take and verify a fresh full backup with storage. Set `BACKUP` to that path and repeat the archive check. Record its counts. Freeze writes, including setup, through step 3. Check the [settings](./plan.md#business-math-release-settings).

## 2. Build and check before the push

Start at the repository root. Stop if the workspace has unrelated changes. Keep the values of `ROOT`, `D`, `B`, `T`, `C`, `BACKUP`, `TAG` and `SITE` for recovery if the shell exits. Build only the approved commit with the installed lockfile dependencies. Omit local settings and the developer pages.

```bash
ROOT=$(git rev-parse --show-toplevel)
cd "$ROOT"
test "$(git branch --show-current)" = master
test -z "$(git status --porcelain)"
git fetch origin
git merge-base --is-ancestor origin/master HEAD
git merge-base --is-ancestor 8759c9f2a HEAD
TAG=$(git rev-parse --short HEAD)
B=apps/bus-math-v2
(cd "$B" && npm run typecheck && CI=true npm test -- --maxWorkers 2 --testTimeout 60000)
D=$(mktemp -d /private/tmp/bm-launch.XXXXXXXX)
git archive HEAD "$B" package.json package-lock.json tsconfig.json |
  tar -x -C "$D" --exclude="$B/app/dev" --exclude="$B/app/(dev)" --exclude="$B/app/api/dev" -f -
for x in packages node_modules; do ln -s "$ROOT/$x" "$D/$x"; done
mkdir -p "$D/$B/node_modules"
for x in "$ROOT/$B/node_modules/"* "$ROOT/node_modules/typescript"; do
  if test -d "$x"; then ln -s "$x" "$D/$B/node_modules/"; fi
done
printf 'Build directory %s\n' "$D"
cd "$D/$B"
C=../../node_modules/.bin/convex
W=../../node_modules/.bin/wrangler
T=quiet-swan-141
unset CONVEX_DEPLOY_KEY CONVEX_DEPLOYMENT_TOKEN CONVEX_SELF_HOSTED_URL CONVEX_SELF_HOSTED_ADMIN_KEY CONVEX_URL OPENAI_API_KEY OPENROUTER_API_KEY
export CONVEX_DEPLOYMENT="prod:$T"
export NEXT_PUBLIC_CONVEX_URL="https://$T.convex.cloud"
test ! -d app/dev
test ! -d 'app/(dev)'
test ! -d app/api/dev
CI=true WRANGLER_SEND_METRICS=false npm run build
python3 - <<'PY'
import json, pathlib, re
root = pathlib.Path('dist')
cfg = json.loads((root/'server/wrangler.json').read_text())
assert cfg['name']=='bus-math-v2' and cfg['workers_dev'] and not cfg['preview_urls']
assert cfg['vars']['NEXT_PUBLIC_CONVEX_URL']=='https://quiet-swan-141.convex.cloud'
assert cfg['vars']['BM2_WORKBOOK_PROVIDER']=='openrouter'
assert cfg['vars']['OPENROUTER_MODEL_SPREADSHEET_EVAL']=='~openai/gpt-luna-latest'
chunks = [p.read_text() for p in (root/'server').rglob('*.js') if 'ssr' not in p.parts]
matches = [s for s in chunks if 'Attempted to call a temporary Client Reference' in s]
assert len(matches)==1 and all(x in matches[0] for x in ['Cannot handle action key','Cannot transport a detached buffer'])
passwords = re.findall(r'password: "([^"]+)"',pathlib.Path('convex/seed.ts').read_text())
passwords += re.findall(r'password: .*?\?\? "([^"]+)"',pathlib.Path('app/api/users/ensure-demo/route.ts').read_text())
assert passwords
for path in (root/'client').rglob('*'):
    if not path.is_file(): continue
    s = path.read_bytes().decode('utf8','ignore').replace('new URL(e,`http://localhost`)','')
    assert not any(x in s for x in passwords), path
    assert not re.search(r'(?i)AUTH_JWT_SECRET|CONVEX_DEPLOY_KEY|OPENAI_API_KEY|OPENROUTER_API_KEY|BM2_TEACHER_PASSWORD|sk-[\w-]{24,}|prod:[\w-]+\||BEGIN (?:RSA )?PRIVATE KEY|://(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])|/(?:dev/|blueprint-qa|api/dev/|api/test|__test|e2e/)',s), path
print('D13 and client checks passed')
PY
"$W" deploy --dry-run --config dist/server/wrangler.json --tag "$TAG"
```

Expect both markers in one server chunk, the check message and a dry run with no upload. Check the compressed size against the account limit. The exception above is the framework's relative path parser. Stop for any other local URL.

## 3. Push once and update Convex once

Use the signed-in operator account. Check the production project and the settings before the push. Stop if the remote cannot fast-forward to the approved commit or if the target differs.

```bash
"$W" whoami
"$C" login status
test "$("$C" dashboard --prod --no-open)" = "https://dashboard.convex.dev/d/$T"
"$C" env list --names-only --deployment "$T"
```

Check the account ID and absence of setup variables. Confirm that rotation of the two March secrets is authorized before proceeding. Refuse any target change. Stop unless both sign-ins and the exact production target passed.

```bash
git -C "$ROOT" push origin "$(git -C "$ROOT" rev-parse "$TAG"):refs/heads/master"
"$C" deploy --typecheck enable --codegen disable
```

Expect a successful deployment to `quiet-swan-141`. Stop on a type, schema or index error. In a second private terminal, open the printed build directory under `apps/bus-math-v2`. Start this timing check. Wait for the log stream to start.

```bash
../../node_modules/.bin/convex logs --deployment quiet-swan-141 --jsonl | python3 -u -c '
import json,sys
for line in sys.stdin:
    e=json.loads(line)
    if e.get("kind")=="Completion" and e.get("identifier")=="seed:publishUnit":
        print(round(1000*e["userExecutionTime"],1),"ms",e["usageStats"]["databaseWriteDocuments"],"writes","FAIL" if e.get("error") else "OK")
'
```

Run this command once in the first terminal.

```bash
"$C" run seed:publishCurriculum --deployment "$T"
```

Expect `status: "seeded"`, `lessonCount: 101`, `instructionalUnitCount: 8`, `capstoneLessonCount: 13` and 101 distinct lesson IDs. Check **Data** in Convex. Expect 101 lessons, 190 versions, 968 phases, 1,800 sections and 246 activities. Check the two original progress rows.

Expect nine `OK` lines. Stop the log stream with Ctrl+C. Each line gives JavaScript time for one mutation. The local target is 100 ms or less. The hosted limit is 1,000 ms per mutation. The action also waits for all nine transactions. Do not apply this limit to its elapsed time. Stop for missing results, a timeout, a different count or an error.

If publication stops between units, keep the committed units. Check that the action stopped. Restart the timing check and repeat only the publication command on the same commit. Completed units must report zero writes. Do not redeploy, restore or run concurrent copies. Stop for any protected content conflict. Never run the demo seed. Do not add `--push` to a run command.

## 4. Daniel only

Enter the school name, teacher username and new teacher password at the three hidden prompts. Use a non-demo username. Use 8–255 characters with a letter and a number. Avoid outer spaces. Never put a value in a command, chat, file or log. Use the whole block. Python disables terminal echo before each prompt. It stops if hidden input is unavailable. A bare Convex prompt can show input while you type.

```bash
(
  set +x
  trap 'for name in BM2_TEACHER_PASSWORD BM2_TEACHER_USERNAME BM2_SCHOOL_NAME; do "$C" env remove "$name" --deployment "$T" || echo "Check removal of $name"; done' EXIT
  for name in BM2_SCHOOL_NAME BM2_TEACHER_USERNAME BM2_TEACHER_PASSWORD; do
    python3 -W error -c '
import getpass,sys
value=getpass.getpass(sys.argv[1]+": ")
if not value.strip(): sys.exit(1)
sys.stdout.write(value)
' "$name" | "$C" env set "$name" --deployment "$T"
  done
  "$C" run seed:createFirstTeacher --deployment "$T"
)
"$C" env list --names-only --deployment "$T"
```

Expect one successful setup with a null result. Check that all three temporary names are absent. If setup fails, inspect account state first. Do not delete accounts or repeat a successful setup.

## 5. Enable the Worker

Run the complete pipeline together to rotate both March secrets during the single upload. Never run the key command alone. The signing secret is generated in memory. Keep tracing off. Do not run a separate secret upload.

```bash
"$C" deployment token create "bm-$TAG" --deployment "$T" | python3 -c '
import json,secrets,sys
k=sys.stdin.read().strip()
assert k.startswith("prod:quiet-swan-141|")
print(json.dumps(dict(CONVEX_DEPLOY_KEY=k,AUTH_JWT_SECRET=secrets.token_urlsafe(48))))
' | "$W" deploy --config dist/server/wrangler.json --tag "$TAG" --secrets-file /dev/stdin
```

Expect the exact `$SITE` from step 1. The generated configuration enables workers.dev and disables previews. Stop on a different URL or a deployment error. Do not restore an older Worker.

## 6. Smoke test before class

```bash
SITE="$SITE" node --input-type=module <<'JS'
async function smoke(path, marker) {
  for (let n=0; n<3; n++) {
    try {
      const r=await fetch(process.env.SITE+path,{redirect:"manual",signal:AbortSignal.timeout(10000)})
      if (r.status===200 && (await r.text()).includes(marker)) return console.log(path,200)
    } catch {}
    if(n<2) await new Promise(resolve=>setTimeout(resolve,5000))
  }
  throw Error(path)
}
await smoke("/","Build business models")
await smoke("/auth/login","Sign in")
JS
curl -sS -o /dev/null -w '%{http_code}\n' -X POST "$SITE/api/users/ensure-demo"
```

Expect 200 on both pages and 403 on demo provisioning. Daniel signs in privately. Use **Bulk Import** to create two synthetic students before the real roster. Keep their account cards private. Use separate browser profiles. Complete Lesson 1.1. Submit the Lesson 1.8 workbook. Check that the teacher sees pending work and can enter a manual grade. Fail the Unit 2 test quiz twice. Open one retest in Lesson 11 from the unit gradebook. Pass it. Check both scores. Reset one student password. Check that only the new password works. Deactivate both test accounts. Stop on any failure. After success revoke the superseded key, check sign-in again and record the commit, Worker version and smoke results. Remove the temporary build.

## Failure and recovery

Keep the site off on any failed check. If the Worker upload started, disable both routes immediately from the temporary folder. Verify the disabled state in Cloudflare. If the command fails, disable both in **Domains & Routes**.

```bash
cd "$D"
printf '%s\n' '{"name":"bus-math-v2","workers_dev":false,"preview_urls":false}' > off.json
"$ROOT/node_modules/.bin/wrangler" triggers deploy --config "$D/off.json"
cd "$D/$B"
```

If the upload failed, revoke the unused key named `bm-$TAG` in Convex after shutdown. If a transaction failed before any data changed, keep the data. If a restore is necessary, confirm the target and the write freeze. Stop if any real work arrived after the backup. Preserve a fresh export and get Daniel's decision first. The following command discards all later writes.

```bash
"$C" import --deployment "$T" --replace-all "$BACKUP"
```

Confirm the replacement only for `quiet-swan-141`. Check all counts against the selected backup. The 20:31 copy has 1,828 original records, both progress rows, no classes or submissions and empty new tables. That copy also returns the original demo credentials. Never use it to replace a later teacher account. It does not restore code or environment settings. Clear setup variables. Keep the Worker off until a corrected release passes review. Remove only the temporary build after verification with `cd "$ROOT" && rm -rf -- "${D:?}"`.
