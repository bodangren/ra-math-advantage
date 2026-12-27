import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const appRoot = process.cwd();
const curriculumRoot = path.join(appRoot, 'curriculum/precalc');

function read(relativePath: string): string {
  return fs.readFileSync(path.join(curriculumRoot, relativePath), 'utf8');
}

function readJson<T>(relativePath: string): T {
  return JSON.parse(read(relativePath)) as T;
}

describe('AP Precalculus implementation bridge artifacts', () => {
  it('generates class-period packages for source-backed units', async () => {
    const pkg = await import('../../../../pre-calculus/package.json');
    expect(pkg.default.scripts['curriculum:implementation']).toBe('node scripts/generate-curriculum-implementation.mjs');

    for (const unit of [1, 2, 3]) {
      const packageJson = readJson<{
        schemaVersion: string;
        unit: number;
        generatedFrom: string;
        periods: Array<{
          periodId: string;
          dayType: string;
          cedTopic?: { id: string; title: string };
          competencyTarget?: { learningObjectiveFamily: string; essentialKnowledgeFamily: string };
          dailyPhases?: Record<string, string>;
          nonInstructionArtifact?: Record<string, string>;
        }>;
      }>(`implementation/class-period-packages/unit-${unit}.json`);

      expect(packageJson.schemaVersion).toBe('class-period-package.v1');
      expect(packageJson.unit).toBe(unit);
      expect(packageJson.generatedFrom).toBe(`curriculum/unit-${unit}-class-period-plan.md`);
      expect(packageJson.periods.length).toBeGreaterThan(15);
      expect(packageJson.periods[0].periodId).toBe(`u0${unit}-p01`);
      expect(packageJson.periods[0].dayType).toBe('instruction');
      expect(packageJson.periods[0].cedTopic?.id).toBe(`${unit}.1`);
      expect(packageJson.periods[0].competencyTarget?.learningObjectiveFamily).toBe(`${unit}.1.A`);
      expect(packageJson.periods[0].dailyPhases).toHaveProperty('warmUp');
      expect(JSON.stringify(packageJson.periods)).toMatch(/FRQ|AP-style|ap_task_model/i);
      expect(packageJson.periods.some((period) => period.nonInstructionArtifact)).toBe(true);
    }

    const unit4 = readJson<{ sourcePriority: string[]; periods: Array<{ cedTopic?: { examStatus: string } }> }>('implementation/class-period-packages/unit-4.json');
    expect(unit4.sourcePriority.join(' ')).not.toContain('passwater');
    expect(unit4.periods.filter(period => period.cedTopic).every(period => period.cedTopic?.examStatus === 'not-assessed-on-ap-exam')).toBe(true);
  });

  it('generates practice.v1 activity candidates and AP Precalc problem families', () => {
    const activityMap = readJson<{
      schemaVersion: string;
      generatedFrom: string[];
      activities: Array<{
        activityId: string;
        familyKey: string;
        cedTopicId: string;
        componentKey: string;
        mode: string;
        srsEligible: boolean;
      }>;
    }>('implementation/practice-v1/activity-map.json');

    expect(activityMap.schemaVersion).toBe('curriculum-activity-map.v1');
    expect(activityMap.generatedFrom).toContain('curriculum/source/college-board/ced-topic-index.json');
    expect(activityMap.activities).toHaveLength(44);
    expect(activityMap.activities[0]).toMatchObject({
      activityId: 'apc-1-1-independent-practice',
      familyKey: 'apc_1_1',
      cedTopicId: '1.1',
      componentKey: 'fill-in-the-blank',
      mode: 'practice',
      srsEligible: true,
    });

    const registry = read('practice/problem-family-registry.md');
    const courseMap = read('practice/course-plan-map.md');

    expect(registry).toContain('| `apc_1_1` | 1 | `1.1` | Change in Tandem |');
    expect(registry).toContain('| `apc_3_15` | 3 | `3.15` | Rates of Change in Polar Functions |');
    expect(courseMap).toContain('| `u01-p01` | `instruction` | `1.1` | `apc_1_1` |');
    expect(courseMap).toContain('| `3.15` | `apc_3_15` |');
  });

  it('generates an audit artifact that consumes exceptions and coverage counts', () => {
    const audit = readJson<{
      schemaVersion: string;
      sourceCoverage: Record<string, number>;
      packageCoverage: Record<string, number>;
      practiceCoverage: Record<string, number>;
      exceptionsConsumed: string[];
      checks: Array<{ id: string; status: string }>;
    }>('implementation/audit/latest.json');

    expect(audit.schemaVersion).toBe('precalculus-curriculum-audit.v1');
    expect(audit.sourceCoverage).toMatchObject({
      units: 4,
      topics: 58,
      passwaterBackedUnits: 3,
    });
    expect(audit.packageCoverage).toMatchObject({
      classPeriodPackageUnits: 4,
      unit4PackageDeferred: 0,
    });
    expect(audit.practiceCoverage).toMatchObject({
      activityCandidates: 44,
      problemFamilies: 44,
    });
    expect(audit.exceptionsConsumed).toContain('unit-4-passwater-source-missing');
    expect(audit.exceptionsConsumed).toContain('passwater-extraction-quality-limitations');
    expect(audit.checks.every((check) => check.status === 'pass')).toBe(true);
  });
});

it("maps every course day and keeps assessment ranges separate from single skills", () => {
  const lines = read("practice/course-plan-map.md").split("\n").filter(row => row.startsWith("| `u"));
  expect(lines).toHaveLength(176);
  for (let unit = 1; unit <= 4; unit++) {
    const { periods } = readJson<{
      periods: Array<{periodId: string; dayType: string; nonInstructionArtifact?: {cedScope?: string}}>;
    }>("implementation/class-period-packages/unit-" + unit + ".json");
    for (const day of periods) {
      const matches = lines.filter(row => row.includes("`" + day.periodId + "`"));
      expect(matches).toHaveLength(1);
      const scope = day.nonInstructionArtifact?.cedScope;
      if (scope) expect(matches[0]).toContain("`" + scope + "` | `teacher-review`");
    }
  }
});
