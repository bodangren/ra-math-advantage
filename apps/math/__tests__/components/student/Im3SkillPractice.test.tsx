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

const radicals = im3SkillSets.find((set) => set.prerequisiteTarget === 786)!;
const question = { id: radicals.id, form: 2 };
const skills = [
  sets[0],
  { ...radicals, forms: [0, 1, 2].map((form) => publicProblem(radicals.id, form)!) },
];
const miss = {
  ...question,
  answers: ["10", "12", "48"],
  correct: [true, false, true],
  submittedAt: 2,
  attemptId: "second",
};

it("restores the latest miss on the exact question and lets the student correct it", () => {
  const history = [
    { ...miss, id: sets[0].id, answers: ["-1", "0", "480"], submittedAt: 4, attemptId: "other" },
    { ...miss, form: 1, answers: ["8", "0", "30"], submittedAt: 3, attemptId: "different" },
    miss,
    { ...miss, answers: ["10", "14", "48"], submittedAt: 1, attemptId: "first" },
  ];
  render(<Im3SkillPractice sets={skills} initial={question} history={history} />);
  const fields = screen.getAllByRole("textbox");
  fields.forEach((field, i) => expect(field).toHaveValue(miss.answers[i]));
  expect(fields[1]).toHaveAttribute("aria-invalid", "true");
  const submit = screen.getByRole("button", { name: "Check answers" });
  expect(submit).toBeDisabled();
  fireEvent.change(fields[1], { target: { value: "-2" } });
  expect(submit).toBeEnabled();
  expect(fields[1]).not.toHaveAttribute("aria-invalid", "true");
  fireEvent.click(screen.getByRole("button", { name: "Question 2" }));
  for (const field of screen.getAllByRole("textbox")) expect(field).toHaveValue("");
});

it.each([
  { reason: "no previous attempt", history: [] },
  {
    reason: "a later correction",
    history: [
      {
        ...miss,
        answers: ["10", "-2", "48"],
        correct: [true, true, true],
        submittedAt: 3,
        attemptId: "fixed",
      },
      miss,
    ],
  },
])("starts with blank fields after $reason", ({ history }) => {
  render(<Im3SkillPractice sets={skills} initial={question} history={history} />);
  for (const field of screen.getAllByRole("textbox")) expect(field).toHaveValue("");
  expect(screen.getByRole("button", { name: "Check answers" })).toBeEnabled();
});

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
  expect(screen.getByText("Not correct")).toBeDefined();
  expect(screen.getByText(/Recent practice/)).toBeDefined();
  expect(screen.getByText(/b.*−?-10.*Not correct/)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Question 2" }));
  expect(screen.queryByText(/Check the signs/)).toBeNull();
  expect(
    screen.getAllByRole("textbox").every((field) => (field as HTMLInputElement).value === ""),
  ).toBe(true);
});
it("sends the displayed version and asks for a reload if the question changed", async () => {
  const send = vi.fn(
    async (_path: string, _init: RequestInit) => new Response(null, { status: 409 }),
  );
  vi.stubGlobal("fetch", send);
  const forms = sets[0].forms.map((form) => ({ ...form, version: 17 }));
  render(<Im3SkillPractice sets={[{ ...sets[0], forms }]} />);
  const submit = screen.getByRole("button", { name: "Check answers" });
  expect(submit.closest("form")).toHaveAttribute("data-question-version", "17");
  screen
    .getAllByRole("textbox")
    .forEach((field, i) => fireEvent.change(field, { target: { value: ["-1", "10", "200"][i] } }));
  fireEvent.click(submit);
  expect(await screen.findByRole("alert")).toHaveTextContent(/Reload/);
  expect(JSON.parse(String(send.mock.calls[0][1].body))).toMatchObject({ form: 0, version: 17 });
  expect(screen.queryByText("Recent practice")).toBeNull();
  expect(screen.getAllByRole("textbox")[1]).toHaveValue("10");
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

it("restores the older miss separately from the 24 recent answers", async () => {
  const newer = Array.from({ length: 24 }, (_, i) => ({
    ...miss,
    form: 1,
    attemptId: "other-" + i,
    submittedAt: 30 - i,
  }));
  const { container } = render(
    <Im3SkillPractice sets={skills} initial={question} history={[...newer, miss]} />,
  );
  expect(container.querySelectorAll("details")).toHaveLength(24);
  expect(screen.getAllByRole("textbox")[1]).toHaveValue("12");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ correct: [true, true, true], submittedAt: 31 }),
    })),
  );
  fireEvent.change(screen.getAllByRole("textbox")[1], { target: { value: "-2" } });
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
  await screen.findByText(/All steps are correct/);
  fireEvent.click(screen.getByRole("button", { name: "Question 2" }));
  fireEvent.click(screen.getByRole("button", { name: "Question 3" }));
  expect(screen.getAllByRole("textbox")[1]).toHaveValue("");
  expect(container.querySelectorAll("details")).toHaveLength(24);
});
