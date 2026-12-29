import { describe, expect, it, vi } from "vitest";
import { rehearse } from "../../scripts/pilot/classroom.mjs";

const env = {
  PILOT_ORIGIN: "http://127.0.0.1:3000",
  PILOT_COURSE: "im3",
  PILOT_RUN_ID: "demo01",
  PILOT_TEACHER_USERNAME: "pilot_teacher",
  PILOT_TEACHER_PASSWORD: "fake-only",
};

function classroom(course = "im3", failure = "") {
  const roster = new Map<string, string>();
  const responses = new Map<string, string>();
  const progress = new Set<string>();
  let assigned = false;
  let pending = 0,
    peak = 0;
  const request = vi.fn(async (url: string, options: RequestInit) => {
    const { pathname, searchParams, origin } = new URL(url);
    const headers = new Headers(options.headers);
    const form = options.body instanceof FormData ? options.body : null;
    const body = form ? Object.fromEntries(form) : JSON.parse(String(options.body ?? "{}"));
    const name = headers.get("cookie")?.replace(/^bm_session=/, "") ?? "";
    const teacher = name === env.PILOT_TEACHER_USERNAME || name === "teacher@demo";
    const ok = (data: unknown) => Response.json(data);
    const bad = () => new Response("private response", { status: 400 });
    if (
      options.redirect !== "error" ||
      headers.get("origin") !== origin ||
      options.method !== (options.body ? "POST" : "GET")
    )
      return bad();
    if (pathname === "/api/auth/login") {
      if (
        body.username === env.PILOT_TEACHER_USERNAME || body.username === "teacher@demo"
          ? body.password !== "fake-only"
          : !roster.has(body.username) || body.password !== "temporary-" + body.username
      )
        return bad();
      return Response.json(
        { ok: true },
        { headers: { "Set-Cookie": `bm_session=${body.username}; HttpOnly; Path=/` } },
      );
    }
    if (!teacher && !roster.has(name)) return bad();
    if (pathname === "/api/auth/session")
      return ok({
        authenticated: true,
        user: {
          id: "id" + name,
          role: teacher && failure !== "role" ? "teacher" : "student",
          username: name,
        },
      });
    if (teacher && pathname === "/api/teacher/classes") {
      if (
        body.action === "create" &&
        body.name.startsWith("Synthetic ") &&
        body.courseKey === course &&
        body.academicYear === "2026-2027"
      )
        return ok({ classId: "section1" });
      if (
        body.action !== "account" ||
        body.classId !== "section1" ||
        !/^p_(im[123]|precalc)_demo01_\d\d$/.test(body.username)
      )
        return bad();
      if (failure === "collision") return new Response("Choose another username.", { status: 409 });
      roster.set(body.username, body.displayName);
      return ok({ username: body.username, password: "temporary-" + body.username });
    }
    if (teacher && searchParams.get("classId") === "section1") {
      if (pathname === `/teacher/${course}/lessons`) {
        if (options.method === "POST") {
          if (
            !form ||
            headers.has("Content-Type") ||
            assigned ||
            body.classId !== "section1" ||
            body.lessonId !== "lesson11" ||
            body.isAssigned !== "false" ||
            body["$ACTION_REF_1"] !== "" ||
            body["$ACTION_1:0"] !== '{"id":"bound"}'
          )
            return bad();
          assigned = failure !== "assignment";
        }
        const row = (
          number: number,
        ) => `<div><div><a href="/teacher/${course}/lesson/module-1-lesson-${number}?classId=section1">Preview</a></div>
          <form action="" method="POST" enctype="multipart/form-data">
          <input type="hidden" name="$ACTION_REF_1"/><input type="hidden" name="$ACTION_1:0" value="{&quot;id&quot;:&quot;bound&quot;}"/>
          <input type="hidden" name="classId" value="${failure === "foreign" ? "section2" : "section1"}"/>
          <input type="hidden" name="lessonId" value="lesson1${number}"/><input type="hidden" name="isAssigned" value="${assigned}"/>
          <button data-testid="teacher-assign-toggle">${assigned ? "Unassign" : "Assign"}</button></form></div>`;
        return new Response(row(2) + row(1));
      }
      if (pathname === `/teacher/${course}/checkpoints` && searchParams.get("unit") === "1") {
        const rows = [...roster]
          .map(
            ([user, display]) =>
              `<tr><th scope="row">${display}<span>${failure === "other-student" ? "another" : user}</span></th>
          <td>${responses.has(user) && failure !== "wrong-cell" ? "Correct on first try" : "No checkpoint result"}</td>
          <td>Correct on first try</td></tr>`,
          )
          .join("");
        return new Response(`<select name="classId"><option value="section1" ${failure === "other-class" ? "" : 'selected=""'}>Synthetic ${course} demo01</option></select>
          <div aria-label="Checkpoint results"><table><thead><tr><th>Student</th><th><span>1<!-- -->.<!-- -->${failure === "other-lesson" ? 3 : 1} Topic</span></th><th><span>1.2 Later</span></th></tr></thead><tbody>${rows}</tbody></table></div>`);
      }
    }
    if (
      teacher &&
      pathname === "/teacher/gradebook" &&
      searchParams.get("classId") === "section1" &&
      searchParams.get("course") === course &&
      searchParams.get("unit") === "1"
    ) {
      const rows = [...roster]
        .map(
          ([username, displayName]) =>
            `<tr><td><a href="/teacher/students?id=id${username}&amp;classId=section1">${displayName}</a></td><td><a data-testid="teacher-gradebook-cell">${progress.has(username) && failure !== "wrong-cell" ? "In Progress" : "Not Started"}</a></td><td><a data-testid="teacher-gradebook-cell">Completed</a></td></tr>`,
        )
        .join("");
      return new Response(
        `<div data-testid="teacher-gradebook"><table><thead><tr><th>Student</th><th><span>Lesson <!-- -->1<!-- -->.<!-- -->1</span></th></tr></thead><tbody>${rows}</tbody></table></div>`,
      );
    }
    if (teacher) return bad();
    if (assigned && pathname === `/student/${course}/lesson/module-1-lesson-1`) {
      const answer = responses.get(name);
      const saved = `<h2 id="checkpoint-title">Checkpoint complete</h2><p>Your answer: <!-- -->${failure === "wrong-answer" ? "0" : answer}</p>`;
      const open = '<h2 id="checkpoint-title">Checkpoint</h2><button>Check answer</button>';
      return new Response(
        `<section id="checkpoint">${answer && failure !== "missing" ? saved : open}<script>${saved}</script></section>`,
      );
    }
    if (pathname === "/student/precalc/lesson/1-1-change-in-tandem") {
      const text = responses.get(name);
      return new Response(
        `<section id="phase-abc"><h2>Guided Practice</h2><textarea id="response-abc"></textarea>${text ? `<details><summary>Your submitted work (1)</summary><article><p class="whitespace-pre-wrap">${text}</p></article></details>` : ""}</section>`,
      );
    }
    if (pathname === "/student/im3/lesson/module-1-lesson-1")
      return new Response("<h2>Explore</h2>");
    if (pathname === "/student/im3/practice/skills") {
      const saved = responses.has(name) && failure !== "missing";
      return new Response(
        `<select><option value="math.us-hs.skill.build-and-simplify-a-quadratic-profit-model-from-context">1.1</option></select><form data-question-version="17"></form>${saved ? "<h2>Recent practice</h2><details><summary>Build and simplify a quadratic profit model from context · Question <!-- -->1 · 3 of 3 correct</summary><ul><li>a · -1 · Correct</li><li>b · 10 · Correct</li><li>c · 200 · Correct</li></ul></details>" : ""}`,
      );
    }
    if (
      pathname === "/api/phases/complete" &&
      body.lessonId === "module-1-lesson-1" &&
      body.phaseNumber === 1 &&
      body.idempotencyKey &&
      body.timeSpent >= 0 &&
      responses.has(name)
    ) {
      progress.add(name);
      return ok({ success: true, nextPhaseUnlocked: true });
    }
    if (failure === "limited") return new Response("private", { status: 429 });
    if (failure === "provider")
      return new Response("private provider quota exceeded", { status: 503 });
    if (failure === "throw") throw new Error("private client data");
    pending++;
    peak = Math.max(pending, peak);
    await Promise.resolve();
    pending--;
    if (
      assigned &&
      pathname === "/api/course-checkpoint" &&
      headers.get("x-lesson-user") === "id" + name &&
      body.courseKey === course &&
      body.lessonSlug === "module-1-lesson-1" &&
      body.ordinal === 0 &&
      body.answer === (course === "im1" ? "47" : "4") &&
      !responses.has(name)
    ) {
      responses.set(name, body.answer);
      return ok({
        state: {
          stage: failure === "unsolved" ? "step" : "solved",
          ordinal: 1,
          lastAnswer: body.answer,
        },
      });
    }
    if (
      pathname === "/api/precalc/course/response" &&
      headers.get("x-lesson-user") === "id" + name &&
      body.phaseId === "abc" &&
      body.response &&
      headers.has("Idempotency-Key")
    ) {
      progress.add(name);
      responses.set(name, body.response);
      return ok({ id: "saved" });
    }
    if (
      pathname === "/api/practice/im3-skills" &&
      headers.get("x-lesson-user") === "id" + name &&
      body.id === "math.us-hs.skill.build-and-simplify-a-quadratic-profit-model-from-context" &&
      body.form === 0 &&
      body.version === 17 &&
      body.attemptId &&
      body.answers.join(",") === "-1,10,200"
    ) {
      responses.set(name, body.attemptId);
      return ok({ correct: [true, true, true], submittedAt: 100 });
    }
    return bad();
  });
  return { request, peak: () => peak, responses };
}

describe("synthetic classroom rehearsal", () => {
  it.each(["im1", "im2", "im3", "precalc"])(
    "saves concurrently and checks each %s reload and gradebook row",
    async (course) => {
      const test = classroom(course);
      const report = await rehearse({ ...env, PILOT_COURSE: course }, test.request);
      expect(report).toMatchObject({
        passed: true,
        students: 40,
        saved: 40,
        reloaded: 40,
        gradebook: 40,
        http429: 0,
        providerLimits: 0,
      });
      expect(report.p95SaveMs).toBeGreaterThanOrEqual(0);
      expect(test.peak()).toBe(40);
      expect(test.responses.size).toBe(40);
      if (course === "im3" || course === "precalc")
        expect(new Set(test.responses.values()).size).toBe(40);
      expect(JSON.stringify(report)).not.toMatch(/fake-only|temporary-|bm_session|pilot_teacher/);
    },
  );
  it.each([
    ["foreign", "assignment"],
    ["assignment", "assignment"],
    ["unsolved", "save"],
    ["missing", "reload"],
    ["wrong-answer", "reload"],
    ["other-class", "gradebook"],
    ["other-student", "gradebook"],
    ["other-lesson", "gradebook"],
    ["wrong-cell", "gradebook"],
  ])("rejects an unconfirmed checkpoint on %s", async (failure, stage) => {
    const { request } = classroom("im2", failure);
    const report = await rehearse({ ...env, PILOT_COURSE: "im2", PILOT_SIZE: "1" }, request);
    expect(report).toMatchObject({ passed: false, failures: { [stage]: 1 } });
    if (failure === "foreign")
      expect(request.mock.calls.some(([, options]) => options.body instanceof FormData)).toBe(
        false,
      );
  });
  it.each([
    { PILOT_COURSE: "im4" },
    {
      PILOT_COURSE: "im1",
      PILOT_ORIGIN: "https://math.example",
      PILOT_LIVE_CONFIRM: "https://math.example/im2/demo01/40",
    },
    { PILOT_RUN_ID: "" },
    { PILOT_TEACHER_USERNAME: "teacher" },
    { PILOT_SIZE: "41" },
    { PILOT_ORIGIN: "https://math.example" },
    { PILOT_ORIGIN: "http://localhost.example" },
    {
      PILOT_ORIGIN: "https://math.example",
      PILOT_TEACHER_USERNAME: "teacher@demo",
      PILOT_LIVE_CONFIRM: "https://math.example/im3/demo01/40",
    },
    {
      PILOT_ORIGIN: "http://math.example",
      PILOT_LIVE_CONFIRM: "http://math.example/im3/demo01/40",
    },
    {
      PILOT_ORIGIN: "https://math.example",
      PILOT_LIVE_CONFIRM: "https://math.example/im3/demo01/1",
    },
  ])("rejects unsafe settings before login", async (change) => {
    const request = vi.fn();
    await expect(rehearse({ ...env, ...change }, request)).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  });
  it.each([
    { PILOT_TEACHER_USERNAME: "teacher@demo" },
    {
      PILOT_ORIGIN: "https://math.example",
      PILOT_LIVE_CONFIRM: "https://math.example/im3/demo01/1",
    },
  ])("supports a separately configured one-student smoke check", async (settings) => {
    const { request } = classroom();
    const result = await rehearse({ ...env, ...settings, PILOT_SIZE: "1" }, request);
    expect(result).toMatchObject({ passed: true, students: 1, gradebook: 1 });
  });
  it.each(["role", "collision", "limited", "provider", "throw", "missing", "wrong-cell"])(
    "fails closed on %s without exposing private values",
    async (failure) => {
      const { request } = classroom("im3", failure);
      const report = await rehearse({ ...env, PILOT_SIZE: "1" }, request);
      expect(report.passed).toBe(false);
      expect(JSON.stringify(report)).not.toMatch(
        /private|fake-only|temporary-|bm_session|pilot_teacher/,
      );
      if (failure === "limited") expect(report.http429).toBe(1);
      if (failure === "provider") expect(report.providerLimits).toBe(1);
      if (failure === "role") expect(request).toHaveBeenCalledTimes(2);
      if (failure === "collision") expect(request).toHaveBeenCalledTimes(4);
      if (failure === "missing") expect(report.reloaded).toBe(0);
      if (failure === "wrong-cell") expect(report.gradebook).toBe(0);
    },
  );
});
