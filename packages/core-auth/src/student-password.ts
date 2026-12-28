import { PASSWORD_HASH_ITERATIONS } from "./constants";
import { generatePasswordSalt, generateRandomPassword, hashPassword } from "./session";

type ResetFields = {
  studentId: string;
  classId?: string;
  passwordSalt: string;
  passwordHash: string;
  passwordHashIterations: number;
};

/** Call after the teacher session check. The mutation must verify current enrollment. */
export async function resetStudentPasswordResponse(
  request: Request,
  save: (fields: ResetFields) => Promise<boolean>,
  derive = hashPassword,
): Promise<Response> {
  const headers = { "Cache-Control": "no-store" };
  const fail = (status: number) =>
    Response.json({ error: "Could not confirm the password reset." }, { status, headers });
  if (request.method !== "POST" || request.headers.get("origin") !== new URL(request.url).origin)
    return fail(403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return fail(400);
  const body: unknown = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== "object" ||
    !("studentId" in body) ||
    Object.keys(body).some((k) => k !== "studentId" && k !== "classId")
  )
    return fail(400);
  const studentId = body.studentId;
  const classId = "classId" in body ? body.classId : undefined;
  const isId = (value: unknown): value is string =>
    typeof value === "string" && /^[a-z0-9_-]{1,64}$/i.test(value);
  if (!isId(studentId) || (classId !== undefined && !isId(classId))) return fail(400);
  try {
    const password = generateRandomPassword();
    const passwordSalt = generatePasswordSalt();
    const passwordHash = await derive(password, passwordSalt, PASSWORD_HASH_ITERATIONS);
    const saved = await save({
      studentId,
      ...(classId ? { classId } : {}),
      passwordSalt,
      passwordHash,
      passwordHashIterations: PASSWORD_HASH_ITERATIONS,
    });
    if (saved !== true) return fail(403);
    return Response.json({ password }, { headers });
  } catch {
    return fail(503);
  }
}
