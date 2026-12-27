import {readFileSync} from "node:fs";
import {it,expect} from "vitest";

const read=(file:string)=>readFileSync("curriculum/precalc/"+file,"utf8");
const plan=read("unit-4-class-period-plan.md").split("\n");
const {periods}=JSON.parse(read("implementation/class-period-packages/unit-4.json"));

it.each([
 [7,"4.4.A","segment"],
 [18,"4.8.A","magnitude"],
 [19,"4.8.C","unit vector"],
 [20,"4.9.A","motion"],
 [22,"4.8.D","angle between"],
 [24,"4.10.A","product"],
 [25,"4.11.B","columns"],
 [26,"4.11.A","inverse"],
 [28,"4.12.A","area"],
 [29,"4.13.A","matrix"],
 [30,"4.13.C","inverse"],
 [32,"4.14.A","transition matrix"],
 [33,"4.14.B","previous"],
] as const)("teaches and checks the main operation in period %i", (day, objective,term)=>{
 const row=periods[day-1];
 const topic=read("topics/unit-4-topic-"+row.cedTopic.id+".md");
 expect(topic).toContain(objective);
 expect(topic).not.toContain("locally unsourced");
 expect(plan.find(line=>line.startsWith("| "+day+" |"))).toContain(objective);
 expect(row.competencyTarget.learningObjectiveFamily).toBe(objective);
 expect(row.competencyTarget.essentialKnowledgeFamily).toBe(objective+".*");
 expect(row.cedTopic.examStatus).toBe("not-assessed-on-ap-exam");
 const tasks=row.dailyPhases;
 expect((tasks.independentPractice+" "+tasks.exitEvidence).toLowerCase()).toContain(term);
});

it("keeps both phases of a transition model in the two lessons and on the test",()=>{
 const [build,predict,test]=periods.slice(-3);
 expect(build.dailyPhases.independentPractice).toMatch(/bike/i);
 expect(predict.dailyPhases.independentPractice).toMatch(/singular/i);
 expect(predict.dailyPhases.exitEvidence).toMatch(/previous/i);
 expect(test.nonInstructionArtifact.evidence).toContain("transition");
 expect(test.nonInstructionArtifact.evidence).toContain("previous");
 const topic=read("topics/unit-4-topic-4.14.md");
 for (const code of ["4.14.A.1","4.14.B.1","4.14.B.2","4.14.B.3"])expect(topic).toContain(code);
});

it("supplies the data and checks the matrix examples in the class plan", () => {
  expect(periods[19].dailyPhases.independentPractice).toContain("meters");
  const products = periods[23].dailyPhases.scaffoldedExamples;
  expect(products).toContain("AB = [[19, 3], [3, −1]]");
  expect(products).toContain("BA = [[4, 12], [7, 14]]");
  expect(periods[25].dailyPhases.guidedPractice.match(/\[\[/g)).toHaveLength(4);
  const area = periods[26].dailyPhases.scaffoldedExamples;
  expect(area).toContain("−6");
  expect(area).toContain("30 square units");
  for (const statement of [
    plan.find((line) => line.startsWith("| 34 |")),
    periods[33].nonInstructionArtifact.evidence,
  ]) {
    expect(statement).toContain("steady state");
    expect(statement).toContain("inverse fails");
  }
});

it("distinguishes distance from the origin, displacement and speed", () => {
  const source = read("modules/unit-04-parameters-vectors-matrices/lesson-4-9/lesson.md");
  expect(source).toContain("\\sqrt{205}");
  expect(source).toContain("\\sqrt{10}");
  const camera = source.split("A camera starts")[1];
  expect(camera).toContain("distance from the origin");
  expect(camera).toContain("speed");
  expect(periods[20].dailyPhases.warmUp).toContain("displacement");
  expect(periods[20].dailyPhases.warmUp).not.toContain("How far");
  expect(Math.hypot(3, -4)).toBe(5);
  expect(Math.hypot(2, -3)).toBeCloseTo(Math.sqrt(13));
});

it("transforms all vertices in a single matrix product", () => {
  const source = read("modules/unit-04-parameters-vectors-matrices/lesson-4-12/lesson.md");
  expect(source).toContain("1 & 3 & 2 \\\\ 2 & 1 & 4");
  expect(source).toContain("1 & 3 & 2 \\\\ -2 & -1 & -4");
  expect(source.split("## Independent Practice")[1]).toContain("one matrix product");
  expect(periods[26].dailyPhases.scaffoldedExamples).toContain("[[1, 3, 2], [−2, −1, −4]]");
});

it("estimates a secant slope on the branch through the specified point", () => {
  expect(periods[10].dailyPhases.topicIntroduction).toContain("same branch");
  expect(periods[10].dailyPhases.independentPractice).toMatch(/√5,1.*positive.*2\.5/);
});

it("requires distinct scalar, vector and angle results", () => {
  const operations = periods[17].dailyPhases.independentPractice;
  expect(operations).toMatch(/4\.8\.B.*sum.*dot product.*scalar multiple/);
  expect(periods[21].dailyPhases.independentPractice).toMatch(/4\.8\.B.*dot product.*angle/);
});

it("asks for actual matrix products and output vectors before area comparisons", () => {
  expect(periods[22].dailyPhases.independentPractice).toMatch(/\[1, 2\].*\[\[4, 5\], \[6, 7\]\]/);
  expect(periods[27].dailyPhases.independentPractice).toMatch(/images.*\(1, 0\).*\(0, 1\).*area/);
});

it("separates composition from inversion and a transition matrix from its predictions", () => {
  expect(periods[29].dailyPhases.independentPractice).toMatch(/4\.13\.B.*composite matrix.*inverse/);
  expect(periods[31].dailyPhases.independentPractice).toMatch(/4\.14\.B.*three days/);
});
