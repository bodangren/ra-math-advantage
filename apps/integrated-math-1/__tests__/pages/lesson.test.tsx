import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Lesson from "@/app/curriculum/[slug]/page";
import Login from "@/app/auth/login/page";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  query: vi.fn(),
  push: vi.fn(),
  signIn: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ requireServerSessionClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  internal: { student: { getPublishedLesson: "lesson" } },
  fetchInternalQuery: mocks.query,
}));
vi.mock("@/components/auth/AuthProvider", () => ({ useAuth: () => ({ signIn: mocks.signIn }) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
  notFound: () => {
    throw Error("not found");
  },
}));
const slug = "module-3-lesson-1";
const page = () => Lesson({ params: Promise.resolve({ slug }) });
beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ role: "student", sub: "reader" });
  mocks.query.mockResolvedValue({
    title: "Representing Relations",
    phases: [
      {
        phaseNumber: 1,
        title: "Vocabulary",
        sections: ["## Vocabulary\n\n- **Relation** is a set of ordered pairs."],
      },
      {
        phaseNumber: 2,
        title: "Independent Practice",
        sections: ["List the domain of the relation.", "Compare it with the range."],
      },
    ],
    standards: [
      { code: "F-IF.A.1", description: "Identify the domain and range.", isPrimary: true },
      { code: "8.F.A.1", description: "Identify functions.", isPrimary: false },
    ],
  });
});
it.each(["student", "teacher"])(
  "shows published notes, standards and section links to a %s",
  async (role) => {
    mocks.session.mockResolvedValue({ role, sub: "reader" });
    render(await page());
    expect(mocks.session).toHaveBeenCalledWith("/curriculum/" + slug);
    expect(mocks.query).toHaveBeenCalledWith("lesson", { userId: "reader", slug });
    expect(screen.getByRole("heading", { level: 1, name: "Representing Relations" })).toBeVisible();
    expect(screen.getAllByRole("heading", { name: "Vocabulary" })).toHaveLength(1);
    expect(screen.getByText("Relation").tagName).toBe("STRONG");
    const nav = within(screen.getByRole("navigation", { name: "On this page" }));
    const target = nav.getByRole("link", { name: /Independent Practice/ }).getAttribute("href")!;
    expect(document.querySelector(target)).toHaveTextContent("Compare it with the range.");
    expect(screen.getByRole("link", { name: /Module 3/ })).toHaveAttribute(
      "href",
      "/curriculum#module-3",
    );
    fireEvent.click(screen.getByText("Common Core standards"));
    expect(screen.getByText("F-IF.A.1")).toBeVisible();
    expect(screen.getByText("Identify functions.")).toBeVisible();
    expect(screen.getByText(/does not change your mastery/i)).toBeVisible();
  },
);
it("checks sign-in before looking up lesson content", async () => {
  mocks.session.mockRejectedValue(Error("redirect"));
  await expect(page()).rejects.toThrow("redirect");
  expect(mocks.query).not.toHaveBeenCalled();
});
it("does not show unavailable material", async () => {
  mocks.query.mockResolvedValue(null);
  await expect(page()).rejects.toThrow("not found");
});
it.each([
  ["/curriculum/" + slug, "/curriculum/" + slug],
  ["//other.example/path", "/student/dashboard"],
  ["/curriculum/../admin", "/student/dashboard"],
])(
  "returns to a specific lesson after sign-in only for an exact lesson path %s",
  async (redirect, expected) => {
    window.history.replaceState(null, "", "/auth/login?redirect=" + encodeURIComponent(redirect));
    const { container } = render(<Login />);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith(expected));
    window.history.replaceState(null, "", "/");
  },
);
