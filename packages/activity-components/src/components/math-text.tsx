/**
 * Show typed powers and inequality signs as math inside plain text.
 * This changes only the display. Screen readers get the typed text.
 */
export function MathText({ text }: { text: string }) {
  const parts = text
    .replaceAll("<=", "≤")
    .replaceAll(">=", "≥")
    .split(/\^([-−]?(?:\d+(?:\.\d+)?|[a-z]\b)|\([^()]*\)|\{[^{}]*\})/i);
  if (parts.length === 1 && parts[0] === text) return <>{text}</>;
  return (
    <>
      <span aria-hidden="true">
        {parts.map((part, index) =>
          index % 2 ? <sup key={index}>{part.replace(/^[({]|[)}]$/g, "")}</sup> : part,
        )}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
