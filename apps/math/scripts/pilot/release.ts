import { readFileSync, readdirSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { resolve } from "node:path";

type Env = Record<string, string | undefined>;

// Convex development and production URLs share a suffix. Require a separately
// confirmed prod selector and match it against the public build URL.
export function productionTarget(env: Env) {
  const deployment = /^prod:([a-z][a-z0-9-]+)$/.exec(env.CONVEX_DEPLOYMENT ?? "")?.[1];
  const url = env.NEXT_PUBLIC_CONVEX_URL;
  if (
    !deployment ||
    ["accurate-labrador-817", "chatty-weasel-888", "focused-malamute-141"].includes(deployment) ||
    !url ||
    url !== `https://${deployment}.convex.cloud` ||
    [env.CONVEX_URL, env.VITE_CONVEX_URL].some((value) => value && value !== url) ||
    env.CONVEX_SELF_HOSTED_URL ||
    env.CONVEX_SELF_HOSTED_ADMIN_KEY ||
    env.CONVEX_DEPLOY_KEY
  )
    throw Error(
      "Select the new production Convex deployment. Check the public URL and clear conflicting overrides.",
    );

  const site = env.NEXT_PUBLIC_SITE_URL;
  const zone = env.MATH_CLOUDFLARE_ZONE;
  const host = site?.startsWith("https://") ? site.slice(8) : "";
  const domain = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/;
  if (
    !site ||
    !zone ||
    !domain.test(host) ||
    !domain.test(zone) ||
    !(host === zone || host.endsWith("." + zone)) ||
    /(?:^|\.)(?:workers\.dev|pages\.dev|convex\.cloud|localhost|local|invalid|internal|test)$/.test(
      host,
    )
  )
    throw Error("Select an HTTPS custom domain in the verified Cloudflare zone.");
  return {
    workers_dev: false,
    preview_urls: false,
    routes: [{ pattern: host, custom_domain: true as const, previews_enabled: false }],
    vars: { NEXT_PUBLIC_CONVEX_URL: url, CONVEX_URL: url, NEXT_PUBLIC_SITE_URL: site },
  };
}

export function checkWorker(config: Record<string, unknown>, env: Env) {
  const expected = productionTarget(env);
  if (
    config.name !== "integrated-math-3" ||
    config.route !== undefined ||
    Object.entries(expected).some(([key, value]) => !isDeepStrictEqual(config[key], value))
  )
    throw Error("The built Worker configuration does not match the release target.");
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
  console.log("Worker target, browser URL and both D13 markers verified.");
}
