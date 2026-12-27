import { fireEvent, render, screen } from "@testing-library/react";
import { expect, describe, it, vi } from "vitest";
import { GraphingExplorerActivity } from "@/components/activities/graphing/GraphingExplorerActivity";
import { PhaseRenderer, type ActivitySection } from "@/components/lesson/PhaseRenderer";

describe("Lesson 1.1 opening task", () => {
  const section: ActivitySection = {
    id: "explore",
    sequenceOrder: 1,
    sectionType: "activity",
    content: {
      activityId: "opening",
      componentKey: "graphing-explorer",
      activityProps: { variant: "plot_from_equation", equation: "y = x^2" },
    },
  };
  const phase = {
    lessonId: "module-1-lesson-1",
    phaseType: "explore" as const,
    phaseNumber: 1,
    sections: [section],
  };

  it("asks students to compare the parabola before they move a, without scoring the slider", async () => {
    const submit = vi.fn();
    const complete = vi.fn();
    const { container } = render(
      <PhaseRenderer {...phase} onActivitySubmit={submit} onActivityComplete={complete} />,
    );
    const slider = await screen.findByRole("slider", { name: "Coefficient a" });
    const instruction = screen.getByText(/Move slider a from 1 to 2 with b and c at 0/);
    expect(instruction).toHaveTextContent(
      "At y = 4, do the two sides of the parabola move closer together or farther apart?",
    );
    expect(
      instruction.compareDocumentPosition(slider) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(slider).toHaveValue("1");
    const path = () => container.querySelector(".function-curve")?.getAttribute("d");
    const initial = path();
    expect(initial).toBeTruthy();
    fireEvent.change(slider, { target: { value: "2" } });
    expect(path()).not.toEqual(initial);
    expect(submit).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
  });

  it.each([
    ["module-2-lesson-5", { equation: "y = x^2" }],
    ["module-4-lesson-2", section.content.activityProps],
    [phase.lessonId, { equation: "y = x^2", linearEquation: "y = x + 2", variant: "graph_system" }],
    [phase.lessonId, { equation: "y = x^3", variant: "plot_from_equation" }],
  ] as const)("does not label a different exploration %s %j", async (lessonId, activityProps) => {
    render(
      <PhaseRenderer
        {...phase}
        lessonId={lessonId}
        sections={[{ ...section, content: { ...section.content, activityProps } }]}
      />,
    );
    expect(await screen.findByText("Parameter Controls")).toBeVisible();
    expect(screen.queryByText(/Move slider a/)).toBeNull();
  });
});

function explore(equation: string, linearEquation?: string) {
  const submit = vi.fn();
  const { container } = render(
    <GraphingExplorerActivity
      activityId="example"
      mode="explore"
      equation={equation}
      linearEquation={linearEquation}
      onSubmit={submit}
    />,
  );
  const values = () => screen.getByRole("status", { name: "Graph values" }).textContent;
  const curves = () =>
    Array.from(container.querySelectorAll(".function-curve"), (path) => path.getAttribute("d"));
  function move(name: string, x: number) {
    fireEvent.change(screen.getByRole("slider", { name }), { target: { value: String(x) } });
    expect(submit).not.toHaveBeenCalled();
    return values();
  }
  return { values, curves, move };
}

describe("IM3 opening graphs", () => {
  it.each([
    ["x^3", 2, 8],
    ["x^4 - 2x^3 - x^2 + 1", 2, -3],
    ["(x+2)(x-1)(x+3)", 2, 20],
    ["x^2 - 4", 2, 0],
    ["x^3 - 4x", 1, -3],
    ["x^2 - 5x + 6", 2, 0],
    ["sqrt(x)", 4, 2],
    ["1/x", 2, 0.5],
    ["e^x", 1, 2.7183],
    ["e^{0.1x}", 2, 1.2214],
    ["log(x)", 1, 0],
    ["ln(x)", 2, 0.6931],
    ["kx", 2, 4],
    ["b^x", 3, 8],
    ["log_b(x)", 4, 2],
    ["a * b^x", 2, 0.5],
  ] as const)(
    "plots the lesson equation %s and reports the corresponding value",
    (rule, input, expected) => {
      const { curves, move } = explore("y = " + rule);
      expect(move("Input x", input)).toContain("y = " + expected);
      expect(curves()).toHaveLength(1);
      expect(curves()[0]).toMatch(/^M .*L /);
    },
  );
  it.each([
    ["1/x", 0],
    ["sqrt(x)", -1],
    ["ln(x)", 0],
    ["log_b(x)", -3],
  ] as const)("reports an excluded input for %s", (rule, x) => {
    expect(explore("y = " + rule).move("Input x", x)).toContain("undefined");
  });
  it("changes the logarithm base and its graph together", () => {
    const { curves, move } = explore("y = log_b(x)");
    const first = curves();
    expect(move("Input x", 4)).toContain("y = 2");
    expect(move("Base b", 4)).toContain("y = 1");
    expect(curves()).not.toEqual(first);
  });
  it("shows both members of the system and allows the line to move", () => {
    const { curves, move } = explore("y = x^2", "y = x + 2");
    expect(curves()).toHaveLength(2);
    expect(move("Input x", 2)).toContain("y = 4");
    const original = curves();
    expect(move("Line intercept", -1)).toContain("y = 1");
    expect(curves()[0]).toEqual(original[0]);
    expect(curves()[1]).not.toEqual(original[1]);
  });
  it("gives concrete functions to add", () => {
    const { curves, move } = explore("y = f(x) + g(x)");
    expect(curves()).toHaveLength(3);
    expect(move("Input x", 2)).toContain("y = 6");
    expect(move("Slope of g", -2)).toContain("y = -2");
  });
  it("shows the sequence as terms at positive integer positions", () => {
    const { curves, move } = explore("y = a * r^(x-1)");
    expect(screen.getByRole("slider", { name: "Term number" })).toHaveAttribute("min", "1");
    expect(curves()).toHaveLength(0);
    expect(move("Term number", 3)).toContain("y = 8");
    expect(move("Common ratio r", -2)).toContain("y = 8");
    expect(move("Term number", 2)).toContain("y = -4");
  });
  it.each([
    ["sin(x)", 90, "y = 1"],
    ["sin(x)", -90, "y = -1"],
    ["tan(x)", 90, "undefined"],
    ["tan(x)", 45, "y = 1"],
  ] as const)("uses radians on the %s curve for %i degrees", (rule, degrees, y) => {
    expect(explore("y = " + rule).move("Angle (degrees)", degrees)).toContain(y);
  });
  it("compares a cubic with its inverse", () => {
    const { curves, move } = explore("y = x^3");
    fireEvent.click(screen.getByRole("checkbox", { name: "Show the cube root" }));
    expect(curves()).toHaveLength(2);
    expect(move("Input x", -1)).toContain("y = -1");
  });
  it("changes the amplitude and period and can compare the cosine", () => {
    const { curves, move } = explore("y = sin(x)");
    move("Multiplier a", 3);
    move("Frequency factor b", 2);
    expect(move("Angle (degrees)", 45)).toContain("y = 3");
    fireEvent.click(screen.getByRole("checkbox", { name: "Show cosine" }));
    expect(curves()).toHaveLength(2);
    expect(move("Angle (degrees)", 0)).toContain("y = 3");
  });
  it("checks the tangent poles after the frequency changes", () => {
    const { move } = explore("y = tan(x)");
    move("Frequency factor b", 2);
    expect(move("Angle (degrees)", 45)).toContain("undefined");
  });
  it("keeps the familiar controls for the basic parabola", () => {
    explore("y = x^2");
    expect(screen.getAllByRole("slider")).toHaveLength(3);
  });
});
