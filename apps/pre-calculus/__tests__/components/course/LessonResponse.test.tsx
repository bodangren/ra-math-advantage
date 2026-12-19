import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LessonResponse } from "@/components/course/LessonResponse";
import { POST } from "@/app/api/course/response/route";

const mocks = vi.hoisted(() => ({ mutate: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@/lib/auth/server", () => ({
  requireStudentRequestClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mocks.mutate,
  internal: { course: { saveResponse: "save" } },
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it.each([null, "saved-id"])(
  "protects written work if the publication changed, receipt %s",
  async (id) => {
    mocks.mutate.mockResolvedValueOnce(id);
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) =>
      POST(new Request(new URL(url, "http://localhost"), init)),
    );
    render(<LessonResponse phaseId="phase" />);
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "My solution" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit response" }));
    await screen.findByText(id ? /saved for teacher review/i : /copy your work/i);
    expect(mocks.mutate).toHaveBeenCalledWith("save", {
      learnerId: "student",
      phaseId: "phase",
      response: "My solution",
    });
    expect(field).toHaveValue(id ? "" : "My solution");
    expect(mocks.refresh).toHaveBeenCalledTimes(id ? 1 : 0);
  },
);
