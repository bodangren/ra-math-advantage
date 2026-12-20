export function LessonStandards({
  standards,
}: {
  standards: { code: string; isPrimary: boolean; isExtension?: true }[];
}) {
  return (
    <ul className="list-disc pl-5">
      {standards.map(({ code, isPrimary, isExtension }) => (
        <li key={code}>
          {isExtension
            ? "Optional extension (+)"
            : isPrimary
              ? "Main standard"
              : "Supporting standard"}{" "}
          · {code}
        </li>
      ))}
    </ul>
  );
}
