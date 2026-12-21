import Link from "next/link";
import { notFound } from "next/navigation";
import type { AssessmentParams } from "@math-platform/app-shell/components";
import checks from "../../../curriculum/standard-checks.json";

const stages = {
  entry: "Direct entry",
  return: "Return after help",
  confirmation: "Independent confirmation",
};
const root = "/teacher/assessments";
const path = (code: string) => root + "?standard=" + code;
const areas = {
  "A-": "Algebra",
  "F-": "Functions",
  "G-": "Geometry",
  "S-ID.": "Descriptive statistics",
  "S-IC.": "Statistical inference",
};

export function StandardList() {
  return (
    <section
      id="standards"
      className="mx-auto max-w-4xl space-y-5 px-6 pb-12 [overflow-wrap:anywhere]"
    >
      <h2 className="font-display text-3xl">Common Core checks</h2>
      <p>
        These drafts cover the 41 core standards in the IM3 review. Check earlier work first. Use a
        question only when you need more evidence. Give direct entry without hints. If the student
        needs help, use the shorter question in the key. Give the return problem after instruction.
      </p>
      <p>
        Check a fresh problem independently before you decide on mastery. Record the date and any
        help separately. Enter each decision in the Common Core review. These checks do not change
        grades or placement.
      </p>
      <p>
        Use the six statistical inference checks for course decisions only. The local report has no
        MAP Growth area for these standards.
      </p>
      {Object.entries(areas).map(([prefix, area]) => (
        <section key={prefix} className="card-surface p-5">
          <h3 className="mb-3 font-display text-xl">{area}</h3>
          <ul className="divide-y divide-border">
            {Object.entries(checks)
              .filter(([code]) => code.startsWith(prefix))
              .map(([code, item]) => (
                <li key={code}>
                  <Link className="flex flex-wrap gap-x-4 py-3 underline" href={path(code)}>
                    <strong className="min-w-28">{code}</strong>
                    {item.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

function RateGraph({ graph }: { graph: { xLabel: string; yLabel: string; points: number[][] } }) {
  const { xLabel, yLabel, points } = graph;
  const ticks = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg
      viewBox="0 0 378 277"
      role="img"
      aria-label={yLabel + " plotted against " + xLabel}
      className="w-full max-w-md text-foreground print:max-w-xs"
      fill="currentColor"
      fontSize="14"
    >
      <text x="40" y="16">
        {yLabel}
      </text>
      {ticks.map((i) => (
        <g key={i}>
          <path
            d={`M${40 + 52 * i} 28v204 M40 ${232 - 34 * i}h312`}
            stroke="currentColor"
            opacity={i === 0 ? 1 : 0.32}
          />
          <text x="31" y={237 - 34 * i} textAnchor="end">
            {10 * i}
          </text>
          <text x={40 + 52 * i} y="249" textAnchor="middle">
            {i}
          </text>
        </g>
      ))}
      <text x="196" y="272" textAnchor="middle">
        {xLabel}
      </text>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        points={points.map(([x, y]) => [40 + 52 * x, 232 - 3.4 * y].join(",")).join(" ")}
      />
      {points.map(([x, y]) => (
        <circle key={x} cx={40 + 52 * x} cy={232 - 3.4 * y} r="3.5" />
      ))}
    </svg>
  );
}

export function StandardCheck({
  standard,
  form = "entry",
  view = "questions",
  block,
}: AssessmentParams & { standard?: string }) {
  if (
    block !== undefined ||
    typeof standard !== "string" ||
    !Object.hasOwn(checks, standard) ||
    (form !== "entry" && form !== "return" && form !== "confirmation") ||
    (view !== "questions" && view !== "key")
  )
    notFound();
  const item = checks[standard as keyof typeof checks];
  const question = item[form];
  const key = view === "key";
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-6 py-10 leading-relaxed [overflow-wrap:anywhere] print:p-0 print:space-y-3">
      <nav
        aria-label="Standard checks"
        className="print:hidden flex flex-wrap gap-x-5 gap-y-3 underline"
      >
        <Link href={root + "#standards"}>All checks</Link>
        {Object.entries(stages).map(([stage, name]) => (
          <Link
            key={stage}
            aria-current={form === stage ? "page" : undefined}
            className="aria-[current=page]:font-bold"
            href={path(standard) + "&form=" + stage + (key ? "&view=key" : "")}
          >
            {name}
          </Link>
        ))}
        <Link href={path(standard) + "&form=" + form + (key ? "" : "&view=key")}>
          {key ? "Open student copy" : "Open teacher key"}
        </Link>
      </nav>
      <p className="print:hidden">
        Draft for teacher review. Use the browser print command.{" "}
        {key ? "Keep this key private." : "Give students the printed question only."}
      </p>
      <p className="font-semibold">
        Integrated Math 3 · {standard} · {key ? "Teacher key" : "Student copy"}
      </p>
      <h1 className="font-display text-2xl">
        {item.title} · {stages[form]}
      </h1>
      {!key && (
        <>
          <p>Name ________________________ &nbsp; Date ____________</p>
          <p>Use separate paper. Show your reasoning. Label all graphs and include units.</p>
        </>
      )}
      <p className="whitespace-pre-line">{question.prompt}</p>
      {"graph" in question && <RateGraph graph={question.graph} />}
      {key && (
        <>
          <h2 className="font-display text-lg font-semibold">Solution</h2>
          <p>{question.solution}</p>
          <h2 className="font-display text-lg font-semibold">Evidence to check</h2>
          <p>{item.criteria}</p>
          <h2 className="font-display text-lg font-semibold">
            Check one step · {item.lesson} · Skill row {item.row}
          </h2>
          <p>{item.check}</p>
          <p>{item.help}</p>
          <p>
            Keep correct work. Review only the missed operation. Check a new problem without help
            before you record a decision.
          </p>
        </>
      )}
    </article>
  );
}
