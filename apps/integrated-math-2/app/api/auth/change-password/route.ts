import { changePasswordResponse } from "@math-platform/core-auth";
import { requireRequestSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";

export async function POST(request: Request) {
  return changePasswordResponse(
    request,
    requireRequestSessionClaims,
    (username) => fetchInternalQuery(internal.auth.getCredentialByUsername, { username }),
    (expected, fields) =>
      fetchInternalMutation(internal.auth.changeOwnPassword, { expected, ...fields }),
    128,
  );
}
