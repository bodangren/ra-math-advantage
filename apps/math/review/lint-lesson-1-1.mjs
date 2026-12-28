import assert from "node:assert/strict";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const urlArgument = args.find((argument) => !argument.startsWith("--"));
const lessonArgument = args.find((argument) => argument.startsWith("--lesson="));
const lesson = lessonArgument?.split("=")[1] ?? "1-1";
const exampleCounts = {
  "1-1": 6,
  "1-2": 5,
  "1-3": 7,
  "1-4": 7,
  "1-5": 11,
  "1-6": 5,
  "1-7": 5,
  "1-8": 7,
  "2-1": 6,
  "2-2": 5,
  "2-3": 7,
  "2-4": 5,
  "2-5": 3,
  "3-1": 2,
  "3-2": 7,
  "3-3": 2,
  "3-4": 3,
  "3-5": 5,
  "4-1": 6,
  "4-2": 6,
  "4-3": 6,
  "4-4": 7,
  "4-5": 7,
  "4-6": 7,
  "5-1": 8,
  "5-2": 4,
  "5-3": 4,
  "5-4": 9,
  "5-5": 2,
  "6-1": 8,
  "6-2": 6,
  "6-3": 6,
  "6-4": 7,
  "6-5": 3,
  "7-1": 5,
  "7-2": 5,
  "7-3": 5,
  "7-4": 5,
  "7-5": 5,
  "7-6": 7,
  "8-1": 7,
  "8-2": 3,
  "8-3": 3,
  "8-4": 8,
  "8-5": 4,
  "9-1": 6,
  "9-2": 7,
  "9-3": 5,
  "9-4": 6,
  "9-5": 5,
  "9-6": 5,
  "9-7": 4,
};
assert.ok(Object.hasOwn(exampleCounts, lesson), "Choose a lesson listed in exampleCounts.");
const lessonNumber = Number(lesson.split("-")[1]);
const lesson18Examples =
  lesson === "1-8"
    ? (await import("../curriculum/im3/lesson-1-8-revised.ts")).lesson18Examples
    : [];
const polynomialExamples = lesson.startsWith("1-")
  ? []
  : (await import(`../curriculum/im3/lesson-${lesson}-revised.ts`))[
      `lesson${lesson.replace("-", "")}Examples`
    ];
const url = new URL(urlArgument ?? "http://127.0.0.1:4177/");
const modes = ["worked", "guided", "independent"];
const requirements = [
  { table: true, graph: true, steps: 5 },
  { graph: true, steps: 5 },
  { steps: 5 },
  { steps: 2 },
  { table: true, steps: 3 },
  { graph: true, steps: 4 },
];
const lesson12Requirements = {
  1: {
    worked: { table: true, graph: true },
    guided: { table: true, graph: true },
    independent: { table: true, graph: true },
  },
  2: {
    worked: { table: true, graph: true },
    guided: { table: true, graph: true },
    independent: { table: true, graph: true },
  },
  3: {
    worked: { table: true, graph: true },
    guided: { table: true, graph: true },
    independent: { table: true, graph: true },
  },
  4: { worked: { table: true }, guided: { table: true }, independent: { table: true } },
  5: { worked: { graph: true }, guided: { graph: true }, independent: { graph: true } },
};
const lesson13RequiredFields = {
  1: ["square-factor", "imaginary-unit", "imaginary-coefficient", "radical-factor"],
  2: [
    "left-coefficient",
    "left-radicand",
    "right-coefficient",
    "right-radicand",
    "imaginary-unit-squared",
    "real-coefficient",
    "radical-factor",
  ],
  3: [
    "isolated-square",
    "positive-imaginary-root",
    "negative-imaginary-root",
    "root-square-check",
    "root-check",
  ],
  4: ["real-match", "imaginary-match", "x", "y"],
  5: [
    "sum-real-part",
    "sum-imaginary-coefficient",
    "distributed-real-part",
    "distributed-imaginary-coefficient",
    "difference-real-part",
    "difference-imaginary-coefficient",
  ],
  6: [
    "product-real-term",
    "product-first-imaginary-term",
    "product-second-imaginary-term",
    "product-square-term",
    "i-square",
    "real-part",
    "imaginary-coefficient",
    "voltage-real-term",
    "voltage-first-imaginary-term",
    "voltage-second-imaginary-term",
    "voltage-square-term",
    "j-square",
    "voltage-real-part",
    "voltage-imaginary-coefficient",
  ],
  7: [
    "conjugate-real-part",
    "conjugate-imaginary-coefficient",
    "real-numerator",
    "imaginary-numerator",
    "real-denominator",
    "real-part",
    "imaginary-coefficient",
  ],
};
const factoringSteps = [
  "zero-form",
  "factorization",
  "first-root",
  "second-root",
  "check-first",
  "check-second",
];
const lesson14RequiredFields = {
  1: [...factoringSteps, "first-factor-equation", "second-factor-equation"],
  2: factoringSteps,
  3: [
    "speed-conversion",
    "model",
    "zero-form",
    "factorization",
    "negative-time",
    "positive-time",
    "feasible-time",
    "reason",
  ],
  4: [...factoringSteps, "split-positive", "split-negative", "grouped"],
  5: factoringSteps,
  6: ["zero-form", "factorization", "root", "multiplicity", "check"],
  7: [
    "zero-form",
    "factorization",
    "negative-root",
    "positive-root",
    "check-negative",
    "check-positive",
  ],
};
const formulaInputs = ["discriminant", "negated-b", "denominator"];
const lesson16RequiredFields = {
  1: ["target-equation", ...formulaInputs, "time-1", "time-2", "earliest-time"],
  2: [...formulaInputs, "radical-factor", "radicand", "center", "root-1", "root-2"],
  3: [
    ...formulaInputs,
    "radical-factor",
    "radicand",
    "real-part",
    "positive-imaginary-root",
    "negative-imaginary-root",
  ],
  4: ["zero", "square", "nonsquare", "negative"].flatMap((kind) =>
    ["d", "count", "type"].map((response) => `${kind}-${response}`),
  ),
  5: ["discriminant", "root-count", "root-type", "discriminant-sign"],
};

// The Submit button stays enabled. The page counts the complete parts until all are complete.
const unfinished = (content) => content.getByText(/ parts complete\.$/).isVisible();

async function checkInequalityPractice(content, props, mode, number) {
  const form = content.getByRole("group", { name: "Your responses" });
  const submit = content.getByRole("button", { name: "Submit" });
  assert.ok(await unfinished(content), "Practice allows an empty response.");
  const graph = content.getByRole("img", { name: "Coordinate plane for graphing" });
  const isBoundary = number <= 2;
  const isAlgebraic = number === 5;
  const savedFields = new Map([
    ["boundary-style", number === 2 ? "Dashed" : "Solid"],
    ["test-satisfies", "True"],
    ["shade-side", number === 1 && mode === "guided" ? "Below" : "Above"],
    ["region", number === 4 && mode === "guided" ? "Outside" : "Between"],
    ["endpoints", number === 3 && mode === "independent" ? "Open" : "Closed"],
  ]);
  for (const field of props.fields) {
    if (savedFields.has(field.id)) {
      const group = form.getByRole("group", { name: field.label, exact: true });
      assert.equal(await group.locator("input:checked").count(), 0, "A choice is preselected.");
      await group.getByRole("radio", { name: savedFields.get(field.id), exact: true }).check();
    } else {
      const input = form.getByLabel(field.label, { exact: true });
      assert.equal(await input.inputValue(), "", "A response is prefilled.");
      await input.fill(field.id === "test-y" ? "-1" : field.id.startsWith("test-") ? "0" : "1");
    }
  }
  assert.ok(await unfinished(content), "Practice accepts a missing plot.");
  if (isAlgebraic) {
    assert.equal(await graph.count(), 0, "Algebraic practice shows a coordinate plane.");
    const input = content.getByLabel("Endpoint coordinate", { exact: true });
    const button = content.getByRole("button", { name: "Plot endpoint" });
    for (const coordinate of [mode === "guided" ? "-21" : "-16", mode === "guided" ? "2" : "4"]) {
      await input.fill(coordinate);
      await button.click();
    }
  } else {
    const [left, right] = props.graph.domain;
    const [bottom, top] = props.graph.range;
    const scalarRoots = {
      3: { guided: [-2, 3], independent: [1, 3] },
      4: { guided: [-4, 2], independent: [2, 4] },
    };
    const points = isBoundary
      ? number === 1 && mode === "independent"
        ? [
            [-3, 0],
            [-2, -3],
            [-1, -4],
            [0, -3],
            [1, 0],
          ]
        : number === 2 && mode === "independent"
          ? [
              [0, 0],
              [1, 3],
              [2, 4],
              [3, 3],
              [4, 0],
            ]
          : [
              [-2, 0],
              [-1, -3],
              [0, -4],
              [1, -3],
              [2, 0],
            ]
      : scalarRoots[number][mode].map((x) => [x, 0]);
    await graph.waitFor();
    const bounds = await graph.boundingBox();
    for (const [x, y] of points) {
      await graph.click({
        position: {
          x: ((x - left) / (right - left)) * bounds.width,
          y: ((top - y) / (top - bottom)) * bounds.height,
        },
      });
    }
    await graph.locator(".function-curve").first().waitFor();
    if (isBoundary) {
      assert.equal(
        await graph.locator(".function-curve").getAttribute("stroke-dasharray"),
        number === 2 ? "8 6" : null,
      );
      await graph.locator(".function-shade").waitFor();
      assert.ok(
        await graph.locator("[aria-label*='Test point']").count(),
        "The test point is missing.",
      );
    }
  }
  if (!isBoundary) {
    const line = content.getByRole("img", { name: /^Selected interval/ });
    await line.waitFor();
    assert.equal(await line.locator(".interval-endpoint").count(), 2);
    await line
      .locator(savedFields.get("region") === "Outside" ? ".selected-ray" : ".selected-segment")
      .first()
      .waitFor({ state: "attached" });
  }
  await submit.click();
  await content.getByText("Preview response received.", { exact: true }).waitFor();
}

async function checkSystemsPractice(content, props, mode, number) {
  const form = content.getByRole("group", { name: "Your responses" });
  const submit = content.getByRole("button", { name: "Submit" });
  const graph = content.getByRole("img", { name: "Coordinate plane for graphing" });
  const practice = lesson18Examples.find((example) => example.number === number)[mode];
  assert.ok(await unfinished(content), "Practice allows an empty response.");
  if (practice.graph) {
    await graph.waitFor();
    await graph
      .locator(".function-curve")
      .count()
      .then((count) => {
        assert.equal(
          count,
          props.graph.functions?.length ?? 0,
          "A student-built graph is already complete.",
        );
      });
  }
  if (practice.table) {
    const table = form.getByRole("table");
    assert.equal(await table.locator("input").count(), practice.table.rows.length);
  }
  for (const field of practice.fields) {
    const input = form.getByLabel(field.label, { exact: true });
    assert.equal(await input.inputValue(), "", "A response is prefilled.");
    await input.fill(String(Array.isArray(field.answer) ? field.answer[0] : field.answer));
  }
  if (practice.graph) {
    assert.ok(await unfinished(content), "Practice accepts a missing plot.");
    const curves = graph.locator(".function-curve");
    await curves.last().waitFor({ state: "attached" });
    assert.equal(await curves.count(), 2, "The completed system needs both curves.");
    for (const curve of await curves.all()) {
      assert.match(await curve.getAttribute("d"), /M .+L /, "A system curve is empty.");
    }
    const bounds = await graph.boundingBox();
    const [left, right] = practice.graph.domain;
    const [bottom, top] = practice.graph.range;
    for (const { x, y } of practice.graph.expectedPoints) {
      await graph.click({
        position: {
          x: ((x - left) / (right - left)) * bounds.width,
          y: ((top - y) / (top - bottom)) * bounds.height,
        },
      });
    }
  }
  await submit.click();
  await content.getByText("Preview response received.", { exact: true }).waitFor();
}

async function checkPolynomialPractice(content, mode, number) {
  const practice = polynomialExamples.find((example) => example.number === number)[mode];
  const form = content.getByRole("group", { name: "Your responses" });
  const submit = content.getByRole("button", { name: "Submit" });
  assert.ok(await unfinished(content));
  if (["5-1", "5-2", "5-3"].includes(lesson)) {
    const ids = await form
      .locator("input[id]")
      .evaluateAll((inputs) => inputs.map((input) => input.id));
    assert.equal(new Set(ids).size, ids.length, "An answer input appears more than once.");
  }
  if (lesson === "5-3" && number === 2 && mode === "independent") {
    const graph = content.getByRole("img", { name: "Coordinate plane for graphing" });
    const bounds = await graph.boundingBox();
    const title = await graph.getByText("g(x)", { exact: true }).boundingBox();
    assert.ok(
      bounds && title && title.x + title.width <= bounds.x + bounds.width,
      "The y-axis label is clipped.",
    );
  }
  if (practice.graph?.findIntersections) {
    const graph = content.getByRole("img", { name: "Coordinate plane for graphing" });
    assert.equal(
      await graph.locator(".function-curve").count(),
      0,
      "The curve leaks before entry.",
    );
    assert.equal(await graph.locator("[aria-label^='Point at ']").count(), 0);
  }
  if (lesson === "3-5" && number === 4) {
    const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
    await graph.locator(".function-curve").waitFor();
    const ticks = await graph.locator(".tick-label").allTextContents();
    for (const intercept of practice.fields[0].answer[0].split(",")) {
      assert.ok(ticks.includes(intercept), `The graph needs the x-axis tick ${intercept}.`);
    }
    const { y } = practice.graph.points[0];
    await graph.locator(`[aria-label="Point at 0, ${y}"]`).waitFor();
  }
  const simulationButton = content.getByRole("button", { name: "Run simulation" });
  if (practice.probabilitySimulation) {
    assert.ok(await simulationButton.isDisabled(), "A blank model can start the simulation.");
  }
  for (const { label, answer, reviewText } of practice.fields) {
    const sample = reviewText
      ? "What is your preference? Choose yes, no, or not sure."
      : Array.isArray(answer)
        ? answer[0]
        : typeof answer === "object"
          ? (answer.value ?? answer.polynomial)
          : answer;
    if (practice.graph?.plotInequality) {
      const choices = form.getByRole("group", { name: label, exact: true }).getByRole("radio");
      if (await choices.count()) {
        await form
          .getByRole("group", { name: label, exact: true })
          .getByRole("radio", { name: new RegExp(`^${sample}$`, "i") })
          .check();
        continue;
      }
    }
    const input = form.getByLabel(label, { exact: true });
    assert.equal(await input.inputValue(), "");
    if ((await input.evaluate((element) => element.tagName)) === "SELECT") {
      await input.selectOption(String(sample));
    } else {
      await input.fill(String(sample));
    }
  }
  if (practice.probabilitySimulation) {
    assert.ok(await unfinished(content), "Practice accepted a missing simulation.");
    await simulationButton.click();
    if (
      practice.probabilitySimulation.kind === "without-replacement" ||
      practice.probabilitySimulation.runs > 1
    ) {
      await content.getByRole("table", { name: "Simulated outcomes" }).waitFor();
    } else {
      await content.getByRole("status", { name: /^Number of / }).waitFor();
    }
    assert.ok(!(await unfinished(content)), "The simulation did not enable submission.");
  }
  if (practice.populationStatistics) {
    assert.ok(await unfinished(content), "Practice accepts a missing calculator run.");
    for (const { label } of practice.populationStatistics) {
      await content.getByRole("button", { name: `Run 1-Var Stats for ${label}` }).click();
    }
    assert.equal(
      await content
        .getByRole("status")
        .filter({ hasText: "Population standard deviation" })
        .count(),
      practice.populationStatistics.length,
    );
  }
  if (practice.angleDrawing) {
    const diagram = content.getByRole("slider", { name: "Standard-position angle" });
    await diagram.locator("[data-terminal-point]").waitFor();
    if (practice.angleDrawing.revolutionsFieldId)
      await diagram.locator("[data-angle-turn]").first().waitFor();
  }
  if (practice.chartBuilder) {
    const type = practice.chartBuilder.kind;
    const chart = content.getByRole("img", {
      name: type === "histogram" ? "Your histogram" : "Your probability bars",
    });
    await chart.locator("[data-frequency-bar]").first().waitFor();
    await content.getByRole("table", { name: "Your distribution table" }).waitFor();
  }
  if (practice.standardNormalTable) {
    await content.getByText("Standard normal table", { exact: true }).click();
    await content.getByRole("cell", { name: "0.5000" }).first().waitFor();
  }
  if (practice.normalCdf) {
    assert.ok(await unfinished(content), "Practice accepts a missing normalcdf calculation.");
    await content.getByRole("button", { name: "Run normalcdf" }).click();
    await content
      .getByRole("status")
      .filter({ hasText: /^Area / })
      .waitFor();
    await content.locator("[data-normal-shade]").waitFor();
  }
  if (practice.graph?.rationalHoles) {
    const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
    assert.equal(
      await graph.locator(".point-marker.openEndpoint").count(),
      practice.graph.rationalHoles.length,
    );
    assert.equal(await graph.locator(".function-curve").count(), 1);
  }
  let points = practice.graph?.expectedPoints;
  if (practice.quadraticTable) {
    const { a } = practice.quadraticTable;
    await form.getByLabel("Offset 1", { exact: true }).fill("1");
    await form.getByLabel("Offset 2", { exact: true }).fill("2");
    points = [-2, -1, 0, 1, 2].map((x) => ({ x, y: a * x * x }));
    for (const [index, { x, y }] of points.entries()) {
      if (mode === "independent") {
        await form.getByLabel(`Input x for row ${index + 1}`, { exact: true }).fill(String(x));
      }
      const label = mode === "independent" ? `Output for row ${index + 1}` : `Output at x = ${x}`;
      await form.getByLabel(label, { exact: true }).fill(String(y));
    }
  }
  if (practice.table) {
    assert.equal(
      await form.getByRole("table").locator("input").count(),
      practice.table.rows.length,
    );
  }
  if (practice.graph?.findIntersections) {
    const graph = content.getByRole("img", { name: "Coordinate plane for graphing" });
    const curves = graph.locator(".function-curve");
    await curves.first().waitFor({ state: "attached" });
    const functionCount =
      (practice.graph.functionFields?.length ?? 0) +
      (practice.graph.radicalFunctions?.length ?? 0) +
      (practice.graph.exponentialFunctions?.length ?? 0) +
      (practice.graph.logarithmicFunctions?.length ?? 0) +
      Number(lesson === "6-3" && number === 6);
    assert.equal(
      await curves.count(),
      functionCount + Number(Boolean(practice.graph.horizontalTargetField)),
    );
    assert.ok(await unfinished(content), "Practice accepts a missing graph marking.");
    const lower = form.getByLabel("Lower x-bound");
    const upper = form.getByLabel("Upper x-bound");
    const mark = form.getByRole("button", { name: "Mark crossing on graph", exact: true });
    const [left] = practice.graph.domain;
    await lower.fill(String(left));
    await upper.fill(String(left + 0.03));
    await mark.click();
    await form
      .getByText(
        lesson === "6-3" && number === 6
          ? "Both bounds must be to the right of the vertical asymptote."
          : "These bounds do not straddle a graph crossing.",
        { exact: true },
      )
      .waitFor();
    for (const { x, y } of points) {
      await lower.fill((x - 0.1).toFixed(2));
      await upper.fill((x + 0.1).toFixed(2));
      await mark.click();
      await graph.locator(`[aria-label^="Point at ${x}, ${y}."]`).waitFor();
    }
    if (lesson === "6-3") {
      if (number === 2) {
        assert.ok(
          (await graph.locator(".tick-label").count()) > 4,
          "The decimal graph needs scale marks.",
        );
        await graph.getByText("0.0525, 0.02222", { exact: true }).waitFor();
      }
      const logField = practice.fields.find(
        ({ id }) => id === practice.graph.logarithmicFunctions[0].fieldId,
      );
      await form.getByLabel(logField.label, { exact: true }).fill("log_1(x)");
      assert.equal(
        await graph.locator(".point-marker").count(),
        0,
        "Changing the rule left a stale mark.",
      );
      assert.ok(await unfinished(content), "An invalid base retained a valid crossing.");
      await form
        .getByLabel(logField.label, { exact: true })
        .fill(Array.isArray(logField.answer) ? logField.answer[0] : logField.answer);
      const { x, y } = points[0];
      await mark.click();
      await graph.locator(`[aria-label^="Point at ${x}, ${y}."]`).waitFor();
    }
    if (practice.graph.freePlot)
      assert.equal(await content.getByText(/of \d+ points plotted/).count(), 0);
  } else if (points) {
    const graph = content.getByRole("img", { name: "Coordinate plane for graphing" });
    await graph.waitFor();
    const curves = graph.locator(".function-curve");
    const logarithms = practice.graph.logarithmicFunctions?.length ?? 0;
    const asymptotes = logarithms ? (number === 7 && mode === "independent" ? 2 : 1) : 0;
    const rationalCurves =
      practice.graph.rationalFunctions?.filter(({ plot }) => plot !== false).length ?? 0;
    const rationalLines = practice.graph.rationalAsymptotes?.length ?? 0;
    const rationalBranches = rationalCurves * (lesson === "7-3" && number === 3 ? 1 : 2);
    const referenceCurves =
      rationalBranches +
      rationalLines +
      Number(Boolean(practice.graph.sinusoidMidlineFieldId)) +
      (practice.graph.trigBranches?.poleFieldIds.length ?? 0) +
      logarithms +
      asymptotes +
      (practice.graph.functions?.length ?? 0) +
      (practice.graph.functionFields?.length ?? 0) +
      (practice.graph.restrictedFunctions?.length ?? 0) +
      (practice.graph.radicalFunctions?.length ?? 0) +
      (practice.graph.exponentialFunctions?.length ?? 0);
    assert.equal(await curves.count(), referenceCurves);
    if (practice.graph.trigBranches) {
      assert.equal(await graph.locator('[aria-label^="Trigonometric graph segment"]').count(), 0);
    }
    if (practice.graph.freePlot) {
      assert.equal(await content.getByText(/of \d+ points plotted/).count(), 0);
    } else {
      assert.ok(await unfinished(content), "Practice accepts a missing plot.");
    }
    const bounds = await graph.boundingBox();
    const [left, right] = practice.graph.domain;
    const [bottom, top] = practice.graph.range;
    for (const [index, { x, y }] of points.entries()) {
      if (practice.graph.discretePoints && index === points.length - 1) {
        assert.ok(await unfinished(content), "Practice accepted a missing point.");
      }
      if (practice.graph.coordinateEntry) {
        await form.getByLabel("x-coordinate", { exact: true }).fill(String(x));
        await form.getByLabel("y-coordinate", { exact: true }).fill(String(y));
        await form.getByRole("button", { name: "Plot point", exact: true }).click();
        await graph
          .locator(
            `[aria-label^="Point at ${Number(x.toPrecision(12))}, ${Number(y.toPrecision(12))}."]`,
          )
          .waitFor();
        continue;
      }
      const clickX = ((x - left) / (right - left)) * bounds.width;
      const clickY = ((top - y) / (top - bottom)) * bounds.height;
      await graph.click({
        position: {
          x: Math.max(1, Math.min(bounds.width - 1, clickX)),
          y: Math.max(1, Math.min(bounds.height - 1, clickY)),
        },
      });
    }
    if (practice.regression) {
      assert.ok(await unfinished(content), "Practice accepts missing regression work.");
      for (const degree of [1, 2, 3, 4]) {
        await form.getByRole("button", { name: `Fit degree ${degree}`, exact: true }).click();
      }
      const fit = form.getByRole("group", { name: "Polynomial regression" });
      await fit.getByText(/Selected degree 4/).waitFor();
      await fit.getByRole("button", { name: /Evaluate at x/ }).click();
      await fit
        .getByRole("status")
        .getByText(/Prediction at x/)
        .waitFor();
    }
    if (practice.familyRegression) {
      assert.ok(await unfinished(content), "Practice accepts a missing model choice.");
      const models = form.getByRole("group", { name: "Regression models" });
      for (const family of practice.familyRegression.families) {
        await models.getByRole("button", { name: new RegExp(`Run ${family} fit`, "i") }).click();
      }
      assert.equal(
        await models.getByText(/R² on original y-values/).count(),
        practice.familyRegression.families.length,
      );
      assert.equal(
        await models.getByText(/R² on log y-values/).count(),
        Number(practice.familyRegression.families.includes("exponential")),
      );
      if (practice.familyRegression.families.length > 1) {
        await models
          .getByRole("button", {
            name: new RegExp(`Select ${practice.familyRegression.expectedFamily} model`, "i"),
          })
          .click();
      }
      assert.ok(await unfinished(content), "Practice accepts an unevaluated model.");
      await models
        .getByRole("button", { name: /Evaluate selected model|Estimate where selected model/ })
        .click();
      await models
        .getByRole("status")
        .filter({
          hasText:
            lesson === "6-4"
              ? mode === "guided"
                ? "469.345"
                : "624.384"
              : mode === "guided"
                ? "2057.02"
                : "2.21",
        })
        .waitFor();
    }
    const fitDegree = practice.graph.fitDegree ?? 2;
    const enteredFunctions =
      practice.graph.functionFields?.length ||
      practice.graph.restrictedFunctions?.length ||
      practice.graph.radicalFunctions?.length ||
      practice.graph.exponentialFunctions?.length ||
      practice.graph.logarithmicFunctions?.length ||
      practice.graph.rationalFunctions?.length;
    const fits =
      Boolean(practice.regression) ||
      (!practice.graph.freePlot &&
        !practice.graph.discretePoints &&
        !practice.graph.sinusoidMidlineFieldId &&
        !practice.graph.trigBranches &&
        !practice.graph.polygonSizes &&
        (!enteredFunctions || Boolean(practice.graph.fitDegree)) &&
        points.length >= fitDegree + 1);
    if (logarithms) {
      assert.equal(await graph.locator(".function-curve[stroke-dasharray]").count(), asymptotes);
      if (number === 5)
        assert.equal(
          await graph.locator(".y-axis").count(),
          0,
          "The solid y-axis hides the dashed asymptote.",
        );
      assert.equal(await graph.locator(".point-marker").count(), points.length);
    }
    if (lesson === "7-3" && number === 2 && mode === "guided") {
      assert.equal(
        await graph.locator(".x-axis").count(),
        0,
        "The solid x-axis hides the dashed horizontal asymptote.",
      );
    }
    const count =
      referenceCurves +
      Number(
        fits ||
          Boolean(practice.familyRegression) ||
          Boolean(practice.graph.sinusoidMidlineFieldId),
      );
    assert.equal(
      await curves.count(),
      count,
      "The plotted points do not construct the required curve.",
    );
    for (const curve of await curves.all()) {
      assert.match(await curve.getAttribute("d"), /M .+L /);
    }
    if (practice.graph.trigBranches) {
      const segments = graph.locator('[aria-label^="Trigonometric graph segment"] path');
      const branchCount = practice.graph.trigBranches.poleFieldIds.length - 1;
      for (let branch = 0; branch < branchCount; branch += 1) {
        await segments.nth(branch).waitFor();
        assert.match(await segments.nth(branch).getAttribute("d"), /M .+L /);
      }
    }
    if (lesson === "5-1" && number === 8) {
      const endpoint = mode === "guided" ? "0, 1" : "-1, 1";
      await graph.locator('[aria-label="Open endpoint at ' + endpoint + '"]').waitFor();
      await graph.locator('[aria-label="Closed endpoint at ' + endpoint + '"]').waitFor();
    }
    if (lesson === "4-4" && practice.graph.plotInequality) {
      assert.equal(
        await graph.locator(".function-shade").count(),
        1,
        "The shaded region is missing.",
      );
      assert.equal(
        Boolean(await curves.first().getAttribute("stroke-dasharray")),
        mode === "independent",
        "The boundary does not use the selected style.",
      );
    }
    if (practice.graph.polygonSizes) {
      const paths = graph.locator(".polygon-line");
      assert.equal(await paths.count(), 2);
      for (const path of await paths.all()) assert.match(await path.getAttribute("d"), /Z$/);
    }
  }
  if (practice.graph?.sinusoidMidlineFieldId) {
    const graph = content.getByRole("img", { name: "Coordinate plane for graphing" });
    await graph.locator(".function-curve:not([stroke-dasharray])").first().waitFor();
    assert.equal(
      await graph.locator(".function-curve").count(),
      2,
      "Expected a midline and one complete sinusoidal curve.",
    );
  }
  await submit.click();
  await content.getByText("Preview response received.", { exact: true }).waitFor();
}

const response = await fetch(new URL("/review/catalog", url));
assert.ok(response.ok, "The approval catalog is unavailable.");
const catalog = await response.json();
const examples =
  lesson === "1-1"
    ? requirements.map((_, index) =>
        catalog.cases.find((entry) => entry.id === `lesson-1-example-${index + 1}`),
      )
    : catalog.cases.filter((entry) => entry.lesson === lessonNumber && entry.workedSequence);
assert.ok(examples.length, `The approval catalog has no Lesson ${lesson} examples.`);
if (lesson !== "1-1") {
  assert.deepEqual(
    examples.map((entry) => Number(entry.id.match(/example-(\d+)$/)?.[1])).sort((a, b) => a - b),
    Array.from({ length: exampleCounts[lesson] }, (_, index) => index + 1),
    `The approval catalog must attach every Worked example for Lesson ${lesson}.`,
  );
}
const browser = await chromium.launch({ channel: "chrome" });
const failures = [];
let checked = 0;

try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(5000);
    await page.goto(url.href);
    await page.getByRole("heading", { name: "Practice approval", exact: true }).waitFor({
      timeout: 15000,
    });
    if (lesson !== "1-1") {
      await page.getByLabel("Lesson", { exact: true }).selectOption(String(lessonNumber));
    }
    const content = page.locator(".approval-content");
    for (const [index, example] of examples.entries()) {
      const number = lesson === "1-1" ? index + 1 : Number(example.id.match(/example-(\d+)$/)?.[1]);
      for (const mode of modes) {
        try {
          const required =
            lesson === "1-1"
              ? requirements[index]
              : lesson === "1-2"
                ? lesson12Requirements[number][mode]
                : {};
          assert.ok(example?.modes[mode]?.length, "Required phase is missing.");
          await page.getByRole("button", { name: new RegExp(`^Worked ${number} ·`) }).click();
          await page.getByRole("tab", { name: new RegExp(`^${mode}`, "i") }).click();

          const rubric = example.rubricScores?.[mode];
          if (rubric) {
            const passed = rubric.marks.filter((mark) => mark === "P").length;
            const applicable = rubric.marks.filter((mark) => mark !== "—").length;
            const score = content.getByRole("region", { name: "Rubric score" });
            await score
              .getByRole("heading", { name: `Luna rubric score · ${passed}/${applicable}` })
              .waitFor();
            await score.getByText(rubric.note, { exact: true }).waitFor();
          }

          if (mode === "worked") {
            const steps = await content
              .getByRole("heading", { name: /^Step \d+[.:]/ })
              .allTextContents();
            assert.ok(steps.length, "Worked has no numbered steps.");
            if (lesson === "1-1") {
              assert.equal(steps.length, required.steps, "A numbered Worked step is missing.");
            }
            for (const [step, title] of steps.entries()) {
              assert.match(
                title,
                new RegExp(`^Step ${step + 1}[.:]`),
                "The Worked steps are out of order.",
              );
            }
            if (lesson !== "8-1" || number === 6)
              assert.ok(await content.locator(".katex").count(), "Worked math does not render.");
            if (lesson.startsWith("1-") && lessonNumber >= 3) {
              assert.ok(steps.length >= 3, "Worked must show each calculation in steps.");
              assert.ok(
                (await content.locator(".katex-display").count()) >= 2,
                "Worked must display the intermediate math and result.",
              );
            }
            if (lesson === "1-7") {
              if (number <= 4) {
                const graph = content.getByRole("img", {
                  name: "Completed coordinate plane graph",
                });
                await graph.locator(".function-curve").waitFor();
                if (number <= 2) {
                  await graph.locator(".function-shade").waitFor();
                  assert.equal(
                    await graph.locator(".function-curve").getAttribute("stroke-dasharray"),
                    number === 2 ? "8 6" : null,
                  );
                }
              }
              if (number >= 3)
                await content.getByRole("img", { name: /^Selected interval/ }).waitFor();
              if (number === 3) {
                const endpoints = content.locator(".interval-endpoint");
                const colors = await endpoints.evaluateAll((nodes) =>
                  nodes.map((node) => getComputedStyle(node).fill),
                );
                assert.deepEqual(
                  colors,
                  ["rgb(255, 255, 255)", "rgb(255, 255, 255)"],
                  "Open endpoints look filled.",
                );
              }
              if (number === 5) await content.getByRole("table").waitFor();
            }
            if (lesson === "1-8" && [3, 4, 5, 7].includes(number)) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              const curves = graph.locator(".function-curve");
              await curves.first().waitFor();
              assert.equal(await curves.count(), 2, "The Worked graph needs both curves.");
              for (const curve of await curves.all()) {
                assert.match(await curve.getAttribute("d"), /M .+L /);
              }
              if (number === 5) {
                assert.equal(await content.getByRole("table").count(), 2);
                assert.equal(await graph.locator("[aria-label^='Point at -2.0, 4.0']").count(), 1);
                assert.equal(await graph.locator("[aria-label^='Point at -1.0, 1.0']").count(), 1);
              }
            }
            if (lesson === "2-1" && [2, 4, 5, 6].includes(number)) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              await graph.locator(".function-curve").first().waitFor();
              assert.equal(await graph.locator(".function-curve").count(), number === 6 ? 2 : 1);
              const expectedTables = number === 6 ? 2 : number === 5 ? 0 : 1;
              assert.equal(await content.getByRole("table").count(), expectedTables);
            }
            if (lesson === "2-2") {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              await graph.locator(".function-curve").first().waitFor();
              await content.getByRole("table").first().waitFor();
            }
            if (lesson === "2-3") {
              if (number === 2 || number === 3) {
                assert.ok(
                  await content.locator(".mtable").count(),
                  "Aligned vertical work is missing.",
                );
              }
              if (number === 6)
                await content.getByText(/original Example 6 is unavailable/).waitFor();
              if (number === 7) await content.getByRole("table").first().waitFor();
            }
            if ((lesson === "2-4" && number >= 2) || lesson === "3-4") {
              assert.ok(
                await content.locator(".mtable").count(),
                "The division layout is missing.",
              );
            }
            if (
              [
                "2-4",
                "2-5",
                "3-2",
                "3-3",
                "3-4",
                "3-5",
                "4-1",
                "4-2",
                "4-3",
                "4-4",
                "4-5",
                "4-6",
                "5-1",
                "5-2",
                "5-3",
                "5-4",
                "5-5",
                "6-1",
                "6-2",
                "6-3",
                "6-4",
                "6-5",
                "7-1",
                "7-2",
                "7-3",
                "7-4",
                "7-5",
                "7-6",
                "8-1",
                "8-3",
                "8-4",
                "8-5",
                "9-1",
                "9-2",
                "9-3",
                "8-2",
              ].includes(lesson)
            ) {
              const overflows = await content
                .locator(".katex-display")
                .evaluateAll(
                  (blocks) =>
                    blocks.filter((block) => block.scrollWidth > block.clientWidth + 2).length,
                );
              assert.equal(overflows, 0, "A displayed equation extends past the visible width.");
            }
            if (lesson === "8-4" && [2, 3, 4].includes(number)) {
              await content.getByRole("img", { name: "Source distribution" }).waitFor();
            }
            if (lesson === "8-4" && [7, 8].includes(number)) {
              await content.locator("[data-normal-shade]").waitFor();
            }
            if (lesson === "9-1" && [1, 2, 6].includes(number)) {
              await content
                .getByRole("img", { name: "Standard-position angle" })
                .locator("[data-terminal-point]")
                .waitFor();
            }
            if (lesson === "8-3") {
              const sourceTable = content.getByRole("table").first();
              await sourceTable.waitFor();
              const clipped = await sourceTable.evaluate((table) => {
                const bounds = table.getBoundingClientRect();
                const viewport = table.closest("article")?.getBoundingClientRect();
                return viewport && bounds.right > viewport.right + 2;
              });
              assert.ok(!clipped, "The source table is wider than its activity.");
            }
            if (lesson === "8-2" && [1, 3].includes(number))
              await content.getByRole("table").first().waitFor();
            if (lesson === "3-3" && number === 2)
              await content.getByRole("table").first().waitFor();
            if (lesson === "4-1" && number === 3) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              assert.equal(await graph.locator(".point-marker").count(), 7);
              assert.equal(await graph.locator(".function-curve").count(), 0);
            }
            if (lesson === "4-2" && number <= 4) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              await graph.locator(".function-curve").first().waitFor();
              assert.equal(await graph.locator(".function-curve").count(), number === 1 ? 1 : 3);
              if (number === 1) {
                const paths = graph.locator(".polygon-line");
                assert.equal(await paths.count(), 2);
                for (const path of await paths.all())
                  assert.match(await path.getAttribute("d"), /Z$/);
              }
            }
            if (lesson === "4-4" && number > 1) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              const curves = graph.locator(".function-curve");
              await curves.first().waitFor();
              assert.equal(await curves.count(), [0, 0, 1, 1, 1, 3, 2, 1][number]);
              if ([2, 3, 5, 6].includes(number)) await content.getByRole("table").first().waitFor();
              if (number === 4) await graph.locator(".function-shade").waitFor();
            }
            if (lesson === "6-4" && number === 7) {
              await content.getByRole("table").waitFor();
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              assert.equal(await graph.locator(".function-curve").count(), 1);
              assert.equal(await graph.locator(".point-marker").count(), 10);
            }
            if (lesson === "6-3" && [3, 6].includes(number)) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              const curves = graph.locator(".function-curve");
              assert.equal(await curves.count(), 2);
              assert.equal(await graph.locator(".point-marker").count(), 1);
              assert.match(await curves.last().getAttribute("d"), /M .+L /);
            }
            if (lesson === "6-1") {
              if ([5, 6].includes(number)) await content.getByRole("table").first().waitFor();
              if ([5, 6, 7].includes(number)) {
                const graph = content.getByRole("img", {
                  name: "Completed coordinate plane graph",
                });
                const curves = graph.locator(".function-curve");
                assert.equal(await curves.count(), number === 7 ? 2 : 3);
                assert.equal(await graph.locator(".function-curve[stroke-dasharray]").count(), 1);
              }
              if ([7, 8].includes(number)) {
                const source = content.getByRole("img", { name: /Reveal Example/ });
                await source.waitFor();
                assert.ok(await source.evaluate((img) => img.complete && img.naturalWidth > 0));
              }
            }
            if (lesson === "5-5") {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              await content.getByRole("table").first().waitFor();
              assert.equal(await graph.locator(".point-marker").count(), number === 1 ? 10 : 14);
              assert.equal(await graph.locator(".function-curve").count(), number === 1 ? 0 : 2);
              if (number === 2)
                await content.getByText(/the quadratic model has the higher/).waitFor();
            }
            if (lesson === "5-4" && number === 2) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              await content.getByRole("table").waitFor();
              assert.equal(await graph.locator(".point-marker").count(), 6);
              assert.equal(await graph.locator(".function-curve").count(), 0);
              assert.equal(await graph.locator(".polygon-line").count(), 0);
            }
            if (lesson === "5-3" && (number === 2 || number === 4)) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              const curves = graph.locator(".function-curve");
              await curves.last().waitFor();
              assert.equal(await curves.count(), 2);
              await content.getByRole("table").first().waitFor();
              if (number === 4) {
                assert.match(await curves.first().getAttribute("d"), /M .+L /);
                await graph
                  .locator('[aria-label="Point at 0.916, 5"]')
                  .waitFor({ state: "attached" });
                await graph.getByText("0.916, 5", { exact: true }).waitFor();
              }
              if (number === 2) {
                const secants = content.getByRole("img", { name: /secant connecting/ });
                await secants.waitFor();
                assert.ok(await secants.evaluate((img) => img.complete && img.naturalWidth > 0));
                const rateTable = content.getByRole("table").filter({ hasText: "Rise ÷ run" });
                const tableBounds = await rateTable.boundingBox();
                const phaseBounds = await content.boundingBox();
                assert.ok(
                  tableBounds &&
                    phaseBounds &&
                    tableBounds.x + tableBounds.width <= phaseBounds.x + phaseBounds.width,
                  "The secant table is clipped.",
                );
              }
            }
            if (lesson === "5-2" && number === 2) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              const curves = graph.locator(".function-curve");
              await curves.first().waitFor();
              assert.equal(await curves.count(), 2);
              await graph.locator('[aria-label="Point at 30.16, 1"]').waitFor();
              const horizontal = await graph
                .getByText("Event number", { exact: true })
                .boundingBox();
              const vertical = await graph
                .getByText("Cost (million dollars)", { exact: true })
                .boundingBox();
              assert.ok(
                horizontal && vertical && horizontal.x > vertical.x + vertical.width,
                "Axis labels overlap.",
              );
              await content.getByRole("table").first().waitFor();
            }
            if (lesson === "5-1" && number !== 5) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              const curves = graph.locator(".function-curve");
              await curves.first().waitFor();
              for (const curve of await curves.all())
                assert.match(await curve.getAttribute("d"), /M .+L /);
              if ([1, 2, 4, 6, 7, 8].includes(number))
                await content.getByRole("table").first().waitFor();
            }
            if (lesson === "4-6" && number >= 5) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              const curves = graph.locator(".function-curve");
              await curves.first().waitFor();
              assert.equal(await curves.count(), number === 5 ? 1 : 2);
              if (number === 5) await content.getByRole("table").first().waitFor();
            }
            if (lesson === "4-5" && number === 5) {
              const diagram = content.getByRole("img", { name: /Triangle pennant/ });
              await diagram.waitFor();
              assert.ok(await diagram.evaluate((img) => img.complete && img.naturalWidth > 0));
            }
            if (lesson === "3-5") {
              if (number === 2 || number === 3) await content.getByRole("table").first().waitFor();
              if (number >= 3) {
                const graph = content.getByRole("img", {
                  name: "Completed coordinate plane graph",
                });
                await graph.locator(".function-curve").first().waitFor();
                assert.equal(await graph.locator(".function-curve").count(), number === 5 ? 2 : 1);
              }
            }
            if (lesson === "7-6" && number === 6) {
              await content.getByRole("table").waitFor();
              const source = content.getByRole("img", { name: /^Reveal number line/ });
              await source.waitFor();
              assert.ok(await source.evaluate((image) => image.complete && image.naturalWidth > 0));
            }
            if (lesson === "7-3") {
              if (number === 2 || number === 3) {
                await content.getByRole("table").waitFor();
                const graph = content.getByRole("img", {
                  name: "Completed coordinate plane graph",
                });
                assert.equal(
                  await graph.locator(".function-curve:not([stroke-dasharray])").count(),
                  2,
                );
              }
              if (number === 4 || number === 5) {
                const source = content.getByRole("img", { name: /^Reveal Example/ });
                await source.waitFor();
                assert.ok(
                  await source.evaluate((image) => image.complete && image.naturalWidth > 0),
                );
              }
            }
            if (lesson === "3-1") {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              await graph.locator(".function-curve").first().waitFor();
              assert.equal(await graph.locator(".function-curve").count(), number === 1 ? 1 : 2);
              const source = polynomialExamples[number - 1].workedGraph;
              for (const { x, y } of source.points)
                await graph.locator(`[aria-label^="Point at ${x}, ${y}"]`).waitFor();
            }
            if (lesson === "9-6" && number === 3) {
              const graph = content.getByRole("img", { name: "Completed coordinate plane graph" });
              const asymptotes = graph.locator(".function-curve[stroke-dasharray]");
              await asymptotes.nth(1).waitFor({ state: "attached" });
              assert.equal(await asymptotes.count(), 2);
              for (const asymptote of await asymptotes.all()) {
                const path = await asymptote.getAttribute("d");
                assert.ok(path);
                const positions = [...path.matchAll(/[ML] (-?\d+(?:\.\d+)?),/g)];
                assert.ok(positions.length > 1, "The asymptote is not visible.");
                assert.ok(positions.every((match) => match[1] === positions[0][1]));
              }
            }
            if (lesson === "9-7") {
              const diagram = content.getByRole("img", { name: "Standard-position angle" });
              await diagram.locator("[data-terminal-side]").waitFor();
            }
          } else {
            const props = example.modes[mode][0].props;
            assert.ok(
              props?.fields?.length || props?.table,
              "The activity has no public response fields or table grouping.",
            );
            if (lesson === "9-6" && number === 5) {
              const source = content.getByRole("img", {
                name: mode === "guided" ? /^Worksheet 21 cosine graph/ : /^Worksheet 22 sine graph/,
              });
              await source.waitFor();
              assert.ok(await source.evaluate((image) => image.complete && image.naturalWidth > 0));
            }
            if (lesson === "1-1") {
              assert.notEqual(
                example.modes.guided[0].props.prompt,
                example.modes.independent[0].props.prompt,
                "Both practice modes have the same prompt.",
              );
            } else {
              assert.notDeepEqual(
                example.modes.guided[0].props,
                example.modes.independent[0].props,
                "Guided and Independent use the same public activity props.",
              );
            }
            assert.doesNotMatch(
              JSON.stringify(props),
              /"(answer|expectedPoints)"\s*:/,
              "Public props contain a grading key.",
            );
            await content.getByRole("button", { name: "Submit" }).waitFor();
            if (mode === "guided") {
              assert.ok(
                await content.getByText(/^Hint for /).count(),
                "Guided has no visible hint controls.",
              );
            } else {
              assert.equal(
                await content.getByText(/^Hint for /).count(),
                0,
                "Independent shows Guided hint controls.",
              );
              if (lesson === "4-3" || lessonNumber >= 4) {
                assert.ok(
                  props.fields.every(({ hint }) => !hint),
                  "Independent includes Guided hints in public props.",
                );
              }
            }
            if (lesson === "1-1" && number === 1) {
              await content
                .getByLabel("Axis of symmetry", { exact: true })
                .fill(mode === "guided" ? "2" : "3");
              await content.getByLabel("Offset 1", { exact: true }).fill("1");
              await content.getByLabel("Offset 2", { exact: true }).fill("2");
            }
            if (lesson === "1-1" && number === 6) {
              const verify = content.getByRole("button", { name: "Continue to exact calculation" });
              assert.equal(
                await content.getByLabel("Exact average rate", { exact: true }).count(),
                0,
                "Exact verification is visible before the estimate.",
              );
              assert.ok(await verify.isDisabled(), "An estimate is not required.");
              await content.getByLabel("Estimated average rate", { exact: true }).fill("1");
              await verify.click();
            }
            if (lesson !== "1-7") {
              for (const field of props.fields ?? []) {
                if (
                  props.graph?.plotInequality &&
                  ["boundary-style", "shade-side", "test-satisfies"].includes(field.id)
                )
                  await content.getByRole("group", { name: field.label, exact: true }).waitFor();
                else await content.getByLabel(field.label, { exact: true }).waitFor();
              }
            }
            if (lesson !== "1-1") {
              assert.ok(
                await content.locator("input:not([type=hidden]), textarea, select").count(),
                "Practice has no visible response fields.",
              );
            }
            if (lesson === "1-7") {
              await checkInequalityPractice(content, props, mode, number);
            } else if (lesson === "1-8") {
              await checkSystemsPractice(content, props, mode, number);
            } else if (polynomialExamples.length) {
              if (lesson === "3-3" && number === 2 && mode === "guided")
                await content.getByRole("table").first().waitFor();
              await checkPolynomialPractice(content, mode, number);
            } else if (lessonNumber >= 3) {
              assert.ok(await content.locator(".katex").count(), "Practice math does not render.");
              const responseIds = props.fields.map(({ id }) => id);
              if (lesson === "1-3") {
                assert.deepEqual(
                  responseIds,
                  lesson13RequiredFields[number],
                  "Required responses are missing or out of order.",
                );
              } else if (lesson === "1-4" || lesson === "1-6") {
                assert.equal(new Set(responseIds).size, responseIds.length, "Response IDs repeat.");
                const requiredIds =
                  lesson === "1-4"
                    ? lesson14RequiredFields[number]
                    : lesson16RequiredFields[number];
                for (const id of requiredIds) {
                  assert.ok(responseIds.includes(id), `Practice requires a response for ${id}.`);
                }
              }
              const form = content.getByRole("group", { name: "Your responses" });
              const submit = content.getByRole("button", { name: "Submit" });
              assert.ok(await unfinished(content), "Practice allows an empty response.");
              if (mode === "guided") {
                const hint = form.locator("details").first();
                await hint.locator("summary").click();
                assert.ok(await hint.locator("p").isVisible(), "The Guided hint cannot be opened.");
              }
              const sample = lessonNumber >= 4 ? "(x-3/2)^2=9" : "-3/2 + 4i";
              for (const { label } of props.fields) {
                const response = form.getByLabel(label, { exact: true });
                assert.equal(
                  await response.inputValue(),
                  "",
                  "A response is filled in before practice.",
                );
                await response.fill(sample);
                assert.equal(await response.inputValue(), sample, "The response loses typed math.");
              }
              await submit.click();
              await content.getByText("Preview response received.", { exact: true }).waitFor();
            }
          }

          for (const phase of Object.values(example.modes)) {
            assert.doesNotMatch(
              JSON.stringify(phase.map((variant) => variant.props ?? {})),
              /"(answer|expectedPoints)"\s*:/,
              "Public props contain a grading key.",
            );
          }

          const graph = content.getByRole("img", {
            name: /coordinate plane for graphing|completed coordinate plane graph/i,
          });
          if (required.graph) await graph.waitFor();
          const table = content.getByRole("table");
          if (required.table) assert.ok(await table.count(), "The required table is missing.");

          if (lesson === "1-2" && mode !== "worked" && number <= 3) {
            const tableSpec = example.modes[mode].find((variant) => variant.props?.table)?.props
              .table;
            assert.ok(
              tableSpec,
              "Practice must expose its typed table through the public table grouping.",
            );
            assert.ok(
              (await table.locator("input").count()) >= tableSpec.rows.length,
              "The table grouping has no visible typed fields.",
            );
            const points = graph.locator("[aria-label^='Point at ']");
            assert.equal(await points.count(), 0, "The blank practice graph has leaked points.");
            await graph.focus();
            await graph.press("ArrowRight");
            await graph.press("Enter");
            await points.first().waitFor();
            await content.getByRole("button", { name: "Clear plotted points" }).click();
            assert.equal(await points.count(), 0, "Clear plotted points did not clear the graph.");
          }

          if (lesson === "1-2" && mode !== "worked" && number === 4) {
            const tableSpec = example.modes[mode].find((variant) => variant.props?.table)?.props
              .table;
            assert.ok(
              tableSpec,
              "Practice must expose its typed table through the public table grouping.",
            );
            assert.ok(
              (await table.locator("input").count()) >= tableSpec.rows.length,
              "The table grouping has no visible typed fields.",
            );
          }

          if (lesson === "1-2" && mode !== "worked" && number === 5) {
            const props = example.modes[mode][0].props;
            assert.equal(props.zeroTool, true, "The height activity has no zero tool.");
            const fieldsById = new Map(props.fields.map((field) => [field.id, field]));
            const heightField = fieldsById.get("height");
            const leftField = fieldsById.get("left-bound");
            const rightField = fieldsById.get("right-bound");
            assert.ok(
              heightField && leftField && rightField,
              "The height or bounds fields are missing.",
            );
            const heightInput = content.getByLabel(heightField.label, { exact: true });
            const leftInput = content.getByLabel(leftField.label, { exact: true });
            const rightInput = content.getByLabel(rightField.label, { exact: true });
            const zeroTool = content.getByRole("button", {
              name: "Find zero in this interval",
              exact: true,
            });
            assert.ok(
              await zeroTool.isDisabled(),
              "The zero tool is active before the model and bounds are entered.",
            );
            await heightInput.fill(mode === "guided" ? "h(t)=-16t^2+32t+4" : "h(t)=-16t^2+48t+6");
            await leftInput.fill("0");
            await rightInput.fill("1");
            assert.equal(
              await zeroTool.isDisabled(),
              false,
              "The zero tool is disabled with valid numeric inputs.",
            );
            await zeroTool.click();
            assert.equal(
              await content
                .getByRole("status")
                .filter({ hasText: "Use bounds on opposite sides of a crossing." })
                .count(),
              1,
              "The calculator accepts bounds with the same sign.",
            );
            const bounds = mode === "guided" ? ["2", "3"] : ["3", "4"];
            await leftInput.fill(bounds[0]);
            await rightInput.fill(bounds[1]);
            await zeroTool.click();
            const status = content
              .getByRole("status")
              .filter({ hasText: "The calculator estimates the zero at" });
            await status.waitFor();
            const statusText = await status.textContent();
            const result = Number(statusText.match(/at (-?\d+(?:\.\d+)?)/)?.[1]);
            const expected = mode === "guided" ? 2.118 : 3.12;
            assert.ok(
              Number.isFinite(result) && Math.abs(result - expected) < 0.01,
              `The zero result is incorrect: expected ${expected}, received ${result}.`,
            );
            assert.ok(
              await graph.locator("[aria-label^='Point at ']").count(),
              "The zero result is not plotted.",
            );
          }

          if (
            mode === "worked" &&
            ((lesson === "1-1" && number === 1) || (lesson === "1-2" && number <= 3))
          ) {
            const pairs = await table.locator("tbody tr").evaluateAll((rows) =>
              rows.map((row) => {
                const cells = [...row.cells];
                return [cells[0], cells.at(-1)].map((cell) =>
                  Number(
                    (cell.querySelector(".katex-html")?.textContent ?? cell.textContent)
                      .trim()
                      .replaceAll("−", "-"),
                  ),
                );
              }),
            );
            const expectedRows = lesson === "1-1" ? 5 : [5, 7, 7][number - 1];
            assert.equal(
              pairs.length,
              expectedRows,
              "The Worked table has the wrong number of rows.",
            );
            const labels = await graph
              .locator("[aria-label^='Point at ']")
              .evaluateAll((points) => points.map((point) => point.getAttribute("aria-label")));
            const plotted = labels.map((label) =>
              label
                .match(/Point at (-?[\d.]+), (-?[\d.]+)\./)
                .slice(1)
                .map(Number),
            );
            assert.deepEqual(plotted, pairs, "The table and plotted points differ.");
          }
          if (lesson === "1-1" && number === 1 && mode === "worked") {
            const conclusion = content.getByRole("heading", { name: /^Step 5\./ });
            const plotBeforeConclusion = await conclusion.evaluate((heading) =>
              Boolean(
                heading
                  .closest(".approval-content")
                  .querySelector("svg[aria-label='Completed coordinate plane graph']")
                  .compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING,
              ),
            );
            assert.ok(
              plotBeforeConclusion,
              "Show the plot before the domain and range conclusion.",
            );
          }

          assert.equal(
            await content.locator(".katex-error").count(),
            0,
            "The phase contains invalid TeX.",
          );
          assert.equal(
            await content.getByText("The activity could not render.", { exact: false }).count(),
            0,
            "The activity fails to render.",
          );
          assert.ok(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            "Content overflows the viewport.",
          );
          checked++;
        } catch (error) {
          failures.push(
            `Example ${number} · ${mode} · ${width}px · ${error.message.split("\n").slice(0, 4).join("\n")}`,
          );
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
console.log(
  `Passed ${checked} Lesson ${lesson} phase and viewport checks. These checks use the approval preview.`,
);
