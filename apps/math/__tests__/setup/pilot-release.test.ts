// @vitest-environment node
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import config from "../../vite.config";
import {
  productionTarget,
  checkWorker,
  checkPages,
  checkServerChunks,
} from "../../scripts/pilot/release";

const plugin = vi.hoisted(() => vi.fn(() => ({ name: "cloudflare" })));
vi.mock("vinext", () => ({ default: () => ({ name: "vinext" }) }));
vi.mock("@cloudflare/vite-plugin", () => ({ cloudflare: plugin }));
const env = {
  CONVEX_DEPLOYMENT: "prod:reliable-bullfrog-377",
  NEXT_PUBLIC_CONVEX_URL: "https://reliable-bullfrog-377.ap-southeast-2.convex.cloud",
  NEXT_PUBLIC_SITE_URL: "https://hsmath.reading-advantage.com",
};
afterEach(() => {
  vi.unstubAllEnvs();
  plugin.mockClear();
});
it("ships no default route or remote backend in the ordinary build", () => {
  const base = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/,\s*(?=})/g, ""));
  expect(base).toMatchObject({
    name: "ra-hsmath-app",
    workers_dev: false,
    preview_urls: false,
    routes: [],
    vars: {},
  });
  expect(Object.keys(base.vars)).toEqual([]);
  expect(() => checkWorker(base, env)).toThrow();
});
it("uses the Sydney backend and only the private Worker for the approved school site", async () => {
  if (typeof config !== "function") throw Error("Expected Vite config function");
  // A local classroom can have its own overrides. Isolate the release settings.
  for (const key of [
    "CONVEX_URL",
    "VITE_CONVEX_URL",
    "CONVEX_SELF_HOSTED_URL",
    "CONVEX_SELF_HOSTED_ADMIN_KEY",
    "CONVEX_DEPLOY_KEY",
  ])
    vi.stubEnv(key, undefined);
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  vi.stubEnv("MATH_CLOUDFLARE_ZONE", undefined);
  vi.stubEnv("MATH_RELEASE", "1");
  await config({ command: "build", mode: "production" });
  const target = productionTarget(env);
  expect(plugin).toHaveBeenCalledWith(expect.objectContaining({ config: target }));
  expect(target).toMatchObject({ workers_dev: false, preview_urls: false, routes: [] });
  expect(target).not.toHaveProperty("route");
  expect(target.vars).toEqual({
    NEXT_PUBLIC_CONVEX_URL: env.NEXT_PUBLIC_CONVEX_URL,
    CONVEX_URL: env.NEXT_PUBLIC_CONVEX_URL,
    NEXT_PUBLIC_SITE_URL: env.NEXT_PUBLIC_SITE_URL,
  });
  expect(() => checkWorker({ ...target, name: "ra-hsmath-app" }, env)).not.toThrow();
  for (const change of [
    { name: "integrated-math-3" },
    { name: "unrelated" },
    { preview_urls: true },
    { workers_dev: true },
    { route: "hsmath.reading-advantage.com/*" },
    { routes: [{ pattern: "hsmath.reading-advantage.com", custom_domain: true }] },
    { routes: ["*.reading-advantage.com/*"] },
    { routes: undefined },
    { vars: { ...target.vars, CONVEX_URL: "http://localhost:3210" } },
  ]) {
    expect(() => checkWorker({ ...target, name: "ra-hsmath-app", ...change }, env)).toThrow();
  }
});
it("allows only the approved Pages project and its single private Worker binding", () => {
  const config = JSON.parse(readFileSync("cloudflare-pages/wrangler.json", "utf8"));
  expect(() => checkPages(config)).not.toThrow();
  for (const change of [
    { name: "other" },
    { pages_build_output_dir: ".." },
    { services: [] },
    { services: [{ binding: "OTHER", service: "ra-hsmath-app" }] },
    { services: [{ binding: "MATH", service: "integrated-math-3" }] },
    { services: [{ binding: "MATH", service: "other" }] },
    { services: [...config.services, { binding: "EXTRA", service: "other" }] },
    { vars: { NEXT_PUBLIC_SITE_URL: "https://other.example.org" } },
    { routes: ["*.reading-advantage.com/*"] },
    { env: { preview: { services: config.services } } },
    { preview_urls: true },
  ])
    expect(() => checkPages({ ...config, ...change })).toThrow(/Pages/);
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
    {
      CONVEX_DEPLOYMENT: "prod:opulent-perch-261",
      NEXT_PUBLIC_CONVEX_URL: "https://opulent-perch-261.convex.cloud",
      MATH_CLOUDFLARE_ZONE: "reading-advantage.com",
    },
    {
      CONVEX_DEPLOYMENT: "prod:other-school-123",
      NEXT_PUBLIC_CONVEX_URL: "https://other-school-123.ap-southeast-2.convex.cloud",
    },
    { CONVEX_DEPLOYMENT: "dev:reliable-bullfrog-377" },
    { CONVEX_DEPLOYMENT: "local:reliable-bullfrog-377" },
    {
      CONVEX_DEPLOYMENT: "prod:accurate-labrador-817",
      NEXT_PUBLIC_CONVEX_URL: "https://accurate-labrador-817.ap-southeast-2.convex.cloud",
    },
    {
      CONVEX_DEPLOYMENT: "prod:chatty-weasel-888",
      NEXT_PUBLIC_CONVEX_URL: "https://chatty-weasel-888.ap-southeast-2.convex.cloud",
    },
    {
      CONVEX_DEPLOYMENT: "prod:focused-malamute-141",
      NEXT_PUBLIC_CONVEX_URL: "https://focused-malamute-141.ap-southeast-2.convex.cloud",
    },
    { NEXT_PUBLIC_CONVEX_URL: "https://reliable-bullfrog-377.convex.cloud" },
    { NEXT_PUBLIC_CONVEX_URL: "https://reliable-bullfrog-377.eu-west-1.convex.cloud" },
    { NEXT_PUBLIC_CONVEX_URL: "https://other-school-123.ap-southeast-2.convex.cloud" },
    { CONVEX_URL: "http://localhost:3210" },
    { VITE_CONVEX_URL: "http://127.0.0.1:3210" },
    { NEXT_PUBLIC_CONVEX_URL: "http://127.0.0.1:3210" },
    { NEXT_PUBLIC_CONVEX_URL: env.NEXT_PUBLIC_CONVEX_URL + ".example.org" },
    {
      NEXT_PUBLIC_SITE_URL: "https://math.reading-advantage.com",
      MATH_CLOUDFLARE_ZONE: "reading-advantage.com",
    },
    { NEXT_PUBLIC_SITE_URL: "http://hsmath.reading-advantage.com" },
    { NEXT_PUBLIC_SITE_URL: env.NEXT_PUBLIC_SITE_URL + "/" },
    { NEXT_PUBLIC_SITE_URL: env.NEXT_PUBLIC_SITE_URL + ".example.org" },
    { NEXT_PUBLIC_SITE_URL: "https://ra-hsmath.pages.dev" },
    { NEXT_PUBLIC_SITE_URL: "https://math.workers.dev" },
    { NEXT_PUBLIC_SITE_URL: "https://127.0.0.1" },
    { CONVEX_SELF_HOSTED_URL: env.NEXT_PUBLIC_CONVEX_URL },
    { CONVEX_SELF_HOSTED_ADMIN_KEY: "conflicting" },
    { CONVEX_DEPLOY_KEY: "conflicting" },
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
