export function numericAnswer(answer: string) {
  const text = answer.trim().replaceAll("−", "-");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*\/\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+))?$/.test(text))
    return undefined;
  const [top, bottom = 1] = text.split("/").map(Number);
  const value = top / bottom;
  return Number.isFinite(value) && Number.isFinite(bottom) ? value : undefined;
}
