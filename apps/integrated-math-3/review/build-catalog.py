"""Build the IM3 Module 1 report from a clean seed capture and the item audit."""

import argparse
import json
import re
import subprocess
from pathlib import Path

APP = Path(__file__).resolve().parents[1]
GRAPH = APP / "curriculum/skill-graph/module-1"
PHASE_AUDIT = (
    APP.parents[1] / "measure/tracks/graph-node-practice-program_20260907/im3-module-1-phase-audit.json"
)
LESSON_12_SCORES = PHASE_AUDIT.with_name("im3-lesson-1-2-rubric-scores.json")
LESSON_13_SCORES = PHASE_AUDIT.with_name("im3-lesson-1-3-rubric-scores.json")
LESSON_14_SCORES = PHASE_AUDIT.with_name("im3-lesson-1-4-rubric-scores.json")
LESSON_15_SCORES = PHASE_AUDIT.with_name("im3-lesson-1-5-rubric-scores.json")
LESSON_16_SCORES = PHASE_AUDIT.with_name("im3-lesson-1-6-rubric-scores.json")
LESSON_17_SCORES = PHASE_AUDIT.with_name("im3-lesson-1-7-rubric-scores.json")
LESSON_18_SCORES = PHASE_AUDIT.with_name("im3-lesson-1-8-rubric-scores.json")
MODES = {
    "worked_example": "worked",
    "guided_practice": "guided",
    "independent_practice": "independent",
}
LESSONS = (
    "Graphing Quadratic Functions",
    "Solving Quadratic Equations by Graphing",
    "Complex Numbers",
    "Solving Quadratic Equations by Factoring",
    "Completing the Square",
    "Using the Quadratic Formula and the Discriminant",
    "Quadratic Inequalities",
    "Systems of Quadratic Equations",
)

def read(path):
    return json.loads(Path(path).read_text())


def empty_modes():
    return {mode: [] for mode in MODES.values()}


def evidence_label(evidence):
    references = []
    for source in evidence:
        path = source.get("file", "")
        locator = source.get("locator", "")
        if locator.startswith("Textbook"):
            label = f"Reveal IM3, {locator.removeprefix('Textbook ')}"
        elif path.endswith(".docx") and "Int3_" in path:
            label = f"{Path(path).name}, {locator}"
        else:
            continue
        if label not in references:
            references.append(label)
    return " · ".join(references[:4])


def finding(record):
    return {
        "text": record.get("notes") or record["rationale"],
        "source": evidence_label(record.get("evidence", [])),
    }


def matches(items, number):
    for group in items.split(","):
        ends = group.strip().split("–")
        if all(part.isdigit() for part in ends) and int(ends[0]) <= number <= int(ends[-1]):
            return True
    return False


def add_variant(example, mode, variant):
    variants = example["modes"][mode]
    if not any(
        all(other.get(field) == variant.get(field) for field in ("componentKey", "props", "markdown"))
        for other in variants
    ):
        variants.append(variant)


def seed_variant(activity, label, variant_id, notes):
    variant = {
        "id": variant_id,
        "label": label,
        "componentKey": activity["componentKey"],
        "props": activity["props"],
    }
    if notes:
        variant["finding"] = finding(notes)
    return variant


def build(seeds, item_review, component_review, ids, revision):
    nodes = {node["id"]: node for node in read(GRAPH / "nodes.json")["nodes"]}
    blueprints = {item["nodeId"]: item for item in read(GRAPH / "blueprints.json")["blueprints"]}
    projected = read(GRAPH / "projection/practice-v1-activity-map.json")["activities"]
    scheduled = json.loads(subprocess.check_output(
        ["node_modules/.bin/tsx", str(APP / "review/quadratic-formula-variants.ts")],
        cwd=APP.parents[1],
        text=True,
    ))
    review_by_lesson = {lesson["lesson"]: lesson for lesson in item_review["lessons"]}
    cases = []
    component_notes = {row["activityId"]: row for row in component_review["rows"]}
    for lesson_number, lesson_title in enumerate(LESSONS, start=1):
        lesson_key = f"1-{lesson_number}"
        lesson = seeds[lesson_key]
        audit = review_by_lesson[lesson_key]
        seed_notes = {row["activityId"]: row for row in audit["activities"]}
        graph_cases = {}
        for skill, node in nodes.items():
            if node["kind"] != "skill" or str(node["metadata"]["lesson"]) != str(lesson_number):
                continue
            blueprint = blueprints.get(skill, {})
            skill_id = ids.get(skill, {}).get("newId") or skill
            related_sources = [
                f"Example {nodes[source]['metadata']['exampleNumber']}"
                for source in blueprint.get("sourceNodeIds", []) if source in nodes
            ]
            standards = ", ".join(
                standard.removeprefix("math.standard.ccss.").upper()
                for standard in blueprint.get("alignmentNodeIds", [])
            )
            relevant = [item for item in audit["practice"] if skill_id in item["skills"]]
            graph_cases[skill] = {
                "id": skill,
                "lesson": lesson_number,
                "title": nodes[skill]["title"],
                "skillId": skill_id,
                "modes": empty_modes(),
                "source": f"Graph skill · {lesson_title}",
                "findings": [
                    {
                        "text": item["notes"],
                        "source": f"Int3_01{lesson_number:02}_practice.docx, exercises {item['items']}",
                    }
                    for item in relevant
                ],
            }
            if standards or related_sources:
                graph_cases[skill]["findings"].append({
                    "text": " · ".join(filter(None, (
                        f"Textbook source: {', '.join(dict.fromkeys(related_sources))}" if related_sources else "",
                        f"Common Core: {standards}" if standards else "",
                    ))),
                })
            if not relevant:
                graph_cases[skill]["findings"].extend(
                    finding(item) for item in audit["worked"] if skill_id in item["skills"]
                )

        unplaced = lesson["unplacedActivities"]
        worked_cases = []
        for phase in lesson["phases"]:
            if phase["phaseType"] != "worked_example":
                continue
            number = int(phase["title"].split()[-1])
            notes = [item for item in audit["worked"] if matches(item["items"], number)]
            markdown = next((
                section["content"]["markdown"]
                for section in phase["sections"] if section["content"].get("markdown")
            ), "")
            heading = re.sub(r"^#+\s*", "", markdown.splitlines()[0] if markdown else "")
            title = re.sub(r"^Example \d+\s*:?\s*", "", heading)
            title = re.sub(r"\$([^$]+)\$", r"\1", title)
            example = {
                "id": f"lesson-{lesson_number}-example-{number}",
                "lesson": lesson_number,
                "title": f"Worked {number} · {title}",
                "source": "Worked sections in the lesson seed",
                "modes": empty_modes(),
                "workedSequence": True,
                "findings": [finding(note) for note in notes],
                "relatedCases": [
                    skill for skill, case in graph_cases.items()
                    if any(case["skillId"] in note["skills"] for note in notes)
                ],
            }
            if not notes:
                example["findings"].append({
                    "text": "The audit did not identify a one-to-one textbook source for this app example.",
                    "source": f"Reveal IM3 and Int3_01{lesson_number:02}_practice.docx, Lesson {lesson_key}",
                })
            has_text = False
            for index, section in enumerate(phase["sections"]):
                text = section["content"].get("markdown")
                if text:
                    example["modes"]["worked"].append({
                        "id": f"lesson-text-{index + 1}" if has_text else "lesson-text",
                        "label": "Lesson explanation",
                        "markdown": text,
                    })
                    has_text = True
                activity = section.get("activity")
                if activity:
                    variant_id = activity.get("stableActivityId") or f"activity-{index + 1}"
                    variant = seed_variant(activity, f"Lesson activity · {activity['componentKey']}", variant_id, seed_notes.get(variant_id))
                    example["modes"]["worked"].append(variant)
                    skill = activity.get("masteryNodeId")
                    if skill in graph_cases:
                        add_variant(graph_cases[skill], "worked", variant)

            worked_cases.append(example)
            for skill in example["relatedCases"]:
                graph_cases[skill].setdefault("relatedCases", []).append(example["id"])

        if lesson_key == "1-7" and not any(
            case["id"] == "lesson-7-example-5" for case in worked_cases
        ):
            worked_cases.append({
                "id": "lesson-7-example-5",
                "lesson": 7,
                "title": "Worked 5 · Model and solve a quadratic inequality in context",
                "source": "Reveal IM3 printed p. 54, Example 5",
                "modes": empty_modes(),
                "workedSequence": True,
                "findings": [],
                "relatedCases": [],
            })

        # Keep authored practice with its lesson example. Graph drafts and
        # unattached seed activities remain separate review evidence.
        if lesson_key in {"1-1", "1-2", "1-3", "1-4", "1-5", "1-6", "1-7", "1-8"}:
            examples_by_number = {number: case for number, case in enumerate(worked_cases, 1)}
            for phase in lesson["phases"]:
                if phase["phaseType"] not in {"guided_practice", "independent_practice"}:
                    continue
                mode = MODES[phase["phaseType"]]
                match = re.fullmatch(r"(?:Guided|Independent) Example (\d+)", phase["title"])
                example = examples_by_number.get(int(match[1])) if match else None
                if not example:
                    continue
                for index, section in enumerate(phase["sections"]):
                    activity = section.get("activity")
                    if not activity or activity.get("componentKey") != "lesson-1-1-practice":
                        continue
                    activity_id = activity.get("stableActivityId") or (
                        f"lesson-{lesson_number}-phase-{phase['phaseNumber']}-section-{index + 1}"
                    )
                    variant = seed_variant(
                        activity,
                        phase["title"],
                        activity_id,
                        seed_notes.get(activity_id),
                    )
                    add_variant(example, mode, variant)
                if example["modes"][mode]:
                    example["reviewRevision"] = f"lesson-{lesson_key}-v2"
                    if lesson_key == "1-1" and any(
                        "### Step 1." in variant.get("markdown", "")
                        for variant in example["modes"]["worked"]
                    ):
                        example["phaseReviewRevisions"] = {"worked": "lesson-1-1-worked-steps"}

        for activity in unplaced:
            skill = activity.get("masteryNodeId")
            activity_id = activity.get("stableActivityId")
            if not activity_id or skill not in graph_cases:
                continue
            kind = activity_id.removeprefix(f"{skill}.").split(":")[0]
            if kind in MODES:
                label = "Unattached seed" if ":" not in activity_id else "Unattached alternate seed"
                variant = seed_variant(activity, label, activity_id, seed_notes.get(activity_id))
                add_variant(graph_cases[skill], MODES[kind], variant)
                if activity["componentKey"] == "quadratic-formula":
                    schedule = scheduled[kind]
                    if schedule[0]["props"] == activity["props"]:
                        variant["previewSeed"] = schedule[0]["previewSeed"]
                    for alternate in schedule:
                        if alternate["props"] != activity["props"]:
                            alternate["finding"] = finding(seed_notes[activity_id])
                            graph_cases[skill]["modes"][MODES[kind]].append(alternate)

        for projection in projected:
            skill = projection["nodeId"]
            if skill not in graph_cases:
                continue
            activity_id = projection["stableActivityId"]
            variant = {
                "id": f"projection:{activity_id}",
                "label": "Graph draft",
                "componentKey": projection["rendererKey"],
                "props": projection["props"],
            }
            if activity_id in component_notes:
                variant["finding"] = finding(component_notes[activity_id])
            add_variant(graph_cases[skill], MODES[projection["mode"]], variant)

        for example in graph_cases.values():
            if not any(example["modes"].values()):
                example["findings"].insert(0, {
                    "text": "Add a practice activity with an exact graph skill binding. The existing lesson source supports the review of the skill.",
                })
        primary = f"math.im3.skill.1.{lesson_number}.graph-quadratic-functions"
        if primary in graph_cases and not any(case.get("reviewRevision") for case in worked_cases):
            cases.append(graph_cases.pop(primary))
        cases.extend(worked_cases)
        cases.extend(graph_cases.values())

    return {
        "module": 1,
        "title": "Quadratic Functions",
        "revision": revision,
        "lessons": [{"number": number, "title": title} for number, title in enumerate(LESSONS, start=1)],
        "cases": cases,
    }


def attach_phase_audit(catalog, audit):
    rows = audit["examples"] + audit["skills"]
    by_id = {row["id"]: row for row in rows}
    expected = {case["id"] for case in catalog["cases"]}
    if len(by_id) != len(rows) or by_id.keys() != expected:
        raise ValueError("The phase audit must have one record for every catalog case.")

    status_values = {"meets", "partial", "fails", "missing"}
    for case in catalog["cases"]:
        row = by_id[case["id"]]
        if not row["objective"].strip() or not row["sources"]:
            raise ValueError(f"{case['id']} needs an objective and source evidence.")
        for mode in MODES.values():
            result = row[mode]
            if result["status"] not in status_values or not result["finding"].strip():
                raise ValueError(f"{case['id']} needs a finding for {mode}.")
            if not case["modes"][mode] and result["status"] != "missing":
                raise ValueError(f"{case['id']} has no preview for {mode}.")
        phase_audit = {key: value for key, value in row.items() if key != "id"}
        if case.get("reviewRevision") == "lesson-1-4-v2":
            case["skillId"] = (
                "math.us-hs.skill.solve-quadratic-equations-with-nonreal-roots-by-factoring"
                if case["id"] == "lesson-4-example-7"
                else "math.us-hs.skill.solve-quadratic-equations-by-factoring"
            )
        if case.get("reviewRevision") == "lesson-1-5-v2":
            example_number = int(case["id"].rsplit("-", 1)[-1])
            skill = {
                1: "solve-quadratic-equations-using-the-square-root-property",
                2: "solve-quadratic-equations-using-the-square-root-property",
                3: "solve-quadratic-equations-using-the-square-root-property",
                4: "find-the-value-of-c-that-completes-the-square-for-a-trinomia",
                5: "solve-quadratic-equations-by-completing-the-square",
                6: "solve-quadratic-equations-using-the-square-root-property",
                7: "solve-quadratic-equations-by-completing-the-square",
                8: "solve-quadratic-equations-with-nonreal-roots-by-completing-the-square",
                9: "connect-completing-the-square-to-vertex-form",
                10: "connect-completing-the-square-to-vertex-form",
                11: "apply-completing-the-square-to-real-world-problems-involving",
            }[example_number]
            case["skillId"] = f"math.us-hs.skill.{skill}"
        if case.get("reviewRevision") == "lesson-1-6-v2":
            example_number = int(case["id"].rsplit("-", 1)[-1])
            skill = {
                1: "use-the-quadratic-formula-to-solve-equations",
                2: "use-the-quadratic-formula-to-solve-equations",
                3: "solve-quadratic-equations-with-nonreal-roots-using-the-quadratic-formula",
                4: "use-the-discriminant-to-determine-the-number-and-type-of-sol",
                5: "use-the-discriminant-to-determine-the-number-and-type-of-sol",
            }[example_number]
            case["skillId"] = f"math.us-hs.skill.{skill}"
        if case.get("reviewRevision") == "lesson-1-7-v2":
            example_number = int(case["id"].rsplit("-", 1)[-1])
            if example_number < 5:
                skill = (
                    "graph-quadratic-inequalities-in-two-variables"
                    if example_number <= 2
                    else "solve-quadratic-inequalities-in-one-variable-by-graphing"
                )
                case["skillId"] = f"math.us-hs.skill.{skill}"
            else:
                case["findings"] = [{
                    "text": "The draft graph has no exact skill for modeling and solving a quadratic inequality algebraically in context.",
                    "source": "Reveal IM3 printed p. 54, Example 5",
                }]
        if case.get("reviewRevision") == "lesson-1-8-v2":
            example_number = int(case["id"].rsplit("-", 1)[-1])
            skill = (
                "solve-systems-involving-a-linear-and-a-quadratic-equation"
                if example_number <= 4
                else "solve-systems-of-two-quadratic-equations"
            )
            case["skillId"] = f"math.us-hs.skill.{skill}"
            if example_number in {3, 7}:
                case["findings"] = [{
                    "text": "The draft graph links this task to a systems skill. The task checks how to find the roots of one equation from the intersections.",
                    "source": "Reveal IM3 printed p. 58, Example 3" if example_number == 3 else
                              "Reveal IM3 printed p. 62, Example 7",
                }]
        if case.get("reviewRevision"):
            for mode in MODES.values():
                if case["modes"][mode]:
                    note = (
                        f"A revised {mode.title()} preview is now attached to this example. "
                        "Review the captured phase against the objective and source evidence."
                    )
                    if case["reviewRevision"] == "lesson-1-4-v2" and mode != "worked":
                        note += (
                            " Feedback and saved grades still need a signed-in check. "
                            "Graph mastery requires an approved skill and activity mapping."
                        )
                    if case["reviewRevision"] == "lesson-1-5-v2":
                        if case["id"] == "lesson-5-example-6":
                            note += (
                                " The print edition points to an online example. "
                                "This preview uses the cube task from Word exercise 31."
                            )
                        if mode != "worked":
                            note += " Graph mastery requires an approved skill and activity mapping."
                    if case["reviewRevision"] in {"lesson-1-6-v2", "lesson-1-7-v2", "lesson-1-8-v2"} and mode != "worked":
                        note += " Graph mastery requires an approved skill and activity mapping."
                    phase_audit[mode] = {
                        "status": "revised",
                        "finding": note,
                    }
        case["phaseAudit"] = phase_audit


def attach_rubric_scores(catalog, scores, lesson, expected_count):
    cases = {
        case["id"]: case
        for case in catalog["cases"]
        if case.get("reviewRevision") == f"lesson-{lesson}-v2"
    }
    if not cases:
        return
    if len(cases) != expected_count or cases.keys() != scores.keys():
        raise ValueError(f"Lesson {lesson} needs one rubric score record per revised example.")
    for case_id, phases in scores.items():
        if phases.keys() != set(MODES.values()):
            raise ValueError(f"{case_id} needs one rubric score per phase.")
        for mode, score in phases.items():
            marks = score["marks"]
            if (
                not cases[case_id]["modes"][mode]
                or len(marks) != 5
                or not set(marks) <= {"P", "F", "U", "—"}
                or "—" in marks[:4]
                or (marks[4] == "—") != (mode == "worked")
                or not score["note"].strip()
                or not isinstance(score["critical"], list)
            ):
                raise ValueError(f"{case_id} needs a valid {mode} rubric score.")
        cases[case_id]["rubricScores"] = phases


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seeds", required=True)
    parser.add_argument("--items", required=True)
    parser.add_argument("--components", required=True)
    parser.add_argument("--ids", required=True)
    parser.add_argument("--phase-audit", type=Path, default=PHASE_AUDIT)
    parser.add_argument("--revision", help="Git revision of the lesson content in the seed capture")
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    revision = args.revision or subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=APP, text=True).strip()
    catalog = build(read(args.seeds), read(args.items), read(args.components), read(args.ids)["entries"], revision)
    attach_phase_audit(catalog, read(args.phase_audit))
    attach_rubric_scores(catalog, read(LESSON_12_SCORES), "1-2", 5)
    attach_rubric_scores(catalog, read(LESSON_13_SCORES), "1-3", 7)
    attach_rubric_scores(catalog, read(LESSON_14_SCORES), "1-4", 7)
    attach_rubric_scores(catalog, read(LESSON_15_SCORES), "1-5", 11)
    attach_rubric_scores(catalog, read(LESSON_16_SCORES), "1-6", 5)
    attach_rubric_scores(catalog, read(LESSON_17_SCORES), "1-7", 5)
    attach_rubric_scores(catalog, read(LESSON_18_SCORES), "1-8", 7)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n")
