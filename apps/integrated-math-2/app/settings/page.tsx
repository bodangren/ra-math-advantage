import { AccountSettings } from "@math-platform/app-shell/components";
import { requireServerSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
export default async function Settings() {
  const claims = await requireServerSessionClaims("/settings");
  const account = await fetchInternalQuery(internal.auth.getAccountSettingsContext, {
    profileId: claims.sub as Id<"profiles">,
  });
  return (
    <AccountSettings
      username={claims.username}
      role={claims.role}
      organizationName={account?.organizationName}
      passwordLimit={128}
    />
  );
}
