import data from "../../curriculum/skill-links.json";

/**
 * The one skill graph of IM1, IM2, IM3 and AP Precalculus.
 * The links are provisional. They come from two solvers and three audits, not from a teacher.
 */
export type Skill = {
  id: string;
  title: string;
  goal: string | null;
  lessons: string[];
  objectives: string[];
};
export type Prerequisite = {
  id: string;
  /** Members of one group are a choice of method. */ group?: string;
};

const skills = data.skills as Skill[];
const byId = new Map(skills.map((skill) => [skill.id, skill]));
const merged = data.merged as Record<string, string>;
const prerequisites = new Map<string, Prerequisite[]>();
for (const [source, target, group] of data.links as [number, number, string?][]) {
  const id = skills[target].id;
  const list = prerequisites.get(id) ?? [];
  list.push({ id: skills[source].id, ...(group && { group }) });
  prerequisites.set(id, list);
}

/** An old ID of a merged skill gives the skill that replaced it. */
export const currentSkillId = (id: string) => merged[id] ?? id;
export const getSkill = (id: string) => byId.get(currentSkillId(id));
export const prerequisitesOf = (id: string) => prerequisites.get(currentSkillId(id)) ?? [];

const courseNames = { im1: "im1", im2: "im2", im3: "im3", precalc: "ap-precalc" } as const;
export type CourseKey = keyof typeof courseNames;
/** The skills of one lesson, in graph order. Lesson numbers have the form "6.1". */
export const skillsOfLesson = (course: CourseKey, lesson: string) =>
  skills.filter((skill) => skill.lessons.includes(`${courseNames[course]} ${lesson}`));

export type Objective = { name: string; skills: Skill[]; lessons: string[] };
/** The objectives of the given lessons. The skills of an objective are its skills in this course. */
export function objectivesOf(course: CourseKey, lessons: readonly string[]): Objective[] {
  const found = new Map<string, Objective>();
  for (const lesson of lessons)
    for (const skill of skillsOfLesson(course, lesson))
      for (const name of skill.objectives) {
        const objective = found.get(name) ?? { name, skills: [], lessons: [] };
        if (!objective.skills.includes(skill)) objective.skills.push(skill);
        if (!objective.lessons.includes(lesson)) objective.lessons.push(lesson);
        found.set(name, objective);
      }
  return [...found.values()];
}
