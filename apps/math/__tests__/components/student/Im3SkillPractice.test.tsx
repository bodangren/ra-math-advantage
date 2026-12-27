import { render, screen, fireEvent } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
import { Im3SkillPractice } from "@/components/student/Im3SkillPractice";
import { im3SkillSets, publicProblem } from "@/lib/practice/im3-skills";
const sets = [0, 5, 32, 80]
  .map((n) => im3SkillSets[n])
  .map(({ id, title, lessons }) => ({
    id,
    title,
    lessons,
    forms: [0, 1, 2].map((form) => publicProblem(id, form)!),
  }));
afterEach(() => vi.unstubAllGlobals());
it("checks a student's answers and clears prior feedback on a new form", async () => {
  const send = vi.fn(async () =>
    Response.json({ submittedAt: 1, correct: [true, false, true], hint: "Check the signs." }),
  );
  vi.stubGlobal("fetch", send);
  render(<Im3SkillPractice sets={sets} />);
  screen
    .getAllByRole("textbox")
    .forEach((field, i) => fireEvent.change(field, { target: { value: ["-1", "-10", "200"][i] } }));
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
  expect(await screen.findByText(/Check the signs/)).toBeDefined();
  expect(screen.getByText("Check this step")).toBeDefined();
  expect(screen.getByText(/Recent practice/)).toBeDefined();
  expect(screen.getByText(/b.*−?-10.*Incorrect/)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Question 2" }));
  expect(screen.queryByText(/Check the signs/)).toBeNull();
  expect(
    screen.getAllByRole("textbox").every((field) => (field as HTMLInputElement).value === ""),
  ).toBe(true);
});
it("shows readable graph and directed angle controls", () => {
  render(<Im3SkillPractice sets={sets} />);
  const menu = screen.getByRole("combobox", { name: "Skill" });
  for (const index of [1, 2, 3]) {
    fireEvent.change(menu, { target: { value: sets[index].id } });
    expect(screen.getByRole("img").getAttribute("aria-label")).toBeTruthy();
  }
});

it("does not accept edits in the server page before the browser can save them", async () => {
  const { renderToString } = await import("react-dom/server");
  const server = document.createElement("div");
  server.innerHTML = renderToString(<Im3SkillPractice sets={sets} />);
  expect(server.querySelectorAll("select,input,button").length).toBeGreaterThan(2);
  expect(server.querySelectorAll("select:enabled,input:enabled,button:enabled")).toHaveLength(0);
  render(<Im3SkillPractice sets={sets} />);
  expect(screen.getByRole("combobox", { name: "Skill" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Check answers" })).toBeEnabled();
});
