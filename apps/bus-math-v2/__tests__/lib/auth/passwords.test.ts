import { readFileSync } from "node:fs";
import { prepareStudentAccounts, toStudentMutationPayloads } from "@/lib/teacher/student-accounts";
import { getFunctionName } from "convex/server";
import { beforeEach, expect, it, vi } from "vitest";
import { hashPassword, hashPasswords, verifyPassword } from "@/lib/auth/passwords";

const action = vi.hoisted(() => vi.fn());
vi.mock("@math-platform/core-convex", () => ({
  getInternalConvexClient: async () => ({ action }),
}));
beforeEach(() => action.mockReset());

it("uses one private action for the full roster and keeps input order", async () => {
  const inputs = [
    { password: "first", salt: "a" },
    { password: "second", salt: "b" },
  ];
  action.mockResolvedValueOnce(["one", "two"]);
  expect(await hashPasswords(inputs)).toEqual(["one", "two"]);
  expect(action).toHaveBeenCalledTimes(1);
  expect(getFunctionName(action.mock.calls[0][0])).toBe("passwords:hashPasswords");
  expect(action.mock.calls[0][1]).toEqual({ inputs });
});

it("rejects a partial roster response and an empty single result", async () => {
  action.mockResolvedValueOnce(["one"]).mockResolvedValueOnce([""]);
  await expect(
    hashPasswords([
      { password: "first", salt: "a" },
      { password: "second", salt: "b" },
    ]),
  ).rejects.toThrow();
  await expect(hashPassword("first", "a")).rejects.toThrow();
});

it("checks the stored credential without a local retry or a truthy fallback", async () => {
  const credential = { passwordHash: "example", salt: "a", iterations: 120000 };
  action.mockResolvedValueOnce(false).mockRejectedValueOnce(new Error("unavailable"));
  expect(await verifyPassword("example", credential)).toBe(false);
  expect(getFunctionName(action.mock.calls[0][0])).toBe("passwords:verifyPassword");
  expect(action.mock.calls[0][1]).toEqual({ password: "example", credential });
  await expect(verifyPassword("example", credential)).rejects.toThrow();
  expect(action).toHaveBeenCalledTimes(2);
});

it("keeps password work off the Worker in every account path", () => {
  for (const file of [
    "app/api/auth/login/route.ts",
    "app/api/auth/change-password/route.ts",
    "app/api/users/reset-student-password/route.ts",
    "app/api/users/ensure-demo/route.ts",
    "lib/teacher/student-accounts.ts",
  ]) {
    const source = readFileSync(file, "utf8");
    expect(source, file).toContain('from "@/lib/auth/passwords"');
    expect(source, file).not.toMatch(
      /import\s*\{[^}]*(?:hashPasswords?|verifyPassword)[^}]*\}\s*from ["'](?:@math-platform\/core-auth[^"']*|@\/lib\/auth\/session)["']/,
    );
  }
});
it("prepares 100 student accounts in a single private call and sends no passwords to the mutation", async () => {
  action.mockResolvedValueOnce(Array.from({ length: 100 }, (_, i) => String(i)));
  const accounts = await prepareStudentAccounts(
    Array.from({ length: 100 }, (_, i) => ({ displayName: String(i) })),
  );
  expect(action).toHaveBeenCalledTimes(1);
  expect(action.mock.calls[0][1].inputs.length).toBe(100);
  expect(
    toStudentMutationPayloads(accounts).every(
      (s, i) =>
        !("password" in s) && s.passwordHash === String(i) && s.passwordHashIterations === 120000,
    ),
  ).toBe(true);
});
