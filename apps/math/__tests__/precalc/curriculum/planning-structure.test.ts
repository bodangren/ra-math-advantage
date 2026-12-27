import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const appRoot = process.cwd();
const curriculumRoot = path.join(appRoot, 'curriculum/precalc');

function read(relativePath: string): string {
  return fs.readFileSync(path.join(curriculumRoot, relativePath), 'utf8');
}

function files(directory: string): string[] {
  return fs.readdirSync(path.join(curriculumRoot, directory)).sort();
}

function tableRows(content: string, header: string): string[][] {
  const lines = content.split('\n');
  const headerIndex = lines.findIndex((line) => line.trim() === header);
  expect(headerIndex, `Missing table header ${header}`).toBeGreaterThanOrEqual(0);

  const rows: string[][] = [];
  let inTable = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === header) { inTable = true; continue; }
    if (!inTable) continue;
    if (!trimmed.startsWith('|')) { inTable = false; continue; }
    if (/^\|[- :|]+$/.test(trimmed)) continue;
    rows.push(trimmed.split('|').slice(1, -1).map(cell => cell.trim()));
  }
  return rows;
}

describe('AP Precalculus planning structure artifacts', () => {
  it('creates unit summaries and topic source files from the CED topic index', async () => {
    const pkg = await import('../../../../pre-calculus/package.json');
    expect(pkg.default.scripts['curriculum:plan']).toBe('node scripts/generate-curriculum-planning.mjs');

    const unitFiles = files('units').filter((file) => /^unit-\d+\.md$/.test(file));
    const topicFiles = files('topics').filter((file) => /^unit-\d+-topic-\d+\.\d+\.md$/.test(file));

    expect(unitFiles).toEqual(['unit-1.md', 'unit-2.md', 'unit-3.md', 'unit-4.md']);
    expect(topicFiles).toHaveLength(58);
    expect(read('units/unit-1.md')).toContain('## CED Competency Role');
    expect(read('units/unit-1.md')).toContain('Passwater source: `source/passwater/unit-1.md`');
    expect(read('units/unit-4.md')).toContain('Local Passwater source: not available');
    expect(read('topics/unit-1-topic-1.1.md')).toContain('# Topic 1.1: Change in Tandem');
    expect(read('topics/unit-1-topic-1.1.md')).toContain(
      'Learning Objective (LO) 1.1.A: Describe how the input and output values of a function vary together by comparing function values.',
    );
    expect(read('topics/unit-1-topic-1.1.md')).toContain(
      'LO 1.1.B: Construct a graph representing two quantities that vary with respect to each other in a contextual scenario.',
    );
    expect(read('topics/unit-1-topic-1.1.md')).toContain(
      'Original instructional source: `APPC  Unit 1 Passwater.pdf`, notes on PDF pages 3 through 8 and Worksheet A on pages 9 through 12.',
    );
    expect(read('topics/unit-4-topic-4.14.md')).toContain('AP Exam status: `not-assessed-on-ap-exam`');
  });

  it('creates class-period plans for Passwater source-backed units only', () => {
    for (const unit of [1, 2, 3]) {
      const content = read(`unit-${unit}-class-period-plan.md`);
      const rows = tableRows(
        content,
        '| Period | Day Type | CED Topic | Passwater Source | Competency Target | Instructional Evidence | Independent Practice Shape | Notes |',
      );

      expect(content).toContain(`# Unit ${unit} Class-Period Plan`);
      expect(content).toContain('## Planning Source Hierarchy');
      expect(content).toContain('## Period-by-Period Plan');
      expect(rows.length).toBeGreaterThan(15);
      expect(rows[0][1]).toBe('`instruction`');
      expect(rows[0][2].replaceAll("`", "")).toMatch(new RegExp(`^${unit}\\.1(?: |$)`));
      expect(content).toMatch(/FRQ|AP-style|ap_task_model/i);
      expect(content).toMatch(/review/i);
      expect(rows.some((row) => row[1] === '`test`')).toBe(true);
    }

    expect(read('unit-4-class-period-plan.md')).toMatch(/not assessed|not-assessed|not on the AP Exam/i);
  });
});
