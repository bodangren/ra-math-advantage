import { z } from "zod";

import { PASSWORD_HASH_ITERATIONS } from "@/lib/auth/constants";
import { requireActiveRequestSessionClaims } from "@/lib/auth/server";
import { hashPassword, verifyPassword } from "@/lib/auth/passwords";
import { setSessionCookie } from "@/lib/auth/session-cookie";
import { generatePasswordSalt } from "@/lib/auth/session";
import { getPasswordRequirementText, validatePasswordForRole } from "@/lib/auth/password-policy";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";

const requestSchema = z.object({
  currentPassword: z.string().max(255).min(1, "Current password is required"),
  newPassword: z.string().max(255).min(1, "New password is required"),
  confirmPassword: z.string().max(255).min(1, "Password confirmation is required"),
});

/**
 * Changes the authenticated user's password after verifying the current one.
 *
 * @param request - The incoming request with session cookie and JSON body
 *   containing currentPassword, newPassword, and confirmPassword.
 * @returns A JSON response confirming the password was updated.
 * @throws Returns 400 for validation errors, 403 if current password is wrong,
 *   404 if credential not found, 500 on internal errors.
 */
export async function POST(request: Request) {
  try {
    const claimsOrResponse = await requireActiveRequestSessionClaims(request);
    if (claimsOrResponse instanceof Response) {
      return claimsOrResponse;
    }
    const claims = claimsOrResponse;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsedBody = requestSchema.safeParse(body);
    if (!parsedBody.success) {
      return Response.json(
        { error: "Invalid request payload", details: parsedBody.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { currentPassword, newPassword, confirmPassword } = parsedBody.data;

    if (newPassword !== confirmPassword) {
      return Response.json(
        { error: "New password and confirmation do not match." },
        { status: 400 },
      );
    }

    const policyError = validatePasswordForRole(claims.role, newPassword);
    if (policyError) {
      return Response.json(
        { error: policyError, requirement: getPasswordRequirementText(claims.role) },
        { status: 400 },
      );
    }

    const credential = await fetchInternalQuery(internal.auth.getCredentialByUsername, {
      username: claims.username,
    });

    if (
      !credential ||
      credential.profileId !== claims.sub ||
      ("credentialUpdatedAt" in claims
        ? claims.credentialUpdatedAt !== credential.updatedAt
        : Math.floor(credential.updatedAt / 1000) > claims.iat)
    ) {
      return Response.json({ error: "Credential not found" }, { status: 404 });
    }

    const isCurrentPasswordValid = await verifyPassword(currentPassword, {
      salt: credential.passwordSalt,
      iterations: credential.passwordHashIterations ?? PASSWORD_HASH_ITERATIONS,
      passwordHash: credential.passwordHash,
    });

    if (!isCurrentPasswordValid) {
      return Response.json({ error: "Current password is incorrect." }, { status: 403 });
    }

    const passwordSalt = generatePasswordSalt();
    const passwordHash = await hashPassword(newPassword, passwordSalt, PASSWORD_HASH_ITERATIONS);

    const result = await fetchInternalMutation(internal.auth.changeOwnPassword, {
      profileId: claims.sub as Id<"profiles">,
      expectedUpdatedAt: credential.updatedAt,
      passwordHash,
      passwordSalt,
      passwordHashIterations: PASSWORD_HASH_ITERATIONS,
    });

    if (!result.ok) {
      return Response.json({ error: "Failed to update password." }, { status: 500 });
    }

    await setSessionCookie({
      sub: claims.sub,
      username: claims.username,
      organizationId: claims.organizationId,
      role: claims.role,
      credentialUpdatedAt: result.updatedAt,
    });
    return Response.json({
      ok: true,
      username: result.username,
      message: "Password updated successfully.",
    });
  } catch {
    return Response.json({ error: "Unexpected error" }, { status: 500 });
  }
}
