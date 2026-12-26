import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PageError, PageLoading, PageNotFound } from "../layout/PageStatus";

afterEach(cleanup);

describe("Course pages", () => {
  it("returns to the course home where the header opens the user's dashboard", () => {
    render(<PageNotFound />);
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to dashboard" }).getAttribute("href")).toBe("/");
  });
  it("retries the failed request and offers a way out", () => {
    render(<PageError />);
    expect(screen.getByRole("alert").textContent).toContain("Something went wrong");
    expect(screen.getByRole("link", { name: "Go to dashboard" }).getAttribute("href")).toBe("/");
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });
    try {
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(reload).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("announces loading", () => {
    render(<PageLoading />);
    expect(screen.getByRole("status").textContent).toContain("Loading");
  });
});
