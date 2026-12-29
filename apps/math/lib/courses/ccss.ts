export const CCSS_NOTICE =
  "Common Core State Standards. © Copyright 2010. National Governors Association Center for Best Practices and Council of Chief State School Officers. All rights reserved.";

export function canonicalCcssCode(code: string): string {
  return /^[NAFGS]-/.test(code) ? "HS" + code : code;
}

export const strands: Record<string, string> = {
  F: "Functions",
  A: "Algebra",
  N: "Number and Quantity",
  S: "Statistics and Probability",
  G: "Geometry",
  other: "Prior grades",
};

export function strand(code: string) {
  const prefix = code.replace(/^HS(?=[NAFGS]-)/, "").split("-")[0];
  return Object.hasOwn(strands, prefix) ? strands[prefix] : strands.other;
}
