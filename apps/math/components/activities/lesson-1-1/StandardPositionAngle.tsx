"use client";

import { useId, useState, type KeyboardEvent, type MouseEvent } from "react";

const center = 137;
const rayLength = 104;
const circleLength = 33;

function coordinates(angle: number, radius: number) {
  const radians = (angle / 180) * Math.PI;
  return { x: center + radius * Math.cos(radians), y: center - radius * Math.sin(radians) };
}

function arc(angle: number, radius: number) {
  const steps = Math.ceil(Math.abs(angle) / 4);
  if (steps === 0) return "";
  const points = Array.from({ length: steps + 1 }, (_, index) =>
    coordinates((angle * index) / steps, radius),
  );
  return `M${points.map(({ x, y }) => `${x} ${y}`).join(" L")}`;
}

export function StandardPositionAngle({
  angle,
  revolutions,
  onChange,
}: {
  angle?: number;
  revolutions?: number;
  onChange?: (angle: number) => void;
}) {
  const arrowId = useId().replaceAll(":", "");
  const [clockwise, setClockwise] = useState(false);
  const end = angle === undefined ? undefined : coordinates(angle, rayLength);
  const turnCount = Math.min(4, Math.abs(Math.trunc(revolutions ?? 0)));
  const wholeDirection = (revolutions ?? 0) < 0 ? -1 : 1;

  function chooseAngle(event: MouseEvent<SVGSVGElement>) {
    if (!onChange) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * ((2 * center) / bounds.width) - center;
    const y = center - (event.clientY - bounds.top) * ((2 * center) / bounds.height);
    if (Math.hypot(x, y) < 15) return;
    const rawAngle = Math.round(Math.atan2(y, x) * (180 / Math.PI));
    const positive = (rawAngle + 360) % 360;
    onChange(clockwise && positive > 0 ? positive - 360 : positive);
  }

  function adjustAngle(event: KeyboardEvent<SVGSVGElement>) {
    if (!onChange) return;
    const movement =
      event.key === "ArrowRight" || event.key === "ArrowUp"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowDown"
          ? -1
          : 0;
    if (!movement) return;
    event.preventDefault();
    const positive = ((angle ?? 0) + movement + 360) % 360;
    onChange(clockwise && positive > 0 ? positive - 360 : positive);
  }

  return (
    <figure className="max-w-sm space-y-2 rounded-lg border p-3">
      {onChange && (
        <label className="flex w-fit items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={clockwise}
            onChange={(event) => setClockwise(event.target.checked)}
          />
          Plot clockwise
        </label>
      )}
      <svg
        viewBox="0 0 274 274"
        className="aspect-square w-full text-foreground"
        role={onChange ? "slider" : "img"}
        aria-label="Standard-position angle"
        aria-valuemin={onChange ? -359 : undefined}
        aria-valuemax={onChange ? 359 : undefined}
        aria-valuenow={onChange ? (angle ?? 0) : undefined}
        tabIndex={onChange ? 0 : undefined}
        onClick={onChange ? chooseAngle : undefined}
        onKeyDown={onChange ? adjustAngle : undefined}
      >
        <defs>
          <marker id={arrowId} orient="auto" markerWidth="6" markerHeight="6" refX="5" refY="3">
            <path d="M0 0L6 3L0 6Z" className="fill-amber-600" />
          </marker>
        </defs>
        <line x1={21} y1={center} x2={253} y2={center} stroke="currentColor" opacity="0.5" />
        <line x1={center} y1={21} x2={center} y2={253} stroke="currentColor" opacity="0.5" />
        <text x="252" y="156" fill="currentColor">
          x
        </text>
        <text x="149" y="25" fill="currentColor">
          y
        </text>
        <line
          x1={center}
          y1={center}
          x2={center + rayLength}
          y2={center}
          className="stroke-primary"
          strokeWidth="3"
        />
        <text x="200" y="124" fill="currentColor" fontSize="12">
          Initial side
        </text>
        {end && (
          <>
            <line
              x1={center}
              y1={center}
              x2={end.x}
              y2={end.y}
              className="stroke-amber-600"
              strokeWidth="3"
              data-terminal-side
            />
            <circle cx={end.x} cy={end.y} r="4" className="fill-amber-600" data-terminal-point />
            <text
              x={end.x + (end.x > center ? -6 : 6)}
              y={end.y + (end.y < center ? -10 : 16)}
              textAnchor={end.x > center ? "end" : "start"}
              fill="currentColor"
              fontSize="12"
            >
              Terminal side
            </text>
          </>
        )}
        {Array.from({ length: turnCount }, (_, i) => (
          <path
            key={i}
            d={arc(360 * wholeDirection, circleLength + i * 8)}
            className="stroke-amber-600"
            strokeDasharray="3 3"
            fill="none"
            markerEnd={`url(#${arrowId})`}
            data-angle-turn
          />
        ))}
        {angle !== undefined && (
          <path
            d={arc(Math.max(-360, Math.min(360, angle)), circleLength + turnCount * 8)}
            className="stroke-amber-600"
            strokeWidth="2"
            markerEnd={`url(#${arrowId})`}
            fill="none"
          />
        )}
        <circle cx={center} cy={center} r="3" fill="currentColor" />
      </svg>
      <figcaption className="text-sm">
        {angle === undefined
          ? "Select a point for the terminal side, or enter its signed angle."
          : `Signed terminal angle: ${angle}°.${revolutions === undefined ? "" : ` Full turns: ${revolutions}.`}`}
      </figcaption>
    </figure>
  );
}
