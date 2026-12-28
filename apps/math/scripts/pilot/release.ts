import { readFileSync, readdirSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { resolve } from "node:path";

type Env = Record<string, string | undefined>;

const workerName = "ra-hsmath-app";

// The school uses a second production deployment in the IM3 project.
export function productionTarget(env: Env) {
  const deployment = "reliable-bullfrog-377";
  const url = env.NEXT_PUBLIC_CONVEX_URL;
  if (
    env.CONVEX_DEPLOYMENT !== `prod:${deployment}` ||
    url !== `https://${deployment}.ap-southeast-2.convex.cloud` ||
    [env.CONVEX_URL, env.VITE_CONVEX_URL].some((value) => value && value !== url) ||
    env.CONVEX_SELF_HOSTED_URL ||
    env.CONVEX_SELF_HOSTED_ADMIN_KEY ||
    env.CONVEX_DEPLOY_KEY
  )
    throw Error(
      "Select the new production Convex deployment. Check the public URL and clear conflicting overrides.",
    );

  const site = env.NEXT_PUBLIC_SITE_URL;
  if (site !== "https://hsmath.reading-advantage.com")
    throw Error("Set NEXT_PUBLIC_SITE_URL to https://hsmath.reading-advantage.com.");
  return {
    workers_dev: false,
    preview_urls: false,
    routes: [],
    vars: { NEXT_PUBLIC_CONVEX_URL: url, CONVEX_URL: url, NEXT_PUBLIC_SITE_URL: site },
  };
}

export function checkWorker(config: Record<string, unknown>, env: Env) {
  const expected = productionTarget(env);
  if (
    config.name !== workerName ||
    config.route !== undefined ||
    Object.entries(expected).some(([key, value]) => !isDeepStrictEqual(config[key], value))
  )
    throw Error("The built Worker configuration does not match the release target.");
}

export function checkPages({ compatibility_date: _date, ...config }: Record<string, unknown>) {
  if (
    !isDeepStrictEqual(config, {
      name: "ra-hsmath",
      pages_build_output_dir: "./public",
      services: [{ binding: "MATH", service: workerName }],
    })
  )
    throw Error("The Pages project must bind MATH to the private school Worker only.");
}

export function checkServerChunks(chunks: Iterable<string[]>) {
  let found = false;
  for (const [file, code] of chunks) {
    if (file.startsWith("ssr/") || !code.includes("Attempted to call a temporary Client Reference"))
      continue;
    if (
      !code.includes("Cannot handle action key") ||
      !code.includes("Cannot transport a detached buffer")
    )
      throw Error("The RSC server chunk lacks a required D13 marker.");
    found = true;
  }
  if (!found) throw Error("The RSC server chunk was not found.");
}

function* scripts(directory: string) {
  for (const name of readdirSync(directory, { encoding: "utf8", recursive: true })) {
    if (name.endsWith(".js"))
      yield [name.replaceAll("\\", "/"), readFileSync(resolve(directory, name), "utf8")];
  }
}

if (import.meta.main) {
  const target = productionTarget(process.env);
  checkPages(JSON.parse(readFileSync("cloudflare-pages/wrangler.json", "utf8")));
  const pointer = JSON.parse(readFileSync(".wrangler/deploy/config.json", "utf8"));
  if (resolve(".wrangler/deploy", pointer.configPath) !== resolve("dist/server/wrangler.json"))
    throw Error("Wrangler must use the checked server build.");
  checkWorker(JSON.parse(readFileSync("dist/server/wrangler.json", "utf8")), process.env);
  checkServerChunks(scripts("dist/server"));
  if (
    !Iterator.from(scripts("dist/client")).some(([, code]) =>
      code.includes(target.vars.NEXT_PUBLIC_CONVEX_URL),
    )
  )
    throw Error("The browser build lacks the verified production URL.");
  console.log("Pages binding, Worker target, browser URL and both D13 markers verified.");
}
