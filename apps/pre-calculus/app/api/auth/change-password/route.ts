import {
  changePasswordResponse,
  requireRequestSessionClaims,
  getAuthJwtSecret,
  verifySessionToken,
} from "@math-platform/core-auth";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";

export async function POST(request: Request) {
  return changePasswordResponse(
    request,
    // Compare the signed identity before the settings page refreshes profile fields.
    (req) =>
      requireRequestSessionClaims(req, (token) => verifySessionToken(token, getAuthJwtSecret())),
    (username) => fetchInternalQuery(internal.auth.getCredentialByUsername, { username }),
    (expected, fields) =>
      fetchInternalMutation(internal.auth.changeOwnPassword, { expected, ...fields }),
    255,
  );
}
