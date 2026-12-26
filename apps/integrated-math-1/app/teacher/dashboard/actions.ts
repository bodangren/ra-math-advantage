"use server";
import { generateClassCode } from "@math-platform/core-auth/session";
import { ConvexError } from "convex/values";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

export async function createClass(form: FormData) {
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const name = form.get("name");
  if (typeof name !== "string" || !name.trim() || name.length > 100)
    redirect("/teacher/dashboard?error=name");
  let classId: string;
  for (let attempt = 1; ; attempt++) {
    try {
      classId = await fetchInternalMutation(internal.teacher.createClass, {
        teacherId: claims.sub,
        name: name.trim(),
        joinCode: generateClassCode(),
      });
      break;
    } catch (error) {
      if (attempt < 3 && error instanceof ConvexError && error.data === "code_in_use") continue;
      redirect("/teacher/dashboard?error=create");
    }
  }
  revalidatePath("/teacher/dashboard");
  redirect(`/teacher/dashboard?classId=${encodeURIComponent(classId)}#class`);
}

export async function assignLesson(form: FormData) {
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const classId = form.get("classId");
  const slug = form.get("slug");
  if (
    typeof classId !== "string" ||
    !classId ||
    classId.length > 100 ||
    typeof slug !== "string" ||
    !/^module-[1-9]\d?-lesson-[1-9]\d?$/.test(slug)
  )
    redirect("/teacher/dashboard?error=assign");
  const href = `/teacher/dashboard?classId=${encodeURIComponent(classId)}`;
  try {
    await fetchInternalMutation(internal.teacher.assignLesson, {
      teacherId: claims.sub,
      classId,
      slug,
    });
  } catch {
    redirect(href + "&error=assign#class");
  }
  revalidatePath("/teacher/dashboard");
  redirect(href + "#class");
}
