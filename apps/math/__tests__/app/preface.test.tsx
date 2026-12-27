import { vi } from "vitest";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

describe("PrefacePage", () => {
  it("renders preface heading", async () => {
    const { default: PrefacePage } = await import("@/app/curriculum/[course]/preface/page");
    render(await PrefacePage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/preface/i);
  });

  it("renders course description content", async () => {
    const { default: PrefacePage } = await import("@/app/curriculum/[course]/preface/page");
    render(await PrefacePage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByText(/integrated math 3/i)).toBeInTheDocument();
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
