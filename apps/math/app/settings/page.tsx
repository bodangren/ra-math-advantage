import { AccountSettings } from "@math-platform/app-shell/components";
import { requireServerSessionClaims } from "@/lib/auth/server";

export default async function SettingsPage() {
  const { username, role } = await requireServerSessionClaims("/settings");
  return <AccountSettings username={username} role={role} passwordLimit={255} />;
}
