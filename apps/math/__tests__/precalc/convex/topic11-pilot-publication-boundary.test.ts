import { describe, expect, it, vi } from "vitest";

import {
  createServerOwnedSubmission,
  getApprovedPrecalculusPilotHandler,
  getApprovedTopic11WorkedSourceHandler,
  isPrecalculusPilotPublished,
  isTopic11WorkedSourcePublished,
  PRECALCULUS_PILOT_ACTIVITY_ID,
} from "@/convex/precalc/activities";
import blueprintsDocument from "@/curriculum/precalc/skill-graph/blueprints.json";
import nodesDocument from "@/curriculum/precalc/skill-graph/nodes.json";
import { PRECALCULUS_PILOT_NODE_ID } from "@/lib/precalc/learning-evidence/precalc-pilot";
import { topic11Db } from "./topic11Db";

const approvedPublication = {
  nodes: nodesDocument.nodes
    .filter((node) => node.id === PRECALCULUS_PILOT_NODE_ID)
    .map((node) => ({ ...node, reviewStatus: "approved" })),
  blueprints: blueprintsDocument.blueprints
    .filter((blueprint) => blueprint.nodeId === PRECALCULUS_PILOT_NODE_ID)
    .map((blueprint) => ({ ...blueprint, reviewStatus: "approved" })),
};

describe("Topic 1.1 canonical publication boundary", () => {
  it("requires one Worked blueprint for reading and recording instruction", async () => {
    const { ctx } = topic11Db();
    expect(isTopic11WorkedSourcePublished(approvedPublication)).toBe(true);
    expect(
      await getApprovedTopic11WorkedSourceHandler(ctx as never, approvedPublication),
    ).toMatchObject({ activityId: "source-activity" });
    const duplicate = {
      ...approvedPublication,
      blueprints: [...approvedPublication.blueprints, ...approvedPublication.blueprints],
    };
    expect(await getApprovedTopic11WorkedSourceHandler(ctx as never, duplicate)).toBeNull();
    expect(isTopic11WorkedSourcePublished(duplicate)).toBe(false);
  });

  it("accepts only an approved canonical skill and blueprint fixture", () => {
    expect(isPrecalculusPilotPublished(approvedPublication)).toBe(true);
    expect(isPrecalculusPilotPublished({ ...approvedPublication, blueprints: [] })).toBe(false);
    expect(isPrecalculusPilotPublished({ ...approvedPublication, nodes: [] })).toBe(false);
  });

  it("rejects an approved blueprint with a malformed Independent practice specification", async () => {
    const malformedPublication = {
      ...approvedPublication,
      blueprints: approvedPublication.blueprints.map((blueprint) => ({
        ...blueprint,
        independentPracticeSpec: {
          ...blueprint.independentPracticeSpec,
          replayPolicy: "fixed_seed",
        },
      })),
    };
    const query = vi.fn();
    expect(isPrecalculusPilotPublished(malformedPublication)).toBe(false);
    await expect(
      getApprovedPrecalculusPilotHandler({ db: { query } } as never, malformedPublication),
    ).resolves.toEqual([]);
    expect(query).not.toHaveBeenCalled();
  });

  it("returns no approved activities for the current draft graph without reading storage", async () => {
    const query = vi.fn();
    await expect(getApprovedPrecalculusPilotHandler({ db: { query } } as never)).resolves.toEqual(
      [],
    );
    expect(query).not.toHaveBeenCalled();
  });

  it("returns the exact approved modes for an approved publication fixture", async () => {
    const { ctx } = topic11Db();
    const result = await getApprovedPrecalculusPilotHandler(ctx as never, approvedPublication);
    expect(result.map((row) => [row.stableActivityId, row.mode])).toEqual([
      [`${PRECALCULUS_PILOT_NODE_ID}.worked_example`, "worked_example"],
      [`${PRECALCULUS_PILOT_NODE_ID}.guided_practice`, "guided_practice"],
      [`${PRECALCULUS_PILOT_NODE_ID}.independent_practice`, "independent_practice"],
    ]);
    expect(
      JSON.stringify(result.find((row) => row.mode === "independent_practice")?.props),
    ).not.toMatch(/answer|solution|hint/i);
  });

  it("rejects a valid new submission on the current draft graph without writing any records", async () => {
    const handler = Reflect.get(createServerOwnedSubmission as object, "_handler") as (
      ctx: unknown,
      args: Record<string, unknown>,
    ) => Promise<unknown>;
    const { ctx, rows } = topic11Db();
    const before = structuredClone(rows);
    const answers = {
      increasingIntervals: "[0,3] U [7,9]",
      decreasingIntervals: "[3,7]",
      constantIntervals: "none",
    };

    await expect(
      handler(ctx, {
        userId: "student",
        activityId: PRECALCULUS_PILOT_ACTIVITY_ID,
        submissionData: {
          contractVersion: "practice.v1",
          activityId: PRECALCULUS_PILOT_ACTIVITY_ID,
          mode: "guided_practice",
          status: "submitted",
          attemptNumber: 1,
          submittedAt: "2026-08-19T10:00:00.000Z",
          answers,
          parts: Object.entries(answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
        },
        idempotencyKey: "draft-boundary",
      }),
    ).rejects.toThrow("Precalculus pilot curriculum is not approved");
    expect(rows).toEqual(before);
  });
});
