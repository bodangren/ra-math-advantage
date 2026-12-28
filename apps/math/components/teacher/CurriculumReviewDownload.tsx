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
      {section && (
        <p>
          Open the file in a browser. Select <strong>Student progress</strong>. Open{" "}
          <strong>{section}</strong>. Paste rows for one student only.
        </p>
      )}
    </>
  );
}
