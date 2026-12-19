export function LessonStandards({
  standards,
}: {
  standards: { code: string; isPrimary: boolean }[];
}) {
  return (
    <ul className="list-disc pl-5">
      {standards.map(({ code, isPrimary }) => (
        <li key={code}>
          {isPrimary ? "Main standard" : "Supporting standard"} · {code}
        </li>
      ))}
    </ul>
  );
}
