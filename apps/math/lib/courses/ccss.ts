export function canonicalCcssCode(code: string): string {
  return /^[NAFGS]-/.test(code) ? "HS" + code : code;
}
