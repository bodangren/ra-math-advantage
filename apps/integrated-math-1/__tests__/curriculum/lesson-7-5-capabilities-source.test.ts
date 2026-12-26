import { isLessonRelationship } from "./lesson-relationships";
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import canonical from '../../curriculum/skill-graph/nodes.json';
import draft from '../../curriculum/skill-graph/draft-nodes.json';
import graph from '../../curriculum/skill-graph/edges.json';
import standards from '../../curriculum/skill-graph/standard-edges.json';
import catalog from '../../curriculum/skill-graph/blueprints.json';
import gaps from '../../curriculum/skill-graph/generator-gap-queue.json';
import matrix from '../../curriculum/skill-graph/im1-coverage-matrix.json';
import map from '../../curriculum/skill-graph/projection/practice-v1-activity-map.json';
import srs from '../../curriculum/skill-graph/projection/srs-input.json';

const lesson = 'math.im1.lesson.7.5';
const legacy = 'math.im1.skill.7.5.graph-systems-of-linear-inequalities-and-identify-the-overla';
const optimization = 'math.im1.skill.7.5.solve-real-world-optimization-problems-by-defining-variables';
const defs = [
 ['write-a-system-of-linear-inequalities-from-a-shaded-region','Write a system of linear inequalities from boundary lines and a shaded intersection',[]],
 ['check-an-ordered-pair-against-a-system-of-inequalities','Check whether an ordered pair satisfies every inequality in a system',[]],
 ['model-contextual-constraints-with-a-system-of-linear-inequalities','Define variables and model contextual constraints with a system of linear inequalities',['math.im1.example.7.5.019']],
 ['find-and-interpret-viable-solutions-to-a-contextual-system','Find and interpret points that satisfy a contextual system of inequalities',['math.im1.example.7.5.019']],
 ['classify-a-system-feasible-set-from-boundary-relationships','Classify the feasible set of a linear inequality system from its boundary relationships',[]],
 ['construct-a-system-of-linear-inequalities-with-no-solution','Construct a system of linear inequalities with an empty feasible set',[]],
 ['find-the-area-of-a-bounded-feasible-region','Find the area of a bounded feasible region for a system of inequalities',[]],
].map(([slug,title,refs])=>[`math.im1.skill.7.5.${slug}`,title,refs] as const);

describe('Lesson 7-5 graph source boundary',()=>{
 it('keeps canonical source groups and rejected duplicate identities',()=>{for(const doc of [canonical,draft,graph,standards]){expect(doc.nodes.find(x=>x.id==='math.im1.example.7.5.016')).toMatchObject({title:'Examples 1 and 2: Graph systems of linear inequalities',reviewStatus:'draft',independentPracticeReady:false});expect(doc.nodes.find(x=>x.id==='math.im1.example.7.5.019')).toMatchObject({title:'Example 3: Model, graph, and interpret contextual systems of inequalities',reviewStatus:'draft',independentPracticeReady:false});for(const id of ['math.im1.example.7.5.017','math.im1.example.7.5.018'])expect(doc.nodes.find(x=>x.id===id)).toMatchObject({reviewStatus:'rejected',independentPracticeReady:false,sourceRefs:[]});}});
 it('reuses legacy 7i and adds seven exact draft source-only atoms',()=>{expect(canonical.nodes.find(x=>x.id===legacy)).toMatchObject({title:'Graph a system of linear inequalities and show the common feasible region',reviewStatus:'draft',independentPracticeReady:false});expect(catalog.blueprints.find(x=>x.nodeId===legacy)).toEqual(expect.objectContaining({sourceNodeIds:['math.im1.example.7.5.016'],reviewStatus:'draft'}));expect(catalog.blueprints.find(x=>x.nodeId===legacy)).not.toHaveProperty('rendererKey');for(const [id,title,refs] of defs){for(const doc of [canonical,draft,graph,standards])expect(doc.nodes.find(x=>x.id===id)).toMatchObject({title,reviewStatus:'draft',independentPracticeReady:false});expect(catalog.blueprints.find(x=>x.nodeId===id)).toEqual({nodeId:id,sourceNodeIds:refs,alignmentNodeIds:[],reviewStatus:'draft',metadata:{course:'im1',module:'7',lesson:'5'}});}});
 it('adds eight capability containments without duplicate targets',()=>{const targets=[legacy,...defs.map(([id])=>id),'math.im1.skill.6.4.rewrite-and-solve-less-than-absolute-value-inequalities'];for(const id of targets)expect(graph.edges.filter(x=>x.type==='contains'&&x.sourceId===lesson&&x.targetId===id)).toHaveLength(1);
    for (const [id] of defs) {
      const related = graph.edges.filter((edge) =>
        isLessonRelationship(edge, id),
      );
      expect(related).toEqual([expect.objectContaining({ type: 'contains', sourceId: lesson, targetId: id })]);
    }
});
 it('rejects unsupported optimization and removes placeholders and sequence dependency',()=>{for(const doc of [canonical,draft,graph,standards])expect(doc.nodes.find(x=>x.id===optimization)).toMatchObject({reviewStatus:'rejected',independentPracticeReady:false,sourceRefs:[]});expect(catalog.blueprints.find(x=>x.nodeId===optimization)).toEqual(expect.objectContaining({sourceNodeIds:[],reviewStatus:'rejected'}));expect(gaps.queue.some(x=>x.nodeId===optimization)).toBe(false);expect(matrix.skills.some(x=>x.skillId===optimization)).toBe(false);expect(map.activities.filter(x=>x.nodeId===optimization||x.nodeId===legacy||['math.im1.example.7.5.017','math.im1.example.7.5.018'].includes(x.nodeId))).toEqual([]);expect(graph.edges.some(x=>x.id==='math.im1.edge.1264')).toBe(false);const target='math.im1.skill.8.1.identify-exponential-behavior-from-data-using-common-ratios';expect(srs.srsInputs.find(x=>x.nodeId===target)?.prerequisites).not.toContain(optimization);expect(map.srsInputs.find(x=>x.nodeId===target)?.prerequisites).not.toContain(optimization);});
 it('preserves unrelated legacy 6k and keeps selected planning rows inactive',()=>{const sixK='math.im1.skill.6.5.write-systems-of-inequalities-that-correspond-to-a-given-gra';expect(canonical.nodes.find(x=>x.id===sixK)).toMatchObject({reviewStatus:'draft',independentPracticeReady:false});expect(map.srsInputs.filter(x=>[legacy,...defs.map(([id])=>id)].includes(x.nodeId)&&x.generatorReady===false)).toHaveLength(8);expect(gaps.queue.filter(x=>[legacy,...defs.map(([id])=>id)].includes(x.nodeId))).toHaveLength(8);expect(matrix.skills.filter(x=>[legacy,...defs.map(([id])=>id)].includes(x.skillId))).toHaveLength(8);});
 it('keeps derived counts and audit text exact',()=>{expect(gaps.meta.totalSkills).toBe(gaps.queue.length);expect(matrix.totalSkills).toBe(matrix.skills.length);expect(matrix.counts.gap).toBe(gaps.queue.length);expect(canonical.nodes.filter(x=>x.kind==='skill')).toHaveLength(500);expect(matrix.totalSkills).toBe(499);expect(matrix.counts.gap).toBe(493);expect(canonical.nodes.filter(x=>x.kind==='skill'&&x.reviewStatus==='approved')).toHaveLength(108);expect(graph.meta.totalNodes).toBe(graph.nodes.length);expect(graph.meta.totalEdges).toBe(graph.edges.length);const audit=readFileSync(resolve(import.meta.dirname,'../../../../measure/skill-graph-im1-rollout-audit.md'),'utf8');expect(audit).toContain(`**Current inventory**: ${canonical.nodes.length} canonical nodes. The edge artifact contains ${graph.nodes.length} embedded nodes and ${graph.edges.length.toLocaleString('en-US')} edges.`);expect(audit).toContain(`Skills with a blueprint row: ${catalog.blueprints.length}.`);});
});
