"""Show the lesson seed's exact mastery status in each approval report."""

import json
from pathlib import Path


CREDIT = (
    Path(__file__).resolve().parents[1]
    / "curriculum/im3/skill-graph/im3-independent-practice-credit.json"
)


def attach_independent_credit(catalog):
    credit = json.loads(CREDIT.read_text())
    for case in catalog["cases"]:
        if not case.get("workedSequence") or not case["modes"].get("independent"):
            continue
        example = int(case["id"].rsplit("-", 1)[1])
        key = f"{catalog['module']}.{case['lesson']}-{example}"
        phase = case["phaseAudit"]["independent"]
        if skill := credit["assigned"].get(key):
            case["skillId"] = skill
            note = "The lesson seed links this Independent phase to the prerelease skill shown above."
        elif key in credit["withdrawn"]:
            note = "Exact mastery credit is open. This phase previously used a broader skill."
        else:
            note = "Exact mastery credit is open for this Independent phase."
        phase["finding"] += f" {note}"
