import { describe, expect, it } from 'vitest';
import { getNodesMissingRequiredAlignments, knowledgeSpaceSchema } from '@math-platform/knowledge-space-core';
import { knowledgeBlueprintSchema, projectActivityMap, projectSrsInputs, projectTeacherEvidence } from '@math-platform/knowledge-space-practice';
import { projectIM1VerbalToNumerical } from '@math-platform/math-content/knowledge-space';
import blueprints from '../../curriculum/skill-graph/blueprints.json';
import draftNodes from '../../curriculum/skill-graph/draft-nodes.json';
import graph from '../../curriculum/skill-graph/edges.json';
import nodes from '../../curriculum/skill-graph/nodes.json';
import saved from '../../curriculum/skill-graph/projection/practice-v1-activity-map.json';
import srs from '../../curriculum/skill-graph/projection/srs-input.json';
import teacher from '../../curriculum/skill-graph/projection/teacher-evidence-map.json';
import standardGraph from '../../curriculum/skill-graph/standard-edges.json';

const nodeId = 'math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express';
const modes = ['worked_example', 'guided_practice', 'independent_practice'] as const;
const seeds = [1101, 1110, 1103] as const;
const blueprint = blueprints.blueprints.find(row => row.nodeId === nodeId)!;

describe('IM1 translation catalog and runtime agreement', () => {
  it('assesses the expression instead of its numeric value', () => {
    const parsed = knowledgeBlueprintSchema.parse(blueprint);
    expect(Object.keys(parsed.workedExampleSpec!.target)).toEqual(['expression']);
    expect(parsed.independentPracticeSpec!.answerSchema).toEqual({ expression: 'string' });
    expect(parsed.independentPracticeSpec!.gradingRules).toEqual([
      { partId: 'expression', ruleType: 'custom', maxScore: 1 },
    ]);
    expect(parsed.reviewStatus).toBe('draft');
  });

  it('projects all three exact-node modes with the same public props as the seed adapter', () => {
    const parsed = knowledgeBlueprintSchema.parse(blueprint);
    const node = nodes.nodes.find(row => row.id === nodeId)!;
    const rows = projectActivityMap([node as Parameters<typeof projectActivityMap>[0][number]], graph.edges as Parameters<typeof projectActivityMap>[1], [parsed]);
    expect(rows.map(row => row.mode)).toEqual([...modes]);
    for (const [index, mode] of modes.entries()) {
      const id = `${nodeId}.${mode}`;
      const expected = projectIM1VerbalToNumerical({ nodeId, seed: seeds[index], difficulty: 1 }, mode, id);
      const row = rows.find(row => row.mode === mode)!;
      expect(row.alignmentNodeIds).toEqual([]);
      expect(row.rendererKey).toBe(expected.componentKey);
      expect(row.props).toEqual(expected.props);
      expect(row.srsEligible).toBe(false);
      const persisted = saved.activities.find(row => row.stableActivityId === id)!;
      expect(persisted.props).toEqual(expected.props);
      expect(persisted.rendererKey).toBe(expected.componentKey);
      expect(persisted.sourceNodeIds).toEqual(parsed.sourceNodeIds);
      expect(persisted.srsEligible).toBe(false);
    }
    expect(parsed.guidedPracticeSpec!.rendererProps).toMatchObject({
      template: expect.stringContaining('the sum of 9 and 11, divided by 10'),
      blanks: [{ correctAnswer: '(9 + 11) / 10' }],
    });
  });

  it('keeps the selected node draft, inactive, and free of unsupported direct alignments', () => {
    const copies = [nodes.nodes, draftNodes.nodes, graph.nodes, standardGraph.nodes]
      .map(rows => rows.find(row => row.id === nodeId));
    expect(copies[0]).toBeDefined();
    for (const copy of copies) {
      expect(copy).toEqual(copies[0]);
      expect(copy?.reviewStatus).toBe('draft');
    }

    expect(blueprint.alignmentNodeIds).toEqual([]);
    const currentNodes = nodes.nodes as Parameters<typeof projectActivityMap>[0];
    const currentEdges = graph.edges as Parameters<typeof projectActivityMap>[1];
    expect(projectSrsInputs(currentNodes, currentEdges, [knowledgeBlueprintSchema.parse(blueprint)]).find(row => row.nodeId === nodeId)?.standards).toEqual([]);
    expect(projectTeacherEvidence(currentNodes, currentEdges).skills.find(row => row.nodeId === nodeId)?.standardsCovered).toEqual([]);
    const selectedActivities = saved.activities.filter(row => row.nodeId === nodeId);
    expect(selectedActivities).toHaveLength(3);
    expect(selectedActivities.every(row => row.alignmentNodeIds.length === 0)).toBe(true);
    expect(selectedActivities.every(row => !row.srsEligible)).toBe(true);

    const srsRow = srs.srsInputs.find(row => row.nodeId === nodeId)!;
    expect(srsRow).toMatchObject({
      standards: [],
      rendererKey: 'fill-in-the-blank',
      generatorKey: '1-1-verbal-to-numerical',
      generatorReady: false,
    });
    const teacherRow = teacher.skills.find(row => row.nodeId === nodeId)!;
    expect(teacherRow).toMatchObject({
      standardsCovered: [],
      independentPracticeReady: false,
    });
    for (const standardId of [
      'math.standard.ccss.6-ee-a-1',
      'math.standard.ccss.6-ee-a-2',
    ]) {
      const standard = teacher.standards.find(row => row.standardId === standardId)!;
      expect(standard.nodeIds).not.toContain(nodeId);
    }

    const alignmentIds = [
      'math.alignment.im1-skill-1-1-translate-verbal-descriptions-into-correct-numerical-express-to-ccss-6-ee-a-1',
      'math.alignment.im1-skill-1-1-translate-verbal-descriptions-into-correct-numerical-express-to-ccss-6-ee-a-2',
    ];
    for (const data of [graph, standardGraph]) {
      const selectedEdges = data.edges.filter(edge => alignmentIds.includes(edge.id));
      expect(selectedEdges.map(edge => edge.id).sort()).toEqual([...alignmentIds].sort());
      expect(selectedEdges.every(edge => edge.reviewStatus === 'rejected')).toBe(true);
      expect(selectedEdges.every(edge => edge.rationale.toLowerCase().includes('not assess'))).toBe(true);
      expect(selectedEdges.every(edge => edge.rationale.includes('translation tasks'))).toBe(true);
      expect(selectedEdges.every(edge => !edge.rationale.includes('source examples'))).toBe(true);
    }
  });
});

it('limits IM1 alignment exceptions to the reviewed tasks and gives no standard credit', () => {
  const rejected = {
    'math.im1.skill.10.1.understand-the-structure-of-an-axiomatic-system-and-distingu': ['g-co-a-1'],
    'math.im1.skill.10.1.differentiate-between-synthetic-geometry-and-analytic-geomet': ['g-co-a-1'],
    'math.im1.skill.11.7.distinguish-between-accuracy-and-precision-in-measurement-co': ['g-mg-a-2', 'g-mg-a-3'],
    'math.im1.skill.11.8.count-the-number-of-significant-digits-in-a-given-measuremen': ['g-mg-a-2', 'g-mg-a-3'],
    'math.im1.skill.12.1.determine-whether-a-given-conjecture-is-true-or-false': ['g-co-a-1'],
    'math.im1.skill.12.2.determine-the-truth-value-of-compound-statements-formed-by-c': ['g-co-a-3'],
    'math.im1.skill.12.2.identify-the-hypothesis-and-conclusion-of-a-conditional-stat': ['g-co-a-3'],
    'math.im1.skill.12.3.distinguish-between-inductive-and-deductive-reasoning-in-giv': ['g-co-a-2'],
    'math.im1.skill.12.3.apply-the-law-of-detachment-and-the-law-of-syllogism-to-draw': ['g-co-a-2'],
    'math.im1.skill.13.5.determine-whether-a-regular-polygon-will-tessellate-the-plan': ['8-g-a-4', 'g-co-b-6'],
    'math.im1.skill.13.5.determine-whether-a-tessellation-can-be-created-from-a-given': ['8-g-a-4', 'g-co-b-6'],
  };
  const ids = [
    nodeId,
    ...Object.keys(rejected),
    'math.im1.skill.10.1.author-axioms-from-observed-categorical-data',
    'math.im1.skill.10.1.construct-a-model-that-satisfies-stated-incidence-constraints',
    'math.im1.skill.10.1.derive-a-supported-conclusion-from-stated-axioms-and-facts',
    'math.im1.skill.10.1.evaluate-whether-a-supplied-candidate-model-satisfies-every-stated-axiom',
    'math.im1.skill.10.1.evaluate-whether-stated-conclusions-follow-from-axioms-and-diagnose-an-invalid-inference',
    'math.im1.skill.10.2.determine-the-maximum-number-of-distinct-lines-or-planes-formed-by-point-subsets',
    'math.im1.skill.10.3.classify-and-justify-a-part-whole-segment-inequality-from-betweenness',
    'math.im1.skill.10.4.determine-and-justify-segment-congruence-from-rectangle-side-lengths-and-midpoints',
  ];
  for (const [id, codes] of Object.entries(rejected)) {
    const slug = id.replace(/^math\./, '').replaceAll('.', '-');
    const expectedIds = codes.map(code => `math.alignment.${slug}-to-ccss-${code}`).sort();
    for (const data of [graph, standardGraph]) {
      const links = data.edges.filter(edge => edge.sourceId === id && edge.type === 'aligned_to_standard');
      expect(links.map(edge => edge.id).sort()).toEqual(expectedIds);
      for (const link of links) {
        expect(link.reviewStatus).toBe('rejected');
        expect(nodes.nodes.find(row => row.id === id)).toMatchObject({
          exceptions: [{ type: 'alignment', reason: link.rationale }],
        });
      }
    }
    expect(blueprints.blueprints.find(row => row.nodeId === id)?.alignmentNodeIds).toEqual([]);
    for (const activity of saved.activities.filter(row => row.nodeId === id)) {
      expect(activity.alignmentNodeIds).toEqual([]);
      expect(activity.srsEligible).toBe(false);
    }
    for (const records of [srs.srsInputs, saved.srsInputs]) {
      expect(records.find(row => row.nodeId === id)?.standards).toEqual([]);
    }
    for (const report of [teacher, saved.teacherEvidence]) {
      expect(report.skills.find(row => row.nodeId === id)?.standardsCovered).toEqual([]);
      expect(report.standards.some(row => row.nodeIds.includes(id))).toBe(false);
    }
  }
  const documented = standardGraph.nodes.filter(row =>
    'exceptions' in row && row.exceptions?.some(item => item.type === 'alignment'),
  );
  expect(standardGraph.metadata.alignmentStats.exceptions).toBe(documented.length);
  const reviewed = nodes.nodes.filter(row => ids.includes(row.id));
  for (const catalog of [nodes, draftNodes, graph, standardGraph]) {
    const exceptions = catalog.nodes.filter(row => ids.includes(row.id) && 'exceptions' in row);
    expect(exceptions.map(row => row.id).sort()).toEqual([...ids].sort());
    for (const row of exceptions) {
      const canonical = reviewed.find(item => item.id === row.id)!;
      const reviewStatus = catalog === nodes && Object.hasOwn(rejected, row.id) ? 'approved' : 'draft';
      expect(row).toEqual({ ...canonical, reviewStatus });
    }
  }
  const skills = knowledgeSpaceSchema.parse({ nodes: reviewed, edges: [] });
  expect(getNodesMissingRequiredAlignments(skills)).toEqual([]);
  const evidence = projectTeacherEvidence(skills.nodes, graph.edges as Parameters<typeof projectTeacherEvidence>[1]);
  for (const skill of skills.nodes) {
    expect(skill.reviewStatus).toBe(Object.hasOwn(rejected, skill.id) ? 'approved' : 'draft');
    expect(skill.exceptions).toEqual([{ type: 'alignment', reason: expect.stringMatching(/\S/) }]);
    expect(evidence.skills.find(row => row.nodeId === skill.id)).toMatchObject({
      standardsCovered: [],
      independentPracticeReady: false,
    });
  }
});
