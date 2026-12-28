import { redirect } from "next/navigation";

import type { SessionClaims } from "@math-platform/core-auth";
import { getServerSessionClaims } from "@/lib/auth/server";

/** Requires an active parent account for parent pages. */
export async function requireParentServerSessionClaims(
  loginRedirectPath: string,
): Promise<SessionClaims> {
  const claims = await getServerSessionClaims();
  if (claims?.role !== "parent") redirect(`/auth/login?redirect=${loginRedirectPath}`);
  return claims;
}
