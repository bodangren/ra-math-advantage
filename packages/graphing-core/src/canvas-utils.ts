import { evaluateRealExpression } from "./expression";

export interface Point {
  x: number;
  y: number;
  label?: string;
  type?:
    | "vertex"
    | "intercept"
    | "intersection"
    | "custom"
    | "test"
    | "openEndpoint"
    | "closedEndpoint";
}

export interface FunctionPlot {
  expression: string;
  color?: string;
  orientation?: "horizontal";
  dashed?: boolean;
  shade?: "above" | "below";
  samplingBounds?: readonly [number, number];
}

export interface GraphingCanvasProps {
  domain: [number, number];
  range: [number, number];
  functions?: FunctionPlot[];
  points?: Point[];
  onPointAdd?: (point: Point) => void;
  onPointRemove?: (label: string) => void;
  readonly?: boolean;
  snapToGrid?: boolean;
  unitGrid?: boolean;
  axisLabels?: [string, string];
  exactPointLabels?: boolean;
  xTickStep?: number;
  formatXTick?: (value: number) => string;
  showPointLabels?: boolean;
  width?: number;
  height?: number;
  /**
   * Optional callback used by GraphingCanvas to announce point placement and
   * removal events to assistive tech. Callers (e.g. GraphingExplorer) are
   * expected to render a `role="status" aria-live="polite"` region that
   * displays the message. GraphingCanvas intentionally does NOT render its own
   * live region so callers can colocate announcements with other status
   * messages (e.g. submit feedback) — only ONE polite region should exist per
   * surface so screen readers don't skip announcements.
   */
  onAnnounce?: (message: string) => void;
}

/**
 * Transforms data coordinates to canvas pixel coordinates.
 * @param {number} x - Data x coordinate
 * @param {number} y - Data y coordinate
 * @param {[number, number]} domain - X axis [min, max] range
 * @param {[number, number]} range - Y axis [min, max] range
 * @param {number} width - Canvas pixel width
 * @param {number} height - Canvas pixel height
 * @param {"horizontal"} orientation - Set for x as a function of y
 * @returns {{ canvasX: number; canvasY: number }} - Canvas coordinates (canvasX, canvasY)
 */
export function transformDataToCanvas(
  x: number,
  y: number,
  domain: [number, number],
  range: [number, number],
  width: number,
  height: number,
): { canvasX: number; canvasY: number } {
  const [xMin, xMax] = domain;
  const [yMin, yMax] = range;

  const xRange = xMax - xMin;
  const yRange = yMax - yMin;

  const canvasX = ((x - xMin) / xRange) * width;
  const canvasY = height - ((y - yMin) / yRange) * height;

  return { canvasX, canvasY };
}

/**
 * Transforms canvas pixel coordinates back to data coordinates.
 * @param {number} canvasX - Canvas pixel x coordinate
 * @param {number} canvasY - Canvas pixel y coordinate
 * @param {[number, number]} domain - X axis [min, max] range
 * @param {[number, number]} range - Y axis [min, max] range
 * @param {number} width - Canvas pixel width
 * @param {number} height - Canvas pixel height
 * @returns {{ x: number; y: number }} - Data coordinates (x, y)
 */
export function transformCanvasToData(
  canvasX: number,
  canvasY: number,
  domain: [number, number],
  range: [number, number],
  width: number,
  height: number,
): { x: number; y: number } {
  const [xMin, xMax] = domain;
  const [yMin, yMax] = range;

  const xRange = xMax - xMin;
  const yRange = yMax - yMin;

  const x = (canvasX / width) * xRange + xMin;
  const y = yMax - (canvasY / height) * yRange;

  return { x, y };
}

/**
 * Snaps a value to the nearest grid step.
 * @param {number} value - Numeric value to snap
 * @param {number} step - Grid step size (default 1)
 * @returns {number} - Value snapped to nearest step
 */
export function snapToGridValue(value: number, step: number = 1): number {
  return Math.round(value / step) * step;
}

/**
 * Evaluates a quadratic function at a given x value.
 * @param {number} x - Input value
 * @param {number} a - Coefficient of x^2
 * @param {number} b - Coefficient of x
 * @param {number} c - Constant term
 * @returns {number} - The quadratic result a*x^2 + b*x + c
 */
export function evaluateQuadratic(x: number, a: number, b: number, c: number): number {
  return a * x * x + b * x + c;
}

/**
 * Evaluates a linear function at a given x value.
 * @param {number} x - Input value
 * @param {number} m - Slope
 * @param {number} b - Y intercept
 * @returns {number} - The linear result m*x + b
 */
export function evaluateLinear(x: number, m: number, b: number): number {
  return m * x + b;
}

/**
 * Evaluates a supported course expression at x.
 * @param {string} expression - Math expression string (e.g., "2x^2+3x-1" or "mx+b")
 * @param {number} x - Input value
 * @returns {number} - Evaluated result, or NaN for unsupported or non-real inputs
 */
export function evaluateFunction(expression: string, x: number): number {
  return evaluateRealExpression(expression, x);
}

/**
 * Generates an SVG path string for plotting a function on the canvas.
 * @param {string} expression - Math expression string
 * @param {[number, number]} domain - X axis [min, max] range
 * @param {[number, number]} range - Y axis [min, max] range
 * @param {number} width - Canvas pixel width
 * @param {number} height - Canvas pixel height
 * @param {"horizontal"} orientation - Set for x as a function of y
 * @param {readonly [number, number]} samplingBounds - Optional closed bounds for the independent coordinate
 * @returns {string} - Space-separated SVG path coordinates
 */
export function generateFunctionPath(
  expression: string,
  domain: [number, number],
  range: [number, number],
  width: number,
  height: number,
  orientation?: "horizontal",
  samplingBounds?: readonly [number, number],
): string {
  const horizontal = orientation === "horizontal";
  const [axisMin, axisMax] = horizontal ? range : domain;
  let min = axisMin;
  let max = axisMax;
  if (samplingBounds) {
    const [boundMin, boundMax] = samplingBounds;
    if (!Number.isFinite(boundMin) || !Number.isFinite(boundMax) || boundMax < boundMin) return "";
    min = Math.max(axisMin, boundMin);
    max = Math.min(axisMax, boundMax);
    if (max < min) return "";
  }
  const sampleSize = horizontal ? height : width;
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0 ||
    sampleSize > 10000 ||
    domain[1] <= domain[0] ||
    range[1] <= range[0]
  )
    return "";
  const points: string[] = [];
  let previous: { x: number; y: number } | null = null;
  let lastEnd: { x: number; y: number } | null = null;
  const legacySamples = Math.ceil(sampleSize);
  const samples = samplingBounds
    ? min === max
      ? 0
      : Math.max(1, Math.ceil((legacySamples * (max - min)) / (axisMax - axisMin)))
    : legacySamples;
  if (samples === 0) {
    const output = evaluateFunction(expression, min);
    if (!Number.isFinite(output)) return "";
    const x = horizontal ? output : min;
    const y = horizontal ? min : output;
    const { canvasX, canvasY } = transformDataToCanvas(x, y, domain, range, width, height);
    return `M ${canvasX},${canvasY}`;
  }
  for (let index = 0; index <= samples; index++) {
    const input = min + ((max - min) * index) / samples;
    const output = evaluateFunction(expression, input);
    if (!Number.isFinite(output)) {
      previous = null;
      lastEnd = null;
      continue;
    }
    const x = horizontal ? output : input;
    const y = horizontal ? input : output;
    const { canvasX, canvasY } = transformDataToCanvas(x, y, domain, range, width, height);
    const current = { x: canvasX, y: canvasY };
    if (previous) {
      const jump = horizontal ? Math.abs(current.x - previous.x) : Math.abs(current.y - previous.y);
      if (jump >= (horizontal ? width : height)) {
        lastEnd = null;
      } else {
        const clipped = clipLineToCanvas(previous, current, width, height);
        if (clipped) {
          const [start, end] = clipped;
          const contiguous =
            lastEnd && Math.abs(lastEnd.x - start.x) < 0.01 && Math.abs(lastEnd.y - start.y) < 0.01;
          if (!contiguous) points.push(`M ${start.x},${start.y}`);
          points.push(`L ${end.x},${end.y}`);
          lastEnd = end;
        } else {
          lastEnd = null;
        }
      }
    }
    previous = current;
  }
  return points.join(" ");
}

/** Generates a clipped fill polygon between a function and one canvas edge. */
export function generateFunctionShadePath(
  expression: string,
  shade: "above" | "below",
  domain: [number, number],
  range: [number, number],
  width: number,
  height: number,
  samplingBounds?: readonly [number, number],
): string {
  const [xMin, xMax] = domain;
  const min = Math.max(xMin, samplingBounds?.[0] ?? xMin);
  const max = Math.min(xMax, samplingBounds?.[1] ?? xMax);
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    width > 10000 ||
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    max <= min ||
    range[1] <= range[0]
  )
    return "";

  const boundaryY = shade === "above" ? 0 : height;
  const samples = Math.ceil((width * (max - min)) / (xMax - xMin));
  const curvePoints: string[] = [];
  for (let index = 0; index <= samples; index++) {
    const x = min + ((max - min) * index) / samples;
    const y = evaluateFunction(expression, x);
    if (!Number.isFinite(y)) return "";
    const { canvasX, canvasY } = transformDataToCanvas(x, y, domain, range, width, height);
    const clippedY = Math.max(0, Math.min(height, canvasY));
    curvePoints.push(`${canvasX},${clippedY}`);
  }
  const start = ((min - xMin) / (xMax - xMin)) * width;
  const end = ((max - xMin) / (xMax - xMin)) * width;
  return `M ${start},${boundaryY} L ${curvePoints.join(" L ")} L ${end},${boundaryY} Z`;
}

function clipLineToCanvas(
  start: { x: number; y: number },
  end: { x: number; y: number },
  width: number,
  height: number,
): [{ x: number; y: number }, { x: number; y: number }] | null {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  let enter = 0;
  let leave = 1;
  const p = [-dx, dx, -dy, dy];
  const q = [start.x, width - start.x, start.y, height - start.y];

  for (let index = 0; index < p.length; index++) {
    if (p[index] === 0) {
      if (q[index] < 0) return null;
      continue;
    }
    const ratio = q[index] / p[index];
    if (p[index] < 0) enter = Math.max(enter, ratio);
    else leave = Math.min(leave, ratio);
    if (enter > leave) return null;
  }

  return [
    { x: start.x + enter * dx, y: start.y + enter * dy },
    { x: start.x + leave * dx, y: start.y + leave * dy },
  ];
}
