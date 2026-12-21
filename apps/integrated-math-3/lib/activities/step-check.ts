export type StepCheck = readonly [
  source: string,
  prompt: string,
  correct: string,
  wrongA: string,
  wrongB: string,
  hint: string,
  explanation: string,
];

// Accept equivalent numeric answers. Show the exact fraction in feedback.
export function ratioField(label: string, numerator: number, denominator: number) {
  return [
    label,
    numerator / denominator,
    undefined,
    `${numerator}/${denominator}`.replace(/^-/, "−"),
  ] as const;
}
