// @vitest-environment node
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import config from "../../vite.config";
import { productionTarget, checkWorker, checkServerChunks } from "../../scripts/pilot/release";

const plugin = vi.hoisted(() => vi.fn(() => ({ name: "cloudflare" })));
vi.mock("vinext", () => ({ default: () => ({ name: "vinext" }) }));
vi.mock("@cloudflare/vite-plugin", () => ({ cloudflare: plugin }));
const env = {
  CONVEX_DEPLOYMENT: "prod:synthetic-school-123",
  NEXT_PUBLIC_CONVEX_URL: "https://synthetic-school-123.convex.cloud",
  NEXT_PUBLIC_SITE_URL: "https://math.school.example.org",
  MATH_CLOUDFLARE_ZONE: "school.example.org",
};
afterEach(() => {
  vi.unstubAllEnvs();
  plugin.mockClear();
});
it("ships no default route or remote backend in the ordinary build", () => {
  const base = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/,\s*(?=})/g, ""));
  expect(base).toMatchObject({
    name: "integrated-math-3",
    workers_dev: false,
    preview_urls: false,
    routes: [],
    vars: {},
  });
  expect(Object.keys(base.vars)).toEqual([]);
  expect(() => checkWorker(base, env)).toThrow();
});
it("requires the same verified production target for the browser and the Worker", async () => {
  if (typeof config !== "function") throw Error("Expected Vite config function");
  // A local classroom can have its own overrides. Isolate the synthetic release.
  for (const key of [
    "CONVEX_URL",
    "VITE_CONVEX_URL",
    "CONVEX_SELF_HOSTED_URL",
    "CONVEX_SELF_HOSTED_ADMIN_KEY",
    "CONVEX_DEPLOY_KEY",
  ])
    vi.stubEnv(key, undefined);
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  vi.stubEnv("MATH_RELEASE", "1");
  await config({ command: "build", mode: "production" });
  const target = productionTarget(env);
  expect(plugin).toHaveBeenCalledWith(expect.objectContaining({ config: target }));
  expect(target.routes).toEqual([
    { pattern: "math.school.example.org", custom_domain: true, previews_enabled: false },
  ]);
  expect(target.vars).toEqual({
    NEXT_PUBLIC_CONVEX_URL: env.NEXT_PUBLIC_CONVEX_URL,
    CONVEX_URL: env.NEXT_PUBLIC_CONVEX_URL,
    NEXT_PUBLIC_SITE_URL: env.NEXT_PUBLIC_SITE_URL,
  });
  expect(() => checkWorker({ ...target, name: "integrated-math-3" }, env)).not.toThrow();
  for (const change of [
    { name: "unrelated" },
    { preview_urls: true },
    { workers_dev: true },
    { routes: [] },
    { vars: { ...target.vars, CONVEX_URL: "http://localhost:3210" } },
  ]) {
    expect(() => checkWorker({ ...target, name: "integrated-math-3", ...change }, env)).toThrow();
  }
});
it("blocks missing release settings at build time while preserving local mode", async () => {
  if (typeof config !== "function") throw Error("Expected Vite config function");
  vi.stubEnv("MATH_RELEASE", "1");
  vi.stubEnv("CONVEX_DEPLOYMENT", "");
  await expect(config({ command: "build", mode: "production" })).rejects.toThrow();
  expect(plugin).not.toHaveBeenCalled();
});
it("rejects development, conflicting, stale, private or unbound targets", () => {
  for (const key of Object.keys(env))
    expect(() => productionTarget({ ...env, [key]: "" })).toThrow();
  for (const changes of [
    { CONVEX_DEPLOYMENT: "dev:synthetic-school-123" },
    { CONVEX_DEPLOYMENT: "local:synthetic-school-123" },
    {
      CONVEX_DEPLOYMENT: "prod:accurate-labrador-817",
      NEXT_PUBLIC_CONVEX_URL: "https://accurate-labrador-817.convex.cloud",
    },
    {
      CONVEX_DEPLOYMENT: "prod:chatty-weasel-888",
      NEXT_PUBLIC_CONVEX_URL: "https://chatty-weasel-888.convex.cloud",
    },
    { CONVEX_URL: "http://localhost:3210" },
    { VITE_CONVEX_URL: "http://127.0.0.1:3210" },
    { NEXT_PUBLIC_CONVEX_URL: "http://127.0.0.1:3210" },
    { NEXT_PUBLIC_CONVEX_URL: env.NEXT_PUBLIC_CONVEX_URL + ".example.org" },
    { NEXT_PUBLIC_SITE_URL: "https://not-school.example.org" },
    { NEXT_PUBLIC_SITE_URL: "https://math.school.example.org/extra" },
    { NEXT_PUBLIC_SITE_URL: "https://math.workers.dev", MATH_CLOUDFLARE_ZONE: "workers.dev" },
    { NEXT_PUBLIC_SITE_URL: "https://127.0.0.1", MATH_CLOUDFLARE_ZONE: "127.0.0.1" },
    { CONVEX_SELF_HOSTED_URL: "https://math.school.example.org" },
  ])
    expect(() => productionTarget({ ...env, ...changes })).toThrow();
});
it("checks both D13 markers in the same non-SSR server chunk", () => {
  const key = "Attempted to call a temporary Client Reference";
  const first = "Cannot handle action key";
  const second = "Cannot transport a detached buffer";
  expect(() => checkServerChunks([["rsc.js", key + first + second]])).not.toThrow();
  for (const chunks of [
    [],
    [["ssr/entry.js", key + first + second]],
    [
      ["rsc.js", key + first],
      ["other.js", second],
    ],
    [["rsc.js", key + second]],
    [["rsc.js", first + second]],
  ]) {
    expect(() => checkServerChunks(chunks)).toThrow();
  }
});

it("fails the offline command if no production target is selected", () => {
  const result = spawnSync(process.execPath, ["scripts/pilot/release.ts"], {
    env: { NODE_ENV: "test" },
    encoding: "utf8",
  });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("Select the new production Convex deployment");
});
