"use node";

import { v } from "convex/values";
import { PASSWORD_HASH_ITERATIONS } from "@math-platform/core-auth/constants";
import { hashPassword, verifyPassword as verify } from "@math-platform/core-auth/session";
import { MAX_ALIASES } from "../lib/roster/csv-contract";
import { internalAction } from "./_generated/server";

// The school Worker cannot run the existing password work factor.
function checkInput(password: string, salt: string) {
  if (!password || password.length > 255 || !salt) throw new Error("Invalid password input.");
}

export const hashPasswords = internalAction({
  args: { inputs: v.array(v.object({ password: v.string(), salt: v.string() })) },
  returns: v.array(v.string()),
  handler: async (_, { inputs }) => {
    if (!inputs.length || inputs.length > MAX_ALIASES) throw new Error("Invalid batch size.");
    for (const { password, salt } of inputs) checkInput(password, salt);
    return Promise.all(
      inputs.map(({ password, salt }) => hashPassword(password, salt, PASSWORD_HASH_ITERATIONS)),
    );
  },
});

export const verifyPassword = internalAction({
  args: {
    password: v.string(),
    credential: v.object({ salt: v.string(), iterations: v.number(), passwordHash: v.string() }),
  },
  returns: v.boolean(),
  handler: async (_, { password, credential }) => {
    checkInput(password, credential.salt);
    return verify(password, credential);
  },
});
