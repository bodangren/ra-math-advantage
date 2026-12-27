// Convert only keyboard delimiters on new attempts. Stored answers keep their original grades.
export function normalizeIntervalInput(value: string): string {
  return value.replace(/[（）［］Ｕ]/g, (symbol) =>
    String.fromCharCode(symbol.charCodeAt(0) - 0xfee0),
  );
}
