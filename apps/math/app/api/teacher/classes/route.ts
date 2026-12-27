import { isCourseKey } from "@/lib/courses/registry";
import { isAcademicYear } from "@/lib/courses/academic-year";
import { z } from "zod";
import {
  PASSWORD_HASH_ITERATIONS,
  generatePasswordSalt,
  generateRandomPassword,
  hashPassword,
} from "@math-platform/core-auth";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const classId = z.string().trim().min(1).max(64);
const bodySchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("create"),
      name: z.string().trim().min(1).max(80),
      courseKey: z.string().refine(isCourseKey),
      academicYear: z.string().refine(isAcademicYear),
    })
    .strict(),
  z
    .object({ action: z.literal("add"), classId, username: z.string().trim().min(1).max(255) })
    .strict(),
  z
    .object({
      action: z.literal("account"),
      classId,
      username: z
        .string()
        .trim()
        .regex(/^[a-z0-9]+(?:_[a-z0-9]+)*$/)
        .max(24),
      displayName: z.string().trim().min(1).max(80),
    })
    .strict(),
]);
function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const claims = await requireTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return error("Open Classes and try again.", 403);
  const result = bodySchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return error("Check the class and account details.", 400);
  const data = result.data;
  const teacherProfileId = claims.sub;
  try {
    if (data.action === "create") {
      const section = await fetchInternalMutation(internal.auth.createClass, {
        teacherProfileId,
        name: data.name,
        courseKey: data.courseKey,
        academicYear: data.academicYear,
      });
      return section.ok
        ? Response.json({ classId: section.classId })
        : error("Use a different class name.", 409);
    }
    if (data.action === "add") {
      const enrolled = await fetchInternalMutation(internal.auth.enrollStudent, {
        teacherProfileId,
        classId: data.classId,
        username: data.username,
      });
      return enrolled.ok
        ? Response.json({ ok: true })
        : error(
            "Could not add this student. Check the username and current class membership.",
            409,
          );
    }
    const password = generateRandomPassword();
    const passwordSalt = generatePasswordSalt();
    const passwordHash = await hashPassword(password, passwordSalt, PASSWORD_HASH_ITERATIONS);
    const created = await fetchInternalMutation(internal.auth.createStudentAccount, {
      teacherProfileId,
      classId: data.classId,
      student: {
        displayName: data.displayName,
        preferredUsername: data.username,
        passwordSalt,
        passwordHash,
        passwordHashIterations: PASSWORD_HASH_ITERATIONS,
      },
    });
    if (!created.ok)
      return created.reason === "username_unavailable"
        ? error("Choose another username.", 409)
        : error("Check the selected class.", 403);
    return Response.json(
      { username: created.username, password },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return error("Could not confirm the change. Check the class before trying again.", 503);
  }
}
