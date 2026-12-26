import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import CurriculumReview from "@/app/admin/curriculum/page";
import DraftPreview from "@/app/admin/curriculum/[id]/page";

const { session, query } = vi.hoisted(() => ({ session: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireAdminSessionClaims: session }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { publication: { listDrafts: "list", previewDraft: "preview" } },
}));
vi.mock("@/app/admin/curriculum/actions", () => ({ publishDraft: vi.fn() }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
beforeEach(() => {
  vi.clearAllMocks();
  session.mockResolvedValue({ sub: "admin" });
});
const list = () => CurriculumReview({ searchParams: Promise.resolve({ cursor: "here" }) });
const preview = (params: { error?: string; published?: string } = {}) =>
  DraftPreview({ params: Promise.resolve({ id: "draft" }), searchParams: Promise.resolve(params) });

it("requires an administrator before reading a list or a draft with answers", async () => {
  session.mockRejectedValueOnce(Error("admin only")).mockRejectedValueOnce(Error("admin only"));
  await expect(list()).rejects.toThrow("admin only");
  await expect(preview()).rejects.toThrow("admin only");
  expect(query).not.toHaveBeenCalled();
});

it("groups this page by module and keeps each revision link and the next cursor", async () => {
  query.mockResolvedValueOnce({
    drafts: [
      { id: "ten", unitNumber: 10, title: "Functions", version: 4 },
      { id: "two", unitNumber: 2, title: "Triangles", version: 1 },
      { id: "other", unitNumber: 10, title: "Functions", version: 5 },
    ],
    nextCursor: "next/+",
  });
  const { container } = render(await list());
  expect(query).toHaveBeenCalledWith("list", { adminId: "admin", cursor: "here" });
  const groups = container.querySelectorAll("details");
  expect(groups).toHaveLength(2);
  expect(groups[0].querySelector("summary")).toHaveTextContent("Module 2");
  expect(groups[0].open).toBe(true);
  expect(within(groups[0]).getByRole("link", { name: /Triangles.*Revision 1/ })).toHaveAttribute(
    "href",
    "/admin/curriculum/two",
  );
  expect(groups[1].querySelector("summary")).toHaveTextContent("Module 10");
  expect(groups[1].open).toBe(false);
  groups[1].open = true;
  expect(within(groups[1]).getByRole("link", { name: /Functions.*Revision 4/ })).toHaveAttribute(
    "href",
    "/admin/curriculum/ten",
  );
  expect(within(groups[1]).getByRole("link", { name: /Functions.*Revision 5/ })).toHaveAttribute(
    "href",
    "/admin/curriculum/other",
  );
  expect(screen.getByRole("link", { name: "Next drafts" })).toHaveAttribute(
    "href",
    "/admin/curriculum?cursor=next%2F%2B",
  );
});

it("keeps navigation when this page contains no matching lessons", async () => {
  query.mockResolvedValueOnce({ drafts: [], nextCursor: "next" });
  render(await list());
  expect(screen.getByText(/No drafts/)).toBeVisible();
  expect(screen.getByRole("link", { name: "Next drafts" })).toBeVisible();
});

const draft = {
  id: "draft",
  slug: "module-2-lesson-1",
  title: "Triangles",
  version: 3,
  status: "draft",
  phases: [
    {
      id: "phase",
      title: "Explore",
      phaseNumber: 1,
      sections: [
        { kind: "Text", body: "Read the figure." },
        { kind: "Question and answer", body: "Answer: 90 degrees." },
        {
          kind: "Invalid activity",
          body: "This activity does not pass the question schema. Publication will reject it.",
        },
        {
          kind: "Unsupported section",
          body: "This section type is not supported. Publication will reject it.",
        },
      ],
    },
  ],
};
it("shows the lesson text and answers under the phase heading and explains section problems", async () => {
  query.mockResolvedValueOnce(draft);
  const { container } = render(await preview({ error: "invalid_content" }));
  expect(query).toHaveBeenCalledWith("preview", { adminId: "admin", versionId: "draft" });
  expect(screen.getByRole("heading", { name: "1. Explore" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "Text" })).toBeNull();
  expect(screen.getByText("Read the figure.")).toBeVisible();
  expect(screen.getByRole("heading", { name: "Question and answer" })).toBeVisible();
  expect(screen.getByText("Answer: 90 degrees.")).toBeVisible();
  expect(screen.getByRole("heading", { name: "Check this question" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Check this section" })).toBeVisible();
  expect(screen.getAllByText(/Publication will reject it/)).toHaveLength(2);
  expect(screen.getByRole("alert")).toHaveTextContent(/Publication failed/);
  expect(screen.getByText(/keeps its saved answers and scores/)).toBeVisible();
  expect(screen.getByRole("button", { name: "Publish revision 3" })).toBeVisible();
  expect(container.querySelector('input[name="versionId"]')).toHaveValue("draft");
});
it("never offers to publish a published edition", async () => {
  query.mockResolvedValueOnce({ ...draft, status: "published" });
  render(await preview({ published: "1" }));
  expect(screen.getByRole("status")).toHaveTextContent(/lesson is published/);
  expect(screen.queryByRole("button", { name: /Publish revision/ })).toBeNull();
});
it("does not display an unknown revision", async () => {
  query.mockResolvedValueOnce(null);
  await expect(preview()).rejects.toThrow("not found");
});

it.each([
  ["module-13-lesson-1", /Problem 11.*possible sine value/],
  ["module-13-lesson-2", /Problem 9.*30°.*Problem 23.*90°/],
] as const)("shows the corrected directions beside the original PDF for %s", async (slug, text) => {
  query.mockResolvedValueOnce({ ...draft, slug });
  render(await preview());
  const link = screen.getByRole("link", { name: /original worksheet/ });
  expect(link.parentElement).toHaveTextContent(text);
});
