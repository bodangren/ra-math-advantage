import { AccountSettings } from "@math-platform/app-shell/components";
import { requireServerSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
export default async function SettingsPage() {
  const claims = await requireServerSessionClaims("/settings");
  const account = await fetchInternalQuery(internal.auth.getAccountSettingsContext, {
    profileId: claims.sub,
  });
  return (
    <AccountSettings
      username={claims.username}
      role={claims.role}
      organizationName={account?.organizationName}
      passwordLimit={255}
    />
  );
}
