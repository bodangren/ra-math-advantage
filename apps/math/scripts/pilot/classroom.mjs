// Run with Node 24. Use a dedicated test teacher and a new run ID each time.
// Set PILOT_ORIGIN, PILOT_COURSE, PILOT_RUN_ID, PILOT_TEACHER_USERNAME and
// PILOT_TEACHER_PASSWORD in the environment. PILOT_SIZE=1 selects a smoke check.
// A nonlocal HTTPS target also requires PILOT_LIVE_CONFIRM=origin/course/runId/size.
// Each run creates a permanent synthetic class and new synthetic accounts.
// The report contains counts and timings only. Record the network route separately.
import { JSDOM } from "jsdom";

const im3Skill = "math.us-hs.skill.build-and-simplify-a-quadratic-profit-model-from-context";
const skills = "/student/im3/practice/skills";
const classes = "/api/teacher/classes";
const lessonId = "module-1-lesson-1";

function check(condition) {
  if (!condition) throw new Error("Rehearsal check failed.");
}

// Inspect rendered work only. Serialized page data must not count as a saved result.
function visible(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
}

function gradebookRows(html, students, classId) {
  check(html.includes('data-testid="teacher-gradebook"'));
  const header = html.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/)?.[1];
  check(header?.match(/<span[^>]*>Lesson ([0-9.]+)<\/span>/)?.[1] === "1.1");
  const body = html.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/)?.[1];
  const rows = body?.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/g) ?? [];
  check(rows.length === students.length);
  return students.filter(({ displayName, id }) =>
    rows.some(
      (row) =>
        row.includes(`>${displayName}</a>`) &&
        row.includes(`?id=${id}&amp;classId=${classId}`) &&
        row.match(/data-testid="teacher-gradebook-cell"[^>]*>([^<]*)<\/a>/)?.[1] === "In Progress",
    ),
  ).length;
}

// Submit the bound action served with the selected class and lesson. Never post to a supplied URL.
async function assignLesson(teacher, course, classId) {
  const path = `/teacher/${course}/lessons?classId=${classId}`;
  const preview = `/teacher/${course}/lesson/${lessonId}?classId=${classId}`;
  async function fields(assigned) {
    const page = JSDOM.fragment(await teacher(path));
    const form = page.querySelector(`a[href="${preview}"]`)?.parentElement?.nextElementSibling;
    check(form?.matches("form") && form.querySelector('[data-testid="teacher-assign-toggle"]'));
    const data = new FormData();
    for (const input of form.querySelectorAll('input[type="hidden"][name]'))
      data.append(input.name, input.value);
    check(
      data.get("classId") === classId &&
        data.get("lessonId") &&
        data.get("isAssigned") === String(assigned),
    );
    return data;
  }
  const form = await fields(false);
  await teacher(path, form);
  check((await fields(true)).get("lessonId") === form.get("lessonId"));
}

function checkpointRows(html, students, classId) {
  const page = JSDOM.fragment(html);
  check(page.querySelector('select[name="classId"] option[selected]')?.value === classId);
  const table = page.querySelector('[aria-label="Checkpoint results"] table');
  check(table?.tHead?.rows[0]?.cells[1]?.querySelector("span")?.textContent.startsWith("1.1 "));
  const rows = Array.from(table.tBodies[0].rows);
  check(rows.length === students.length);
  return students.filter(({ user, displayName }) =>
    rows.some(
      (row) =>
        row.cells[0]?.querySelector("span")?.textContent === user &&
        row.cells[0].textContent.trim() === displayName + user &&
        row.cells[1]?.textContent.trim() === "Correct on first try",
    ),
  ).length;
}

export async function rehearse(env, send) {
  const {
    PILOT_ORIGIN: origin,
    PILOT_COURSE: course,
    PILOT_RUN_ID: runId,
    PILOT_TEACHER_USERNAME: username,
    PILOT_TEACHER_PASSWORD: password,
    PILOT_SIZE: size = "40",
  } = env;
  const url = new URL(origin);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  check(url.origin === origin && ["http:", "https:"].includes(url.protocol));
  check(
    local ||
      (url.protocol === "https:" &&
        env.PILOT_LIVE_CONFIRM === `${origin}/${course}/${runId}/${size}`),
  );
  check(
    (local && username === "teacher@demo") || /^(?:pilot|synthetic)_[a-z0-9_]+$/.test(username),
  );
  check(
    password &&
      ["im1", "im2", "im3", "precalc"].includes(course) &&
      ["1", "40"].includes(size) &&
      runId &&
      /^[a-z0-9]{5,10}$/.test(runId),
  );
  const im3 = course === "im3";
  const answer = course === "im1" ? "47" : course === "im2" ? "4" : undefined;
  const lesson =
    course === "precalc"
      ? "/student/precalc/lesson/1-1-change-in-tandem"
      : `/student/${course}/lesson/${lessonId}`;
  const report = {
    course,
    runId,
    students: Number(size),
    created: 0,
    signedIn: 0,
    saved: 0,
    reloaded: 0,
    gradebook: 0,
    http429: 0,
    providerLimits: 0,
    httpErrors: {},
    failures: {},
    passed: false,
  };
  const times = [];
  function fail(stage) {
    report.failures[stage] = (report.failures[stage] ?? 0) + 1;
  }
  function client() {
    let cookie;
    return async (path, body, extraHeaders) => {
      const headers = new Headers({ Origin: origin, ...extraHeaders });
      const form = body instanceof FormData;
      if (body && !form) headers.set("Content-Type", "application/json");
      if (cookie) headers.set("Cookie", cookie);
      const response = await send(origin + path, {
        method: body ? "POST" : "GET",
        headers,
        body: form ? body : JSON.stringify(body),
        redirect: "error",
        signal: AbortSignal.timeout(60000),
      });
      const text = await response.text();
      if (!response.ok) {
        const status = response.status;
        report.httpErrors[status] = (report.httpErrors[status] ?? 0) + 1;
        if (status === 429) report.http429++;
        if (
          /quota|rate.?limit|resource.?limit|overloaded|too many requests|exceeded.*limit|error 1102/i.test(
            text,
          )
        )
          report.providerLimits++;
        throw new Error("Request failed.");
      }
      if (path === "/api/auth/login") {
        cookie = response.headers
          .getSetCookie()
          .find((value) => value.startsWith("bm_session="))
          ?.split(";")[0];
        check(cookie && cookie.length > "bm_session=".length);
      }
      return path.startsWith("/api/") ? JSON.parse(text) : visible(text);
    };
  }
  async function login(request, user, secret, role) {
    check((await request("/api/auth/login", { username: user, password: secret })).ok === true);
    const session = await request("/api/auth/session");
    check(
      session.authenticated &&
        session.user.role === role &&
        session.user.username === user &&
        session.user.id,
    );
    return session.user.id;
  }

  const teacher = client();
  const students = [];
  let stage = "teacher";
  try {
    await login(teacher, username, password, "teacher");
    stage = "class";
    const { classId } = await teacher(classes, {
      action: "create",
      name: `Synthetic ${course} ${runId}`,
      courseKey: course,
      academicYear: "2026-2027",
    });
    check(typeof classId === "string" && /^[\w-]+$/.test(classId));
    if (answer) {
      stage = "assignment";
      await assignLesson(teacher, course, classId);
    }
    stage = "account";
    for (let i = 1; i <= report.students; i++) {
      const tag = `${course}_${runId}_${String(i).padStart(2, "0")}`;
      const displayName = `Synthetic ${tag}`;
      const user = "p_" + tag;
      const account = await teacher(classes, {
        action: "account",
        classId,
        username: user,
        displayName,
      });
      check(account.username === user && account.password);
      students.push({ request: client(), user, secret: account.password, tag, displayName });
      report.created++;
    }

    // Wait for the complete group at each step. Do not retry or hide a limit.
    async function wave(label, work) {
      await Promise.all(
        students.map(async (student) => {
          if (student.failed) return;
          try {
            await work(student);
          } catch {
            student.failed = true;
            fail(label);
          }
        }),
      );
    }
    await wave("login", async (student) => {
      student.id = await login(student.request, student.user, student.secret, "student");
      student.secret = undefined;
      report.signedIn++;
    });
    await wave("open", async (student) => {
      const html = await student.request(lesson);
      if (answer) {
        check(
          /<h2[^>]*id="checkpoint-title"[^>]*>Checkpoint<\/h2>/.test(html) &&
            html.includes(">Check answer</button>"),
        );
      } else if (im3) {
        check(html.includes("Explore"));
        const practice = await student.request(skills);
        check(practice.includes(`value="${im3Skill}"`));
        student.version = Number(practice.match(/data-question-version="(\d+)"/)?.[1]);
        check(student.version > 0);
      } else {
        const guided = html.match(/<h2>Guided Practice<\/h2>([\s\S]*?)<\/section>/)?.[1];
        student.phaseId = guided?.match(/<textarea\b[^>]*\bid="response-([\w-]+)"/)?.[1];
        check(student.phaseId);
        student.work = `${student.tag}. From hour 10 to hour 12, the temperature increases from 70 to 76.`;
      }
    });
    await wave("save", async (student) => {
      const start = performance.now();
      if (answer) {
        const { state } = await student.request(
          "/api/course-checkpoint",
          { courseKey: course, lessonSlug: lessonId, ordinal: 0, answer },
          { "x-lesson-user": student.id },
        );
        check(state?.stage === "solved" && state.ordinal === 1 && state.lastAnswer === answer);
      } else if (im3) {
        const saved = await student.request(
          "/api/practice/im3-skills",
          {
            attemptId: student.tag,
            id: im3Skill,
            form: 0,
            version: student.version,
            answers: ["-1", "10", "200"],
          },
          { "x-lesson-user": student.id },
        );
        check(saved.correct?.length === 3 && saved.correct.every((value) => value === true));
      } else {
        const saved = await student.request(
          "/api/precalc/course/response",
          { phaseId: student.phaseId, response: student.work },
          { "Idempotency-Key": student.tag, "x-lesson-user": student.id },
        );
        check(typeof saved.id === "string" && saved.id.length > 0);
      }
      times.push(performance.now() - start);
      report.saved++;
    });
    // IM3 skill attempts retain the answers. Only lesson phases update the gradebook.
    if (im3)
      await wave("phase", async (student) => {
        const saved = await student.request("/api/phases/complete", {
          lessonId,
          phaseNumber: 1,
          timeSpent: 0,
          idempotencyKey: student.tag,
        });
        check(saved.success === true && saved.nextPhaseUnlocked === true);
      });
    await wave("reload", async (student) => {
      const html = await student.request(im3 ? skills : lesson);
      if (answer) {
        check(
          /<h2[^>]*id="checkpoint-title"[^>]*>Checkpoint complete<\/h2>/.test(html) &&
            html.includes(`>Your answer: ${answer}</p>`),
        );
      } else if (im3) {
        check(
          html.includes("Recent practice") &&
            html.includes(
              "Build and simplify a quadratic profit model from context · Question 1 · 3 of 3 correct",
            ),
        );
        for (const answer of ["a · -1", "b · 10", "c · 200"])
          check(html.includes(`<li>${answer} · Correct</li>`));
      } else {
        check(html.includes("Your submitted work (1)") && html.includes(`>${student.work}</p>`));
      }
      report.reloaded++;
    });
    stage = "gradebook";
    report.gradebook = answer
      ? checkpointRows(
          await teacher(`/teacher/${course}/checkpoints?unit=1&classId=${classId}`),
          students,
          classId,
        )
      : gradebookRows(
          await teacher(`/teacher/gradebook?unit=1&course=${course}&classId=${classId}`),
          students,
          classId,
        );
    check(report.gradebook === report.students);
    report.passed = report.reloaded === report.students;
  } catch {
    fail(stage);
  }
  times.sort((a, b) => a - b);
  return {
    ...report,
    p95SaveMs: times.length ? Math.ceil(times[Math.ceil(times.length * 0.95) - 1]) : null,
  };
}

if (import.meta.main) {
  try {
    const report = await rehearse(process.env, fetch);
    console.log(JSON.stringify(report));
    if (!report.passed) process.exitCode = 1;
  } catch {
    console.error("Check the pilot settings. Use a dedicated test teacher and a unique run ID.");
    process.exitCode = 1;
  }
}
