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
