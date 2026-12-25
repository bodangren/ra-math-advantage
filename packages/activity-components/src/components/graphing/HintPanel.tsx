"use client";

import React, { useState, useCallback } from "react";
import { parseQuadratic } from "@math-platform/graphing-core/quadratic-parser";

export interface HintData {
  type: "axis_of_symmetry" | "vertex" | "substitution" | "direction";
  data: { x?: number; y?: number; opens?: string } | null;
  timestamp: number;
}

export interface HintPanelProps {
  functionExpression: string;
  onHintUsed: (hint: HintData) => void;
  readonly?: boolean;
}

/**
 * Render a hint panel with buttons to reveal quadratic function properties.
 * @param {HintPanelProps} props - The configuration including function expression and hint callback
 * @returns {React.JSX.Element} The hint panel component JSX
 */
export function HintPanel({ functionExpression, onHintUsed, readonly = false }: HintPanelProps) {
  const [usedHints, setUsedHints] = useState<Set<string>>(new Set());
  const [hintResults, setHintResults] = useState<
    Partial<Record<HintData["type"], HintData["data"]>>
  >({});

  const coefficients = parseQuadratic(functionExpression);
  const handleHintClick = useCallback(
    (type: HintData["type"]) => {
      if (readonly || usedHints.has(type)) return;

      const coeffs = coefficients;
      let data: HintData["data"] = null;

      if (coeffs && coeffs.a !== 0) {
        const { a, b } = coeffs;

        switch (type) {
          case "axis_of_symmetry": {
            let axisX = -b / (2 * a);
            if (Object.is(axisX, -0)) axisX = 0;
            data = { x: axisX };
            break;
          }

          case "vertex":
          case "substitution":
            data = {};
            break;

          case "direction":
            data = { opens: a > 0 ? "up" : "down" };
            break;
        }
      }

      const hint: HintData = {
        type,
        data,
        timestamp: Date.now(),
      };

      setUsedHints((prev) => new Set(prev).add(type));
      setHintResults((prev) => ({ ...prev, [type]: data }));
      onHintUsed(hint);
    },
    [coefficients, readonly, usedHints, onHintUsed],
  );

  const getButtonClass = (type: string) => {
    const isUsed = usedHints.has(type);
    return `px-4 py-2 rounded-md text-sm font-medium transition-all ${
      isUsed || readonly
        ? "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
    }`;
  };

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-foreground">Hints</h3>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => handleHintClick("axis_of_symmetry")}
          disabled={readonly || usedHints.has("axis_of_symmetry")}
          className={getButtonClass("axis_of_symmetry")}
        >
          Show Axis of Symmetry
        </button>
        <button
          onClick={() => handleHintClick("vertex")}
          disabled={readonly || usedHints.has("vertex")}
          className={getButtonClass("vertex")}
        >
          Vertex hint
        </button>
        <button
          onClick={() => handleHintClick("direction")}
          disabled={readonly || usedHints.has("direction")}
          className={getButtonClass("direction")}
        >
          Show Direction
        </button>
      </div>
      <div aria-live="polite" className="space-y-1 text-sm text-foreground">
        {hintResults.axis_of_symmetry?.x !== undefined && (
          <p>The axis of symmetry is the vertical line through the vertex.</p>
        )}
        {hintResults.vertex && coefficients && (
          <>
            <p>Use x = -b / (2a) to find the x-coordinate of the vertex.</p>
            {hintResults.substitution ? (
              <p>
                Use x = -({coefficients.b}) / (2 × {coefficients.a}). Then substitute this value
                into the function to find y.
              </p>
            ) : (
              <button
                type="button"
                className={getButtonClass("substitution")}
                disabled={readonly}
                onClick={() => handleHintClick("substitution")}
              >
                Substitute the coefficients
              </button>
            )}
          </>
        )}
        {hintResults.direction?.opens !== undefined && (
          <p>The parabola opens {hintResults.direction.opens === "up" ? "upward" : "downward"}.</p>
        )}
      </div>
    </div>
  );
}
