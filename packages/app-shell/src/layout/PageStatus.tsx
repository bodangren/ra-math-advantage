"use client";

function DashboardLink() {
  // The course header sends signed-in users from home to their dashboard.
  return (
    <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="/">
      Go to dashboard
    </a>
  );
}

export function PageNotFound() {
  return (
    <section className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <h1 className="font-display text-3xl">Page not found</h1>
      <p>Check the link or open your dashboard.</p>
      <DashboardLink />
    </section>
  );
}

export function PageError() {
  return (
    <section role="alert" className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <h1 className="font-display text-3xl">Something went wrong</h1>
      <div className="flex flex-wrap items-center gap-5">
        {/* Request the current URL again. A boundary reset reuses the failed server response. */}
        <button
          type="button"
          onClick={() => location.reload()}
          className="inline-flex min-h-11 items-center rounded-lg border border-current px-4 font-semibold"
        >
          Try again
        </button>
        <DashboardLink />
      </div>
    </section>
  );
}

export function PageLoading() {
  return (
    <p role="status" className="mx-auto max-w-2xl px-6 py-12">
      Loading…
    </p>
  );
}
