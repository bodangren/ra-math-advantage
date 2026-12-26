export function LessonStandards({
  standards,
}: {
  standards: { code: string; isPrimary: boolean; isPlus?: true; isExtension?: true }[];
}) {
  return (
    <ul className="list-disc pl-5">
      {standards.map(({ code, isPrimary, isPlus, isExtension }) => (
        <li key={code}>
          {isExtension ? "Optional extension" : isPrimary ? "Main standard" : "Supporting standard"}
          {isPlus ? " (+)" : ""} · {code}
        </li>
      ))}
    </ul>
  );
}
