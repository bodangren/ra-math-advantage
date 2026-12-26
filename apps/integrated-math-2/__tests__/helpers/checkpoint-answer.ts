// Use the final fraction in the worked solution when the task requests that format.
export function checkpointAnswer(task: { prompt: string; answer: number; explanation: string }) {
  if (!task.prompt.endsWith("fraction.")) return String(task.answer);
  const fraction = /([−-]?\d+\/\d+)\.$/.exec(task.explanation)?.[1];
  if (!fraction) throw Error(task.prompt);
  return fraction;
}
