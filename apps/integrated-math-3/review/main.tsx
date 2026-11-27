import { createRoot } from "react-dom/client";
import { ModuleApproval } from "./ModuleApproval";
import type { ApprovalCatalog, Decisions, SaveDecision } from "./types";
import "../app/globals.css";
import "./review.css";

const root = createRoot(document.getElementById("root")!);

const save: SaveDecision = async (exampleId, mode, variantId, status, feedback) => {
  const response = await fetch("/review/decisions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ exampleId, mode, variantId, status, feedback }),
  });
  if (!response.ok) throw new Error("Save failed");
};

async function start() {
  const [catalog, ledger] = await Promise.all([
    fetch("/review/catalog"),
    fetch("/review/decisions"),
  ]);
  if (!catalog.ok || !ledger.ok) throw new Error("Report unavailable");
  const data: ApprovalCatalog = await catalog.json();
  const existing: Decisions = await ledger.json();
  root.render(<ModuleApproval catalog={data} initialDecisions={existing} saveDecision={save} />);
}

start().catch(() => {
  root.render(
    <main className="approval-shell">
      <p role="alert">The review report could not load. Reload the page.</p>
    </main>,
  );
});
