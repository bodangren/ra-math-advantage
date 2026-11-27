import type { IncomingMessage, ServerResponse } from "node:http";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { decisionKey, reviewModes, type ApprovalCatalog, type Decisions } from "./types";

const app = fileURLToPath(new URL("../", import.meta.url));
const report = process.env.IM3_REVIEW_DIRECTORY;
const port = Number(process.env.IM3_REVIEW_PORT ?? "4177");

function reply(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}

function readDecisions(path: string): Decisions {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

async function serve(req: IncomingMessage, res: ServerResponse) {
  if (!report || !isAbsolute(report)) {
    reply(res, 503, { error: "Set IM3_REVIEW_DIRECTORY to the report directory." });
    return;
  }
  const catalog: ApprovalCatalog = JSON.parse(readFileSync(join(report, "catalog.json"), "utf8"));
  if (req.url === "/review/catalog" && req.method === "GET") {
    reply(res, 200, catalog);
    return;
  }

  const path = join(report, "decisions.json");
  const keyPrefix = `${catalog.revision}:`;
  if (req.url === "/review/decisions" && req.method === "GET") {
    reply(
      res,
      200,
      Object.fromEntries(
        Object.entries(readDecisions(path))
          .filter(([key]) => key.startsWith(keyPrefix))
          .map(([key, value]) => [key.slice(keyPrefix.length), value]),
      ),
    );
    return;
  }

  const validOrigin = req.headers.origin === `http://${req.headers.host}`;
  if (
    req.url !== "/review/decisions" ||
    req.method !== "POST" ||
    !validOrigin ||
    !["127.0.0.1", "localhost"].includes(req.headers.host?.split(":")[0] ?? "") ||
    req.headers["content-type"] !== "application/json"
  ) {
    reply(res, 405, { error: "Method unavailable." });
    return;
  }

  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 25_000) {
      reply(res, 413, { error: "Decision too large." });
      return;
    }
  }

  let submitted;
  try {
    submitted = JSON.parse(raw);
  } catch {
    reply(res, 400, { error: "Invalid decision." });
    return;
  }
  if (!submitted || typeof submitted !== "object") {
    reply(res, 400, { error: "Invalid decision." });
    return;
  }
  const { exampleId, mode, variantId, status, feedback } = submitted;
  const example = catalog.cases.find((item) => item.id === exampleId);
  const variants = example?.modes[reviewModes.find((value) => value === mode) ?? "worked"];
  const variant = variants?.find((item) => item.id === variantId);
  const missing = variants?.length === 0 && variantId === "missing";
  if (
    !reviewModes.some((value) => value === mode) ||
    (!variant && !missing) ||
    !["approved", "rejected"].includes(status) ||
    typeof feedback !== "string" ||
    feedback.length > 4000 ||
    (status === "rejected" && !feedback.trim()) ||
    (status === "approved" && (!variant || (variant.blockReason && !variant.markdown)))
  ) {
    reply(res, 400, { error: "Invalid decision." });
    return;
  }

  const decisions = readDecisions(path);
  decisions[keyPrefix + decisionKey(exampleId, mode, variantId)] = {
    status,
    feedback: status === "rejected" ? feedback.trim() : "",
    savedAt: new Date().toISOString(),
  };
  writeFileSync(`${path}.tmp`, JSON.stringify(decisions, null, 2) + "\n", { mode: 0o600 });
  renameSync(`${path}.tmp`, path);
  reply(res, 200, { saved: true });
}

function reviewMiddleware(req: IncomingMessage, res: ServerResponse, next: () => void) {
  if (!req.url?.startsWith("/review/")) {
    next();
    return;
  }
  void serve(req, res).catch((error: unknown) => {
    console.error("Review report request failed", error);
    if (!res.headersSent) reply(res, 500, { error: "Report unavailable." });
  });
}

export default defineConfig({
  root: fileURLToPath(new URL("./", import.meta.url)),
  plugins: [
    react(),
    {
      name: "local-module-approval",
      configureServer(server) {
        server.middlewares.use(reviewMiddleware);
      },
      configurePreviewServer(server) {
        server.middlewares.use(reviewMiddleware);
      },
    },
  ],
  resolve: { alias: { "@": app } },
  css: { postcss: app },
  server: { host: "127.0.0.1", port, strictPort: true },
  preview: { host: "127.0.0.1", port, strictPort: true },
});
