import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  singleStudentLinks,
  multiStudentLinks,
  pendingParentLinks,
  STUDENT_ALPHA_ID,
  STUDENT_BETA_ID,
} from "@/__tests__/_fixtures/parent-portal/parentLinks";
import {
  richParentProjection,
  emptyParentProjection,
  parentProjectionsByStudentId,
  TEACHER_ONLY_KEYS,
} from "@/__tests__/_fixtures/parent-portal/parentProjection";
import { makeParentClaims } from "@/__tests__/_fixtures/parent-portal/parentClaims";

/**
 * Phase 1 (Track parent_portal_prod_wiring_remediation_20260621) — Production
 * /parent route Red tests.
 *
 * Per the 2026-06-21 completion audit, the archived parent-portal track closed
 * against component-level tests while `app/parent/page.tsx` remained a static
 * stub. These tests render the real production route with the auth and Convex
 * seams stubbed, asserting that the route:
 *   - calls `requireParentServerSessionClaims('/parent')`,
 *   - fetches parent links and the student courses,
 *   - renders `ParentPortalClient`, `StudentSwitcher`, and `ParentEmptyStates`
 *     from live route data,
 *   - fails closed for non-parent sessions and teacher-only fields,
 *   - has at least one non-test caller for every component/service.
 */

const parentClaims = makeParentClaims();

vi.mock("@/lib/auth/parent-server-guards", () => {
  const requireParentServerSessionClaims = vi.fn();
  return { requireParentServerSessionClaims };
});

vi.mock("@/lib/convex/server", () => {
  const fetchInternalQuery = vi.fn();
  return {
    fetchInternalQuery,
    internal: {
      integrated: { parentCheckpoints: "integrated:parentCheckpoints" },
      parent: {
        links: {
          listParentLinksQuery: "parent:links:listParentLinksQuery",
        },
        visualization: {
          projectParentVisualizationQuery: "parent:visualization:projectParentVisualizationQuery",
        },
      },
    },
  };
});

/** The skill states are not mastery, so the page must not state them. */
function expectNoSkillStatements() {
  const text = document.body.textContent ?? "";
  expect(text).toContain("No objectives are assigned yet.");
  expect(text).not.toMatch(
    /mastered|ready|blocked|blockers|review due|next focus|trend|steady|improving|%/i,
  );
  for (const { nodes } of Object.values(parentProjectionsByStudentId))
    for (const { title } of nodes) expect(text).not.toContain(title);
}

async function loadParentPage() {
  const { default: ParentPage } = await import("@/app/parent/page");
  return ParentPage;
}

describe("ParentPage — one linked student", () => {
  it("shows the name, course and checkpoint counts, and no skill states", async () => {
    const { requireParentServerSessionClaims } = await import("@/lib/auth/parent-server-guards");
    (requireParentServerSessionClaims as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      parentClaims,
    );

    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const mockedFetchInternalQuery = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    mockedFetchInternalQuery.mockImplementation((ref: unknown, args: Record<string, unknown>) => {
      const refName = String(ref);
      if (refName.includes("parentCheckpoints")) {
        return Promise.resolve([{ courseKey: "im1", first: 3, recovered: 1, open: 2 }]);
      }
      if (refName.includes("listParentLinksQuery")) {
        return Promise.resolve(singleStudentLinks);
      }
      if (refName.includes("projectParentVisualizationQuery")) {
        expect(args).toMatchObject({
          studentId: STUDENT_ALPHA_ID,
          parentProfileId: parentClaims.sub,
        });
        return Promise.resolve([{ courseKey: "im1", projection: richParentProjection }]);
      }
      return Promise.resolve(null);
    });

    const ParentPage = await loadParentPage();
    const jsx = await ParentPage();
    render(jsx);

    // The props go to the browser, so they must not contain the projection.
    expect(JSON.stringify(jsx.props)).not.toMatch(/projection|canDoSummary|nodeId/);
    expect(screen.getByRole("heading", { level: 1, name: "Student Alpha" })).toBeVisible();
    expect(screen.getByText("Integrated Math 1")).toBeVisible();
    expect(screen.getByText(/4 complete · 2 still in progress/)).toBeVisible();
    expectNoSkillStatements();
    expect(screen.getByTestId("parent-student-switcher-single")).toBeInTheDocument();
    expect(screen.queryByTestId("parent-empty-state-no-links")).not.toBeInTheDocument();

    expect(requireParentServerSessionClaims).toHaveBeenCalledWith("/parent");
    expect(mockedFetchInternalQuery).toHaveBeenCalledWith(
      "parent:links:listParentLinksQuery",
      expect.objectContaining({ parentProfileId: parentClaims.sub }),
    );
    expect(mockedFetchInternalQuery).toHaveBeenCalledWith(
      "parent:visualization:projectParentVisualizationQuery",
      expect.objectContaining({
        studentId: STUDENT_ALPHA_ID,
        parentProfileId: parentClaims.sub,
      }),
    );
  });
});

describe("ParentPage — multi-student switcher", () => {
  it("shows each accessible report once if a sibling loses access", async () => {
    const { requireParentServerSessionClaims } = await import("@/lib/auth/parent-server-guards");
    vi.mocked(requireParentServerSessionClaims).mockResolvedValue(parentClaims);
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const query = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    query.mockClear().mockImplementation(async (ref: unknown, args: Record<string, unknown>) => {
      if (String(ref).includes("parentCheckpoints")) return [];
      if (String(ref).includes("listParentLinksQuery"))
        return [...multiStudentLinks, ...singleStudentLinks];
      if (String(ref).includes("projectParentVisualizationQuery")) {
        if (args.studentId === STUDENT_BETA_ID) throw new Error("No access");
        return [{ courseKey: "im1", projection: richParentProjection }];
      }
      return null;
    });
    const ParentPage = await loadParentPage();
    render(await ParentPage({ searchParams: Promise.resolve({ student: STUDENT_BETA_ID }) }));
    expect(screen.getByTestId("parent-student-switcher-single")).toBeVisible();
    expect(screen.getByText("Integrated Math 1")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Some student reports are unavailable.");
    expect(
      query.mock.calls.filter(([ref]) => String(ref).includes("projectParentVisualizationQuery")),
    ).toHaveLength(2);
    expect(query).not.toHaveBeenCalledWith(
      "integrated:parentCheckpoints",
      expect.objectContaining({ studentId: STUDENT_BETA_ID }),
    );
  });

  it("renders StudentSwitcher buttons for a parent with multiple active links", async () => {
    const { requireParentServerSessionClaims } = await import("@/lib/auth/parent-server-guards");
    (requireParentServerSessionClaims as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      parentClaims,
    );

    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const mockedFetchInternalQuery = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    mockedFetchInternalQuery.mockImplementation((ref: unknown, args: Record<string, unknown>) => {
      const refName = String(ref);
      if (refName.includes("listParentLinksQuery")) {
        return Promise.resolve(multiStudentLinks);
      }
      if (refName.includes("parentCheckpoints")) {
        return Promise.resolve(
          args.studentId === STUDENT_ALPHA_ID
            ? [{ courseKey: "im2", first: 4, recovered: 0, open: 1 }]
            : [],
        );
      }
      if (refName.includes("projectParentVisualizationQuery")) {
        const studentId = typeof args.studentId === "string" ? args.studentId : undefined;
        const projection = studentId ? parentProjectionsByStudentId[studentId] : undefined;
        return Promise.resolve(
          studentId === STUDENT_ALPHA_ID
            ? [
                { courseKey: "im2", projection },
                { courseKey: "precalc", projection: emptyParentProjection },
              ]
            : [{ courseKey: "im1", projection }],
        );
      }
      return Promise.resolve(null);
    });

    const ParentPage = await loadParentPage();
    const jsx = await ParentPage();
    render(jsx);

    const switcher = screen.getByTestId("parent-student-switcher");
    expect(switcher).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByRole("heading", { level: 1, name: "Student Alpha" })).toBeVisible();
    const course = screen.getByRole("combobox", { name: "Course" });
    expect(course).toHaveDisplayValue("Integrated Math 2");
    expect(screen.getByText(/4 complete · 1 still in progress/)).toBeVisible();
    fireEvent.change(course, { target: { value: "precalc" } });
    expect(course).toHaveDisplayValue("AP Precalculus");
    expect(screen.queryByText(/4 complete · 1 still in progress/)).not.toBeInTheDocument();
    expectNoSkillStatements();
    fireEvent.click(screen.getAllByRole("button")[1]);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.getByText("Integrated Math 1")).toBeVisible();
    expect(screen.getByRole("heading", { level: 1, name: "Student Beta" })).toBeVisible();
    expectNoSkillStatements();

    expect(requireParentServerSessionClaims).toHaveBeenCalledWith("/parent");
    expect(mockedFetchInternalQuery).toHaveBeenCalledWith(
      "parent:visualization:projectParentVisualizationQuery",
      expect.objectContaining({ studentId: STUDENT_ALPHA_ID }),
    );
    expect(mockedFetchInternalQuery).toHaveBeenCalledWith(
      "parent:visualization:projectParentVisualizationQuery",
      expect.objectContaining({ studentId: STUDENT_BETA_ID }),
    );
  });
});

describe("ParentPage — student without skill nodes or courses", () => {
  it.each([
    [
      "checkpoint work but no skill nodes",
      [{ courseKey: "im2", projection: emptyParentProjection }],
    ],
    ["no course", []],
  ])("states only facts for a student with %s", async (_name, projections) => {
    const { requireParentServerSessionClaims } = await import("@/lib/auth/parent-server-guards");
    vi.mocked(requireParentServerSessionClaims).mockResolvedValue(parentClaims);
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockImplementation((async (ref: unknown) => {
      if (String(ref).includes("listParentLinksQuery")) return singleStudentLinks;
      if (String(ref).includes("projectParentVisualizationQuery")) return projections;
      if (String(ref).includes("parentCheckpoints"))
        return [{ courseKey: "im2", first: 1, recovered: 0, open: 0 }];
      return null;
    }) as never);
    const ParentPage = await loadParentPage();
    render(await ParentPage());
    expect(document.body).not.toHaveTextContent(/no activity|started any lessons/i);
    if (projections.length) {
      expect(screen.getByText(/1 complete · 0 still in progress/)).toBeVisible();
      expectNoSkillStatements();
    } else expect(screen.getByTestId("parent-empty-state-no-course")).toBeVisible();
  });
});

describe("ParentPage — no linked students", () => {
  it.each([
    ["no links", []],
    ["only revoked links", [{ studentId: STUDENT_ALPHA_ID, status: "revoked" }]],
  ])("shows no linked students when the parent has %s", async (_name, links) => {
    const { requireParentServerSessionClaims } = await import("@/lib/auth/parent-server-guards");
    vi.mocked(requireParentServerSessionClaims).mockResolvedValue(parentClaims);

    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockClear().mockResolvedValue(links);

    const ParentPage = await loadParentPage();
    const jsx = await ParentPage();
    render(jsx);

    expect(fetchInternalQuery).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("parent-empty-state-no-links")).toBeInTheDocument();
    expect(screen.queryByTestId("parent-empty-state-pending-link")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
    expect(screen.queryByTestId("parent-student-switcher")).not.toBeInTheDocument();
    expect(screen.queryByTestId("parent-student-switcher-single")).not.toBeInTheDocument();
  });
});

describe("ParentPage — only pending links", () => {
  it("shows pending approval when a link is pending", async () => {
    const { requireParentServerSessionClaims } = await import("@/lib/auth/parent-server-guards");
    (requireParentServerSessionClaims as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      parentClaims,
    );

    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const mockedFetchInternalQuery = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    mockedFetchInternalQuery.mockImplementation((ref: unknown, _args: Record<string, unknown>) => {
      const refName = String(ref);
      if (refName.includes("listParentLinksQuery")) {
        return Promise.resolve(pendingParentLinks);
      }
      return Promise.resolve(null);
    });

    const ParentPage = await loadParentPage();
    const jsx = await ParentPage();
    render(jsx);

    expect(screen.getByTestId("parent-empty-state-pending-link")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
    expect(screen.queryByTestId("parent-student-switcher")).not.toBeInTheDocument();
    expect(screen.queryByTestId("parent-student-switcher-single")).not.toBeInTheDocument();
  });
});

describe("ParentPage — fail-closed behavior", () => {
  it("redirects non-parent sessions using the same guard used in production", async () => {
    const { requireParentServerSessionClaims } = await import("@/lib/auth/parent-server-guards");
    (requireParentServerSessionClaims as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      () => {
        const err = new Error("NEXT_REDIRECT:/auth/login?redirect=/parent");
        (err as Error & { __isRedirect: true }).__isRedirect = true;
        throw err;
      },
    );

    const ParentPage = await loadParentPage();
    await expect((async () => ParentPage())()).rejects.toThrow(
      "NEXT_REDIRECT:/auth/login?redirect=/parent",
    );
    expect(requireParentServerSessionClaims).toHaveBeenCalledWith("/parent");
  });

  it("fetches the parent visualization query, never a teacher visualization", async () => {
    const { requireParentServerSessionClaims } = await import("@/lib/auth/parent-server-guards");
    (requireParentServerSessionClaims as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      parentClaims,
    );

    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const mockedFetchInternalQuery = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    mockedFetchInternalQuery.mockImplementation((ref: unknown, _args: Record<string, unknown>) => {
      const refName = String(ref);
      if (refName.includes("listParentLinksQuery")) {
        return Promise.resolve(singleStudentLinks);
      }
      if (refName.includes("projectParentVisualizationQuery")) {
        return Promise.resolve([{ courseKey: "im3", projection: richParentProjection }]);
      }
      if (refName.includes("TeacherVisualization") || refName.includes("teacherVisualization")) {
        return Promise.reject(new Error("teacher visualization requested"));
      }
      return Promise.resolve(null);
    });

    const ParentPage = await loadParentPage();
    const jsx = await ParentPage();
    render(jsx);

    expect(mockedFetchInternalQuery).toHaveBeenCalledWith(
      "parent:visualization:projectParentVisualizationQuery",
      expect.anything(),
    );

    const teacherCalls = mockedFetchInternalQuery.mock.calls.filter(([ref]) => {
      const refName = String(ref);
      return refName.includes("TeacherVisualization") || refName.includes("teacherVisualization");
    });
    expect(teacherCalls).toHaveLength(0);

    const text = document.body.textContent ?? "";
    for (const key of TEACHER_ONLY_KEYS) {
      expect(text).not.toContain(key);
    }
  });
});

describe("ParentPage — non-test-caller contract", () => {
  it("has a non-test caller for every parent portal component/service claimed complete", async () => {
    const { readdir, readFile } = await import("node:fs/promises");
    const { resolve, dirname } = await import("node:path");
    const { fileURLToPath } = await import("node:url");

    const here = dirname(fileURLToPath(import.meta.url));
    const appRoot = resolve(here, "../../../../");

    async function* walk(dir: string): AsyncGenerator<string> {
      const entries = await readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const path = resolve(dir, entry.name);
        if (entry.isDirectory()) {
          const name = entry.name;
          if (
            name === "__tests__" ||
            name === "node_modules" ||
            name === ".next" ||
            name === ".git" ||
            name === "dist"
          ) {
            continue;
          }
          yield* walk(path);
        } else if (entry.isFile() && /\.(tsx?|jsx?|mjs|cjs)$/.test(entry.name)) {
          yield path;
        }
      }
    }

    async function hasNonTestCaller(symbol: string, ownFile?: string): Promise<boolean> {
      for await (const path of walk(appRoot)) {
        if (ownFile && path.endsWith(ownFile)) continue;
        const src = await readFile(path, "utf8");
        if (new RegExp(`\\b${symbol}\\b`).test(src)) return true;
      }
      return false;
    }

    const requiredCallers = [
      { symbol: "ParentPortalClient", ownFile: "/ParentPortalClient.tsx" },
      { symbol: "StudentSwitcher", ownFile: "/StudentSwitcher.tsx" },
      { symbol: "ParentEmptyStates", ownFile: "/ParentEmptyStates.tsx" },
      { symbol: "requireParentServerSessionClaims", ownFile: "/parent-server-guards.ts" },
      { symbol: "projectParentVisualizationQuery" },
    ];

    for (const { symbol, ownFile } of requiredCallers) {
      expect(
        await hasNonTestCaller(symbol, ownFile),
        `${symbol} must have a non-test production caller`,
      ).toBe(true);
    }
  });
});
