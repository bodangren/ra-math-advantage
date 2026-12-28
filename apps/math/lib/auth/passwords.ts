import type { FunctionReference } from "convex/server";
import type { PasswordCredential } from "@math-platform/core-auth/session";
import { PASSWORD_HASH_ITERATIONS } from "@math-platform/core-auth/constants";
import { getInternalConvexClient } from "@math-platform/core-convex";
import { internal } from "@/convex/_generated/api";

export async function hashPasswords(
  inputs: { password: string; salt: string }[],
): Promise<string[]> {
  const client = await getInternalConvexClient({ env: process.env });
  const hashes: unknown = await client.action(
    internal.passwords.hashPasswords as unknown as FunctionReference<"action">,
    { inputs },
  );
  if (
    !Array.isArray(hashes) ||
    hashes.length !== inputs.length ||
    hashes.some((hash) => typeof hash !== "string" || !hash)
  )
    throw new Error("Incomplete password result.");
  return hashes;
}

export async function hashPassword(
  password: string,
  salt: string,
  iterations = PASSWORD_HASH_ITERATIONS,
) {
  if (iterations !== PASSWORD_HASH_ITERATIONS) throw new Error("Invalid password work factor.");
  const [hash] = await hashPasswords([{ password, salt }]);
  return hash;
}

export async function verifyPassword(password: string, credential: PasswordCredential) {
  const client = await getInternalConvexClient({ env: process.env });
  const valid: unknown = await client.action(
    internal.passwords.verifyPassword as unknown as FunctionReference<"action">,
    { password, credential },
  );
  return valid === true;
}
