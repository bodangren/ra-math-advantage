import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import Page from "@/app/teacher/[course]/assessments/page";
import im1 from "@/curriculum/im1/assessment-forms.json";
import im2 from "@/curriculum/im2/assessment-forms.json";
import im1Checks from "@/curriculum/im1/standard-checks.json";
import im2Checks from "@/curriculum/im2/standard-checks.json";
import im1Confirm from "@/curriculum/im1/checkpoint-confirmations.json";
import im2Confirm from "@/curriculum/im2/checkpoint-confirmations.json";

const { teacher, access } = vi.hoisted(() => ({ teacher: vi.fn(), access: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: teacher }));
vi.mock("@/lib/convex/server", () => ({
  internal: { auth: { listCourseAccess: "courses" } },
  fetchInternalQuery: access,
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("Not found");
  },
  redirect: (path: string) => {
    throw new Error(path);
  },
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
function html(text: string) {
  return renderToStaticMarkup(<>{text}</>);
}

it("asks for the table that the im1 graph criteria require at every stage", () => {
  const check = im1Checks["F-IF.B.4"];
  for (const form of ["entry", "return", "confirmation"] as const) {
    expect(check[form].prompt).toMatch(/\btable\b/i);
    expect(check[form].solution).toMatch(/\btable\b/i);
  }
});

it("limits the im1 tank model to its stated time interval", () => {
  const { solution } = im1Checks["F-IF.A.2"].return;
  expect(solution).toContain("V(15) = 0");
  expect(solution).toMatch(/V\(16\) is (undefined|outside)/);
});

it("requires distinct lines in both directions of each im1 parallel slope test", () => {
  const check = im1Checks["G-GPE.B.5"];
  for (const form of ["entry", "return", "confirmation"] as const) {
    expect(check[form].solution).toMatch(/\bdistinct\b/i);
  }
});

it("counts im1 borrowers once even when they borrow multiple books", () => {
  const { solution } = im1Checks["S-ID.B.5"].entry;
  expect(solution).toMatch(/no fiction|without fiction|did not borrow fiction/i);
  expect(solution).toContain("38/80 of all borrowers");
});

it("shows every consecutive sales change in the im1 checkpoint key", () => {
  const { prompt, solution } = im1Confirm["module-5-lesson-4"];
  const sales = Array.from(prompt.matchAll(/\(\d+, (\d+)\)/g), (pair) => Number(pair[1]));
  const changes = sales.slice(1).map((value, i) => value - sales[i]);
  expect(changes).toHaveLength(6);
  expect(solution).toContain(changes.join(", ").replaceAll("-", "−"));
  expect(solution).toContain(changes.filter((change) => change < 0).length + " decreases");
});

for (const [course, items, checks, confirmations] of [
  ["im1", im1, im1Checks, im1Confirm],
  ["im2", im2, im2Checks, im2Confirm],
] as const) {
  const path = "/teacher/" + course + "/assessments";
  const page = async (search: Record<string, string | undefined> = {}) =>
    renderToStaticMarkup(
      await Page({
        params: Promise.resolve({ course }),
        searchParams: Promise.resolve(search),
      }),
    );
  function allow() {
    teacher.mockResolvedValue({ sub: "staff", role: "teacher", organizationId: "school" });
    access.mockResolvedValue([{ courseKey: course, status: "active" }]);
  }
  it("requires a teacher with access to " + course + " for every assessment view", async () => {
    allow();
    teacher.mockRejectedValueOnce(new Error("Sign in"));
    await expect(page()).rejects.toThrow("Sign in");
    expect(teacher).toHaveBeenLastCalledWith(path);
    access.mockResolvedValue([{ courseKey: course === "im1" ? "im2" : "im1", status: "active" }]);
    for (const request of [
      { block: "1", form: "retake", view: "key" },
      { standard: Object.keys(checks)[0], form: "review", view: "key" },
      { checkpoint: Object.keys(confirmations)[0], view: "key" },
    ] as const)
      await expect(page(request)).rejects.toThrow("/teacher/dashboard");
    expect(access).toHaveBeenLastCalledWith("courses", { profileId: "staff" });
    allow();
    await expect(page({ checkpoint: "unknown", view: "key" })).rejects.toThrow("Not found");
    await expect(page({ skill: "unknown", view: "key" })).rejects.toThrow("Not found");
  });
  it(
    "keeps all nine " + course + " assessments and retakes separate from their teacher keys",
    async () => {
      allow();
      const schedule = await page();
      expect(schedule.match(/Initial test for Block/g)).toHaveLength(9);
      expect(schedule).toContain('action="' + path + '"');
      expect(schedule).toContain('href="' + path + '?block=1&amp;form=initial"');
      expect(schedule).not.toContain("/teacher/assessments");
      for (const form of ["initial", "retake"] as const) {
        let questions = "",
          keys = "";
        for (let i = 1; i <= 9; i++) {
          const block = String(i);
          const copy = await page({ block, form });
          const guide = await page({ block, form, view: "key" });
          expect(copy).toContain(
            'href="' + path + "?block=" + block + "&amp;form=" + form + '&amp;view=key"',
          );
          expect(copy).not.toContain("Teacher key");
          expect(guide).toContain("Teacher key");
          expect(guide).not.toContain("/teacher/assessments");
          questions += copy;
          keys += guide;
        }
        for (const pair of Object.values(items)) {
          const task = pair[form];
          expect(schedule).not.toContain(html(task.prompt));
          expect(questions).toContain(html(task.prompt));
          expect(questions).not.toContain("<p>" + html(task.solution) + "</p>");
          expect(keys).toContain(html(task.solution));
          expect(keys).toContain(html(task.criteria.replace(/1 point for /gi, "Check for ")));
        }
      }
    },
  );
  it(
    "opens each " + course + " standards check, review and independent confirmation in this course",
    async () => {
      allow();
      for (const [standard, check] of Object.entries(checks)) {
        const review = await page({ standard, form: "review", view: "key" });
        expect(review).toContain('href="' + path + "?standard=" + standard + '"');
        for (const form of ["entry", "return", "confirmation"] as const) {
          const copy = await page({ standard, form });
          const key = await page({ standard, form, view: "key" });
          expect(copy).not.toContain("/teacher/assessments");
          expect(copy).toContain(html(check[form].prompt));
          expect(copy).not.toContain(html(check[form].solution));
          expect(key).toContain(html(check[form].solution));
        }
      }
      for (const [checkpoint, task] of Object.entries(confirmations)) {
        const copy = await page({ checkpoint });
        expect(copy).toContain('href="' + path + "?checkpoint=" + checkpoint + '&amp;view=key"');
        expect(copy).toContain(html(task.prompt));
        expect(copy).not.toContain(html(task.solution));
        expect(await page({ checkpoint, view: "key" })).toContain(html(task.solution));
      }
    },
  );
}
