import { practiceReadiness, unconfirmedProgress } from "@/lib/precalc/practice/submission-client";

const statusLabels = {
  not_started: "Not started",
  in_progress: "In progress",
  mastered: "Mastered",
  decaying: "Review due",
};

export function PracticeProgress({
  state,
  blockedMessage,
}: {
  state: Parameters<typeof practiceReadiness>[0] & { status: keyof typeof statusLabels };
  blockedMessage?: string;
}) {
  return (
    <>
      <p className="font-semibold">{statusLabels[state.status]}</p>
      <p>{practiceReadiness(state, blockedMessage)}</p>
    </>
  );
}

export function PracticeRetry({
  saved,
  retry,
  unavailable,
}: {
  saved: boolean;
  retry: () => Promise<void>;
  unavailable?: boolean;
}) {
  return (
    <div className="mt-4 grid gap-3" role="alert">
      <p>
        {saved
          ? unconfirmedProgress
          : unavailable
            ? "Your answer was not saved. Ask your teacher to check the Worked example and confirm instruction. Then retry the save."
            : "We could not confirm the save. Try again."}
      </p>
      <button type="button" className="btn-secondary" onClick={() => void retry()}>
        {saved ? "Retry progress update" : "Retry save"}
      </button>
    </div>
  );
}
