import { registerHooks } from "node:module";

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith(".css")) return { format: "module", source: "", shortCircuit: true };
    return nextLoad(url, context);
  },
});

const { IM3_QF_VARIANT_SCHEDULES, quadraticFormulaPublicProps, quadraticFormulaVariantKey } =
  await import("../lib/activities/server-grading");

const modes = ["guided_practice", "independent_practice"] as const;
process.stdout.write(
  JSON.stringify(
    Object.fromEntries(
      modes.map((mode) => [
        mode,
        IM3_QF_VARIANT_SCHEDULES[mode].map((seed, index) => ({
          id: "allocation:" + quadraticFormulaVariantKey(mode, index),
          label: `Scheduled attempt ${index + 1}`,
          componentKey: "quadratic-formula",
          props: quadraticFormulaPublicProps(mode, seed),
          previewSeed: seed,
        })),
      ]),
    ),
  ),
);
