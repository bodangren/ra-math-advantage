import { practiceReadiness, unconfirmedProgress } from "@/lib/precalc/practice/submission-client";

export function PracticeProgress({
  state,
  blockedMessage,
}: {
  state: Parameters<typeof practiceReadiness>[0] & { status: string };
  blockedMessage?: string;
}) {
  return (
    <>
      {/* Guided answers do not change this status, so "not_started" does not prove "no work". */}
      {state.status !== "not_started" && <p className="font-semibold">In progress</p>}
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
      <p>If another student signed in, sign in to your account in a new tab. Then retry here.</p>
      <button type="button" className="btn-secondary" onClick={() => void retry()}>
        {saved ? "Retry progress update" : "Retry save"}
      </button>
    </div>
  );
}
