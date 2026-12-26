import { redirect } from "next/navigation";
import { requireTeacherSessionClaims } from "@/lib/auth/server";

export default async function AdminDashboardPage() {
  await requireTeacherSessionClaims("/teacher/dashboard");
  redirect("/teacher/dashboard");
}
