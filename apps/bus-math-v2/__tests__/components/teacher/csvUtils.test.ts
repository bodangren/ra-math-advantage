import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { StudentDashboardRow } from "../../../lib/teacher/intervention";
import { buildCsvFilename, studentRowsToCsv } from "../../../components/teacher/csvUtils";

const demoRows: StudentDashboardRow[] = [
  {
    id: "1",
    username: "demo_student",
    displayName: "Demo Student",
    completedPhases: 120,
    totalPhases: 180,
    progressPercentage: 66.666,
    lastActive: new Date(2025, 10, 14, 12, 15).toISOString(),
  },
  {
    id: "2",
    username: "quiet_student",
    displayName: null,
    completedPhases: 180,
    totalPhases: 180,
    progressPercentage: 100,
    lastActive: null,
  },
];

describe("studentRowsToCsv", () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 10, 14, 18));
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  it("creates CSV output with headers and formatted values", () => {
    const csv = studentRowsToCsv(demoRows);
    const lines = csv.split("\n");

    expect(lines[0]).toBe(
      "Username,Display Name,Status,Needs Attention,Progress %,Completed Phases,Total Phases,Last Active",
    );
    expect(lines[1]).toBe("demo_student,Demo Student,recent,No,66.7%,120,180,2025-11-14");
    expect(lines[2]).toBe("quiet_student,,completed,No,100%,180,180,");
  });

  it.each(["=1+1", " +2", "\t-3", "@cmd"])("keeps %s as roster text", (name) => {
    const csv = studentRowsToCsv([
      { ...demoRows[0], displayName: name, username: name, completedPhases: -1 },
    ]);
    expect(csv.split("\n")[1]).toBe(`'${name},'${name},recent,No,66.7%,-1,180,2025-11-14`);
  });

  it("uses the same local day in the row and filename near midnight", () => {
    for (const hour of [0, 23]) {
      const date = new Date(2026, 0, 1, hour, 30);
      const csv = studentRowsToCsv([{ ...demoRows[0], lastActive: date.toISOString() }]);
      expect(csv).toMatch(/,2026-01-01$/);
      expect(buildCsvFilename(date)).toBe(
        "bus-math-grades-2026-01-01-" + (hour ? "23" : "00") + "30.csv",
      );
    }
  });

  it("escapes commas and quotes in values", () => {
    const trickyRows: StudentDashboardRow[] = [
      {
        id: "3",
        username: 'student,"comma"',
        displayName: null,
        completedPhases: 0,
        totalPhases: 0,
        progressPercentage: 0,
        lastActive: "2025-11-14T12:00:00.000Z",
      },
    ];

    const csv = studentRowsToCsv(trickyRows);
    expect(csv).toContain('"student,""comma"""');
  });

  it("returns only headers when no students exist", () => {
    expect(studentRowsToCsv([])).toBe(
      "Username,Display Name,Status,Needs Attention,Progress %,Completed Phases,Total Phases,Last Active",
    );
  });
});

describe("buildCsvFilename", () => {
  it("generates filename with timestamp", () => {
    const reference = new Date(2025, 10, 14, 8, 5);
    expect(buildCsvFilename(reference)).toBe("bus-math-grades-2025-11-14-0805.csv");
  });
});
