type Curve = {
  coefficients: number[];
  min: number;
  max: number;
  tails: boolean;
  xLabel?: string;
  yLabel?: string;
};

const label = (n: number) => String(Number(n.toFixed(2))).replace("-", "−");

export function PolynomialGraph({ graph }: { graph: Curve }) {
  const { coefficients, min, max, tails, xLabel = "x", yLabel = "p(x)" } = graph;
  const value = (x: number) => coefficients.reduceRight((sum, c) => sum * x + c, 0);
  const inputs = [min, (max + min) / 2, max];
  const samples = Array.from({ length: 129 }, (_, i) => value(min + ((max - min) * i) / 128));
  const low = Math.floor(Math.min(0, ...samples) + 1e-9);
  const high = Math.ceil(Math.max(0, ...samples) - 1e-9);
  const px = (x: number) => 48 + (276 * (x - min)) / (max - min);
  const py = (y: number) => 32 + (168 * (high - y)) / (high - low || 1);
  const marks = [low, high, ...(low < 0 && high > 0 ? [0] : [])];
  const points = samples.map((y, i) => [48 + (276 * i) / 128, py(y)]);
  function arrow(end: number, neighbor: number) {
    const [x, y] = points[end];
    const [u, v] = points[neighbor];
    const angle = (Math.atan2(y - v, x - u) * 180) / Math.PI;
    return (
      <polygon points="0,0 -12,5 -12,-5" transform={`translate(${x} ${y}) rotate(${angle})`} />
    );
  }
  const coordinates = inputs.map((x) => "(" + label(x) + ", " + label(value(x)) + ")").join(", ");
  const description = tails
    ? " The left arrow points " +
      (samples[0] > samples[1] ? "up" : "down") +
      " and the right arrow points " +
      (samples[128] > samples[127] ? "up" : "down") +
      "."
    : " The curve ends at the two outer points.";
  return (
    <svg
      viewBox="0 0 360 242"
      className="my-3 w-full max-w-md text-foreground print:max-w-xs"
      role="img"
      aria-label={"Polynomial graph through " + coordinates + "." + description}
      fill="currentColor"
      fontSize="14"
    >
      <text x="48" y="17">
        {yLabel}
      </text>
      {marks.map((y) => (
        <g key={y}>
          <path d={`M40 ${py(y)}h292`} stroke="currentColor" opacity={y === 0 ? 0.7 : 0.2} />
          {(y === 0 || Math.abs(py(y) - py(0)) >= 16) && (
            <text x="34" y={py(y) + 4} textAnchor="end">
              {label(y)}
            </text>
          )}
        </g>
      ))}
      {inputs.map((x) => (
        <g key={x}>
          <path d={`M${px(x)} 25v182`} stroke="currentColor" opacity={x === 0 ? 0.7 : 0.2} />
          <text x={px(x)} y="224" textAnchor="middle">
            {label(x)}
          </text>
        </g>
      ))}
      <text x="344" y={py(0) + 4} textAnchor="middle">
        {xLabel}
      </text>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        points={points.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join(" ")}
      />
      {tails && (
        <>
          {arrow(0, 1)}
          {arrow(128, 127)}
        </>
      )}
      {(tails ? [0] : inputs).map((x) => (
        <circle key={x} cx={px(x)} cy={py(value(x))} r="4" />
      ))}
    </svg>
  );
}
