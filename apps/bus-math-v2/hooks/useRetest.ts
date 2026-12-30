import { useEffect, useEffectEvent } from "react";

// Refresh only a submitted unit test. Keep the current inputs mounted.
export function useRetest<T>(
  url: string,
  studentId: string | undefined,
  attempt: number,
  refresh: (result: T) => void,
) {
  const update = useEffectEvent(refresh);
  useEffect(() => {
    if (!studentId || !attempt) return;
    const controller = new AbortController();
    let busy = false;
    async function check() {
      if (busy || document.hidden || controller.signal.aborted || !studentId) return;
      busy = true;
      try {
        const result = await fetch(url, {
          cache: "no-store",
          headers: { "X-Activity-Student": studentId },
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        });
        if (!result.ok) return;
        const body = await result.json();
        const latest = body.quizReview ?? body;
        if (!controller.signal.aborted && latest.attempts === attempt && latest.retestOpen)
          update(latest);
      } catch {
        // A failed background check must not replace work. Retry at the next check.
      } finally {
        busy = false;
      }
    }
    const timer = window.setInterval(check, 30000);
    window.addEventListener("focus", check);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", check);
    };
  }, [url, studentId, attempt]);
}
