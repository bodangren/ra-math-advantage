// @vitest-environment node
import { expect, it } from "vitest";
import { PASSWORD_HASH_ITERATIONS } from "@math-platform/core-auth/constants";
import {
  generatePasswordSalt,
  hashPassword,
  type PasswordCredential,
} from "@math-platform/core-auth/session";
import { hashPasswords, verifyPassword } from "@/convex/passwords";
import { MAX_ALIASES } from "@/lib/roster/csv-contract";

type Action<Args, Result> = { _handler(ctx: unknown, args: Args): Promise<Result> };
type Input = { password: string; salt: string };
const hash = hashPasswords as unknown as Action<{ inputs: Input[] }, string[]>;
const verify = verifyPassword as unknown as Action<
  { password: string; credential: PasswordCredential },
  boolean
>;
const input = () => ({ password: crypto.randomUUID(), salt: generatePasswordSalt() });
const iterations = PASSWORD_HASH_ITERATIONS;

it("keeps both password actions internal", () => {
  for (const action of [hashPasswords, verifyPassword]) {
    expect(action).toHaveProperty("isInternal", true);
    expect(action).toHaveProperty("isAction", true);
    expect(action).not.toHaveProperty("isPublic", true);
  }
});

it("verifies an existing school credential and rejects a different password", async () => {
  const { password, salt } = input();
  const credential = {
    salt,
    iterations,
    passwordHash: await hashPassword(password, salt, iterations),
  };
  expect(await verify._handler({}, { password, credential })).toBe(true);
  expect(await verify._handler({}, { password: crypto.randomUUID(), credential })).toBe(false);
});

it("preserves input order, salt and the current work factor", async () => {
  const inputs = [input(), { ...input(), password: "x".repeat(255) }];
  const results = await hash._handler({}, { inputs });
  expect(results.length).toBe(inputs.length);
  for (const [i, { password, salt }] of inputs.entries()) {
    expect(results[i] === (await hashPassword(password, salt, iterations))).toBe(true);
    const credential = { salt, iterations, passwordHash: results[i] };
    expect(await verify._handler({}, { password, credential })).toBe(true);
  }
});

it.each([1, MAX_ALIASES])("accepts a batch of %i passwords", async (count) => {
  const inputs = Array.from({ length: count }, input);
  expect((await hash._handler({}, { inputs })).length).toBe(count);
});

it.each([0, MAX_ALIASES + 1])("rejects a batch of %i passwords", async (count) => {
  const inputs = Array.from({ length: count }, input);
  await expect(async () => hash._handler({}, { inputs })).rejects.toThrow();
});

it.each([0, 256])("rejects length %i for verification and the whole batch", async (length) => {
  const password = "x".repeat(length);
  const { salt } = input();
  const credential = {
    salt,
    iterations,
    passwordHash: await hashPassword(password, salt, iterations),
  };
  await expect(async () => verify._handler({}, { password, credential })).rejects.toThrow();
  const inputs = [input(), { password, salt }];
  await expect(async () => hash._handler({}, { inputs })).rejects.toThrow();
});
