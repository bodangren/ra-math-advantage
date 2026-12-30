import { expect, test, type APIRequestContext } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });
test.describe.configure({ retries: 0 });

type Account = { username: string; password: string };
type Student = Account & { studentId: string; displayName: string };

async function signIn(request: APIRequestContext, { username, password }: Account) {
  const response = await request.post("/api/auth/login", {
    data: { username, password },
    maxRedirects: 0,
  });
  return response.status();
}

test("25 students and a teacher sign in from one local address", async ({
  browser,
  baseURL,
  request,
  page,
}) => {
  test.skip(process.env.BM2_E2E_CLASS_LOGIN !== "1", "Use a disposable local class.");
  test.setTimeout(180000);
  if (
    !baseURL ||
    baseURL !== process.env.BM2_E2E_BASE_URL ||
    !/^https:\/\/127\.0\.0\.1:\d+$/.test(baseURL) ||
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.NEXT_PUBLIC_CONVEX_URL ?? "")
  ) {
    throw new Error("Use the local Worker and the local Convex fixture.");
  }
  const password = process.env.BM2_E2E_TEACHER_PASSWORD;
  if (!password) throw new Error("Set the local teacher password.");
  const teacher = { username: process.env.BM2_E2E_TEACHER ?? "demo_teacher", password };

  // Create the class in a separate session. The teacher signs in again after the class.
  expect(await signIn(request, teacher)).toBe(200);
  const stamp = Date.now();
  const batch = Array.from({ length: 25 }, (_, i) => ({
    displayName: `Local learner ${stamp} ${i + 1}`,
    username: `bm2_class_${stamp}_${i + 1}`,
  }));
  const created = await request.post("/api/users/bulk-create-students", {
    data: { students: batch },
    maxRedirects: 0,
  });
  expect(created.status()).toBe(201);
  const { students }: { students: Student[] } = await created.json();
  expect(students.length).toBe(batch.length);
  expect(new Set(students.map((s) => s.studentId)).size).toBe(batch.length);
  expect(new Set(students.map((s) => s.username)).size).toBe(batch.length);
  expect(new Set(students.map((s) => s.password)).size).toBe(batch.length);

  const contexts = await Promise.all(
    students.map(() => browser.newContext({ baseURL, ignoreHTTPSErrors: true })),
  );
  try {
    const started = Date.now();
    const statuses = await Promise.all(
      contexts.map((context, i) => signIn(context.request, students[i])),
    );
    console.log("Class sign-in time in milliseconds", Date.now() - started);
    const teacherStatus = await signIn(page.request, teacher);
    expect(statuses.filter((status) => status !== 200)).toEqual([]);
    expect(teacherStatus).toBe(200);

    // A targeted lockout must not affect a different student behind the same address.
    const locked = students[0];
    for (let i = 0; i < 10; i++)
      expect(
        await signIn(contexts[0].request, {
          username: locked.username,
          password: crypto.randomUUID(),
        }),
      ).toBe(401);
    expect(await signIn(contexts[0].request, locked)).toBe(429);
    expect(await signIn(contexts[1].request, students[1])).toBe(200);
    const reset = await request.post("/api/users/reset-student-password", {
      data: { studentId: locked.studentId },
      maxRedirects: 0,
    });
    expect(reset.status()).toBe(200);
    const before = await contexts[0].request.get("/api/auth/session");
    expect((await before.json()).authenticated).toBe(false);
    expect(await signIn(contexts[0].request, await reset.json())).toBe(200);

    const openings = await Promise.allSettled(
      contexts.map(async (context, i) => {
        const session = await context.request.get("/api/auth/session", { maxRedirects: 0 });
        expect(session.status()).toBe(200);
        const { authenticated, user } = await session.json();
        expect(authenticated).toBe(true);
        expect(
          user.role === "student" &&
            user.id === students[i].studentId &&
            user.username === students[i].username,
        ).toBe(true);
        const lesson = await context.newPage();
        await lesson.goto("/student/lesson/unit-1-lesson-3?phase=1");
        await expect(lesson.getByText("Lesson 3 of 11", { exact: true })).toBeVisible({
          timeout: 30000,
        });
        await lesson.close();
      }),
    );
    const failures = openings.filter((x) => x.status === "rejected");
    console.log("Class lesson opens", openings.length - failures.length);
    expect(failures.length).toBe(0);

    await page.goto("/teacher/dashboard");
    const roster = page.getByRole("list", { name: "Students" });
    for (const { displayName, studentId } of students) {
      await expect(roster.getByRole("link", { name: displayName, exact: true })).toHaveAttribute(
        "href",
        "/teacher/students/" + studentId,
      );
    }
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});
