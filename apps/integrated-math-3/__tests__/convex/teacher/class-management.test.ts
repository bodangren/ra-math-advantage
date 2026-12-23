import { expect, it } from "vitest";
import { makeRosterMockCtx, type ProfileRow } from "../_helpers/mockRosterCtx";
import * as auth from "@/convex/auth";
import type { Id } from "@/convex/_generated/dataModel";

function setup() {
  const owner: ProfileRow = {
    _id: "teacher" as Id<"profiles">,
    username: "teacher",
    role: "teacher",
    organizationId: "school" as Id<"organizations">,
    _creationTime: 1,
    createdAt: 1,
    updatedAt: 1,
  };
  const ctx = makeRosterMockCtx({ profiles: [owner] });
  const run = (name: string, args: object) =>
    Reflect.get(Reflect.get(auth, name), "_handler")(ctx, { teacherProfileId: owner._id, ...args });
  const create = (name = "Period 2") => run("createClass", { name });
  const account = (classId: string, preferredUsername = "river") =>
    run("createStudentAccount", {
      classId,
      student: {
        displayName: "River",
        preferredUsername,
        passwordHash: "fixture",
        passwordSalt: "fixture",
        passwordHashIterations: 1,
      },
    });
  const add = (classId: string) => run("enrollStudent", { classId, username: "river" });
  return { ctx, owner, create, account, add };
}

it("creates a named class for the teacher and avoids duplicate classes", async () => {
  const { create, ctx, owner } = setup();
  expect(await create("   ")).toMatchObject({ ok: false });
  const first = await create("  Period 2 ");
  expect(first).toMatchObject({ ok: true, classId: ctx.classes[0]._id });
  expect(ctx.classes[0]).toMatchObject({ teacherId: owner._id, name: "Period 2", archived: false });
  expect(await create()).toMatchObject({ ok: false });
  expect(ctx.classes).toHaveLength(1);
  owner.role = "student";
  expect(await create("Other")).toMatchObject({ ok: false });
});

it("creates and enrolls once, then adds an existing student to another owned class", async () => {
  const { ctx, create, account, add } = setup();
  const { classId } = await create();
  const first = await account(classId);
  expect(first).toMatchObject({ ok: true, username: "river" });
  expect(ctx.classEnrollments).toMatchObject([
    { studentId: first.studentId, classId, status: "active" },
  ]);
  expect(await account(classId)).toMatchObject({ ok: false });
  expect(ctx.authCredentials).toHaveLength(1);
  expect(await add(classId)).toMatchObject({ ok: false });
  const next = await create("Period 4");
  expect(await add(next.classId)).toMatchObject({ ok: true });
  expect(ctx.classEnrollments).toHaveLength(2);
  expect(ctx.authCredentials).toHaveLength(1);
});

it("never creates an account for an unavailable class", async () => {
  const { ctx, create, account } = setup();
  expect(await account("missing")).toMatchObject({ ok: false });
  const { classId } = await create();
  ctx.classes[0].archived = true;
  expect(await account(classId)).toMatchObject({ ok: false });
  ctx.classes[0].archived = false;
  ctx.classes[0].teacherId = "other" as Id<"profiles">;
  expect(await account(classId)).toMatchObject({ ok: false });
  expect(ctx.profiles).toHaveLength(1);
  expect(ctx.authCredentials).toHaveLength(0);
  expect(ctx.classEnrollments).toHaveLength(0);
});

it("rejects inactive accounts, foreign students and other teachers' classes", async () => {
  const { ctx, owner, create, account, add } = setup();
  const first = await create();
  await account(first.classId);
  const { classId } = await create("Period 4");
  ctx.authCredentials[0].isActive = false;
  expect(await add(classId)).toMatchObject({ ok: false });
  ctx.authCredentials[0].isActive = true;
  ctx.profiles[1].organizationId = "elsewhere" as Id<"organizations">;
  expect(await add(classId)).toMatchObject({ ok: false });
  ctx.profiles[1].organizationId = owner.organizationId;
  ctx.classes[1].teacherId = "other" as Id<"profiles">;
  expect(await add(classId)).toMatchObject({ ok: false });
  ctx.classes[1].teacherId = owner._id;
  ctx.profiles[1].metadata = { createdBy: "other" };
  ctx.classes[0].teacherId = "other" as Id<"profiles">;
  expect(await add(classId)).toMatchObject({ ok: false });
  expect(ctx.classEnrollments).toHaveLength(1);
});

it("limits resets to the assigned teacher and matching active account", async () => {
  const { ctx, create, account, owner } = setup();
  const { classId } = await create();
  const { studentId } = await account(classId);
  ctx.authCredentials.push({
    ...ctx.authCredentials[0],
    _id: "staff" as Id<"auth_credentials">,
    profileId: owner._id,
    username: owner.username,
    role: "teacher",
  });
  const reset = () =>
    Reflect.get(auth.resetStudentPassword, "_handler")(ctx, {
      teacherProfileId: owner._id,
      studentProfileId: studentId,
      passwordHash: "next-verifier",
      passwordSalt: "fixture",
      passwordHashIterations: 1,
    });
  ctx.classEnrollments[0].status = "withdrawn";
  expect(await reset()).toMatchObject({ ok: false });
  ctx.classEnrollments[0].status = "active";
  ctx.classes[0].archived = true;
  expect(await reset()).toMatchObject({ ok: false });
  ctx.classes[0].archived = false;
  ctx.classes[0].teacherId = "other" as Id<"profiles">;
  expect(await reset()).toMatchObject({ ok: false });
  ctx.classes[0].teacherId = owner._id;
  for (const credential of ctx.authCredentials) {
    credential.isActive = false;
    expect(await reset()).toMatchObject({ ok: false });
    credential.isActive = true;
  }
  expect(ctx.patchSpy).not.toHaveBeenCalled();
  expect(await reset()).toMatchObject({ ok: true, studentId });
  expect(ctx.authCredentials[0].passwordHash).toBe("next-verifier");
  ctx.authCredentials.shift();
  expect(await reset()).toMatchObject({ ok: false });
  expect(ctx.authCredentials).toHaveLength(1);
});

it("can add a class after more than 100 archived classes", async () => {
  const { ctx, create } = setup();
  await create();
  const old = { ...ctx.classes[0], archived: true };
  ctx.classes.push(...Array.from({ length: 101 }, () => ({ ...old })));
  expect(await create("New term")).toMatchObject({ ok: true });
});
