"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ConvexError } from "convex/values";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

export async function joinClass(form: FormData) {
  const claims = await requireStudentSessionClaims("/student/dashboard");
  const code = form.get("classCode");
  if (typeof code !== "string" || code.trim().length < 12 || code.trim().length > 80)
    redirect("/student/dashboard?join=invalid");
  let status = "joined";
  try {
    await fetchInternalMutation(internal.teacher.joinClass, {
      studentId: claims.sub,
      classCode: code.trim(),
    });
  } catch (err) {
    status =
      err instanceof ConvexError
        ? err.data === "enrollment_closed"
          ? "closed"
          : "invalid"
        : "unavailable";
  }
  if (status === "joined") revalidatePath("/student/dashboard");
  redirect(`/student/dashboard?join=${status}`);
}
