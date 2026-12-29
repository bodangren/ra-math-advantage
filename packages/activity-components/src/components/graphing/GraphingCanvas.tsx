"use client";

import React, { useRef, useEffect, useState, useCallback, useId } from "react";
import {
  Point,
  FunctionPlot,
  GraphingCanvasProps,
  transformDataToCanvas,
  transformCanvasToData,
  snapToGridValue,
  evaluateFunction,
  generateFunctionPath,
  generateFunctionShadePath,
} from "@math-platform/graphing-core/canvas-utils";

export type { Point, FunctionPlot } from "@math-platform/graphing-core/canvas-utils";

type CanvasPolyline = {
  points: Point[];
  closed?: boolean;
  label: string;
  color: string;
};

// Anchor both grid lines and labels to multiples of the same step, even for
// fractional bounds. Thin only the labels when the graph is narrow.
function axisTicks(
  [min, max]: [number, number],
  pixels: number,
  labelGap: number,
  requested?: number,
) {
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0 || pixels <= 0) return [];
  const raw = span < 2 ? span / 12 : Math.max(1, span / 30);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step =
    requested && Number.isFinite(requested) && requested > 0 && span / requested <= 40
      ? requested
      : power * (raw <= power ? 1 : raw <= 2 * power ? 2 : raw <= 5 * power ? 5 : 10);
  const first = Math.ceil(min / step - 1e-9);
  const last = Math.floor(max / step + 1e-9);
  if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last)) return [];
  const stride = Math.max(1, 2 ** Math.ceil(Math.log2((span * labelGap) / (pixels * step))));
  return Array.from({ length: last - first + 1 }, (_, offset) => {
    const index = first + offset;
    return { value: index * step, labeled: index % stride === 0 };
  });
}

const pointText = ({ x, y, type }: Point) =>
  `${type === "openEndpoint" ? "open circle at " : ""}(${Number(x.toPrecision(12))}, ${Number(y.toPrecision(12))})`;

/**
 * Describe a curve by the points that a student can read from the graph.
 * Do not give its rule, because the rule can be the answer.
 */
function describeCurve(
  { expression, orientation, samplingBounds }: FunctionPlot,
  index: number,
  domain: [number, number],
  range: [number, number],
) {
  const horizontal = orientation === "horizontal";
  if (expression.trim() && Number.isFinite(Number(expression)))
    return `Line ${horizontal ? "x" : "y"} = ${Number(expression)}.`;
  const [min, max] = horizontal ? range : domain;
  const step = Math.max(1, Math.ceil((max - min) / 20));
  const inputs = Array.from(
    { length: Math.max(0, Math.floor(max / step) - Math.ceil(min / step) + 1) },
    (_, offset) => (Math.ceil(min / step) + offset) * step,
  ).filter(
    (input) => !samplingBounds || (input >= samplingBounds[0] && input <= samplingBounds[1]),
  );
  const visible = inputs
    .map((input) => {
      const output = Number(evaluateFunction(expression, input).toFixed(2));
      return horizontal ? { x: output, y: input } : { x: input, y: output };
    })
    .filter(({ x, y }) => x >= domain[0] && x <= domain[1] && y >= range[0] && y <= range[1]);
  return visible.length
    ? `Curve ${index + 1} goes through ${visible.map(pointText).join(", ")}.`
    : `Curve ${index + 1}.`;
}

/**
 * Render an interactive SVG graphing canvas with point placement and function plotting.
 * @param {GraphingCanvasProps} props - The canvas configuration including domain, range, functions, and points
 * @returns {React.JSX.Element} The graphing canvas component JSX
 */
export function GraphingCanvas({
  domain = [-10, 10],
  range = [-10, 10],
  functions = [],
  points = [],
  onPointAdd,
  onPointRemove,
  readonly = false,
  snapToGrid = false,
  unitGrid = false,
  axisLabels,
  exactPointLabels = false,
  xTickStep,
  formatXTick,
  showPointLabels = true,
  width = 600,
  height = 600,
  onAnnounce,
  polylines = [],
}: GraphingCanvasProps & { polylines?: CanvasPolyline[] }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const instructionsId = useId();
  const clipId = useId().replaceAll(":", "");
  const [canvasSize, setCanvasSize] = useState({ width, height });
  const [isFocused, setIsFocused] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>(() => ({
    x: Math.max(domain[0], Math.min(domain[1], 0)),
    y: Math.max(range[0], Math.min(range[1], 0)),
  }));

  // Stable announce helper that prefers caller-provided callback (so the
  // caller can colocate this announcement with other status messages in a
  // single role="status" region). Falls back to internal state for any
  // standalone usage of GraphingCanvas (e.g. canvas-only tests).
  const [internalAnnouncement, setInternalAnnouncement] = useState("");
  const announceRef = useRef(onAnnounce);
  announceRef.current = onAnnounce;
  const announce = useCallback((message: string) => {
    if (announceRef.current) {
      announceRef.current(message);
      return;
    }
    setInternalAnnouncement(message);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const resizeObserver = new ResizeObserver(() => {
      const { width, height } = frame.getBoundingClientRect();
      if (width > 0 && height > 0) setCanvasSize({ width, height });
    });
    resizeObserver.observe(frame);

    return () => resizeObserver.disconnect();
  }, []);

  const handleClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (readonly) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    const svg = svgRef.current;
    if (!svg || canvasSize.width === 0 || canvasSize.height === 0) return;

    const rect = svg.getBoundingClientRect();
    const inverse = svg.getScreenCTM?.()?.inverse();
    const clickX = inverse
      ? inverse.a * event.clientX + inverse.c * event.clientY + inverse.e
      : event.clientX - rect.left;
    const clickY = inverse
      ? inverse.b * event.clientX + inverse.d * event.clientY + inverse.f
      : event.clientY - rect.top;

    const { x, y } = transformCanvasToData(
      clickX,
      clickY,
      domain,
      range,
      canvasSize.width,
      canvasSize.height,
    );

    const finalX = snapToGrid ? snapToGridValue(x) : x;
    const finalY = snapToGrid ? snapToGridValue(y) : y;

    if (onPointAdd && isFinite(finalX) && isFinite(finalY)) {
      onPointAdd({ x: finalX, y: finalY });
    }
  };

  const handlePointClick = (point: Point, event: React.MouseEvent) => {
    event.stopPropagation();

    if (readonly || !onPointRemove) return;

    if (point.label) {
      onPointRemove(point.label);
    }
  };

  const handleSvgKeyDown = useCallback(
    (event: React.KeyboardEvent<SVGSVGElement>) => {
      if (readonly || !onPointAdd) return;

      const step = snapToGrid ? 1 : 0.5;
      const moveCursor = (x: number, y: number) => {
        event.preventDefault();
        const next = {
          x: Math.max(domain[0], Math.min(domain[1], x)),
          y: Math.max(range[0], Math.min(range[1], y)),
        };
        setCursorPos(next);
        announce(`x ${Number(next.x.toFixed(2))}, y ${Number(next.y.toFixed(2))}`);
      };

      switch (event.key) {
        case "ArrowLeft":
          moveCursor(cursorPos.x - step, cursorPos.y);
          break;
        case "ArrowRight":
          moveCursor(cursorPos.x + step, cursorPos.y);
          break;
        case "ArrowUp":
          moveCursor(cursorPos.x, cursorPos.y + step);
          break;
        case "ArrowDown":
          moveCursor(cursorPos.x, cursorPos.y - step);
          break;
        case "Enter":
        case " ": {
          event.preventDefault();
          const finalX = snapToGrid ? snapToGridValue(cursorPos.x) : cursorPos.x;
          const finalY = snapToGrid ? snapToGridValue(cursorPos.y) : cursorPos.y;
          if (isFinite(finalX) && isFinite(finalY)) {
            onPointAdd({
              x: finalX,
              y: finalY,
              label: `${finalX.toFixed(1)}, ${finalY.toFixed(1)}`,
            });
            announce(`Point placed at ${finalX.toFixed(1)}, ${finalY.toFixed(1)}`);
          }
          break;
        }
        case "Escape":
          event.preventDefault();
          svgRef.current?.blur();
          break;
      }
    },
    [readonly, onPointAdd, snapToGrid, domain, range, cursorPos, announce],
  );

  const handlePointKeyDown = useCallback(
    (point: Point, event: React.KeyboardEvent) => {
      if (readonly || !onPointRemove) return;
      if (point.label && ["Enter", " ", "Delete", "Backspace"].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        onPointRemove(point.label);
        announce(`Point ${point.label} removed`);
      }
    },
    [readonly, onPointRemove, announce],
  );

  const renderCursor = () => {
    if (!isFocused || readonly) return null;
    const { canvasX, canvasY } = transformDataToCanvas(
      cursorPos.x,
      cursorPos.y,
      domain,
      range,
      canvasSize.width,
      canvasSize.height,
    );
    return (
      <g className="keyboard-cursor" aria-hidden="true">
        <circle
          cx={canvasX}
          cy={canvasY}
          r={8}
          fill="none"
          stroke="#ef4444"
          strokeWidth={2}
          strokeDasharray="4 2"
        />
        <line
          x1={canvasX - 12}
          y1={canvasY}
          x2={canvasX + 12}
          y2={canvasY}
          stroke="#ef4444"
          strokeWidth={1}
          strokeDasharray="2 2"
        />
        <line
          x1={canvasX}
          y1={canvasY - 12}
          x2={canvasX}
          y2={canvasY + 12}
          stroke="#ef4444"
          strokeWidth={1}
          strokeDasharray="2 2"
        />
      </g>
    );
  };

  const xTicks = axisTicks(domain, canvasSize.width, 52, xTickStep);
  const yTicks = axisTicks(range, canvasSize.height, 28);

  const renderGrid = () => {
    const { width: w, height: h } = canvasSize;
    const gridLines: React.ReactNode[] = [];

    for (const { value: x } of xTicks) {
      const { canvasX } = transformDataToCanvas(x, 0, domain, range, w, h);
      gridLines.push(
        <line
          key={`grid-x-${x}`}
          x1={canvasX}
          y1={0}
          x2={canvasX}
          y2={h}
          stroke="#e5e7eb"
          strokeWidth={1}
          className="grid-line"
        />,
      );
    }

    for (const { value: y } of yTicks) {
      const { canvasY } = transformDataToCanvas(0, y, domain, range, w, h);
      gridLines.push(
        <line
          key={`grid-y-${y}`}
          x1={0}
          y1={canvasY}
          x2={w}
          y2={canvasY}
          stroke="#e5e7eb"
          strokeWidth={1}
          className="grid-line"
        />,
      );
    }

    return gridLines;
  };

  const renderAxes = () => {
    const { width: w, height: h } = canvasSize;

    const { canvasX: originX } = transformDataToCanvas(0, 0, domain, range, w, h);
    const { canvasY: originY } = transformDataToCanvas(0, 0, domain, range, w, h);
    const xTitleY = axisLabels
      ? originY > h - 40
        ? 14
        : h - 8
      : Math.max(14, Math.min(h - 8, originY - 8));

    return (
      <>
        {!functions.some(
          ({ orientation, expression, dashed }) => !orientation && expression === "0" && dashed,
        ) && (
          <line
            x1={0}
            y1={originY}
            x2={w}
            y2={originY}
            stroke="#374151"
            strokeWidth={2}
            className="x-axis"
          />
        )}
        {!functions.some(
          ({ orientation, expression, dashed }) =>
            orientation === "horizontal" && expression === "0" && dashed,
        ) && (
          <line
            x1={originX}
            y1={0}
            x2={originX}
            y2={h}
            stroke="#374151"
            strokeWidth={2}
            className="y-axis"
          />
        )}
        {(unitGrid || axisLabels) && (
          <g fill="#374151" fontSize="13" fontWeight="600" aria-hidden="true">
            <text x={w - 8} y={xTitleY} textAnchor="end">
              {axisLabels?.[0] ?? "x"}
            </text>
            <text x={originX > w / 2 ? 8 : Math.max(8, originX + 8)} y={14}>
              {axisLabels?.[1] ?? "y"}
            </text>
          </g>
        )}
      </>
    );
  };

  const renderTickLabels = () => {
    const { width: w, height: h } = canvasSize;
    const [xMin, xMax] = domain;
    const [yMin, yMax] = range;

    const labels: React.ReactNode[] = [];

    const tickLabel = (value: number) => String(Number(value.toPrecision(12)));
    const xAxis = Math.max(yMin, Math.min(0, yMax));
    const yAxis = Math.max(xMin, Math.min(0, xMax));
    const zeroX = transformDataToCanvas(0, 0, domain, range, w, h).canvasX;

    // Edge clamping and custom labels can still crowd a neighboring tick.
    const occupied: { left: number; right: number; y: number }[] = [];
    function addLabel(
      key: string,
      label: string,
      x: number,
      y: number,
      anchor: "middle" | "start" | "end",
    ) {
      const width = label.length * 8;
      const left = x - (anchor === "middle" ? width / 2 : anchor === "end" ? width : 0);
      const right = left + width;
      if (
        occupied.some(
          (box) => Math.abs(y - box.y) < 16 && left < box.right + 4 && right > box.left - 4,
        )
      )
        return;
      occupied.push({ left, right, y });
      labels.push(
        <text
          key={key}
          x={x}
          y={y}
          textAnchor={anchor}
          className="tick-label"
          style={{ fontSize: "12px", fill: "#6b7280" }}
        >
          {label}
        </text>,
      );
    }

    for (const { value: x, labeled } of xTicks) {
      if (!labeled) continue;
      const { canvasX, canvasY } = transformDataToCanvas(x, xAxis, domain, range, w, h);
      const label = x === 0 ? "0" : (formatXTick?.(x) ?? tickLabel(x));
      const padding = label.length * 4 + 3;
      const center = Math.max(padding, Math.min(w - padding, canvasX));
      // Preserve the origin if a long negative label would cover it.
      if (x < 0 && xMax >= 0 && center + padding > Math.min(zeroX, w - 7) - 5) continue;
      addLabel(`tick-x-${x}`, label, center, Math.max(12, Math.min(h - 3, canvasY + 20)), "middle");
    }

    for (const { value: y, labeled } of yTicks) {
      if (!labeled || y === 0) continue;
      const { canvasX, canvasY } = transformDataToCanvas(yAxis, y, domain, range, w, h);
      const label = tickLabel(y);
      const onRight = canvasX < label.length * 8 + 12;
      addLabel(
        `tick-y-${y}`,
        label,
        onRight ? canvasX + 8 : canvasX - 10,
        Math.max(axisLabels ? 30 : 12, Math.min(h - 17, canvasY + 5)),
        onRight ? "start" : "end",
      );
    }

    return labels;
  };

  const renderFunctions = () => {
    const { width: w, height: h } = canvasSize;

    return functions.map((func, index) => {
      const pathData = generateFunctionPath(
        func.expression,
        domain,
        range,
        w,
        h,
        func.orientation,
        func.samplingBounds,
      );
      const color = func.color ?? "#3b82f6";
      const shadePath =
        func.shade &&
        !func.orientation &&
        generateFunctionShadePath(
          func.expression,
          func.shade,
          domain,
          range,
          w,
          h,
          func.samplingBounds,
        );

      return (
        <g key={`function-${index}`}>
          {shadePath && (
            <path
              d={shadePath}
              fill={color}
              fillOpacity={0.14}
              stroke="none"
              className="function-shade"
            />
          )}
          <path
            d={pathData}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeDasharray={func.dashed ? "8 6" : undefined}
            className="function-curve"
          />
        </g>
      );
    });
  };

  const renderPolylines = () => {
    const { width: w, height: h } = canvasSize;
    return polylines.map((polyline, index) => {
      if (polyline.points.length < 2) return null;
      const coordinates = polyline.points.map(({ x, y }) =>
        transformDataToCanvas(x, y, domain, range, w, h),
      );
      const first = coordinates[0];
      if (!first) return null;
      const rest = coordinates.slice(1);
      const path = [
        `M ${first.canvasX} ${first.canvasY}`,
        ...rest.map(({ canvasX, canvasY }) => `L ${canvasX} ${canvasY}`),
        ...(polyline.closed && polyline.points.length >= 3 ? ["Z"] : []),
      ].join(" ");
      const closed = polyline.closed && polyline.points.length >= 3;
      const description = `${polyline.label}, ${polyline.points.length} vertices${closed ? ", closed" : ""}`;
      return (
        <g key={`polyline-${index}`} role="group" aria-label={description}>
          <title>{description}</title>
          <path
            d={path}
            fill="none"
            stroke={polyline.color}
            strokeWidth={2}
            className="polygon-line"
            clipPath={`url(#${clipId}-plot)`}
            aria-label={description}
          />
        </g>
      );
    });
  };

  const renderPoints = () => {
    const { width: w, height: h } = canvasSize;

    return points.map((point, index) => {
      const { canvasX, canvasY } = transformDataToCanvas(point.x, point.y, domain, range, w, h);

      const isVertex = point.type === "vertex";
      const isTest = point.type === "test";
      const openEndpoint = point.type === "openEndpoint";
      const closedEndpoint = point.type === "closedEndpoint";
      const fixedPoint =
        readonly || !onPointRemove || !point.label || isTest || openEndpoint || closedEndpoint;
      const coordinates = exactPointLabels
        ? `${Number(point.x.toPrecision(12))}, ${Number(point.y.toPrecision(12))}`
        : `${point.x.toFixed(1)}, ${point.y.toFixed(1)}`;
      const labelPadding = (coordinates.length * 6) / 2 + 5;

      return (
        <g
          key={`point-${index}`}
          onClick={fixedPoint ? undefined : (e) => handlePointClick(point, e)}
          onKeyDown={fixedPoint ? undefined : (e) => handlePointKeyDown(point, e)}
          tabIndex={fixedPoint ? undefined : 0}
          role={fixedPoint ? "img" : "button"}
          aria-label={
            isTest
              ? `Test point at ${coordinates}`
              : openEndpoint || closedEndpoint
                ? `${openEndpoint ? "Open" : "Closed"} endpoint at ${coordinates}`
                : fixedPoint
                  ? `Point at ${coordinates}`
                  : `Point at ${coordinates}. Press Delete to remove.`
          }
          style={{
            cursor: fixedPoint ? "default" : "pointer",
            pointerEvents: fixedPoint ? "none" : undefined,
          }}
        >
          {isTest ? (
            <path
              d={`M ${canvasX} ${canvasY - 8} l 8 8 -8 8 -8 -8 z`}
              fill="#991b1b"
              stroke="#ffffff"
              strokeWidth={2}
            />
          ) : (
            <circle
              cx={canvasX}
              cy={canvasY}
              r={isVertex || openEndpoint ? 8 : closedEndpoint ? 5 : 6}
              fill={openEndpoint ? "#ffffff" : isVertex ? "#f59e0b" : "#3b82f6"}
              stroke={openEndpoint ? "#3b82f6" : "#ffffff"}
              strokeWidth={2}
              className={`point-marker ${point.type || ""}`}
            />
          )}
          {!showPointLabels && <title>{coordinates}</title>}
          {showPointLabels && point.label && (
            <text
              x={
                exactPointLabels
                  ? Math.max(labelPadding, Math.min(w - labelPadding, canvasX))
                  : canvasX
              }
              y={exactPointLabels ? Math.max(14, canvasY - 12) : canvasY - 12}
              textAnchor="middle"
              className="point-label"
              pointerEvents="none"
              style={{ fontSize: "11px", fill: "#374151", fontWeight: "500" }}
            >
              {isTest ? `Test point (${coordinates})` : coordinates}
            </text>
          )}
        </g>
      );
    });
  };

  return (
    <div
      ref={frameRef}
      style={{
        width: "100%",
        maxWidth: "800px",
        height: "400px",
        maxHeight: "70vh",
        margin: "0 auto",
      }}
    >
      <div id={instructionsId} className="sr-only">
        {readonly
          ? [
              "This is a completed coordinate graph.",
              ...functions.map((curve, index) => describeCurve(curve, index, domain, range)),
              points.length && `Points: ${points.map(pointText).join(", ")}.`,
            ]
              .filter(Boolean)
              .join(" ")
          : "Use arrow keys to move the cursor. Press Enter or Space to place a point. Tab to a placed point and press Delete to remove it."}
      </div>
      {/* Render the internal status region only when no caller has supplied
          onAnnounce. Callers that provide onAnnounce are responsible for
          rendering their own (so they can colocate this announcement with
          other messages in a single polite region on the surface). */}
      {!onAnnounce && (
        <div role="status" aria-live="polite" className="sr-only">
          {internalAnnouncement}
        </div>
      )}
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
        style={{
          width: "100%",
          display: "block",
          backgroundColor: "#ffffff",
          touchAction: readonly ? undefined : "manipulation",
        }}
        onClick={handleClick}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleSvgKeyDown}
        tabIndex={readonly ? -1 : 0}
        role={readonly ? "img" : "application"}
        aria-label={readonly ? "Completed coordinate plane graph" : "Coordinate plane for graphing"}
        aria-describedby={instructionsId}
      >
        <defs>
          <clipPath id={`${clipId}-plot`}>
            <rect x={0} y={0} width={canvasSize.width} height={canvasSize.height} />
          </clipPath>
        </defs>
        {renderGrid()}
        {renderAxes()}
        {renderTickLabels()}
        {renderFunctions()}
        {renderPolylines()}
        {renderPoints()}
        {renderCursor()}
      </svg>
    </div>
  );
}
