import { EventEmitter } from "node:events";
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("dev-stack script", () => {
  it("starts Convex from the app root without shell invocation", async () => {
    const scriptPath = path.resolve(process.cwd(), "scripts/dev-stack.mjs");
    const script = await import(scriptPath);
    const processes = script.createProcesses(process.cwd());

    expect(processes).toEqual([
      {
        name: "convex",
        command: "npx",
        args: [
          "--no-install",
          "convex",
          "dev",
          "--local-cloud-port",
          "3210",
          "--local-site-port",
          "3211",
        ],
        cwd: process.cwd(),
      },
      {
        name: "frontend",
        command: "npx",
        args: [
          "--no-install",
          "vinext",
          "dev",
          "--port",
          "3000",
          "--strictPort",
          "--mode",
          "im3-local",
        ],
        cwd: process.cwd(),
      },
    ]);

    const source = fs.readFileSync(scriptPath, "utf8");
    expect(source).not.toContain("shell: true");
  });

  it("waits for Convex readiness from process output instead of probing port 3210", async () => {
    const scriptPath = path.resolve(process.cwd(), "scripts/dev-stack.mjs");
    const script = await import(scriptPath);
    const source = fs.readFileSync(scriptPath, "utf8");

    expect(script.CONVEX_READY_PATTERN.test("Convex functions ready")).toBe(true);
    expect(source).toContain("waitForOutput");
    expect(source).not.toContain("Timeout waiting for port 3210");
  });

  it("accepts an unconfigured copy or a local deployment and refuses remote settings", async () => {
    const script = await import(path.resolve(process.cwd(), "scripts/dev-stack.mjs"));
    for (const name of ["", "local:local-course", "anonymous:anonymous-course"]) {
      expect(() => script.checkLocalTarget({ CONVEX_DEPLOYMENT: name })).not.toThrow();
    }
    for (const env of [
      { CONVEX_DEPLOYMENT: "prod:school" },
      { CONVEX_DEPLOYMENT: "dev:school" },
      { CONVEX_DEPLOYMENT: "anonymous:school" },
      { CONVEX_DEPLOY_KEY: "test-only" },
      { CONVEX_SELF_HOSTED_URL: "https://school.invalid" },
      { CONVEX_SELF_HOSTED_ADMIN_KEY: "test-only" },
      { NEXT_PUBLIC_CONVEX_URL: "https://school.invalid" },
      { CONVEX_URL: "http://127.0.0.1:3210.invalid" },
      { CONVEX_ALLOW_ANONYMOUS: "false" },
    ]) {
      expect(() => script.checkLocalTarget(env)).toThrow(/local IM3/);
    }
  });

  it("handles split output and reports startup failures without waiting for the timer", async () => {
    const script = await import(path.resolve(process.cwd(), "scripts/dev-stack.mjs"));
    for (const result of ["ready", "exit", "error"]) {
      const child = Object.assign(new EventEmitter(), { stderr: new EventEmitter() });
      const ready = script.waitForOutput(child, script.CONVEX_READY_PATTERN, 100);
      if (result === "ready") {
        child.stderr.emit("data", "Convex functions ");
        child.stderr.emit("data", "ready");
        await expect(ready).resolves.toBeUndefined();
      } else if (result === "exit") {
        child.emit("exit", 1);
        await expect(ready).rejects.toThrow(/exited.*1/);
      } else {
        child.emit("error", new Error("cannot start"));
        await expect(ready).rejects.toThrow("cannot start");
      }
      expect(child.listenerCount("exit")).toBe(0);
      expect(child.listenerCount("error")).toBe(0);
      expect(child.stderr.listenerCount("data")).toBe(0);
    }
  });
});
