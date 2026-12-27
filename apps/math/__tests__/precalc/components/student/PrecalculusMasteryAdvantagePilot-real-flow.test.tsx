import { expect, it, vi } from "vitest";

vi.mock("@/curriculum/precalc/skill-graph/nodes.json", async (importOriginal) => {
  const source = await importOriginal<{ default: { nodes: Array<Record<string, unknown>> } }>();
  return {
    default: {
      ...source.default,
      nodes: source.default.nodes.map((node) =>
        node.id === "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs"
          ? { ...node, kind: "skill", reviewStatus: "approved" }
          : node,
      ),
    },
  };
});
vi.mock("@/curriculum/precalc/skill-graph/blueprints.json", async (importOriginal) => {
  const source = await importOriginal<{
    default: { blueprints: Array<Record<string, unknown>> };
  }>();
  return {
    default: {
      ...source.default,
      blueprints: source.default.blueprints.map((blueprint) =>
        blueprint.nodeId ===
        "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs"
          ? { ...blueprint, reviewStatus: "approved" }
          : blueprint,
      ),
    },
  };
});
import { confirmTopic11, topic11Db } from "../../convex/topic11Db";
const NODE = "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs";
const GUIDED = `${NODE}.guided_practice`;
const INDEPENDENT = `${NODE}.independent_practice`;
async function handler() {
  const activitiesModule = await import("@/convex/precalc/activities");
  return (activitiesModule.createServerOwnedSubmission as any)._handler as (
    ctx: any,
    args: any,
  ) => Promise<any>;
}

async function evidenceHandler() {
  const loadedModule = await import("@/convex/precalc/selectedLearningEvidence");
  return loadedModule.submitRoutedEvidenceHandler;
}

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach } from "vitest";
import { createPrecalculusPilotSubmissionRoute } from "@/app/api/precalc/activities/precalculus-pilot/submissions/route";
import { createPrecalculusPilotRoute } from "@/app/api/precalc/learning-evidence/precalculus-pilot/route";
import { PrecalculusMasteryAdvantagePilot } from "@/components/precalc/student/PrecalculusMasteryAdvantagePilot";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

afterEach(() => vi.unstubAllGlobals());

function fill(values: Record<string, string>) {
  for (const [name, value] of Object.entries(values))
    fireEvent.change(screen.getByRole("textbox", { name: new RegExp(name, "i") }), {
      target: { value },
    });
  fireEvent.click(screen.getByRole("button", { name: /submit answer/i }));
}

it.each([GUIDED, INDEPENDENT])(
  "drives %s through both actual routes and real stores",
  async (stableActivityId) => {
    const h = topic11Db();
    await confirmTopic11(h);
    const removed = h.rows.phase_sections.pop()!;
    const [write, deliver] = await Promise.all([handler(), evidenceHandler()]);
    const create = createPrecalculusPilotSubmissionRoute({
      requireStudentSession: async () => ({ sub: "student" }),
      createSubmission: async (input) => write(h.ctx as any, input),
    });
    const consume = createPrecalculusPilotRoute({
      getServerSession: async () => ({
        user: { id: "student", role: "student" },
      }),
      submitLearningEvidence: async (input) => deliver(h.ctx as any, input as never),
    });
    vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
      const request = new Request(`http://local.test${url}`, init);
      return url.includes("/activities/") ? create.POST(request) : consume.POST(request);
    });
    const mode = stableActivityId === GUIDED ? "guided_practice" : "independent_practice";
    render(
      <PrecalculusMasteryAdvantagePilot
        mode={mode}
        seed={mode === "guided_practice" ? 0 : 2}
        stableActivityId={stableActivityId}
      />,
    );
    for (const input of screen.getAllByRole("textbox"))
      expect(input).toHaveClass("min-h-11", "border", "border-current", "w-full");
    expect(screen.getByRole("button", { name: "Submit answer" })).toHaveClass(
      "min-h-11",
      "bg-primary",
      "text-primary-foreground",
    );
    const generated = (
      await import("@/lib/precalc/practice/topic11-interval-graph")
    ).generateTopic11IntervalGraph(mode === "guided_practice" ? 0 : 2);
    const answer = (value: readonly (readonly [number, number])[]) =>
      value.length ? value.map(([a, b]) => `[${a},${b}]`).join("U") : "none";
    fill({
      increasing: answer(generated.increasingIntervals),
      decreasing: answer(generated.decreasingIntervals),
      constant: answer(generated.constantIntervals),
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ask your teacher to check the Worked example",
    );
    expect(h.rows.activity_submissions).toHaveLength(1);
    expect(h.rows.learning_evidence_receipts).toHaveLength(0);
    h.rows.phase_sections.push(removed);
    fireEvent.click(screen.getByRole("button", { name: "Retry save" }));
    await waitFor(() => expect(screen.getByText("Start new attempt")).toBeInTheDocument());
    expect(h.rows.activity_submissions).toHaveLength(2);
    expect(h.rows.learning_evidence_receipts).toHaveLength(1);
    expect(h.rows.srs_review_log).toHaveLength(mode === "guided_practice" ? 0 : 1);
    expect(h.rows.srs_cards).toHaveLength(mode === "guided_practice" ? 0 : 1);
    if (mode === "independent_practice") {
      fireEvent.click(screen.getByText("Start new attempt"));
      expect(screen.getByText("Form B · Practice only")).toBeVisible();
      const second = (
        await import("@/lib/precalc/practice/topic11-interval-graph")
      ).generateTopic11IntervalGraph(4);
      fill({
        increasing: answer(second.increasingIntervals),
        decreasing: answer(second.decreasingIntervals),
        constant: answer(second.constantIntervals),
      });
      await screen.findByText("Start new attempt");
      expect(screen.getByText("Score: 3 of 3")).toBeVisible();
      expect(h.rows.activity_submissions).toHaveLength(3);
      expect(h.rows.activity_submissions[2]).toMatchObject({
        alternate: true,
        score: 3,
        attemptOrdinal: 2,
      });
      expect(h.rows.learning_evidence_receipts[1]).toMatchObject({
        masteryApplied: false,
        decision: { reason: "ungraded_evidence" },
      });
      expect(h.rows.srs_review_log).toHaveLength(1);
      expect(h.rows.srs_cards).toHaveLength(1);
    }
  },
);
