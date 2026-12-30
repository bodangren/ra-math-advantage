import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, vi } from "vitest";
import Hub from "@/app/student/study/practice-tests/page";
import Unit from "@/app/student/study/practice-tests/[unitNumber]/page";

const { query, auth } = vi.hoisted(() => ({
  query: vi.fn(),
  auth: vi.fn(async () => ({ sub: "student" })),
}));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { student: { getDashboardData: "dashboard" } },
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
const page = (unitNumber: string) => Unit({ params: Promise.resolve({ unitNumber }) });
describe("Practice test routes", () => {
  beforeEach(() => {
    vi.stubEnv("BM2_PRACTICE_TESTS", "enabled");
    query.mockResolvedValue([
      {
        unitNumber: 5,
        unitTitle: "Assets That Age",
        lessons: [{ slug: "unit-5-lesson-1", title: "Published lesson", totalPhases: 6 }],
      },
    ]);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });
  it("shows only the available units and the study link", async () => {
    render(await Hub());
    expect(auth).toHaveBeenCalledWith("/student/study/practice-tests");
    expect(query).toHaveBeenCalledWith("dashboard", { userId: "student" });
    expect(screen.getByRole("link", { name: /Unit 5.*Assets That Age/ })).toHaveAttribute(
      "href",
      "/student/study/practice-tests/5",
    );
    expect(screen.getByRole("link", { name: /Study Hub/ })).toHaveAttribute(
      "href",
      "/student/study",
    );
    expect(screen.getAllByRole("link")[0]).toHaveTextContent("Back to Study Hub");
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(document.querySelector("a button")).toBeNull();
  });
  it("passes just the published unit to the student test", async () => {
    render(await page("5"));
    expect(auth).toHaveBeenCalledWith("/student/study/practice-tests/5");
    expect(screen.getByRole("checkbox", { name: /Published lesson/ })).toBeChecked();
  });
  it("sends one study request and reports an unconfirmed save", async () => {
    const request = vi.fn().mockResolvedValue({ ok: false });
    vi.stubGlobal("fetch", request);
    render(await page("5"));
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Start Test" }));
    fireEvent.click(screen.getAllByRole("button")[0]);
    fireEvent.click(screen.getByRole("button", { name: "Show results" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("could not confirm");
    expect(request).toHaveBeenCalledTimes(1);
    const [url, options] = request.mock.calls[0];
    expect(url).toBe("/api/study");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toMatchObject({
      operation: "savePracticeTestResult",
      args: {
        unitNumber: 5,
        lessonsTested: ["unit-5-lesson-1"],
        questionCount: 1,
        durationSeconds: expect.any(Number),
      },
    });
  });
  it.each(["5a", "0", "9", "8"])("does not open an unknown unit %s", async (value) => {
    await expect(page(value)).rejects.toThrow("NOT_FOUND");
  });
  it("withholds unapproved questions on both routes by default", async () => {
    vi.stubEnv("BM2_PRACTICE_TESTS", undefined);
    render(await Hub());
    expect(screen.getByText(/practice tests are not available/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    await expect(page("5")).rejects.toThrow("NOT_FOUND");
    expect(query).not.toHaveBeenCalled();
  });
});
