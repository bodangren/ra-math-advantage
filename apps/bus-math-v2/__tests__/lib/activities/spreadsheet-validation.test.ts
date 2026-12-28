import FormulaParser from "fast-formula-parser";
import { describe, expect, it, vi } from "vitest";
import {
  sanitizeFormula,
  validateSpreadsheetData,
  a1ToCoordinates,
  getCellValue,
  normalizeValue,
  evaluateSheet,
  validateSubmission,
  type TargetCell,
  type WorkbookSheet,
} from "@/lib/activities/spreadsheet-validation";
import type { SpreadsheetData } from "@/components/activities/spreadsheet";

describe("workbook entries", () => {
  it("adds amounts, accounting negatives and rates without changing the original entries", () => {
    const data = [
      [
        { value: "6,000" },
        { value: "$3,600" },
        { value: "450" },
        { value: "2800" },
        { value: "6%" },
        { value: "($1,200.50)" },
      ],
      [{ value: "=SUM(A1:D1)" }, { value: "=A1+B1" }, { value: "=C1*E1" }],
    ];
    expect(evaluateSheet(data)[1].map((cell) => cell?.value)).toEqual([12850, 9600, 27]);
    expect(
      validateSubmission(data, [
        { cell: "E1", expectedValue: 0.06 },
        { cell: "F1", expectedValue: -1200.5 },
      ]).isComplete,
    ).toBe(true);
    expect(data[0][0].value).toBe("6,000");
    expect(
      validateSubmission(data, [{ cell: "A1", expectedValue: 6000, expectedFormula: "=100*60" }])
        .isComplete,
    ).toBe(false);
  });

  it.each(["1,93", "INV-46", "Jun 3", "($-100)", "$6%", "$1,930 left"])(
    "keeps %s as text",
    (value) => {
      const data = [[{ value }]];
      expect(evaluateSheet(data)[0][0]?.value).toBe(value);
      expect(validateSubmission(data, [{ cell: "A1", expectedValue: value }]).isComplete).toBe(
        true,
      );
    },
  );

  it.each(["$1,930", "1,930", "$1930"])("counts %s in direct checks and SUM", (value) => {
    const data = [[{ value }, { value: "=SUM(A1:A1)" }]];
    expect(
      validateSubmission(data, [
        { cell: "A1", expectedValue: 1930 },
        { cell: "B1", expectedValue: 1930, expectedFormula: "=SUM(A1:A1)" },
      ]).correctCells,
    ).toBe(2);
  });

  it.each([
    "- Cash (asset) is a resource the business owns.",
    "- The description of each account shows its type.",
    "+ Cash (asset) rises",
    "@Reviewer (teacher)",
  ])("keeps written evidence as text in %s", (note) => {
    const data = [[{ value: note }, { value: 4 }]];
    expect(validateSpreadsheetData(data)).toEqual({ isValid: true });
    expect(validateSubmission(data, [{ cell: "B1", expectedValue: 4 }]).isComplete).toBe(true);
    expect(evaluateSheet(data)[0][0]?.value).toBe(note);
  });
});

describe("sanitizeFormula", () => {
  describe("safe formulas", () => {
    it("allows simple arithmetic formulas", () => {
      expect(sanitizeFormula("=A1+B1").isValid).toBe(true);
      expect(sanitizeFormula("=A1-B1").isValid).toBe(true);
      expect(sanitizeFormula("=A1*B1").isValid).toBe(true);
      expect(sanitizeFormula("=A1/B1").isValid).toBe(true);
    });

    it("allows SUM function", () => {
      expect(sanitizeFormula("=SUM(A1:A10)").isValid).toBe(true);
      expect(sanitizeFormula("=SUM(A1,B1,C1)").isValid).toBe(true);
    });

    it("allows AVERAGE function", () => {
      expect(sanitizeFormula("=AVERAGE(B1:B5)").isValid).toBe(true);
    });

    it("allows COUNT function", () => {
      expect(sanitizeFormula("=COUNT(C1:C20)").isValid).toBe(true);
    });

    it("allows IF function", () => {
      expect(sanitizeFormula('=IF(A1>100, "High", "Low")').isValid).toBe(true);
    });

    it("allows MIN and MAX functions", () => {
      expect(sanitizeFormula("=MIN(A1:A10)").isValid).toBe(true);
      expect(sanitizeFormula("=MAX(B1:B10)").isValid).toBe(true);
    });

    it("allows ROUND function", () => {
      expect(sanitizeFormula("=ROUND(A1, 2)").isValid).toBe(true);
    });

    it("allows ABS, SQRT, and POWER functions", () => {
      expect(sanitizeFormula("=ABS(A1)").isValid).toBe(true);
      expect(sanitizeFormula("=SQRT(B1)").isValid).toBe(true);
      expect(sanitizeFormula("=POWER(C1, 2)").isValid).toBe(true);
    });

    it("allows complex nested formulas", () => {
      expect(sanitizeFormula("=SUM(A1:A5) + AVERAGE(B1:B5)").isValid).toBe(true);
      expect(sanitizeFormula("=IF(SUM(A1:A10)>100, MAX(B1:B10), MIN(B1:B10))").isValid).toBe(true);
    });

    it("allows non-formula values", () => {
      expect(sanitizeFormula("100").isValid).toBe(true);
      expect(sanitizeFormula("Revenue").isValid).toBe(true);
      expect(sanitizeFormula("").isValid).toBe(true);
      expect(sanitizeFormula("Total Sales").isValid).toBe(true);
    });
  });

  describe("dangerous patterns", () => {
    it("rejects formulas with eval", () => {
      const result = sanitizeFormula('=eval("malicious code")');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("dangerous content");
    });

    it("rejects formulas with script keyword", () => {
      const result = sanitizeFormula("=script:alert(1)");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("dangerous content");
    });

    it("rejects formulas with javascript: protocol", () => {
      const result = sanitizeFormula('=javascript:alert("XSS")');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("dangerous content");
    });

    it("rejects formulas with document reference", () => {
      const result = sanitizeFormula("=document.cookie");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("dangerous content");
    });

    it("rejects formulas with window reference", () => {
      const result = sanitizeFormula("=window.location");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("dangerous content");
    });

    it("rejects formulas with <script tags", () => {
      const result = sanitizeFormula("=<script>alert(1)</script>");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("dangerous content");
    });

    it("rejects formulas with event handlers", () => {
      expect(sanitizeFormula("=onerror=alert(1)").isValid).toBe(false);
      expect(sanitizeFormula("=onclick=alert(1)").isValid).toBe(false);
      expect(sanitizeFormula("=onload=alert(1)").isValid).toBe(false);
    });

    it("rejects formulas with HTML attributes", () => {
      expect(sanitizeFormula("=href=malicious").isValid).toBe(false);
      expect(sanitizeFormula("=src=evil.com").isValid).toBe(false);
    });
  });

  describe("disallowed functions", () => {
    it("rejects HYPERLINK function", () => {
      const result = sanitizeFormula('=HYPERLINK("http://evil.com", "Click")');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("not allowed");
    });

    it("rejects IMPORTXML function", () => {
      const result = sanitizeFormula('=IMPORTXML("http://evil.com", "//data")');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("IMPORTXML");
    });

    it("rejects IMPORTDATA function", () => {
      const result = sanitizeFormula('=IMPORTDATA("http://evil.com/data")');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("IMPORTDATA");
    });

    it("rejects custom function names", () => {
      const result = sanitizeFormula("=CUSTOMFUNC(A1)");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("not allowed");
    });

    it("rejects if even one function is disallowed", () => {
      const result = sanitizeFormula('=SUM(A1:A5) + EXEC("ls")');
      expect(result.isValid).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe("edge cases", () => {
    it("handles case-insensitive dangerous patterns", () => {
      expect(sanitizeFormula('=EVAL("test")').isValid).toBe(false);
      expect(sanitizeFormula('=eval("test")').isValid).toBe(false);
      expect(sanitizeFormula('=EvaL("test")').isValid).toBe(false);
    });

    it("handles multiple functions in one formula", () => {
      expect(sanitizeFormula("=SUM(A1:A5) / COUNT(A1:A5)").isValid).toBe(true);
    });

    it("handles formulas with parentheses but no functions", () => {
      expect(sanitizeFormula("=(A1+B1)/2").isValid).toBe(true);
    });
  });
});

describe("validateSpreadsheetData", () => {
  it("validates clean spreadsheet data", () => {
    const data: SpreadsheetData = [
      [{ value: "Name" }, { value: "Amount" }],
      [{ value: "Sales" }, { value: 100 }],
      [{ value: "Expenses" }, { value: 50 }],
      [{ value: "Profit" }, { value: "=B2-B3" }],
    ];

    const result = validateSpreadsheetData(data);
    expect(result.isValid).toBe(true);
  });

  it("validates spreadsheet with allowed formulas", () => {
    const data: SpreadsheetData = [
      [{ value: "=SUM(A1:A10)" }, { value: "=AVERAGE(B1:B10)" }],
      [{ value: "=COUNT(C1:C10)" }, { value: "=MAX(D1:D10)" }],
    ];

    const result = validateSpreadsheetData(data);
    expect(result.isValid).toBe(true);
  });

  it("rejects spreadsheet with dangerous formulas", () => {
    const data: SpreadsheetData = [
      [{ value: "Safe" }, { value: 100 }],
      [{ value: '=eval("dangerous")' }, { value: 200 }],
    ];

    const result = validateSpreadsheetData(data);
    expect(result.isValid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it("rejects spreadsheet with disallowed functions", () => {
    const data: SpreadsheetData = [[{ value: '=HYPERLINK("http://evil.com", "Click")' }]];

    const result = validateSpreadsheetData(data);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain("not allowed");
  });

  it("handles null cells gracefully", () => {
    const data: SpreadsheetData = [[{ value: "Test" }, undefined, { value: "=SUM(A1:A5)" }]];

    const result = validateSpreadsheetData(data);
    expect(result.isValid).toBe(true);
  });

  it("uses the cell address shown on the screen in error messages", () => {
    const data: SpreadsheetData = [[{ value: "OK" }], [{ value: "=DANGEROUS()" }]];

    const result = validateSpreadsheetData(data);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain("A2");
  });
});

describe("a1ToCoordinates", () => {
  it("converts single letter columns", () => {
    expect(a1ToCoordinates("A1")).toEqual({ row: 0, col: 0 });
    expect(a1ToCoordinates("B2")).toEqual({ row: 1, col: 1 });
    expect(a1ToCoordinates("Z10")).toEqual({ row: 9, col: 25 });
  });

  it("converts double letter columns", () => {
    expect(a1ToCoordinates("AA1")).toEqual({ row: 0, col: 26 });
    expect(a1ToCoordinates("AB5")).toEqual({ row: 4, col: 27 });
    expect(a1ToCoordinates("AZ10")).toEqual({ row: 9, col: 51 });
  });

  it("converts triple letter columns", () => {
    expect(a1ToCoordinates("AAA1")).toEqual({ row: 0, col: 702 });
  });

  it("throws error for invalid notation", () => {
    expect(() => a1ToCoordinates("1A")).toThrow("Invalid A1 notation");
    expect(() => a1ToCoordinates("A")).toThrow("Invalid A1 notation");
    expect(() => a1ToCoordinates("123")).toThrow("Invalid A1 notation");
    expect(() => a1ToCoordinates("")).toThrow("Invalid A1 notation");
  });
});

describe("getCellValue", () => {
  const testData: SpreadsheetData = [
    [{ value: "A1" }, { value: "B1" }, { value: "C1" }],
    [{ value: 100 }, { value: 200 }, { value: 300 }],
    [{ value: "=SUM(A2:C2)" }, undefined, { value: "" }],
  ];

  it("retrieves cell values correctly", () => {
    expect(getCellValue(testData, "A1")).toBe("A1");
    expect(getCellValue(testData, "B2")).toBe(200);
    expect(getCellValue(testData, "A3")).toBe("=SUM(A2:C2)");
  });

  it("returns empty string for null cells", () => {
    expect(getCellValue(testData, "B3")).toBe("");
  });

  it("returns empty string for out of bounds cells", () => {
    expect(getCellValue(testData, "Z99")).toBe("");
  });

  it("handles invalid cell references", () => {
    expect(getCellValue(testData, "invalid")).toBe("");
  });
});

describe("normalizeValue", () => {
  it("normalizes string values", () => {
    expect(normalizeValue("  Hello  ")).toBe("hello");
    expect(normalizeValue("UPPERCASE")).toBe("uppercase");
    expect(normalizeValue("MixedCase")).toBe("mixedcase");
  });

  it("normalizes number values", () => {
    expect(normalizeValue(123)).toBe("123");
    expect(normalizeValue(0)).toBe("0");
    expect(normalizeValue(-456)).toBe("-456");
    expect(normalizeValue(3.14)).toBe("3.14");
  });

  it("trims whitespace", () => {
    expect(normalizeValue("   spaces   ")).toBe("spaces");
    expect(normalizeValue("\t\ttabs\t\t")).toBe("tabs");
  });

  it("handles empty strings", () => {
    expect(normalizeValue("")).toBe("");
    expect(normalizeValue("   ")).toBe("");
  });
});

describe("validateSubmission", () => {
  const testData: SpreadsheetData = [
    [{ value: "Item" }, { value: "Price" }, { value: "Qty" }, { value: "Total" }],
    [{ value: "Widget" }, { value: 10 }, { value: 5 }, { value: 50 }],
    [{ value: "Gadget" }, { value: 20 }, { value: 3 }, { value: 60 }],
    [{ value: "Total" }, { value: "" }, { value: "" }, { value: 110 }],
  ];

  it("validates correct answers", () => {
    const targets: TargetCell[] = [
      { cell: "D2", expectedValue: 50 },
      { cell: "D3", expectedValue: 60 },
      { cell: "D4", expectedValue: 110 },
    ];

    const result = validateSubmission(testData, targets);
    expect(result.isComplete).toBe(true);
    expect(result.correctCells).toBe(3);
    expect(result.totalCells).toBe(3);
    expect(result.feedback).toHaveLength(3);
    expect(result.feedback.every((fb) => fb.isCorrect)).toBe(true);
  });

  it("identifies incorrect answers", () => {
    const targets: TargetCell[] = [
      { cell: "D2", expectedValue: 50 }, // Correct
      { cell: "D3", expectedValue: 70 }, // Incorrect (actual is 60)
      { cell: "D4", expectedValue: 110 }, // Correct
    ];

    const result = validateSubmission(testData, targets);
    expect(result.isComplete).toBe(false);
    expect(result.correctCells).toBe(2);
    expect(result.totalCells).toBe(3);
    expect(result.feedback[1].isCorrect).toBe(false);
    expect(result.feedback[1].message).toContain('Expected "70", got "60"');
  });

  it("performs case-insensitive comparison", () => {
    const data: SpreadsheetData = [[{ value: "HELLO" }], [{ value: "world" }]];

    const targets: TargetCell[] = [
      { cell: "A1", expectedValue: "hello" },
      { cell: "A2", expectedValue: "WORLD" },
    ];

    const result = validateSubmission(data, targets);
    expect(result.isComplete).toBe(true);
    expect(result.correctCells).toBe(2);
  });

  it("trims whitespace in comparison", () => {
    const data: SpreadsheetData = [[{ value: "  test  " }]];

    const targets: TargetCell[] = [{ cell: "A1", expectedValue: "test" }];

    const result = validateSubmission(data, targets);
    expect(result.isComplete).toBe(true);
  });

  it("provides detailed feedback for each cell", () => {
    const targets: TargetCell[] = [
      { cell: "D2", expectedValue: 50 },
      { cell: "D3", expectedValue: 70 },
    ];

    const result = validateSubmission(testData, targets);
    expect(result.feedback).toHaveLength(2);
    expect(result.feedback[0]).toMatchObject({
      cell: "D2",
      isCorrect: true,
      expectedValue: 50,
      actualValue: 50,
    });
    expect(result.feedback[1]).toMatchObject({
      cell: "D3",
      isCorrect: false,
      expectedValue: 70,
      actualValue: 60,
    });
  });

  it("includes timestamp in result", () => {
    const targets: TargetCell[] = [{ cell: "D2", expectedValue: 50 }];
    const result = validateSubmission(testData, targets);

    expect(result.timestamp).toBeDefined();
    expect(new Date(result.timestamp).getTime()).toBeGreaterThan(0);
  });

  it("handles empty target cells list", () => {
    const result = validateSubmission(testData, []);
    expect(result.isComplete).toBe(true);
    expect(result.correctCells).toBe(0);
    expect(result.totalCells).toBe(0);
    expect(result.feedback).toHaveLength(0);
  });

  it("handles missing cells gracefully", () => {
    const targets: TargetCell[] = [{ cell: "Z99", expectedValue: "missing" }];

    const result = validateSubmission(testData, targets);
    expect(result.isComplete).toBe(false);
    expect(result.feedback[0].isCorrect).toBe(false);
    expect(result.feedback[0].actualValue).toBe("");
  });
});

describe("authored spreadsheet formula requirements", () => {
  it("evaluates cell references before scoring", () => {
    expect(
      validateSubmission(
        [[{ value: 10 }], [{ value: 20 }], [{ value: "=SUM(A1:A2)" }]],
        [{ cell: "A3", expectedValue: 30, expectedFormula: "=SUM(A1:A2)" }],
      ).isComplete,
    ).toBe(true);
  });
  it("rejects a typed total when a formula is required", () => {
    expect(
      validateSubmission(
        [[{ value: 30 }]],
        [{ cell: "A1", expectedValue: 30, expectedFormula: "=SUM(B1:B2)" }],
      ).isComplete,
    ).toBe(false);
  });
  it.each(["sumifs", "SUMIFS", "SLN", "SWITCH"])("permits the taught function %s", (name) => {
    expect(sanitizeFormula(`=${name}(A1,A2,A3)`).isValid).toBe(true);
  });
  it.each(["unknown", "UNKNOWN", "Unknown "])("rejects an unsupported function %s", (name) => {
    expect(sanitizeFormula(`=${name}(A1)`).isValid).toBe(false);
  });
});

describe("changed-input checks", () => {
  const target: TargetCell = {
    cell: "C1",
    expectedValue: 16000,
    expectedFormula: "=A1*B1",
    inputChecks: [
      { inputs: { A1: 81 }, expectedValue: 16200 },
      { inputs: { A1: 80, B1: 201 }, expectedValue: 16080 },
    ],
  };

  it.each(["=A1*B1", "=B1*A1", "=$A$1*B1"])("accepts the linked formula %s", (value) => {
    const data = [[{ value: 80 }, { value: 200 }, { value }]];
    expect(validateSubmission(data, [target]).isComplete).toBe(true);
  });

  it.each([16000, "=16000", "=A1*200"])("rejects the fixed answer %s", (value) => {
    const data = [[{ value: 80 }, { value: 200 }, { value }]];
    const result = validateSubmission(data, [target]);

    expect(result.isComplete).toBe(false);
    expect(result.feedback[0]).toMatchObject({
      actualValue: 16000,
      expectedValue: 16000,
      message: "Check the formula links to its input cells.",
    });
    expect(result.feedback[0].message).not.toMatch(/16200|16080|A1|B1/);
  });

  it("recalculates a linked category subtotal without changing the submission", () => {
    const data = [
      [{ value: "Asset" }, { value: 80, readOnly: true }, { value: "=B1*2" }],
      [{ value: "Liability" }, { value: 20 }, { value: "=B2*2" }],
      [{ value: "Asset" }, { value: 10 }, { value: "=B3*2" }],
      [{ value: ' =SUMIF(A1:A3,"Asset",C1:C3) ' }],
    ];
    const original = structuredClone(data);
    const result = validateSubmission(data, [
      {
        cell: "A4",
        expectedValue: 180,
        inputChecks: [{ inputs: { B1: 100, B2: 25 }, expectedValue: 220 }],
      },
    ]);

    expect(result.isComplete).toBe(true);
    expect(data).toEqual(original);
    expect(result.feedback[0].actualValue).toBe(180);
  });

  it("rejects an invalid result after an input changes", () => {
    const data = [[{ value: 2 }, { value: "=10/A1" }]];
    const result = validateSubmission(data, [
      { cell: "B1", expectedValue: 5, inputChecks: [{ inputs: { A1: 0 }, expectedValue: 5 }] },
    ]);

    expect(result.isComplete).toBe(false);
    expect(result.feedback[0].actualValue).toBe(5);
  });

  it("rejects a circular reference even when the changed inputs would remove it", () => {
    const data = [[{ value: "=B1" }, { value: "=A1" }]];
    const result = validateSubmission(data, [
      { cell: "B1", expectedValue: 5, inputChecks: [{ inputs: { A1: 5 }, expectedValue: 5 }] },
    ]);

    expect(result.isComplete).toBe(false);
    expect(result.feedback[0].actualValue).toBe("#VALUE!");
  });

  it("rejects a check that replaces the target formula", () => {
    const data = [[{ value: 80 }, { value: 200 }, { value: "=16000" }]];
    const result = validateSubmission(data, [
      { ...target, inputChecks: [{ inputs: { C1: 16200 }, expectedValue: 16200 }] },
    ]);

    expect(result.isComplete).toBe(false);
  });

  it("checks a financial formula at a new principal", () => {
    const data = [[{ value: 1200 }, { value: "=ROUND(PMT(0,12,A1),2)" }]];
    const result = validateSubmission(data, [
      {
        cell: "B1",
        expectedValue: -100,
        inputChecks: [{ inputs: { A1: 1800 }, expectedValue: -150 }],
      },
    ]);

    expect(result.isComplete).toBe(true);
  });

  it("reuses a calculation for targets with the same changed inputs", () => {
    const parse = vi.spyOn(FormulaParser.prototype, "parse");
    const data = [
      [{ value: 3 }, { value: 2 }, { value: "=A1*B1" }, { value: "=C1+1" }, { value: "=C1+2" }],
    ];
    const targets = [
      {
        cell: "D1",
        expectedValue: 7,
        inputChecks: [{ inputs: { A1: 5, B1: 3 }, expectedValue: 16 }],
      },
      {
        cell: "E1",
        expectedValue: 8,
        inputChecks: [{ inputs: { B1: 3, A1: 5 }, expectedValue: 17 }],
      },
    ];

    try {
      expect(validateSubmission(data, targets).isComplete).toBe(true);
      expect(parse.mock.calls.filter(([formula]) => formula === "A1*B1")).toHaveLength(2);
      expect(new Set(parse.mock.contexts).size).toBeLessThan(parse.mock.calls.length);

      const next = [[{ value: 4 }, ...data[0].slice(1)]];
      expect(validateSubmission(next, targets).isComplete).toBe(false);
    } finally {
      parse.mockRestore();
    }
  });

  it("preserves legacy checks for an activity without changed inputs", () => {
    const data = [[{ value: "=16000" }]];

    expect(
      validateSubmission(data, [{ cell: "A1", expectedValue: 16000, expectedFormula: "=B1*C1" }])
        .isComplete,
    ).toBe(true);
  });
});

describe("evaluateSheet", () => {
  it("returns calculated values and preserves the original cells and their display properties", () => {
    const data = [
      [{ value: 0.125 }, { value: 8 }],
      [undefined, { value: "=ROUND(A1*B1,2)", className: "total", readOnly: true }],
    ];

    expect(evaluateSheet(data)).toEqual([
      [{ value: 0.125 }, { value: 8 }],
      [undefined, { value: 1, className: "total", readOnly: true }],
    ]);
    expect(data[1][1]?.value).toBe("=ROUND(A1*B1,2)");
  });

  it("rejects unsupported formulas with leading spaces", () => {
    const data = [[{ value: "  =RAND()" }]];

    expect(validateSpreadsheetData(data).isValid).toBe(false);
    expect(evaluateSheet(data)[0][0]?.value).toBe("#VALUE!");
  });

  it.each(["=Other!A1", "=Other!A1:A2", "=INDEX('Other Sheet'!A1:A2,1,1)"])(
    "rejects a reference to another sheet in %s",
    (value) => {
      const data = [[{ value: 10 }, { value }], [{ value: 20 }]];
      expect(validateSpreadsheetData(data).isValid).toBe(false);
      expect(evaluateSheet(data)[0][1]?.value).toBe("#VALUE!");
    },
  );

  it("allows exclamation marks in quoted text and formula error values", () => {
    const data = [[{ value: '=IFERROR(#REF!,"Check the reference!")' }]];
    expect(validateSpreadsheetData(data).isValid).toBe(true);
    expect(evaluateSheet(data)[0][0]?.value).toBe("Check the reference!");
  });

  it("preserves dependency errors until a formula handles them", () => {
    const data = [
      [
        { value: "=1/0" },
        { value: "=SUM(A1:A2)" },
        { value: "=AVERAGE(A1:A2)" },
        { value: "=IFERROR(A1,99)" },
        { value: "=IFERROR(SUM(A1:A2),99)" },
        { value: "=A1+2" },
        { value: "=COUNT(A1:A2)" },
        { value: "=NPV(0.1,A1:A2)" },
      ],
      [{ value: 18 }],
    ];

    expect(evaluateSheet(data)[0].map((cell) => cell?.value)).toEqual([
      "#DIV/0!",
      "#DIV/0!",
      "#DIV/0!",
      99,
      99,
      "#DIV/0!",
      1,
      "#DIV/0!",
    ]);
  });

  it("rejects a subtotal when a changed input makes one of its dependencies invalid", () => {
    const data = [[{ value: "=1/B1" }, { value: 1 }, { value: "=SUM(A1:A2)" }], [{ value: 18 }]];
    const result = validateSubmission(data, [
      { cell: "C1", expectedValue: 19, inputChecks: [{ inputs: { B1: 0 }, expectedValue: 18 }] },
    ]);
    expect(result.isComplete).toBe(false);
  });
});

describe("linked workbook sheets", () => {
  const sheets: WorkbookSheet[] = [
    { name: "Inputs", rows: 2 },
    { name: "Summary", rows: 3 },
  ];
  const workbook: SpreadsheetData = [
    [{ value: 80 }, { value: 200 }],
    [{ value: "=A1*B1" }, { value: 10 }],
    [{ value: "=inputs!$A$2" }, { value: 30 }],
    [{ value: "=A1+B1" }, { value: "=SUM(Inputs!B1:B2)" }],
    [{ value: "=INDEX(Inputs!A1:B2,1,2)" }, { value: '="See Inputs!A1"' }],
  ];

  it("uses the local row for references with or without a sheet name", () => {
    expect(validateSpreadsheetData(workbook, sheets).isValid).toBe(true);
    expect(evaluateSheet(workbook, sheets).map((row) => row.map((cell) => cell?.value))).toEqual([
      [80, 200],
      [16000, 10],
      [16000, 30],
      [16030, 210],
      [200, "See Inputs!A1"],
    ]);
  });

  it("translates a qualified range before the parser takes its first value", () => {
    const data = [...workbook.slice(0, -1), [{ value: "=Inputs!B1:B2" }, { value: "" }]];
    expect(evaluateSheet(data, sheets)[4][0]?.value).toBe(200);
  });

  it("uses physical A1 addresses for targets and changed inputs", () => {
    const original = structuredClone(workbook);
    const result = validateSubmission(
      workbook,
      [
        {
          cell: "A4",
          expectedValue: 16030,
          inputChecks: [{ inputs: { A1: 81, B3: 50 }, expectedValue: 16250 }],
        },
      ],
      sheets,
    );

    expect(result.isComplete).toBe(true);
    expect(workbook).toEqual(original);
  });

  it("updates a local absolute range and preserves scientific notation", () => {
    const data = [...workbook.slice(0, -1), [{ value: "=SUM($A$1:$A$2)+1E+2" }]];
    expect(evaluateSheet(data, sheets)[4][0]?.value).toBe(32130);
  });

  it.each(["=INDEX(A1:A2,-1,1)", "=INDEX(A1:A2,0-1,1)", '=SUMIF(Inputs!A1:A2,">0",Inputs!B2)'])(
    "keeps references derived by a function within their range or sheet in %s",
    (value) => {
      const data = [...workbook.slice(0, -1), [{ value }, { value: 10 }]];
      expect(evaluateSheet(data, sheets)[4][0]?.value).toBe("#REF!");
    },
  );

  it.each([
    "=Missing!A1",
    "=Inputs!A3",
    "=A4",
    "=SUM(A:A)",
    "=SUM(1:3)",
    "=SUM(1:A1)",
    "=SUM(Inputs!A1:Summary!A1)",
    "=[External]Inputs!A1",
    "='Inputs'!A1",
  ])("rejects an invalid or unsupported reference in %s", (value) => {
    const data = [...workbook.slice(0, -1), [{ value }]];
    expect(validateSpreadsheetData(data, sheets).isValid).toBe(false);
    expect(evaluateSheet(data, sheets)[4][0]?.value).toBe("#VALUE!");
  });

  it("detects circular formulas across separate sheets", () => {
    const data = [[{ value: "=Summary!A1" }], [{ value: "=Inputs!A1" }]];
    const linked = [
      { name: "Inputs", rows: 1 },
      { name: "Summary", rows: 1 },
    ];

    expect(evaluateSheet(data, linked)).toEqual([[{ value: "#VALUE!" }], [{ value: "#VALUE!" }]]);
    expect(validateSubmission(data, [{ cell: "A2", expectedValue: 5 }], linked).isComplete).toBe(
      false,
    );
  });

  it.each([
    [{ name: "Inputs", rows: 2 }],
    [
      { name: "Inputs", rows: 2 },
      { name: "INPUTS", rows: 3 },
    ],
    [
      { name: "Inputs", rows: 0 },
      { name: "Summary", rows: 5 },
    ],
  ])("rejects an invalid workbook layout %j", (...invalid) => {
    expect(validateSpreadsheetData(workbook, invalid).isValid).toBe(false);
    expect(evaluateSheet(workbook, invalid)[1][0]?.value).toBe("#VALUE!");
  });
});

it("evaluates dependent formulas and rejects circular references", () => {
  const targets = [{ cell: "C1", expectedValue: 60, expectedFormula: "=B1*2" }];
  expect(
    validateSubmission([[{ value: 10 }, { value: "=A1+20" }, { value: "=B1*2" }]], targets)
      .isComplete,
  ).toBe(true);
  expect(
    validateSubmission([[{ value: "=B1" }, { value: "=A1" }, { value: "=B1*2" }]], targets)
      .isComplete,
  ).toBe(false);
});

describe("taught financial and lookup formulas", () => {
  it.each([
    ["=SLN(10000,1000,5)", 1800],
    ["=DDB(10000,1000,5,5)", 296],
    ["=PMT(0,12,1200)", -100],
    ["=ROUND(PMT(0.01,12,10000),2)", -888.49],
    ["=PV(0,12,-100)", 1200],
    ["=FV(0,12,-100)", 1200],
    ["=IPMT(0.01,1,12,10000)", -100],
    ["=IPMT(0.01,1,12,10000,0,1)", 0],
    ["=ROUND(PPMT(0.01,1,12,10000),2)", -788.49],
    ["=NPV(0.1,110,121)", 200],
    ["=IRR(A1:A3)", 0.1],
    ['=SWITCH(2,1,"one",2,"two","other")', "two"],
    ["=XLOOKUP(121,A1:A3,B1:B3)", "last"],
  ])("calculates %s", (formula, expected) => {
    const data = [
      [{ value: -200 }, { value: "first" }, { value: formula }],
      [{ value: 110 }, { value: "next" }],
      [{ value: 121 }, { value: "last" }],
    ];
    expect(
      validateSubmission(data, [{ cell: "C1", expectedValue: expected, expectedFormula: formula }])
        .isComplete,
    ).toBe(true);
  });
});

describe("financial boundaries and dependent functions", () => {
  it.each([
    ["=ROUND(IPMT(0.01,2,12,10000,0,1),2)", -91.2],
    ["=ROUND(PV(0.01,12,PMT(0.01,12,10000)),6)", 10000],
    ["=ROUND(FV(0.01,12,PMT(0.01,12,10000),10000),6)", 0],
    ["=DDB(10000,3000,5,4)", 0],
    ["=IFERROR(PMT(0,0,1000),99)", 99],
    ["=IFERROR(IRR(A1:A2),99)", 99],
    ['=XLOOKUP("missing",A1:A2,B1:B2,"absent")', "absent"],
    ["=XLOOKUP(15,A1:A2,B1:B2,, -1)", "first"],
    ["=XLOOKUP(15,A1:A2,B1:B2,, 1)", "second"],
  ])("handles %s", (formula, expected) => {
    expect(
      validateSubmission(
        [
          [{ value: 10 }, { value: "first" }, { value: formula }],
          [{ value: 20 }, { value: "second" }],
        ],
        [{ cell: "C1", expectedValue: expected }],
      ).isComplete,
    ).toBe(true);
  });
});

describe("ROUNDUP", () => {
  it.each([
    ["=ROUNDUP(3000/25,0)", 120],
    ["=ROUNDUP(5985/31.5,0)", 190],
    ["=ROUNDUP(120.1,0)", 121],
    ["=ROUNDUP(-120.1,0)", -121],
    ["=ROUNDUP(-120,0)", -120],
    ["=ROUNDUP(1.1,2)", 1.1],
    ["=ROUNDUP(1.251,2)", 1.26],
    ["=ROUNDUP(-120,-1)", -120],
    ["=ROUNDUP(-121,-1)", -130],
  ])("calculates %s", (formula, expected) => {
    expect(evaluateSheet([[{ value: formula }]])[0][0]?.value).toBe(expected);
  });
});

describe("taught aggregate formulas", () => {
  const data: SpreadsheetData = [
    [{ value: "Assets" }, { value: "Cash" }, { value: 80 }],
    [{ value: "Assets" }, { value: "Savings" }, { value: 100 }],
    [{ value: "Liabilities" }, { value: "Loan" }, { value: 400 }],
    [{ value: "Assets" }, { value: "Cash" }, { value: 20 }],
    [{ value: "Other" }, { value: "Placeholder" }, { value: "Pending" }],
  ];

  it.each([
    ["=MIN(C1:C5)", 20],
    ["=MAX(C1:C5)", 400],
    ["=MIN(C1:C5,-5)", -5],
    ['=MAX(A1:B5,"20",12)', 20],
    ["=MAX(A1:B5)", 0],
    ['=SUMIFS(C1:C5,A1:A5,"assets",B1:B5,"Cash")', 100],
    ['=SUMIFS(C1:C5,A1:A5,"Assets",C1:C5,">50")', 180],
    ['=SUMIFS(C1:C5,A1:A5,"<>Assets",B1:B5,"L*")', 400],
    ['=SUMIFS(C1:C5,A1:A5,"Assets",B1:B5,"C~*")', 0],
    ['=SUMIFS(C1:C5,A1:A5,"Assets",C1:C5,">500")', 0],
    ['=COUNTIFS(A1:A5,"Assets",C1:C5,">50")', 2],
  ])("calculates %s", (formula, expectedValue) => {
    expect(
      validateSubmission([...data, [{ value: formula }]], [{ cell: "A6", expectedValue }])
        .isComplete,
    ).toBe(true);
  });

  it("returns an error when criteria ranges have different dimensions", () => {
    const workbook = [...data, [{ value: '=IFERROR(SUMIFS(C1:C5,A1:A4,"Assets"),99)' }]];
    expect(evaluateSheet(workbook)[5][0]?.value).toBe(99);
  });

  it("recalculates a conditional aggregate when a linked amount changes", () => {
    const workbook = [...data, [{ value: '=SUMIFS(C1:C5,A1:A5,"Assets",B1:B5,"Cash")' }]];
    expect(
      validateSubmission(workbook, [
        {
          cell: "A6",
          expectedValue: 100,
          inputChecks: [{ inputs: { C1: 100 }, expectedValue: 120 }],
        },
      ]).isComplete,
    ).toBe(true);
  });
});
