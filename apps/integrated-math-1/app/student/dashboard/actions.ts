"use server";
import { normalizeClassCode } from "@math-platform/core-auth/class-code";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ConvexError } from "convex/values";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

export async function joinClass(form: FormData) {
  const claims = await requireStudentSessionClaims("/student/dashboard");
  const code = form.get("classCode");
  const classCode = typeof code === "string" ? normalizeClassCode(code) : null;
  if (!classCode) redirect("/student/dashboard?join=invalid");
  let status = "joined";
  try {
    const receipt = await fetchInternalMutation(internal.teacher.joinClass, {
      studentId: claims.sub,
      classCode,
    });
    if (receipt?.error) {
      status =
        receipt.error === "enrollment_closed"
          ? "closed"
          : receipt.error === "limited"
            ? "limited"
            : "invalid";
    }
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
