export function StandardsAndMap() {
  return (
    <details className="rounded-xl border border-border px-4">
      <summary className="cursor-pointer py-3 font-medium">Standards and MAP Growth</summary>
      <div className="space-y-2 pb-3 text-sm">
        <p>
          Open the file in a browser. Use Student progress to review mastery by standard and strand.
          Use Score comparison to match dated decisions with Integrated Math 1, 2 or 3 test results.
        </p>
        <p>
          Use anonymous student codes. The file does not import your class records automatically.
        </p>
        <CurriculumReviewDownload />
      </div>
    </details>
  );
}

export function CurriculumReviewDownload({ section }: { section?: string }) {
  return (
    <>
      <a
        href="/api/teacher/curriculum-review"
        download
        referrerPolicy="no-referrer"
        className="inline-flex min-h-11 items-center font-medium underline"
      >
        Download the standards and MAP Growth report (HTML, 6 MB)
      </a>
      <p>This draft contains answer keys for all four courses. Keep the file private.</p>
      <p>
        The file uses an earlier skill list. The Integrated Math 3 export omits exercises with
        changed skill links. Check current skill evidence in Students. Review the work for each
        standard before you record a decision.
      </p>
      {section && (
        <p>
          Open the file in a browser. Select <strong>Student progress</strong>. Open{" "}
          <strong>{section}</strong>. Paste rows for one student only.
        </p>
      )}
    </>
  );
}
