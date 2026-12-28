// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import worker from "../../cloudflare-pages/public/_worker.js";

const site = "https://hsmath.reading-advantage.com";

it("keeps Cloudflare Pages outside the framework's Pages Router directory", () => {
  expect(existsSync("pages")).toBe(false);
});

it("binds the Pages site only to the private math Worker", () => {
  expect(JSON.parse(readFileSync("cloudflare-pages/wrangler.json", "utf8"))).toEqual({
    name: "ra-hsmath",
    pages_build_output_dir: "./public",
    compatibility_date: "2026-04-11",
    services: [{ binding: "MATH", service: "ra-hsmath-app" }],
  });
});

it("passes the original request and response through the binding", async () => {
  const request = new Request(site + "/api/course-checkpoint?course=im1", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answer: "18" }),
  });
  const reply = new Response("Saved", { status: 201 });
  const forward = vi.fn<(request: Request) => Promise<Response>>().mockResolvedValue(reply);
  expect(await worker.fetch(request, { MATH: { fetch: forward } })).toBe(reply);
  expect(forward).toHaveBeenCalledOnce();
  expect(forward.mock.calls[0][0]).toBe(request);
  expect(request.bodyUsed).toBe(false);
});

it.each([
  "https://ra-hsmath.pages.dev",
  "https://preview.ra-hsmath.pages.dev",
  "https://reading-advantage.com",
  "https://math.reading-advantage.com",
  "https://preview.hsmath.reading-advantage.com",
  "http://hsmath.reading-advantage.com",
  site + ":8443",
])("rejects %s before calling the binding", async (origin) => {
  const forward = vi.fn();
  const request = new Request(origin + "/student/dashboard", { headers: { Origin: site } });
  const env = { MATH: { fetch: forward }, SITE: origin };
  const response = await worker.fetch(request, env);
  expect(response.status).toBe(404);
  expect(forward).not.toHaveBeenCalled();
});
