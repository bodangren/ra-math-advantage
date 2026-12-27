// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import config from "../../vite.config";

vi.mock("vinext", () => ({ default: () => ({ name: "vinext" }) }));
vi.mock("@cloudflare/vite-plugin", () => ({ cloudflare: () => ({ name: "cloudflare" }) }));

describe("IM3 server selection", () => {
  it("keeps the Worker bindings out of the local browser tests only", async () => {
    if (typeof config !== "function") throw new Error("Expected the Vite config function");
    const local = await config({ command: "serve", mode: "im3-local" });
    expect(local.plugins).toEqual([{ name: "vinext" }]);
    for (const options of [
      { command: "serve", mode: "development" },
      { command: "build", mode: "production" },
      { command: "build", mode: "im3-local" },
    ] as const) {
      expect((await config(options)).plugins).toEqual([{ name: "vinext" }, { name: "cloudflare" }]);
    }
  });
});
