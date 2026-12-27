import { createRoot } from "react-dom/client";
import { ModuleApproval } from "./ModuleApproval";
import {
  phaseReviewRevision,
  type ApprovalCatalog,
  type Decisions,
  type SaveDecision,
} from "./types";
import "../app/globals.css";
import "./review.css";

const root = createRoot(document.getElementById("root")!);

async function save(
  exampleId: Parameters<SaveDecision>[0],
  mode: Parameters<SaveDecision>[1],
  status: Parameters<SaveDecision>[2],
  feedback: string,
  revision: string,
) {
  const response = await fetch("/review/decisions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ exampleId, mode, status, feedback, revision }),
  });
  if (!response.ok) throw new Error("Save failed");
}

async function start() {
  const [catalog, ledger, previous] = await Promise.all([
    fetch("/review/catalog"),
    fetch("/review/decisions"),
    fetch("/review/previous-decisions"),
  ]);
  if (!catalog.ok || !ledger.ok || !previous.ok) throw new Error("Report unavailable");
  const data: ApprovalCatalog = await catalog.json();
  const existing: Decisions = await ledger.json();
  const earlier: Decisions = await previous.json();
  const saveDecision: SaveDecision = async (exampleId, mode, status, feedback) => {
    const example = data.cases.find((entry) => entry.id === exampleId);
    if (!example) throw new Error("Example unavailable");
    await save(exampleId, mode, status, feedback, phaseReviewRevision(data, example, mode));
  };
  root.render(
    <ModuleApproval
      catalog={data}
      initialDecisions={existing}
      previousDecisions={earlier}
      saveDecision={saveDecision}
    />,
  );
}

start().catch(() => {
  root.render(
    <main className="approval-shell">
      <p role="alert">The review report could not load. Reload the page.</p>
    </main>,
  );
});
