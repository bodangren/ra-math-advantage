// Convert keyboard forms only. Preserve superscripts, fractions and other mathematical symbols.
export function normalizeMathInput(text: string): string {
  return text
    .replace(/[０-９＋－．／，]/g, (character) =>
      String.fromCharCode(character.charCodeAt(0) - 0xfee0),
    )
    .replaceAll("−", "-");
}

// Use only for typed math expressions. Leave numeric fields and choice IDs alone.
export function normalizeMathNotation(text: string): string {
  return (
    normalizeMathInput(text)
      .replace(/[Ａ-Ｚａ-ｚ＝（）［］＜＞＊]/g, (character) =>
        String.fromCharCode(character.charCodeAt(0) - 0xfee0),
      )
      .replace(/[⩽≦]/g, "≤")
      .replace(/[⩾≧]/g, "≥")
      // lg is the common logarithm. Do not turn lg_2 into log_2.
      .replace(/lg(?=\s*\()/gi, "log")
  );
}

export function numericAnswer(answer: string) {
  const text = normalizeMathInput(answer).trim();
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*\/\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+))?$/.test(text))
    return undefined;
  const [top, bottom = 1] = text.split("/").map(Number);
  const value = top / bottom;
  return Number.isFinite(value) && Number.isFinite(bottom) ? value : undefined;
}
