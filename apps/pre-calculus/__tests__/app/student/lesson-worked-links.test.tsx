import { render, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import LessonPage from "@/app/student/lessons/[topic]/page";

import {
  PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS,
  PRECALCULUS_PILOT_NODE_ID,
} from "@/lib/learning-evidence/precalc-pilot";
import projection from "@/curriculum/skill-graph/projection/practice-v1-activity-map.json";
import graph from "@/curriculum/skill-graph/nodes.json";

const lesson = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", async () => {
  const learningEvidence = await import("@/convex/learningEvidence");
  const { topic11Db } = await import("../../convex/topic11Db");
  const { ctx } = topic11Db();
  return {
    internal: {
      course: { getLesson: "lesson" },
      student: { getDashboardData: "dashboard" },
      activities: { getApprovedPrecalculusPilot: "pilot", getSavedTopic11Practice: "saved" },
      learningEvidence,
    },
    fetchInternalQuery: async (
      ref: string | { _handler: (context: unknown, args: unknown) => Promise<unknown> } | undefined,
      args: unknown,
    ) => {
      if (ref === "lesson") return lesson();
      if (ref === "dashboard") return { assignments: [], dueReviews: [] };
      if (ref === "pilot") return [];
      if (ref === "saved") return { guidedPractice: null, independentPractice: null };
      if (ref && typeof ref !== "string") return ref._handler(ctx, args);
      return null;
    },
  };
});
const worked = {
  _id: "worked",
  title: "Worked Example",
  phaseNumber: 4,
  phaseType: "worked_example",
  sections: [],
  responses: [],
};
async function open(topic: string, phases = [worked]) {
  lesson.mockReturnValue({ title: "Lesson", version: 1, phases });
  return render(await LessonPage({ params: Promise.resolve({ topic }) }));
}

it("links each optional example to the matching lesson activity and back to the lesson", async () => {
  const ids = PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS.filter(
    (id) => id !== PRECALCULUS_PILOT_NODE_ID,
  );
  expect(ids).toHaveLength(17);
  for (const n of [1, 2, 3, 4, 5, 6]) {
    const topic = "1." + n;
    const view = await open(topic, [
      { ...worked, _id: "learn", phaseNumber: 3, phaseType: "learn" },
      worked,
    ]);
    const nav = view.container.querySelector<HTMLElement>("#worked-examples")!;
    expect(nav).toBeInTheDocument();
    expect(nav.closest("section")?.id).toBe("phase-worked");
    expect(nav).toHaveTextContent(/new tab/i);
    expect(nav).toHaveTextContent(/practice only/i);
    const expected = ids.filter((id) => id.startsWith("math.precalc.skill." + topic + "."));
    expect(within(nav).getAllByRole("link")).toHaveLength(expected.length);
    for (const id of expected) {
      const name = graph.nodes.find((n) => n.id === id)!.title;
      const link = within(nav).getByRole("link", { name });
      const target = id + ".worked_example";
      expect(link).toHaveAttribute("href", "/student/lessons/" + topic + "#" + target);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener");
      const anchors = view.container.querySelectorAll<HTMLElement>('[id="' + target + '"]');
      expect(anchors).toHaveLength(1);
      for (const mode of ["guided_practice", "independent_practice"]) {
        const practice = view.container.querySelectorAll('[id="' + id + "-" + mode + '"]');
        expect(practice, id).toHaveLength(1);
      }
      const anchor = anchors[0]!;
      expect(anchor).toHaveAttribute("tabindex", "-1");
      const example = projection.activities.find((a) => a.stableActivityId === target)!;
      expect(anchor, id).toHaveTextContent(example.props.prompt!);
      expect(anchor.querySelector('section[data-testid$="-worked"]')).toBeInTheDocument();
      expect(
        within(anchor).getByRole("link", { name: "Return to Topic " + topic }),
      ).toHaveAttribute("href", "/student/lessons/" + topic + "#worked-examples");
    }
    expect(view.container.querySelectorAll('[id$=".worked_example"]')).toHaveLength(
      expected.length,
    );
    view.unmount();
  }
});
it.each([
  ["1.7", [worked]],
  ["1.2", [{ ...worked, phaseType: "learn" }]],
  ["1.2", [{ ...worked, phaseNumber: 3 }]],
  ["1.2", [worked, { ...worked, _id: "duplicate" }]],
] as const)("omits unrelated or ambiguous examples in %s", async (topic, phases) => {
  const view = await open(topic, [...phases]);
  expect(view.container.querySelector("#worked-examples")).toBeNull();
  for (const link of within(view.container).queryAllByRole("link", {
    name: "Return to Topic " + topic,
  }))
    expect(link).toHaveAttribute("href", "/student/lessons/" + topic + "#lesson-phases");
});
