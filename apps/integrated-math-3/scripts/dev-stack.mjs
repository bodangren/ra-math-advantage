import { existsSync, readFileSync } from "node:fs";
import { parse } from "dotenv";
import { spawn } from "node:child_process";
import { stripVTControlCharacters } from "node:util";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DEV_PORT = 3000;

export const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CONVEX_READY_PATTERN = /functions ready/i;

export function checkLocalTarget(env) {
  const deployment = env.CONVEX_DEPLOYMENT;
  const urls = [env.CONVEX_URL, env.NEXT_PUBLIC_CONVEX_URL, env.VITE_CONVEX_URL];
  if (
    env.CONVEX_DEPLOY_KEY ||
    env.CONVEX_SELF_HOSTED_URL ||
    env.CONVEX_SELF_HOSTED_ADMIN_KEY ||
    (deployment && !/^(local:[\w-]+|anonymous:anonymous-[\w-]+)$/.test(deployment)) ||
    (!deployment?.startsWith("local:") && env.CONVEX_ALLOW_ANONYMOUS === "false") ||
    urls.some((url) => url && !/^http:\/\/(localhost|127\.0\.0\.1):3210\/?$/.test(url))
  ) {
    throw new Error("Select a local IM3 deployment on port 3210 before starting the test server.");
  }
}

export function createProcesses(appRoot = APP_ROOT) {
  return [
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
      cwd: appRoot,
    },
    {
      name: "frontend",
      command: "npx",
      args: [
        "--no-install",
        "vinext",
        "dev",
        "--port",
        String(DEV_PORT),
        "--strictPort",
        "--mode",
        "im3-local",
      ],
      cwd: appRoot,
    },
  ];
}

export function waitForOutput(proc, pattern = CONVEX_READY_PATTERN, timeout = 120000) {
  return new Promise((resolve, reject) => {
    let output = "";
    const cleanup = () => {
      clearTimeout(timer);
      proc.stdout?.off("data", onData);
      proc.stderr?.off("data", onData);
      proc.off("exit", onExit);
      proc.off("error", onError);
    };

    const onData = (data) => {
      output = (output + data.toString()).slice(-8192);
      if (pattern.test(stripVTControlCharacters(output))) {
        cleanup();
        resolve();
      }
    };

    const onError = (error) => {
      cleanup();
      reject(error);
    };
    const onExit = (code, signal) =>
      onError(new Error(`Process exited before readiness (${code ?? signal})`));
    const timer = setTimeout(() => {
      onError(new Error("Timeout waiting for readiness output"));
    }, timeout);

    proc.stdout?.on("data", onData);
    proc.stderr?.on("data", onData);
    proc.once("exit", onExit);
    proc.once("error", onError);
  });
}

function runProcess(processConfig, env = process.env) {
  const child = spawn(processConfig.command, processConfig.args, {
    stdio: "pipe",
    cwd: processConfig.cwd,
    env: {
      ...env,
      SENTRY_DSN: "",
      CONVEX_TELEMETRY: "off",
      CONVEX_DISABLE_TELEMETRY: "1",
    },
    detached: process.platform !== "win32",
  });

  child.stdout.on("data", (data) => {
    process.stdout.write(`[${processConfig.name}] ${data}`);
  });

  child.stderr.on("data", (data) => {
    process.stderr.write(`[${processConfig.name}] ${data}`);
  });

  child.on("close", (code) => {
    console.log(`[${processConfig.name}] exited with code ${code}`);
  });

  return child;
}

function stopChild(child, signal = "SIGTERM") {
  if (child.killed) {
    return;
  }

  if (process.platform !== "win32" && typeof child.pid === "number") {
    try {
      process.kill(-child.pid, signal);
      return;
    } catch {
      // Fall through to direct child termination when the process group is gone.
    }
  }

  child.kill(signal);
}

export async function runDevStack(processes = createProcesses()) {
  console.log("Starting development stack...\n");

  const children = new Set();
  let shuttingDown = false;

  const shutdown = (code = 0) => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    console.log("\nShutting down...");
    for (const child of children) {
      stopChild(child, "SIGTERM");
    }
    setTimeout(() => {
      for (const child of children) {
        stopChild(child, "SIGKILL");
      }
    }, 3000).unref();
    process.exit(code);
  };

  const convexConfig = processes.find((processConfig) => processConfig.name === "convex");
  const frontendConfig = processes.find((processConfig) => processConfig.name === "frontend");

  if (!convexConfig || !frontendConfig) {
    throw new Error("dev-stack requires convex and frontend process configs");
  }

  // Check the same deployment sources that the local CLI reads before it can push code.
  for (const name of [".env", ".env.local", ".env.development", ".env.development.local"]) {
    const file = path.join(convexConfig.cwd, name);
    if (existsSync(file)) checkLocalTarget(parse(readFileSync(file)));
  }
  checkLocalTarget(process.env);
  const env = {
    ...process.env,
    CONVEX_AGENT_MODE: "anonymous",
    NEXT_PUBLIC_CONVEX_URL: "http://127.0.0.1:3210",
  };
  process.on("SIGINT", () => shutdown(130));
  process.on("SIGTERM", () => shutdown(143));

  console.log("Starting Convex dev server...");
  const convex = runProcess(convexConfig, env);
  children.add(convex);

  try {
    await waitForOutput(convex);
    convex.once("exit", (code) => shutdown(code || 1));
    console.log("Convex is ready!");
  } catch (err) {
    console.error("Failed to start Convex:", err.message);
    shutdown(1);
  }

  console.log("Starting frontend dev server...");
  const frontend = runProcess(frontendConfig, env);
  children.add(frontend);

  try {
    await waitForOutput(frontend, /Local:\s+http:\/\/(?:localhost|127\.0\.0\.1):3000\//);
    frontend.once("exit", (code) => shutdown(code || 1));
    console.log("\nDevelopment stack is ready!");
    console.log(`   - Convex: http://127.0.0.1:3210`);
    console.log(`   - Frontend: http://localhost:${DEV_PORT}`);
    console.log("\nPress Ctrl+C to stop both servers.\n");
  } catch (err) {
    console.error("Failed to start the frontend:", err.message);
    shutdown(1);
  }
}

const isDirectExecution =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  runDevStack().catch((err) => {
    console.error("Error:", err);
    process.exit(1);
  });
}
