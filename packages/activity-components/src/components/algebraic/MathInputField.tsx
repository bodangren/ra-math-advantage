"use client";

import React from "react";
import { normalizeSolverAnswer } from "../../schemas/step-by-step-solver.schema";
import { MathText } from "../math-text";
import InlineMath from "@matejmazur/react-katex";
import "katex/dist/katex.min.css";

interface MathInputFieldProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  ariaLabel?: string;
  correctAnswer?: string;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
  showValidation?: boolean;
  required?: boolean;
  inputId?: string;
  describedBy?: string;
}

// Format the preview only. Leave incomplete or ambiguous answers as literal text.
function previewTex(value: string): string | null {
  if (value.length > 256) return null;
  if (value.includes("\\") || value.includes("{")) return value;
  const tokens =
    value
      .replace(/−/g, "-")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/√(\d+(?:\.\d+)?|\.\d+|[a-z])/gi, "sqrt($1)")
      .match(/\d+(?:\.\d+)?|\.\d+|[a-z]+|\S/gi) ?? [];
  let index = 0;

  function factor(): string | null {
    const token = tokens[index++];
    if (!token) return null;
    if (token === "-" || token === "+") {
      const operand = factor();
      return operand && token + operand;
    }
    let base = token;
    if (token === "(" || token === "sqrt" || token === "√") {
      if (token !== "(" && tokens[index++] !== "(") return null;
      const body = sum();
      if (!body || tokens[index++] !== ")") return null;
      base = token === "(" ? "(" + body + ")" : "\\sqrt{" + body + "}";
    } else if (!/^(?:[a-z]|\d+(?:\.\d+)?|\.\d+)$/i.test(token)) return null;
    if (tokens[index] !== "^") return base;
    index++;
    const exponent = factor();
    return exponent && base + "^{" + exponent + "}";
  }

  function product(): string | null {
    let left = factor();
    let divided = false;
    while (left && index < tokens.length) {
      const op = tokens[index];
      if (op === "*" || op === "/") index++;
      // Do not guess whether 1/2x means (1/2)x or 1/(2x).
      else if (divided || !/^(?:[a-z]|sqrt|√|\()$/i.test(op)) break;
      const right = factor();
      if (!right) return null;
      divided = op === "/";
      left = divided
        ? "\\frac{" + left + "}{" + right + "}"
        : left + (op === "*" ? "\\times " : "") + right;
    }
    return left;
  }

  function sum(): string | null {
    let left = product();
    while (left && (tokens[index] === "+" || tokens[index] === "-")) {
      const op = tokens[index++];
      const right = product();
      if (!right) return null;
      left += op + right;
    }
    return left;
  }

  const result = sum();
  return index === tokens.length ? result : null;
}

/**
 * Render a math input field with live KaTeX preview and validation.
 * @param {MathInputFieldProps} props - The input configuration including value, label, and validation options
 * @returns {React.JSX.Element} The math input field component JSX
 */
export function MathInputField({
  value,
  onChange,
  label,
  ariaLabel,
  correctAnswer,
  disabled = false,
  error,
  placeholder,
  showValidation = false,
  required = false,
  inputId,
  describedBy,
}: MathInputFieldProps) {
  const id = React.useId();
  const resolvedInputId = inputId ?? `math-input-${id}`;
  const helpId = `${resolvedInputId}-format`;
  const preview = previewTex(value);
  const errorId = `${resolvedInputId}-error`;
  const checkEquivalence = (input: string, answer: string): boolean => {
    const normalizedInput = normalizeSolverAnswer(input);
    const normalizedAnswer = normalizeSolverAnswer(answer);
    return normalizedInput === normalizedAnswer;
  };

  const isValid =
    showValidation && correctAnswer && value.trim() !== ""
      ? checkEquivalence(value, correctAnswer)
      : null;

  return (
    <div className="space-y-2">
      <label htmlFor={resolvedInputId} className="block text-sm font-medium text-foreground">
        <MathText text={label} />
      </label>

      <div className="space-y-2">
        <input
          id={resolvedInputId}
          type="text"
          inputMode="text"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={placeholder}
          required={required}
          aria-required={required || undefined}
          className={`
            min-h-11 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary
            ${error ? "border-destructive" : "border-muted-foreground"}
            ${disabled ? "bg-muted disabled:cursor-not-allowed" : "bg-background"}
          `}
          aria-label={ariaLabel ?? label}
          aria-invalid={error ? true : undefined}
          aria-describedby={[describedBy, helpId, error && errorId].filter(Boolean).join(" ")}
        />

        <p id={helpId} className="text-sm text-muted-foreground">
          Type powers as x^2 and roots as sqrt(2).
        </p>
        {value.trim() && (
          <div
            data-testid="katex-preview"
            className="max-w-full overflow-x-auto rounded-md border border-border bg-muted/30 p-2"
          >
            {preview ? <InlineMath math={preview} settings={{ throwOnError: false }} /> : value}
          </div>
        )}

        {error && (
          <p id={errorId} className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        {isValid !== null && (
          <p className={`text-sm ${isValid ? "text-green-600" : "text-red-600"}`}>
            {isValid ? "✓ Correct" : "✗ Incorrect"}
          </p>
        )}
      </div>
    </div>
  );
}
