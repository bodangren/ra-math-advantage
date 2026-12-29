import { numericAnswer } from "@math-platform/practice-core";
import type { Chart } from "@/lib/practice/im3-questions";

export function PolarPlot({ chart, answers }: { chart: Chart; answers: string[] }) {
  // The inverse rose asks for n after four radii and the petal length.
  const n = chart.turns ?? numericAnswer(answers[5] ?? "");
  if (!n || !Number.isInteger(n) || n < 1 || n > 60)
    return (
      <svg
        role="img"
        aria-label={chart.description}
        viewBox="0 0 300 28"
        className="mx-auto w-full max-w-md"
      >
        <text x="150" y="18" fontSize="13" textAnchor="middle" fill="currentColor">
          Enter a positive integer for n to plot the points.
        </text>
      </svg>
    );
  const radii = chart.points.map((_, i) => {
    const r = numericAnswer(answers[i] ?? "");
    return r !== undefined && Math.abs(r) <= 100000 ? r : undefined;
  });
  const quarter = Math.PI / 2;
  const start = chart.points[0][0];
  const curve: [number, number][] = [];
  if (radii.every((r) => r !== undefined)) {
    if (chart.partial) {
      // Two radii a quarter cycle apart determine the arc. Check all other samples first.
      const radius = (u: number) =>
        radii[0] * Math.cos(u * quarter) + radii[1] * Math.sin(u * quarter);
      if (chart.points.every(([h], i) => Math.abs(radius(h - start) - radii[i]) < 1e-7)) {
        const span = Math.max(...chart.points.map(([h]) => h)) - start;
        for (let j = 0; j <= 48 * span; j++) {
          const u = j / 48;
          curve.push([start + u, radius(u)]);
        }
      }
    } else {
      const [east, north = east, west = east, south = east] = radii;
      // The four values of a + b cos(nθ) + c sin(nθ) must have the same opposite sums.
      if (Math.abs(east + west - north - south) < 1e-7) {
        const a = (east + west) / 2,
          b = (east - west) / 2,
          c = (north - south) / 2;
        for (let i = 0; i <= 128 * n; i++) {
          const h = i / 32;
          curve.push([h, a + b * Math.cos(quarter * h) + c * Math.sin(quarter * h)]);
        }
      }
    }
  }
  const entered = chart.points.flatMap(([h], i) =>
    radii[i] === undefined ? [] : [[h, radii[i]] as [number, number]],
  );
  const outer = Math.max(
    1,
    ...entered.map(([, r]) => Math.abs(r)),
    ...curve.map(([, r]) => Math.abs(r)),
  );
  const tick = Math.ceil(outer / 4);
  const point = ([h, r]: [number, number]) => {
    const theta = (h * quarter) / n;
    const length = (30 * r) / tick;
    return [length * Math.cos(theta), -length * Math.sin(theta)].map((v) => Number(v.toFixed(3)));
  };
  const entries = entered
    .map(([h, r]) => {
      const unit = Number.isInteger(h) ? 1 : 3;
      return "θ = " + Math.round(unit * h) + "π/" + 2 * unit * n + ", r = " + r;
    })
    .join(". ")
    .replaceAll("-", "−");
  return (
    <figure>
      <svg
        viewBox="-148 -145 296 290"
        className="mx-auto w-full max-w-sm"
        role="img"
        aria-label={chart.description + " " + entries}
      >
        <g fill="none" stroke="currentColor">
          <path d="M-124 0H124M0 -124V124" opacity=".6" />
          {[30, 60, 90, 120].map((r) => (
            <circle key={r} r={r} opacity=".25" />
          ))}
          {curve.length > 0 && (
            <polyline strokeWidth="2" points={curve.map((p) => point(p).join(",")).join(" ")} />
          )}
        </g>
        <g fill="currentColor" fontSize="13" textAnchor="middle">
          <text x="135" y="4">
            0
          </text>
          <text y="-130">π/2</text>
          <text x="-135" y="4">
            π
          </text>
          <text y="139">3π/2</text>
          {entered.map((p) => {
            const [x, y] = point(p);
            return <circle key={p[0]} cx={x} cy={y} r="4" />;
          })}
        </g>
      </svg>
      <figcaption className="text-center">
        Each ring adds {tick} {tick === 1 ? "unit" : "units"}. A negative radius puts the point on
        the opposite ray.
      </figcaption>
    </figure>
  );
}
