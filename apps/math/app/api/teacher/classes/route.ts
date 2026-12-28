import { isCourseKey } from "@/lib/courses/registry";
import { isAcademicYear } from "@/lib/courses/academic-year";
import { z } from "zod";
import { parseStudentAliases } from "@/lib/roster/parser";
import { MAX_ALIAS_FILE_BYTES, STUDENT_ALIAS } from "@/lib/roster/csv-contract";
import {
  PASSWORD_HASH_ITERATIONS,
  generatePasswordSalt,
  generateRandomPassword,
} from "@math-platform/core-auth";
import { hashPasswords } from "@/lib/auth/passwords";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";

const recordId = z.string().trim().min(1).max(64);
const scope = { classId: recordId, courseKey: z.string().refine(isCourseKey) };
const bodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("roster"), ...scope }).strict(),
  z
    .object({
      action: z.literal("enrollment"),
      ...scope,
      studentId: recordId,
      enrollmentId: recordId,
      status: z.enum(["active", "withdrawn"]),
    })
    .strict(),
  z
    .object({
      action: z.literal("create"),
      name: z.string().trim().min(1).max(80),
      courseKey: z.string().refine(isCourseKey),
      academicYear: z.string().refine(isAcademicYear),
    })
    .strict(),
  z
    .object({
      action: z.literal("bulk"),
      ...scope,
      format: z.enum(["lines", "csv"]),
      roster: z.string().min(1).max(MAX_ALIAS_FILE_BYTES),
    })
    .strict(),
  z
    .object({
      action: z.literal("add"),
      classId: recordId,
      username: z.string().trim().min(1).max(255),
    })
    .strict(),
  z
    .object({
      action: z.literal("account"),
      classId: recordId,
      username: z.string().trim().regex(STUDENT_ALIAS).max(24),
      displayName: z.string().trim().min(1).max(80),
    })
    .strict(),
]);
function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

async function newAccounts(usernames: string[], displayName?: string) {
  const inputs = usernames.map(() => ({
    password: generateRandomPassword(),
    salt: generatePasswordSalt(),
  }));
  const hashes = await hashPasswords(inputs);
  return usernames.map((username, index) => ({
    details: { username, password: inputs[index].password },
    student: {
      displayName: displayName ?? username,
      preferredUsername: username,
      passwordSalt: inputs[index].salt,
      passwordHash: hashes[index],
      passwordHashIterations: PASSWORD_HASH_ITERATIONS,
    },
  }));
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
    if (data.action === "roster") {
      const students = await fetchInternalQuery(internal.auth.getClassRoster, {
        teacherProfileId,
        classId: data.classId,
        courseKey: data.courseKey,
      });
      return students
        ? Response.json({ students }, { headers: { "Cache-Control": "no-store" } })
        : error("Check the selected class and course.", 403);
    }
    if (data.action === "enrollment") {
      const { classId, courseKey, studentId, enrollmentId, status } = data;
      const changed = await fetchInternalMutation(internal.auth.setEnrollmentStatus, {
        teacherProfileId,
        classId,
        courseKey,
        studentId,
        enrollmentId,
        status,
      });
      return changed.ok
        ? Response.json({ ok: true })
        : error("The enrollment is unavailable. Refresh the class list.", 409);
    }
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
    if (data.action === "bulk") {
      const parsed = parseStudentAliases(data.roster, data.format);
      if (!parsed.ok) return error(parsed.error, 400);
      const accounts = await newAccounts(parsed.usernames);
      const created = await fetchInternalMutation(internal.auth.bulkCreateStudentAccounts, {
        teacherProfileId,
        classId: data.classId,
        courseKey: data.courseKey,
        students: accounts.map(({ student }) => student),
      });
      if (!created.ok)
        return created.reason === "username_unavailable"
          ? error("An alias is already in use. No accounts were created.", 409)
          : error("Check the selected class and course.", 403);
      if (created.totalCreated !== accounts.length)
        return error("Check the class before you try again.", 503);
      return Response.json(
        { students: accounts.map(({ details }) => details) },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    const [{ details, student }] = await newAccounts([data.username], data.displayName);
    const created = await fetchInternalMutation(internal.auth.createStudentAccount, {
      teacherProfileId,
      classId: data.classId,
      student,
    });
    if (!created.ok)
      return created.reason === "username_unavailable"
        ? error("Choose another username.", 409)
        : error("Check the selected class.", 403);
    return Response.json(
      { username: created.username, password: details.password },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return error("Could not confirm the change. Check the class before trying again.", 503);
  }
}
