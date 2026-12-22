export type SemiLogData = { logBase: number; xLabel: string; yLabel: string; points: number[][] };

export function SemiLogGraph({ graph }: { graph: SemiLogData }) {
  const { logBase, xLabel, yLabel, points } = graph;
  const x0 = points[0][0];
  const x = (value: number) => 74 + ((value - x0) * 256) / (points[points.length - 1][0] - x0);
  const level = (value: number) => Math.log(value) / Math.log(logBase);
  const levels = points.map(([, value]) => level(value));
  const min = Math.min(0, Math.floor(Math.min(...levels)));
  const max = Math.max(min + 4, Math.ceil(Math.max(...levels) - 1e-10));
  const y = (exponent: number) => 222 - ((exponent - min) * 192) / (max - min);
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => i + min);
  const description =
    yLabel +
    " against " +
    xLabel +
    ". Equally spaced vertical labels from bottom to top are " +
    ticks.map((t) => logBase ** t).join(", ") +
    ". Points in order are " +
    points.map(([a, b]) => "(" + a + ", " + b + ")").join(", ") +
    ".";
  return (
    <svg
      role="img"
      aria-label={description}
      viewBox="0 0 354 276"
      className="my-4 w-full max-w-md text-foreground print:max-w-xs"
      fill="currentColor"
      fontSize="14"
    >
      <text x="74" y="15">
        {yLabel}
      </text>
      {ticks.map((t) => (
        <g key={t}>
          <path d={`M74 ${y(t)}h256`} stroke="currentColor" opacity={t === min ? 1 : 0.32} />
          <text x="63" y={y(t) + 5} textAnchor="end">
            {logBase ** t}
          </text>
        </g>
      ))}
      {points.map(([a, b]) => (
        <g key={a}>
          <path d={`M${x(a)} 30v192`} stroke="currentColor" opacity={a === x0 ? 1 : 0.32} />
          <text x={x(a)} y="244" textAnchor="middle">
            {a}
          </text>
          <circle cx={x(a)} cy={y(level(b))} r="5" />
        </g>
      ))}
      <text x="202" y="268" textAnchor="middle">
        {xLabel}
      </text>
    </svg>
  );
}
