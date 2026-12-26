import { afterEach, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ClassCode } from "../components/ClassCode";
afterEach(() => vi.unstubAllGlobals());
it("copies the visible code and reports success only after clipboard completion", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<ClassCode code="ABCDEFGH" />);
  expect(screen.getByText("ABCDEFGH")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  expect(writeText).toHaveBeenCalledWith("ABCDEFGH");
  expect(await screen.findByText("Class code copied.")).toBeTruthy();
});
it("allows manual copy of long legacy codes when clipboard access fails", async () => {
  vi.stubGlobal("navigator", {
    clipboard: { writeText: vi.fn().mockRejectedValue(new Error("blocked")) },
  });
  render(<ClassCode code="legacy-code-that-still-works" />);
  fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  expect(await screen.findByText(/Select the code and copy it/)).toBeTruthy();
  expect(screen.getByText("legacy-code-that-still-works").classList.contains("select-all")).toBe(
    true,
  );
});
