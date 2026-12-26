"use server";
import { generateClassCode } from "@math-platform/core-auth/session";
import { ConvexError } from "convex/values";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
export async function createClass(form: FormData) {
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const name = form.get("name");
  if (typeof name !== "string" || !name.trim() || name.length > 100)
    throw Error("Enter a class name.");
  let classId: string;
  for (let attempt = 1; ; attempt++) {
    try {
      classId = await fetchInternalMutation(internal.classes.createClass, {
        teacherId: claims.sub as Id<"profiles">,
        name: name.trim(),
        joinCode: generateClassCode(),
      });
      break;
    } catch (error) {
      if (attempt < 3 && error instanceof ConvexError && error.data === "code_in_use") continue;
      throw Error("Could not create the class. Try again.");
    }
  }
  revalidatePath("/teacher/dashboard");
  redirect(`/teacher/classes/${classId}`);
}
export async function assignLesson(form: FormData) {
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const classId = form.get("classId");
  const lessonId = form.get("lessonId");
  if (typeof classId !== "string" || typeof lessonId !== "string")
    throw Error("Select a class and lesson.");
  await fetchInternalMutation(internal.classes.assignLesson, {
    teacherId: claims.sub as Id<"profiles">,
    classId: classId as Id<"classes">,
    lessonId: lessonId as Id<"lessons">,
  });
  revalidatePath(`/teacher/classes/${classId}`);
}
