"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Point,
  GraphingCanvasProps,
  transformDataToCanvas,
  transformCanvasToData,
  snapToGridValue,
  generateFunctionPath,
} from "@math-platform/graphing-core/canvas-utils";

export type { Point, FunctionPlot } from "@math-platform/graphing-core/canvas-utils";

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
  width = 600,
  height = 600,
  onAnnounce,
}: GraphingCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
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
    const resizeObserver = new ResizeObserver(() => {
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setCanvasSize({ width: rect.width, height: rect.height });
        }
      }
    });

    if (svgRef.current) {
      resizeObserver.observe(svgRef.current);
    }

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
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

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

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          setCursorPos((prev) => ({
            ...prev,
            x: Math.max(domain[0], prev.x - step),
          }));
          break;
        case "ArrowRight":
          event.preventDefault();
          setCursorPos((prev) => ({
            ...prev,
            x: Math.min(domain[1], prev.x + step),
          }));
          break;
        case "ArrowUp":
          event.preventDefault();
          setCursorPos((prev) => ({
            ...prev,
            y: Math.min(range[1], prev.y + step),
          }));
          break;
        case "ArrowDown":
          event.preventDefault();
          setCursorPos((prev) => ({
            ...prev,
            y: Math.max(range[0], prev.y - step),
          }));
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
      if ((event.key === "Delete" || event.key === "Backspace") && point.label) {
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

  const renderGrid = () => {
    const { width: w, height: h } = canvasSize;
    const [xMin, xMax] = domain;
    const [yMin, yMax] = range;

    const gridLines: React.ReactNode[] = [];

    const xStep = (xMax - xMin) / 20;
    const yStep = (yMax - yMin) / 20;

    for (let x = xMin; x <= xMax; x += xStep) {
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

    for (let y = yMin; y <= yMax; y += yStep) {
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

    return (
      <>
        <line
          x1={0}
          y1={originY}
          x2={w}
          y2={originY}
          stroke="#374151"
          strokeWidth={2}
          className="x-axis"
        />
        <line
          x1={originX}
          y1={0}
          x2={originX}
          y2={h}
          stroke="#374151"
          strokeWidth={2}
          className="y-axis"
        />
      </>
    );
  };

  const renderTickLabels = () => {
    const { width: w, height: h } = canvasSize;
    const [xMin, xMax] = domain;
    const [yMin, yMax] = range;

    const labels: React.ReactNode[] = [];

    const xStep = (xMax - xMin) / 10;
    const yStep = (yMax - yMin) / 10;
    const xAxis = Math.max(yMin, Math.min(0, yMax));
    const yAxis = Math.max(xMin, Math.min(0, xMax));

    for (let x = xMin; x <= xMax; x += xStep) {
      if (Math.abs(x) < 0.01) continue;

      const { canvasX, canvasY } = transformDataToCanvas(x, xAxis, domain, range, w, h);
      const label = String(Number(x.toFixed(1)));
      const padding = label.length * 4 + 3;
      labels.push(
        <text
          key={`tick-x-${x}`}
          x={Math.max(padding, Math.min(w - padding, canvasX))}
          y={Math.max(12, Math.min(h - 3, canvasY + 20))}
          textAnchor="middle"
          className="tick-label"
          style={{ fontSize: "12px", fill: "#6b7280" }}
        >
          {label}
        </text>,
      );
    }

    for (let y = yMin; y <= yMax; y += yStep) {
      if (Math.abs(y) < 0.01) continue;

      const { canvasX, canvasY } = transformDataToCanvas(yAxis, y, domain, range, w, h);
      const label = String(Number(y.toFixed(1)));
      const onRight = canvasX < label.length * 7 + 12;
      labels.push(
        <text
          key={`tick-y-${y}`}
          x={onRight ? canvasX + 8 : canvasX - 10}
          y={Math.max(12, Math.min(h - 17, canvasY + 5))}
          textAnchor={onRight ? "start" : "end"}
          className="tick-label"
          style={{ fontSize: "12px", fill: "#6b7280" }}
        >
          {label}
        </text>,
      );
    }

    return labels;
  };

  const renderFunctions = () => {
    const { width: w, height: h } = canvasSize;

    return functions.map((func, index) => {
      const pathData = generateFunctionPath(func.expression, domain, range, w, h);

      return (
        <path
          key={`function-${index}`}
          d={pathData}
          fill="none"
          stroke={func.color}
          strokeWidth={2}
          className="function-curve"
        />
      );
    });
  };

  const renderPoints = () => {
    const { width: w, height: h } = canvasSize;

    return points.map((point, index) => {
      const { canvasX, canvasY } = transformDataToCanvas(point.x, point.y, domain, range, w, h);

      const isVertex = point.type === "vertex";

      return (
        <g
          key={`point-${index}`}
          onClick={(e) => handlePointClick(point, e)}
          onKeyDown={(e) => handlePointKeyDown(point, e)}
          tabIndex={0}
          aria-label={`Point at ${point.x.toFixed(1)}, ${point.y.toFixed(1)}. Press Delete to remove.`}
          style={{ cursor: readonly ? "default" : "pointer" }}
        >
          <circle
            cx={canvasX}
            cy={canvasY}
            r={isVertex ? 8 : 6}
            fill={isVertex ? "#f59e0b" : "#3b82f6"}
            stroke="#ffffff"
            strokeWidth={2}
            className={`point-marker ${point.type || ""}`}
          />
          {point.label && (
            <text
              x={canvasX}
              y={canvasY - 12}
              textAnchor="middle"
              className="point-label"
              style={{ fontSize: "11px", fill: "#374151", fontWeight: "500" }}
            >
              {`${point.x.toFixed(1)}, ${point.y.toFixed(1)}`}
            </text>
          )}
        </g>
      );
    });
  };

  return (
    <div style={{ width: "100%", maxWidth: "800px", margin: "0 auto" }}>
      <div id="graphing-instructions" className="sr-only">
        {readonly
          ? "This is a completed coordinate graph."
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
          minHeight: "400px",
          backgroundColor: "#ffffff",
          touchAction: "none",
        }}
        onClick={handleClick}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleSvgKeyDown}
        tabIndex={readonly ? -1 : 0}
        role="img"
        aria-label={readonly ? "Completed coordinate plane graph" : "Coordinate plane for graphing"}
        aria-describedby="graphing-instructions"
      >
        {renderGrid()}
        {renderAxes()}
        {renderTickLabels()}
        {renderFunctions()}
        {renderPoints()}
        {renderCursor()}
      </svg>
    </div>
  );
}
