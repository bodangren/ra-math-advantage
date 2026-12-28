import { AccountSettings } from "@math-platform/app-shell/components";
import { JoinClass } from "@/components/auth/JoinClass";
import { requireServerSessionClaims } from "@/lib/auth/server";

export default async function SettingsPage() {
  const { username, role } = await requireServerSessionClaims("/settings");
  return (
    <>
      <AccountSettings username={username} role={role} passwordLimit={255} />
      {role === "student" && (
        <div className="mx-auto max-w-2xl px-4 pb-8 sm:px-6">
          <JoinClass />
        </div>
      )}
    </>
  );
}
