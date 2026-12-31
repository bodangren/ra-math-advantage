import { describe, expect, it, vi, beforeAll, afterAll } from "vitest";
import {
  applyInterventionFilter,
  buildInterventionSummary,
  deriveStudentIntervention,
  prioritizeInterventionRows,
  interventionStatusLabel,
  type StudentDashboardRow,
} from "@/lib/teacher/intervention";

const students: StudentDashboardRow[] = [
  {
    id: "early",
    username: "early_student",
    displayName: "Early Student",
    completedPhases: 10,
    totalPhases: 40,
    progressPercentage: 25,
    lastActive: "2025-11-01T09:00:00.000Z",
  },
  {
    id: "inactive",
    username: "inactive_student",
    displayName: "Inactive Student",
    completedPhases: 28,
    totalPhases: 40,
    progressPercentage: 70,
    lastActive: "2025-11-01T08:00:00.000Z",
  },
  {
    id: "complete",
    username: "complete_student",
    displayName: "Complete Student",
    completedPhases: 40,
    totalPhases: 40,
    progressPercentage: 100,
    lastActive: "2025-11-08T09:00:00.000Z",
  },
  {
    id: "active",
    username: "active_student",
    displayName: "Active Student",
    completedPhases: 30,
    totalPhases: 40,
    progressPercentage: 75,
    lastActive: "2025-11-08T11:00:00.000Z",
  },
  {
    id: "never",
    username: "never_student",
    displayName: null,
    completedPhases: 0,
    totalPhases: 40,
    progressPercentage: 0,
    lastActive: null,
  },
];

describe("teacher intervention utilities", () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-11-09T12:00:00.000Z"));
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  it("reports saved work instead of inferring class pace from course percentage", () => {
    const early = students.map((student) => ({
      ...student,
      completedPhases: 1,
      totalPhases: 460,
      progressPercentage: 0.2,
      lastActive: "2025-11-09T11:00:00.000Z",
    }));
    expect(applyInterventionFilter(early, "recent")).toHaveLength(5);
    for (const student of early) {
      const result = deriveStudentIntervention(student);
      expect(result.needsAttention).toBe(false);
      expect(interventionStatusLabel(result.status)).toBe("Recent progress");
    }
  });

  it("distinguishes a missing activity date from seven days without progress", () => {
    expect(deriveStudentIntervention(students[4])).toMatchObject({
      status: "no_activity",
      needsAttention: false,
    });
    const saved = (lastActive: string) => deriveStudentIntervention({ ...students[0], lastActive });
    expect(saved("2025-11-02T12:00:00.001Z").status).toBe("recent");
    expect(saved("2025-11-02T12:00:00.000Z")).toMatchObject({
      status: "inactive",
      needsAttention: true,
    });
    expect(saved("2025-11-02T11:59:59.999Z").status).toBe("inactive");
    expect(deriveStudentIntervention({ ...students[4], lastActive: "unknown" }).status).toBe(
      "no_activity",
    );
  });

  it("counts seven elapsed days through the fall clock change", () => {
    const lastActive = "2025-10-31T23:30:00-04:00";
    const saved = (now: string) =>
      deriveStudentIntervention({ ...students[0], lastActive }, Date.parse(now)).status;
    expect(saved("2025-11-07T22:29:59-05:00")).toBe("recent");
    expect(saved("2025-11-07T22:30:00-05:00")).toBe("inactive");
  });

  it("requires every published phase and ignores rounding and age for completed students", () => {
    const base = { ...students[2], totalPhases: 460, completedPhases: 459 };
    expect(deriveStudentIntervention(base).status).toBe("recent");
    expect(
      deriveStudentIntervention({ ...base, totalPhases: 0, completedPhases: 0, lastActive: null })
        .status,
    ).toBe("no_activity");
    expect(
      deriveStudentIntervention({
        ...base,
        completedPhases: 460,
        lastActive: students[0].lastActive,
      }),
    ).toMatchObject({ status: "completed", needsAttention: false });
  });

  it("orders inactive students by oldest progress and separates missing progress", () => {
    expect(prioritizeInterventionRows(students).map((student) => student.username)).toEqual([
      "inactive_student",
      "early_student",
      "never_student",
      "active_student",
      "complete_student",
    ]);
  });

  it("uses the same exclusive groups in filters and totals", () => {
    const counts = buildInterventionSummary(students);
    expect(counts).toEqual({ total: 5, no_activity: 1, inactive: 2, completed: 1, recent: 1 });
    expect(applyInterventionFilter(students, "all")).toHaveLength(counts.total);
    for (const status of ["inactive", "no_activity", "completed", "recent"] as const) {
      const filtered = applyInterventionFilter(students, status);
      expect(filtered).toHaveLength(counts[status]);
      expect(filtered.every((student) => student.status === status)).toBe(true);
    }
  });
});
