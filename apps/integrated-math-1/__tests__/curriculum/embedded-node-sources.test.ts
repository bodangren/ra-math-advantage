import { knowledgeSpaceSchema } from '@math-platform/knowledge-space-core';
import { describe, expect, it } from 'vitest';
import canonical from '../../curriculum/skill-graph/nodes.json';
import draft from '../../curriculum/skill-graph/draft-nodes.json';
import course from '../../curriculum/skill-graph/edges.json';
import alignment from '../../curriculum/skill-graph/standard-edges.json';

const expected = [...draft.nodes, ...canonical.nodes.filter(node => node.kind === 'standard')];
const byId = (nodes: typeof expected) => Object.fromEntries(nodes.map(node => [node.id, node]));

describe('IM1 embedded node source contract', () => {
  it.each([['course', course], ['alignment', alignment]] as const)('%s uses the draft and standard sources without changing review status', (_name, graph) => {
    expect(byId(graph.nodes)).toEqual(byId(expected));
    expect(new Set(graph.nodes.map(node => node.id)).size).toBe(graph.nodes.length);
  });

  it.each([['course', course], ['alignment', alignment]] as const)('%s resolves every stored edge endpoint', (_name, graph) => {
    const ids = new Set(graph.nodes.map(node => node.id));
    const dangling = graph.edges.flatMap(edge => [edge.sourceId, edge.targetId].filter(id => !ids.has(id)));
    expect([...new Set(dangling)]).toEqual([]);
  });

  it('reports actual current node, edge, and alignment confidence counts', () => {
    expect(course.meta.totalNodes).toBe(course.nodes.length);
    expect(course.meta.totalEdges).toBe(course.edges.length);
    expect(alignment.metadata.alignmentStats.totalEdges).toBe(alignment.edges.length);
    expect(alignment.metadata.alignmentStats.highConfidence).toBe(alignment.edges.filter(edge => edge.confidence === 'high').length);
    expect(alignment.metadata.alignmentStats.mediumConfidence).toBe(alignment.edges.filter(edge => edge.confidence === 'medium').length);
    expect(alignment.metadata.alignmentStats.lowConfidence).toBe(alignment.edges.filter(edge => edge.confidence === 'low').length);
  });
});

it.each([['course', course], ['alignment', alignment]] as const)('%s can load all active nodes and relationships', (_, saved) => {
  const nodes = saved.nodes.filter(n => n.reviewStatus !== 'rejected');
  const retired = new Set(saved.nodes.filter(n => n.reviewStatus === 'rejected').map(n => n.id));
  const edges = saved.edges.filter(e => e.reviewStatus !== 'rejected' && !retired.has(e.sourceId) && !retired.has(e.targetId));
  const result = knowledgeSpaceSchema.safeParse({ nodes, edges });
  expect(result.success ? [] : result.error.issues.map(issue => issue.path)).toEqual([]);
});

it('cites the lesson using a skill, including work first taught in another lesson', () => {
  const reuse = course.edges.filter(e => e.type === 'contains' && e.sourceId === 'math.im1.lesson.9.5' && e.targetId.startsWith('math.im1.skill.9.2.construct-a-histogram'));
  expect(reuse).toMatchObject([{
    reviewStatus: 'draft',
    confidence: 'medium',
    sourceRefs: expect.arrayContaining([expect.objectContaining({
      source: expect.stringContaining('Int1_0905_practice.docx'),
    })]),
  }]);
});
