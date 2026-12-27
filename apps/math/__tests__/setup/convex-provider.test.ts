// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
const create = vi.hoisted(() => vi.fn());
vi.mock("convex/react", () => ({
  ConvexReactClient: class {
    constructor(url: string) {
      create(url);
    }
  },
  ConvexProvider: () => null,
}));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  create.mockClear();
});

it("uses the explicit browser URL instead of an indirect process.env lookup", async () => {
  vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "https://school.example.org");
  vi.stubEnv("CONVEX_URL", "http://127.0.0.1:3210");
  await import("@/components/ConvexClientProvider");
  expect(create).toHaveBeenCalledWith("https://school.example.org");
});
it("preserves the shared local fallback for an ordinary development build", async () => {
  vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "");
  vi.stubEnv("CONVEX_URL", "");
  await import("@/components/ConvexClientProvider");
  expect(create).toHaveBeenCalledWith("http://127.0.0.1:3210");
});
