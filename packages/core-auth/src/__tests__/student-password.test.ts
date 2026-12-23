import { expect, it, vi } from "vitest";
import { resetStudentPasswordResponse, verifyPassword } from "../index";
function post(data: object, origin = "https://school.test") {
  return new Request("https://school.test/api/teacher/reset-password", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
const request = { studentId: "student", classId: "class" };
it("issues a private response only after saving a compatible student verifier", async () => {
  const save = vi.fn().mockResolvedValue(true);
  const response = await resetStudentPasswordResponse(post(request), save);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.status).toBe(200);
  const result = await response.json();
  expect(Object.keys(result)).toEqual(["password"]);
  const [fields] = save.mock.calls[0];
  expect(fields).toMatchObject(request);
  expect(Object.keys(fields).sort()).toEqual([
    "classId",
    "passwordHash",
    "passwordHashIterations",
    "passwordSalt",
    "studentId",
  ]);
  expect(
    await verifyPassword(result.password, {
      salt: fields.passwordSalt,
      passwordHash: fields.passwordHash,
      iterations: fields.passwordHashIterations,
    }),
  ).toBe(true);
});
it("rejects cross-origin resets, caller credentials and missing IDs", async () => {
  const save = vi.fn();
  for (const r of [
    post(request, "https://other.test"),
    post({ ...request, teacherId: "other" }),
    post({ ...request, password: "supplied" }),
    post({}),
    post({ ...request, classId: 2 }),
  ]) {
    expect((await resetStudentPasswordResponse(r, save)).ok).toBe(false);
  }
  expect(save).not.toHaveBeenCalled();
});
it("withholds the password on a denied or unconfirmed save", async () => {
  const save = vi.fn().mockResolvedValueOnce(false).mockRejectedValueOnce(new Error("private"));
  for (const code of [403, 503]) {
    const res = await resetStudentPasswordResponse(post({ studentId: "one" }), save);
    expect(res.status).toBe(code);
    expect(await res.json()).not.toHaveProperty("password");
  }
});
