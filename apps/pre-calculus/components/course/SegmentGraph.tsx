export function SegmentGraph({ points }: { points: [number, number][] }) {
  const xmin = points[0][0],
    xmax = points[points.length - 1][0];
  const low = Math.min(0, ...points.map((p) => p[1])),
    high = Math.max(0, ...points.map((p) => p[1]));
  const x = (n: number) => 46 + ((n - xmin) * 278) / (xmax - xmin);
  const y = (n: number) => 18 + ((high - n) * 170) / (high - low);
  return (
    <figure className="my-4">
      <svg
        role="img"
        aria-label="Output against input. The coordinates follow the graph."
        viewBox="0 0 354 238"
        className="w-full max-w-lg"
        fill="currentColor"
        fontSize="13"
      >
        {[low, high, ...(low < 0 && high > 0 ? [0] : [])].map((v) => (
          <g key={v}>
            <path d={`M46 ${y(v)}h278`} stroke="currentColor" opacity={v === 0 ? 1 : 0.3} />
            {(v === 0 || Math.abs(y(v) - y(0)) >= 15) && (
              <text x="39" y={y(v) + 4} textAnchor="end">
                {v}
              </text>
            )}
          </g>
        ))}
        {points.map(([a, b]) => (
          <g key={a}>
            <path d={`M${x(a)} 18v170`} stroke="currentColor" opacity={a === 0 ? 1 : 0.2} />
            <circle cx={x(a)} cy={y(b)} r="4" />
            <text x={x(a)} y="208" textAnchor="middle">
              {a}
            </text>
          </g>
        ))}
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          points={points.map(([a, b]) => x(a) + "," + y(b)).join(" ")}
        />
        <text x="185" y="231" textAnchor="middle">
          Input
        </text>
      </svg>
      <figcaption>
        Join these points in order with straight segments. Each pair gives the input and output.{" "}
        {points.map((p) => "(" + p.join(", ") + ")").join(", ")}.
      </figcaption>
    </figure>
  );
}
