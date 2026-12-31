# Business Math preliminary grading test

**Hold for Daniel’s approval.** Keep classroom grading manual. No key is needed to score the [three Unit 1 workbooks](./bm2-grading-sheet.md). Daniel must supply 12 independent scores before he sees any comparison.

## Before a paid test

1. Obtain approval for one run of up to US$1. This covers all nine requests together. Use only synthetic cases. Do not change a Worker or Convex setting.
2. In OpenRouter, configure only Daniel’s new OpenAI key for these models. Use standard pricing. Set **Shared capacity fallback** to **Never use any other provider or key for this key’s models**. Include BYOK (bring your own key) usage in the budget guardrail. Check the limits at both providers. [OpenRouter BYOK guide](https://openrouter.ai/docs/guides/overview/auth/byok)
3. Use a separate OpenRouter key for the test. Enter it only at the hidden prompt in a private terminal. Turn off session recording. Never paste either key into chat, a shell command or a file. Only the OpenRouter key goes to the local process.
4. Run this block once. Enter the scores as one comma-separated line. Add M after a score for missing evidence. The first command checks the marks offline. It must succeed before the key prompt appears.

```sh
cd /Users/daniel.bodanske/Desktop/ra-math-advantage/apps/bus-math-v2
set +x
python3 -W error -c '
import getpass, os, subprocess
cmd = ["node", "--import", "tsx", "scripts/check-workbook-grading.ts"]
marks = input("Paste the 12 scores on one line: ")
env = {"PATH": os.environ["PATH"], "HOME": os.environ["HOME"]}
subprocess.run(cmd + ["--check-scores", "--limit", "3"], input=marks, text=True, env=env, stdout=subprocess.DEVNULL, check=True)
env["BM2_WORKBOOK_PROVIDER"] = "openrouter"
env["OPENROUTER_API_KEY"] = getpass.getpass("OpenRouter key: ")
raise SystemExit(subprocess.run(cmd + ["--live", "--limit", "3", "--budget-cents", "100"], input=marks, text=True, env=env).returncode)
'
```

## Check the result

Expect `complete: true` and nine results. Compare each set of four scores and missing evidence flags with Daniel’s marks. The report lists differences by criterion. It excludes prompts, explanations, identifiers for requests and provider errors. Keep the report private.

The [public catalog](https://openrouter.ai/api/v1/models) supplied these values on 31 December 2026. Prices are US dollars per million tokens. The script reads fresh prices before each run.

| Requested alias | Target at the time of the check | Input | Output | Reserved for each case |
| --- | --- | ---: | ---: | ---: |
| `~openai/gpt-luna-latest` | `openai/gpt-6-luna` | 0.10 | 0.50 | 1 cent |
| `~openai/gpt-terra-latest` | `openai/gpt-6.1-terra` | 1 | 5 | 5 cents |
| `~openai/gpt-sol-latest` | `openai/gpt-6.2-sol` | 2 | 10 | 9 cents |

The script reserves the full run before the first request. These prices require 45 cents. Each reservation includes 16,384 input tokens at the highest applicable input rate, 4,096 output tokens and a possible 5% BYOK fee. The fixed text and schema must fit in 8,192 bytes. The other half allows for message formatting. [Provider price caps](https://openrouter.ai/docs/guides/routing/provider-selection) limit the prompt, completion and request rates.

Check `usage.byok` on every result. It reflects `usage.is_byok`. Compare `upstreamUsd` with the OpenAI account and `openRouterUsd` with the OpenRouter account. These fields use `cost_details.upstream_inference_cost` and `cost`. The flag alone cannot identify the key or confirm which credits paid. [Usage accounting](https://openrouter.ai/docs/cookbook/administration/usage-accounting)

Stop if the process fails or the report is incomplete. A timeout, missing billing fields, a different model, an invalid response or an unexpected charge stops further requests. A failed request can cost money even if usage is unavailable. Check both accounts. Do not start another run without a new decision.

## Classroom limits

The benchmark uses the same `spreadsheetEval` provider as the classroom. The app requires [strict structured output](https://openrouter.ai/docs/guides/features/structured-outputs) and validates the rubric, points and cell references. [Reasoning tokens](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) consume part of the 4,096 output tokens. The request can reach the 15-second deadline or run out of output before it returns a full grade. Only a single normal completion qualifies. No automatic retry, redirect or alternate provider is permitted for a workbook proposal.

The server saves the workbook first. A failure leaves it pending for manual grading. In AI mode the teacher sees **No preliminary grade is available.** Checking for a saved grade is free. A retry can cost money. The wait period is 30 seconds from the request. After a failed retry the teacher can enter a grade or try later. Manual mode hides these controls. The teacher must approve or override every proposal. Grade the live defense manually.

## Feature settings for the next version

Every model feature needs the server secret `OPENROUTER_API_KEY`. A key and spreadsheet model alone enable none of them. Leave all roles unset for the manual release. Do not add a key to the current live Worker. The older version has no separate switch for legacy feedback.

| Feature | Additional settings |
| --- | --- |
| Business Math preliminary grade and teacher retry | `BM2_WORKBOOK_PROVIDER=openrouter` and `OPENROUTER_MODEL_SPREADSHEET_EVAL` with one approved alias |
| Legacy spreadsheet feedback | `BM2_SPREADSHEET_AI_FEEDBACK=true` and `OPENROUTER_MODEL_SPREADSHEET_EVAL` |
| Lesson chat in either app | `OPENROUTER_MODEL_STUDENT_TUTOR` in that app |
| Business Math teacher error summary | `OPENROUTER_MODEL_ACCOUNTING_EVAL` |

The reserved math evaluation setting has no caller. Classroom use needs a separate decision on privacy, model, spending and quality. Update Convex before enabling proposals. Each new proposal stores the served model on the existing workbook attempt. Earlier proposals can omit the field. The separate home page change also waits for the next Convex version.
