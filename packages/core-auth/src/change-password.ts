import { PASSWORD_HASH_ITERATIONS } from "./constants";
import { validatePasswordForRole, type VerifiedCredential } from "./password-policy";
import { generatePasswordSalt, hashPassword, verifyPassword, type SessionClaims } from "./session";

/** Change the password of the signed-in account. Only the server sees the credential fields. */
export async function changePasswordResponse<T extends VerifiedCredential>(
  request: Request,
  authenticate: (request: Request) => Promise<SessionClaims | Response>,
  load: (username: string) => Promise<T | null>,
  save: (
    expected: T,
    fields: Pick<T, "passwordSalt" | "passwordHash" | "passwordHashIterations">,
  ) => Promise<unknown>,
  maxLength?: number,
  operations = { verifyPassword, hashPassword },
): Promise<Response> {
  const headers = { "Cache-Control": "no-store" };
  const fail = (status: number, error: string) => Response.json({ error }, { status, headers });
  if (request.method !== "POST" || request.headers.get("origin") !== new URL(request.url).origin)
    return fail(403, "Request denied.");
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return fail(400, "Invalid request body.");
  try {
    const claims = await authenticate(request);
    if (claims instanceof Response) {
      return claims.status === 401
        ? fail(401, "Sign in to change your password.")
        : fail(503, "Could not verify your account.");
    }
    const body: unknown = await request.json().catch(() => null);
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length !== 3 ||
      !("currentPassword" in body) ||
      !("newPassword" in body) ||
      !("confirmPassword" in body) ||
      typeof body.currentPassword !== "string" ||
      !body.currentPassword ||
      typeof body.newPassword !== "string" ||
      !body.newPassword ||
      typeof body.confirmPassword !== "string" ||
      !body.confirmPassword
    )
      return fail(400, "Enter your current password and the new password twice.");
    if (body.newPassword !== body.confirmPassword) return fail(400, "New passwords do not match.");
    if (maxLength && body.newPassword.length > maxLength)
      return fail(400, `Use no more than ${maxLength} characters.`);
    const error = validatePasswordForRole(claims.role, body.newPassword);
    if (error) return fail(400, error);

    const credential = await load(claims.username);
    if (
      !credential?.id ||
      credential.isActive === false ||
      !claims.organizationId ||
      credential.profileId !== claims.sub ||
      credential.username !== claims.username ||
      credential.organizationId !== claims.organizationId ||
      credential.role !== claims.role
    )
      return fail(403, "Could not verify your account.");

    const valid = await operations.verifyPassword(body.currentPassword, {
      salt: credential.passwordSalt,
      iterations: credential.passwordHashIterations,
      passwordHash: credential.passwordHash,
    });
    if (!valid) return fail(403, "Current password is incorrect.");
    const passwordSalt = generatePasswordSalt();
    const result = await save(credential, {
      passwordSalt,
      passwordHash: await operations.hashPassword(
        body.newPassword,
        passwordSalt,
        PASSWORD_HASH_ITERATIONS,
      ),
      passwordHashIterations: PASSWORD_HASH_ITERATIONS,
    });
    if (
      !result ||
      typeof result !== "object" ||
      !("ok" in result) ||
      typeof result.ok !== "boolean"
    )
      return fail(500, "Could not confirm the password change.");
    if (!result.ok) return fail(409, "Your account changed. Sign in again and retry.");
    return Response.json({ ok: true }, { headers });
  } catch {
    return fail(503, "Could not confirm the password change.");
  }
}
