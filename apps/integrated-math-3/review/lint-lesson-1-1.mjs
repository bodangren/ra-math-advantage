import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = new URL(process.argv[2] ?? "http://127.0.0.1:4177/");
const modes = ["worked", "guided", "independent"];
const requirements = [
  { table: true, graph: true, steps: 5 },
  { graph: true, steps: 5 },
  { steps: 5 },
  { steps: 2 },
  { table: true, steps: 3 },
  { graph: true, steps: 4 },
];

const response = await fetch(new URL("/review/catalog", url));
assert.ok(response.ok, "The approval catalog is unavailable.");
const catalog = await response.json();
const examples = requirements.map((_, index) =>
  catalog.cases.find((entry) => entry.id === `lesson-1-example-${index + 1}`),
);
const browser = await chromium.launch({ channel: "chrome" });
const failures = [];
let checked = 0;

try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(5000);
    await page.goto(url.href);
    const content = page.locator(".approval-content");
    for (const [index, required] of requirements.entries()) {
      const number = index + 1;
      for (const mode of modes) {
        try {
          const example = examples[index];
          assert.ok(example?.modes[mode]?.length, "Required phase is missing.");
          await page.getByRole("button", { name: new RegExp(`^Worked ${number} ·`) }).click();
          await page.getByRole("tab", { name: new RegExp(`^${mode}`, "i") }).click();

          if (mode === "worked") {
            const steps = await content
              .getByRole("heading", { name: /^Step \d+\./ })
              .allTextContents();
            assert.equal(steps.length, required.steps, "A numbered Worked step is missing.");
            for (const [step, title] of steps.entries()) {
              assert.ok(
                title.startsWith(`Step ${step + 1}.`),
                "The Worked steps are out of order.",
              );
            }
            assert.ok(await content.locator(".katex").count(), "Worked math does not render.");
          } else {
            const props = example.modes[mode][0].props;
            assert.ok(props?.fields?.length, "The activity has no response fields.");
            assert.notEqual(
              example.modes.guided[0].props.prompt,
              example.modes.independent[0].props.prompt,
              "Both practice modes have the same prompt.",
            );
            assert.doesNotMatch(
              JSON.stringify(props),
              /"(answer|expectedPoints)"\s*:/,
              "Public props contain a grading key.",
            );
            await content.getByRole("button", { name: "Submit responses" }).waitFor();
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
            }
            if (number === 1) {
              await content
                .getByLabel("Axis of symmetry", { exact: true })
                .fill(mode === "guided" ? "2" : "3");
              await content.getByLabel("Offset 1", { exact: true }).fill("1");
              await content.getByLabel("Offset 2", { exact: true }).fill("2");
            }
            if (number === 6) {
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
            for (const field of props.fields) {
              await content.getByLabel(field.label, { exact: true }).waitFor();
            }
          }

          const graph = content.getByRole("img", {
            name: /coordinate plane for graphing|completed coordinate plane graph/i,
          });
          if (required.graph) await graph.waitFor();
          const table = content.getByRole("table");
          if (required.table) await table.waitFor();

          if (number === 1 && mode === "worked") {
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
            assert.equal(pairs.length, 5, "Worked needs five table rows.");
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
            `Example ${number} · ${mode} · ${width}px · ${error.message.split("\n")[0]}`,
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
  `Passed ${checked}/36 phase and viewport checks. These checks use the approval preview.`,
);
