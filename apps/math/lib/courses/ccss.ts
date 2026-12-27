export const CCSS_NOTICE =
  "Common Core State Standards. © Copyright 2010. National Governors Association Center for Best Practices and Council of Chief State School Officers. All rights reserved.";

export function canonicalCcssCode(code: string): string {
  return /^[NAFGS]-/.test(code) ? "HS" + code : code;
}
