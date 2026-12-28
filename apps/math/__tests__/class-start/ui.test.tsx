import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ClassStart } from "@/components/teacher/ClassStart";

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
afterEach(() => vi.unstubAllGlobals());

it("saves the class start and shows a refusal", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(Response.json({ error: "Stopped." }, { status: 403 }));
  vi.stubGlobal("fetch", fetchMock);
  render(<ClassStart classId="class" startUnit={1} units={[1, 2, 3]} unitLabel="Unit" />);
  fireEvent.change(screen.getByLabelText("First unit for this class"), { target: { value: "3" } });
  fireEvent.click(screen.getByRole("button", { name: "Save class start" }));
  expect(await screen.findByText("The class starts at Unit 3.")).toBeVisible();
  expect(JSON.parse(String(fetchMock.mock.calls[0][1].body))).toEqual({
    classId: "class",
    startUnit: 3,
  });
  expect(refresh).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Save class start" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Stopped.");
});
