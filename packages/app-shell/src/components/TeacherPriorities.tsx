import type { ReactNode } from "react";

export function TeacherPriorities({ review, checkIn }: { review: ReactNode; checkIn: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-3 text-left md:grid-cols-2">
      {[
        { heading: "To review", content: review },
        { heading: "Check in", content: checkIn },
      ].map(({ heading, content }) => (
        <section
          key={heading}
          aria-label={heading}
          className="min-w-0 rounded-xl border border-current/20 p-3"
        >
          <h2 className="mb-2 text-lg font-semibold">{heading}</h2>
          <div
            tabIndex={0}
            className="max-h-32 space-y-2 overflow-y-auto overscroll-contain p-1 text-sm [overflow-wrap:anywhere] focus-visible:outline-2 md:max-h-56"
          >
            {content}
          </div>
        </section>
      ))}
    </div>
  );
}
