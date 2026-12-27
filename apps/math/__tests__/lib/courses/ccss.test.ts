import { expect, it } from "vitest";
import { canonicalCcssCode } from "@/lib/courses/ccss";

it.each(["A-SSE.B.3", "G-CO.A.1", "N-CN.A.1", "F-IF.B.4", "S-ID.A.1"])(
  "shares the high school standard %s",
  (code) => {
    expect(canonicalCcssCode(code)).toBe("HS" + code);
    expect(canonicalCcssCode("HS" + code)).toBe("HS" + code);
  },
);
it.each(["6.EE.A.1", "APPC.1.1", "8.F.B.5", "MP.1"])("keeps %s", (code) => {
  expect(canonicalCcssCode(code)).toBe(code);
});
