import data from "../../curriculum/skill-links.json";

/**
 * The one skill graph of IM1, IM2, IM3 and AP Precalculus.
 * The links are provisional. They come from two solvers and three audits, not from a teacher.
 */
export type Skill = {
  id: string;
  title: string;
  /** For students who need this skill in a course without a lesson on it. */
  workedExample?: string;
  goal: string | null;
  lessons: string[];
  /** Each objective that the questions of this skill help to prove, with its lesson. */
  objectives: [name: string, lesson: string][];
  /** The reason why this skill deliberately has no prerequisite. */
  root?: string;
};
export type Prerequisite = {
  id: string;
  /** Members of one group are a choice of method. */ group?: string;
};

const skills = data.skills as unknown as Skill[];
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
export const provisionalLinks = data.status === "provisional";
export const prerequisitesOf = (id: string) => prerequisites.get(currentSkillId(id)) ?? [];

export const courseNames = { im1: "im1", im2: "im2", im3: "im3", precalc: "ap-precalc" } as const;
export type CourseKey = keyof typeof courseNames;
/** The skills of one lesson, in graph order. Lesson numbers have the form "6.1". */
export const skillsOfLesson = (course: CourseKey, lesson: string) =>
  skills.filter((skill) => skill.lessons.includes(`${courseNames[course]} ${lesson}`));

const order = Object.keys(courseNames);
/** The position of a lesson in its course. Lesson 6.10 comes after Lesson 6.9. */
const place = (lesson: string) => {
  const [unit, number] = lesson.split(".").map(Number);
  return unit * 100 + number;
};
/** A class can review the skills of earlier courses, and of its own course up to its last lesson. */
export function isTaughtBy(course: CourseKey, lessons: readonly string[], id: string) {
  const last = Math.max(0, ...lessons.map(place));
  return !!getSkill(id)?.lessons.some((entry) => {
    const [name, lesson] = entry.split(" ");
    const distance =
      order.findIndex((key) => courseNames[key as CourseKey] === name) - order.indexOf(course);
    return distance < 0 || (distance === 0 && place(lesson) <= last);
  });
}

export type Objective = { name: string; skills: Skill[]; lessons: string[] };
/**
 * Every objective of a course. The required skills come from the whole course.
 * Thus a new assignment cannot change what an objective means.
 */
export function objectivesOf(course: CourseKey): Objective[] {
  const found = new Map<string, Objective>();
  for (const skill of skills)
    for (const [name, place] of skill.objectives) {
      const [owner, lesson] = place.split(" ");
      if (owner !== courseNames[course]) continue;
      const objective = found.get(name) ?? { name, skills: [], lessons: [] };
      if (!objective.skills.includes(skill)) objective.skills.push(skill);
      if (!objective.lessons.includes(lesson)) objective.lessons.push(lesson);
      found.set(name, objective);
    }
  for (const objective of found.values()) objective.lessons.sort((a, b) => place(a) - place(b));
  // The goals of IM3 and AP Precalculus start with a code, for example "6b" or "2.13.A".
  const code = ({ name }: Objective) => /^\d\S*/.exec(name)?.[0] ?? "";
  return [...found.values()].sort(
    (a, b) => place(a.lessons[0]) - place(b.lessons[0]) || code(a).localeCompare(code(b)),
  );
}
