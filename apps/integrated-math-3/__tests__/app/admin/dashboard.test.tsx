import { beforeEach, expect, it, vi } from "vitest";
import AdminDashboard from "@/app/admin/dashboard/page";
const session = vi.hoisted(() => vi.fn());
const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: session }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { teacher: { getTeacherDashboardData: "data" } },
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw Error(path);
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});
it.each(["admin", "teacher"])(
  "sends the %s bookmark to the teacher dashboard without a second roster query",
  async (role) => {
    session.mockResolvedValueOnce({ sub: "staff", role });
    await expect(AdminDashboard()).rejects.toThrow(new Error("/teacher/dashboard"));
    expect(session).toHaveBeenCalledWith("/teacher/dashboard");
    expect(query).not.toHaveBeenCalled();
  },
);
it("keeps the staff access guard for the old bookmark", async () => {
  session.mockRejectedValueOnce(Error("staff only"));
  await expect(AdminDashboard()).rejects.toThrow("staff only");
  expect(query).not.toHaveBeenCalled();
});
