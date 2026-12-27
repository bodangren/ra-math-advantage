"use client";

import { useState } from "react";
import {
  standardNormalArea,
  type FrequencyAxes,
  type NormalArea,
} from "@/lib/activities/statistical-display";

const displayNumber = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 4,
  useGrouping: false,
});

export function FrequencyChart({
  axes,
  heights,
  label,
  showTable,
}: {
  axes: FrequencyAxes;
  heights: (number | undefined)[];
  label: string;
  showTable?: boolean;
}) {
  const histogram = axes.kind === "histogram";
  const axisLabels = histogram ? axes.binEdges : axes.categories;
  const count = histogram ? axes.binEdges.length - 1 : axes.categories.length;
  const minimum = axes.minimum ?? 0;
  const maximum = Math.max(
    axes.maximum ?? 1,
    ...heights.filter((value): value is number => value !== undefined),
  );
  const left = 63;
  const top = 18;
  const width = 424;
  const height = 174;
  const floor = top + height;
  const unit = width / count;
  const span = maximum - minimum;
  const y = (value: number) => floor - (height * (value - minimum)) / span;
  const ticks = Array.from({ length: 5 }, (_, i) => minimum + (i * span) / 4);
  return (
    <>
      <svg
        role="img"
        aria-label={label}
        viewBox="0 0 505 245"
        className="w-full max-w-xl text-foreground"
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={left}
              x2={left + width}
              y1={y(tick)}
              y2={y(tick)}
              stroke="currentColor"
              opacity={0.16}
            />
            <text x={left - 7} y={y(tick) + 4} textAnchor="end" fill="currentColor" fontSize="14">
              {displayNumber.format(tick)}
            </text>
          </g>
        ))}
        <line x1={left} x2={left + width} y1={floor} y2={floor} stroke="currentColor" />
        <line x1={left} x2={left} y1={top} y2={floor} stroke="currentColor" />
        {minimum > 0 && (
          <path
            d={`M${left - 4} ${floor - 10}l8 4 -8 4 8 4`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            data-axis-break
          />
        )}
        {heights.map((value, index) => {
          if (value === undefined || value < minimum || value === 0 || index >= count) return null;
          const margin = histogram ? 0 : unit * 0.18;
          const barTop = minimum > 0 ? Math.min(floor - 2, y(value)) : y(value);
          return (
            <rect
              key={index}
              x={left + index * unit + margin}
              y={barTop}
              width={unit - margin * 2}
              height={floor - barTop}
              className="fill-primary/65 stroke-primary"
              data-frequency-bar={index}
            >
              <title>{`${axisLabels[index]}: ${displayNumber.format(value)}`}</title>
            </rect>
          );
        })}
        <path d={`M${left},${top}V${floor}H${left + width}`} fill="none" stroke="currentColor" />
        {axisLabels.map((value, index) => (
          <text
            key={value}
            x={left + unit * (index + (histogram ? 0 : 0.5))}
            y={floor + 20}
            textAnchor="middle"
            fill="currentColor"
            fontSize="14"
          >
            {value}
          </text>
        ))}
        <text
          x={left + width / 2}
          y={floor + 45}
          fill="currentColor"
          textAnchor="middle"
          fontSize="16"
        >
          {axes.xLabel}
        </text>
        <text
          transform={`translate(16 ${top + height / 2}) rotate(-90)`}
          fill="currentColor"
          textAnchor="middle"
          fontSize="16"
        >
          {axes.yLabel}
        </text>
      </svg>
      {showTable && (
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Your distribution table</caption>
          <thead>
            <tr>
              <th scope="col" className="border-b p-2">
                {axes.xLabel}
              </th>
              <th scope="col" className="border-b p-2">
                {axes.yLabel}
              </th>
            </tr>
          </thead>
          <tbody>
            {heights.map((heightValue, index) => (
              <tr key={index}>
                <th scope="row" className="border-b p-2 font-normal">
                  {histogram
                    ? `${axisLabels[index]} to ${axisLabels[index + 1]}`
                    : axisLabels[index]}
                </th>
                <td className="border-b p-2">
                  {heightValue === undefined ? "—" : displayNumber.format(heightValue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export function NormalCurve({ region }: { region?: NormalArea }) {
  const left = 39;
  const floor = 122;
  const x = (z: number) => left + 48 * (z + 4);
  const y = (z: number) => floor - 97 * Math.exp(-(z ** 2) / 2);
  const points = (lower: number, upper: number) =>
    Array.from({ length: 97 }, (_, i) => lower + ((upper - lower) * i) / 96)
      .map((z) => `${x(z)},${y(z)}`)
      .join(" L");
  const lower = Math.max(-4, region?.lower ?? -4);
  const upper = Math.min(4, region?.upper ?? 4);
  return (
    <svg
      role="img"
      aria-label={region ? "Standard normal curve with selected area" : "Standard normal curve"}
      viewBox="0 0 460 155"
      className="w-full max-w-xl text-foreground"
    >
      {region && lower < upper && (
        <path
          d={`M${x(lower)},${floor} L${points(lower, upper)} L${x(upper)},${floor}Z`}
          className="fill-primary/35"
          data-normal-shade
        />
      )}
      <line x1={left} x2={x(4)} y1={floor} y2={floor} stroke="currentColor" />
      <path d={`M${points(-4, 4)}`} fill="none" stroke="currentColor" strokeWidth="2" />
      {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
        <text key={z} x={x(z)} y={floor + 20} fill="currentColor" textAnchor="middle" fontSize="14">
          {z}
        </text>
      ))}
      <text x={x(4)} y={floor + 20} fill="currentColor" textAnchor="middle" fontSize="16">
        z
      </text>
    </svg>
  );
}

export function StandardNormalTable() {
  const [negative, setNegative] = useState(false);
  const columns = Array.from({ length: 10 }, (_, index) => index);
  const rows = Array.from({ length: 35 }, (_, index) => index);
  return (
    <details className="rounded-lg border p-3">
      <summary className="cursor-pointer font-medium">Standard normal table</summary>
      <label className="my-2 flex items-center gap-2">
        <input
          type="checkbox"
          checked={negative}
          onChange={(event) => setNegative(event.target.checked)}
        />
        Negative z-values
      </label>
      <p className="mb-2 text-sm">Read the area to the left of z.</p>
      <div
        className="max-h-64 overflow-auto"
        tabIndex={0}
        role="region"
        aria-label="Normal table values"
      >
        <table className="w-full min-w-max border-collapse text-sm whitespace-nowrap">
          <thead>
            <tr>
              <th scope="col" className="sticky top-0 left-0 border bg-card p-1.5">
                z row
              </th>
              {columns.map((column) => (
                <th key={column} scope="col" className="sticky top-0 border bg-card p-1.5">
                  {(column / 100).toFixed(2)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row}>
                <th scope="row" className="sticky left-0 border bg-card p-1.5">
                  {negative ? "−" : ""}
                  {(row / 10).toFixed(1)}
                </th>
                {columns.map((column) => (
                  <td key={column} className="border p-1.5 text-right">
                    {standardNormalArea(((negative ? -1 : 1) * (row * 10 + column)) / 100).toFixed(
                      4,
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
