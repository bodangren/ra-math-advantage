"""Build an IM3 module approval catalog from a local seed capture."""

import argparse
import json
import re
from pathlib import Path

from independent_credit import attach_independent_credit

MODES = {
    "worked_example": "worked",
    "guided_practice": "guided",
    "independent_practice": "independent",
}
MODULE_TITLES = {
    2: "Polynomials and Polynomial Functions",
    3: "Polynomial Equations",
    4: "Inverses and Radical Functions",
    5: "Exponential Functions",
    6: "Logarithmic Functions",
    7: "Rational Functions",
    8: "Inferential Statistics",
    9: "Trigonometric Functions",
}
SCORES_DIR = (
    Path(__file__).resolve().parents[3]
    / "measure/tracks/graph-node-practice-program_20260907"
)
PHASE_TITLE = re.compile(r"(?:Worked|Guided|Independent) Example (\d+)$")
MODALITY_NAMES = {"worked": "Worked", "guided": "Guided", "independent": "Independent"}


def read(path):
    return json.loads(path.read_text())


def index_phases(lesson, expected):
    indexed = {}
    for phase in lesson["phases"]:
        mode = MODES[phase["phaseType"]]
        match = PHASE_TITLE.fullmatch(phase["title"])
        if not match or not phase["title"].startswith(MODALITY_NAMES[mode] + " "):
            raise ValueError(f"Unrecognized example phase: {phase['title']}")
        key = (int(match[1]), mode)
        if key in indexed or key[0] not in expected:
            raise ValueError(f"Unexpected or duplicate example phase: {phase['title']}")
        indexed[key] = phase
    missing_worked = expected - {number for number, mode in indexed if mode == "worked"}
    if missing_worked:
        raise ValueError(f"{lesson['title']} is missing Worked examples: {sorted(missing_worked)}")
    return indexed


def phase_variants(case_id, mode, phase):
    variants = []
    for index, section in enumerate(phase["sections"], 1):
        variant_id = f"{case_id}-{mode}-section-{index}"
        if markdown := section.get("markdown"):
            variants.append({"id": variant_id, "label": "Lesson explanation", "markdown": markdown})
        if activity := section.get("activity"):
            variants.append({
                "id": activity.get("stableActivityId") or variant_id,
                "label": phase["title"],
                "componentKey": activity["componentKey"],
                "props": activity["props"],
            })
    if not variants:
        raise ValueError(f"Captured phase has no preview: {case_id} {mode}")
    return variants


def block_phase(case, mode, status, detail):
    case["modes"][mode] = [{
        "id": f"{case['id']}-{mode}-blocked",
        "label": "Preview unavailable",
        "blockReason": detail,
    }]
    case["phaseAudit"][mode] = {"status": status, "finding": detail}


def build(lessons, evidence, revision, module_number):
    if len(lessons) != len(evidence) or [item["lesson"] for item in evidence] != list(range(1, len(evidence) + 1)):
        raise ValueError(f"The seed capture must contain every Module {module_number} lesson in order.")
    lesson_entries = []
    cases = []
    for lesson, source in zip(lessons, evidence, strict=True):
        lesson_number = source["lesson"]
        lesson_entries.append({"number": lesson_number, "title": lesson["title"]})
        expected = {example["number"] for example in source["examples"]}
        indexed = index_phases(lesson, expected)
        revised = lesson["version"] >= 2
        if revised and indexed.keys() != {(number, mode) for number in expected for mode in MODES.values()}:
            raise ValueError(f"The revised Lesson {module_number}-{lesson_number} needs all {3 * len(expected)} example phases.")

        for example in source["examples"]:
            number = example["number"]
            case_id = f"lesson-{module_number}-{lesson_number}-example-{number}"
            unavailable = example.get("sourceUnavailable", False)
            analog = revised and example.get("worksheetAnalog", False)
            pages = example["printedPages"]
            page_label = "pp." if "–" in pages else "p."
            textbook = f"Reveal IM3, printed {page_label} {pages}, Example {number}"
            if unavailable:
                textbook = f"Reveal IM3, printed p. {pages}, online reference for Example {number}"
            worksheet = f"Int3_{module_number:02}{lesson_number:02}_practice.docx"
            if items := example.get("worksheetExercises"):
                worksheet += f", exercises {items}"
            case = {
                "id": case_id,
                "lesson": lesson_number,
                "title": (
                    f"Worked {number} · Worksheet analog" if analog else
                    f"Worked {number} · Online source unavailable" if unavailable else
                    f"Worked {number} · {example['objective']}"
                ),
                "source": textbook,
                "workedSequence": True,
                "modes": {},
                "phaseAudit": {"objective": example["objective"], "sources": [textbook, worksheet]},
            }
            if standard := example.get("commonCore"):
                case["phaseAudit"]["sources"].append(standard)
            if objective := example.get("moduleObjective"):
                case["phaseAudit"]["sources"].append(f"Textbook module objective {objective}")
            if graph_example := example.get("graphExampleId"):
                case["phaseAudit"]["sources"].append(f"Staged graph example {graph_example}")
            if skill_id := example.get("skillId"):
                case["skillId"] = skill_id
            if revised:
                case["reviewRevision"] = f"lesson-{module_number}-{lesson_number}-v{lesson['version']}"
            for mode in MODES.values():
                phase = indexed.get((number, mode))
                if unavailable and mode == "worked" and not analog:
                    substitute = any(
                        "rectangular sign" in section.get("markdown", "").lower()
                        for section in (phase["sections"] if phase else [])
                    )
                    detail = "The printed page points to an online example. The online example is unavailable."
                    if substitute:
                        detail += " The seed uses a local substitute about a rectangular sign."
                    block_phase(case, mode, "missing", detail)
                elif not revised and mode == "worked" and example.get("legacyWorkedBlock"):
                    block_phase(case, mode, "fails", example["legacyWorkedBlock"])
                elif phase is None:
                    case["modes"][mode] = []
                    case["phaseAudit"][mode] = {
                        "status": "missing",
                        "finding": f"The published seed has no attached {MODALITY_NAMES[mode]} phase for this example.",
                    }
                else:
                    case["modes"][mode] = phase_variants(case_id, mode, phase)
                    case["phaseAudit"][mode] = {
                        "status": "revised" if revised else "partial",
                        "finding": (
                            "The online original is unavailable. Review this phase against the Word worksheet analog."
                            if analog else "Review the revised phase against the printed example and worksheet."
                            if revised else
                            "This is the published seed preview. Source and phase verification are pending."
                        ),
                    }
                    if graph_note := example.get("graphNote"):
                        case["phaseAudit"][mode]["finding"] += f" {graph_note}"
            cases.append(case)
    return {
        "module": module_number,
        "title": MODULE_TITLES[module_number],
        "revision": revision,
        "lessons": lesson_entries,
        "cases": cases,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seeds", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--module", type=int, choices=MODULE_TITLES, default=2)
    parser.add_argument("--revision")
    args = parser.parse_args()
    module_number = args.module
    evidence = Path(__file__).with_name(f"module-{module_number}-source-examples.json")
    revision = args.revision or f"module-{module_number}-source-audit-v1"
    catalog = build(read(args.seeds), read(evidence), revision, module_number)
    for lesson in catalog["lessons"]:
        lesson_number = lesson["number"]
        path = SCORES_DIR / f"im3-lesson-{module_number}-{lesson_number}-rubric-scores.json"
        if not path.is_file():
            continue
        revised = {
            case["id"]: case
            for case in catalog["cases"]
            if case["lesson"] == lesson_number and case.get("reviewRevision")
        }
        scores = read(path)
        if revised and set(revised) != set(scores):
            raise ValueError(f"A revised Lesson {module_number}-{lesson_number} case must have a rubric score.")
        for case_id, case in revised.items():
            if set(scores[case_id]) != set(MODES.values()):
                raise ValueError(f"A revised phase needs a rubric score: {case_id}.")
            case["rubricScores"] = scores[case_id]
    attach_independent_credit(catalog)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
