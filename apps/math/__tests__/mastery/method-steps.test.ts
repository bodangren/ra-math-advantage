// @vitest-environment node
/** A graphing calculator gives the final values. These questions also ask for a step of the method. */
import { expect, it } from "vitest";
import graph from "@/curriculum/skill-links.json";
import { isInLessons } from "@/lib/mastery/questions";
import { question } from "@/lib/practice/skill-questions";
import { FORMS } from "@/lib/practice/skill-questions/types";

const forms = (title: string) => {
  const { id } = graph.skills.find((skill) => skill.title === title)!;
  return Array.from({ length: FORMS }, (_, form) => form)
    .filter((form) => !isInLessons(id, form))
    .map((form) => ({ form, ...question(id, form)! }));
};

it.each([
  [
    "Apply completing the square to real-world problems involving projectile motion and optimization",
    /completes the square/i,
  ],
  ["Use completing the square to find the vertex and axis", /completes the square/i],
  [
    "Solve real-world problems modeled by quadratic equations, including business, physics, and geometry contexts",
    /discriminant|b² − 4ac/i,
  ],
  ["Use the Quadratic Formula in a model and select the valid root", /b² − 4ac/i],
  ["Evaluate angle sums and differences", /Expansion|identity/i],
  ["Solve trigonometric equations with Pythagorean identities", /^A \|/i],
  ["Solve trigonometric equations with the cosine double-angle identities", /^A \|/i],
  ["Solve trigonometric equations with the sine double-angle identity", /^A \|/i],
  ["Factor a rational function to find the features of its graph", /Factored form/i],
  ["Model with a quadratic equation and solve it by factoring", /p \| q/i],
  ["Solve quadratic equations with special factoring patterns", /factored form/i],
  ["Evaluate functions by using synthetic substitution", /bottom row/i],
  ["Model values outside centered ranges with absolute value inequalities", /Solution set/i],
  ["Model centered within-tolerance ranges with absolute value inequalities", /Solution set/i],
  ["Solve multi-step equations with the Distributive Property", /P.*Q/i],
])("asks for the method in each form of: %s", (title, step) => {
  for (const { form, fields } of forms(title))
    expect(fields.map(([label]) => label).join(" | "), `form ${form}`).toMatch(step);
});

it.each([
  ["Solve linear and quadratic equations by graphing"],
  ["Solve a system by graphing two lines"],
  ["Find the zero of a linear function from its graph and explain it"],
])("shows a graph without its rule in each form of: %s", (title) => {
  for (const { form, prompt, chart } of forms(title)) {
    expect(chart, `form ${form}`).toBeDefined();
    expect(prompt, `form ${form}`).not.toMatch(/(y|[fgF]\([a-z]\)) = [−\d(/)]*[a-z]\b(?!\()/);
  }
});
