import { expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";
import { GET } from "@/app/api/datasets/[filename]/route";
vi.mock("@/lib/auth/server", () => ({
  requireActiveRequestSessionClaims: vi.fn(async () => ({ role: "student" })),
}));
it("keeps the spreadsheet data inside the student workbook", async () => {
  const result = await GET(new Request("http://localhost/") as NextRequest, {
    params: Promise.resolve({ filename: "unit_04_class_dataset.csv" }),
  });
  expect(result.status).toBe(403);
});
