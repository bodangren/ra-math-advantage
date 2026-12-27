type IntervalRegion = "between" | "outside";

export type IntervalSolutionPlotProps = {
  domain: [number, number];
  endpoints: readonly number[];
  region?: IntervalRegion;
  closed?: boolean;
  onSelect?: (value: number) => void;
};

const width = 600;
const left = 40;
const right = width - left;
const lineY = 74;
const bottom = 132;

function formatNumber(value: number): string {
  return String(Number(value.toPrecision(6)));
}

function makeTicks(min: number, max: number): number[] {
  const range = max - min;
  if (!Number.isFinite(range) || range <= 0) return [];
  const rawStep = range / 8;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const scaledStep = rawStep / magnitude;
  const step = (scaledStep <= 1 ? 1 : scaledStep <= 2 ? 2 : scaledStep <= 5 ? 5 : 10) * magnitude;
  const ticks: number[] = [];
  for (let tick = Math.ceil(min / step) * step; tick <= max + step * 1e-8; tick += step) {
    ticks.push(Number(tick.toPrecision(12)));
    if (ticks.length >= 12) break;
  }
  return [...new Set([min, ...ticks, max])].sort((a, b) => a - b);
}

export function IntervalSolutionPlot({
  domain,
  endpoints,
  region,
  closed = false,
  onSelect,
}: IntervalSolutionPlotProps) {
  const min = Math.min(domain[0], domain[1]);
  const max = Math.max(domain[0], domain[1]);
  const span = max - min || 1;
  const entered = endpoints.filter(Number.isFinite).slice(0, 2);
  const position = (value: number) => left + ((value - min) / span) * (right - left);
  const ticks = makeTicks(min, max);
  let description: string;

  if (entered.length === 0) {
    description = `Number line from ${formatNumber(min)} to ${formatNumber(max)}. No interval is selected.`;
  } else if (entered.length === 1) {
    description = `Number line from ${formatNumber(min)} to ${formatNumber(max)}. Only endpoint ${formatNumber(entered[0])} is set.`;
  } else if (!region) {
    description = `Number line from ${formatNumber(min)} to ${formatNumber(max)}. Choose between or outside to select intervals with endpoints ${formatNumber(entered[0])} and ${formatNumber(entered[1])}.`;
  } else {
    const [low, high] = [...entered].sort((a, b) => a - b);
    const leftBracket = closed ? "[" : "(";
    const rightBracket = closed ? "]" : ")";
    description =
      region === "between"
        ? `Selected interval: ${leftBracket}${formatNumber(low)}, ${formatNumber(high)}${rightBracket}.`
        : `Selected intervals: (-∞, ${formatNumber(low)}${rightBracket} and ${leftBracket}${formatNumber(high)}, ∞).`;
  }

  const [low, high] = [...entered].sort((a, b) => a - b);
  const hasSelection = entered.length === 2 && region !== undefined;

  return (
    <svg
      role="img"
      aria-label={description}
      viewBox={`0 0 ${width} ${bottom}`}
      className="block h-auto w-full text-foreground"
      style={{ width: "100%", height: "auto" }}
    >
      <title>Solution interval number line</title>
      <desc>{description}</desc>
      <line
        x1={left}
        y1={lineY}
        x2={right}
        y2={lineY}
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
      <path d={`M ${left} ${lineY} l 9 -5 v 10 z`} fill="currentColor" fillOpacity="0.5" />
      <path d={`M ${right} ${lineY} l -9 -5 v 10 z`} fill="currentColor" fillOpacity="0.5" />

      {hasSelection && region === "between" && (
        <line
          className="selected-segment text-primary"
          x1={position(low)}
          y1={lineY}
          x2={position(high)}
          y2={lineY}
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
      {hasSelection && region === "outside" && (
        <g className="text-primary" stroke="currentColor" fill="currentColor">
          <line
            className="selected-ray"
            x1={left}
            y1={lineY}
            x2={position(low)}
            y2={lineY}
            strokeWidth="6"
          />
          <line
            className="selected-ray"
            x1={position(high)}
            y1={lineY}
            x2={right}
            y2={lineY}
            strokeWidth="6"
          />
          <path className="ray-arrow" d={`M ${left} ${lineY} l 10 -6 v 12 z`} />
          <path className="ray-arrow" d={`M ${right} ${lineY} l -10 -6 v 12 z`} />
        </g>
      )}

      {ticks.map((tick) => {
        const x = position(tick);
        return (
          <g key={tick}>
            <line
              x1={x}
              y1={lineY - 5}
              x2={x}
              y2={lineY + 5}
              stroke="currentColor"
              strokeOpacity="0.65"
            />
            <text
              x={x}
              y={lineY + 27}
              textAnchor="middle"
              className="fill-current text-sm text-muted-foreground"
            >
              {formatNumber(tick)}
            </text>
          </g>
        );
      })}

      {entered.map((endpoint, index) => {
        const x = position(endpoint);
        return (
          <g key={`${endpoint}-${index}`} className="text-primary">
            <text
              x={x}
              y={lineY - 18 - index * 17}
              textAnchor="middle"
              className="fill-current text-sm font-medium"
            >
              {formatNumber(endpoint)}
            </text>
            <circle
              className="interval-endpoint"
              cx={x}
              cy={lineY}
              r="7"
              fill={closed ? "currentColor" : "#ffffff"}
              stroke="currentColor"
              strokeWidth="3"
            />
          </g>
        );
      })}
      {onSelect && (
        <rect
          x={left}
          y={lineY - 20}
          width={right - left}
          height="40"
          fill="transparent"
          className="cursor-crosshair"
          onPointerDown={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const offset = (event.clientX - bounds.left) / bounds.width;
            onSelect(Math.min(max, Math.max(min, Math.round(min + offset * span))));
          }}
        />
      )}
    </svg>
  );
}
