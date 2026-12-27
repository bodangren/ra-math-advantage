export function rayField(id: string, label: string, variable: "x" | "y", sign: ">=" | "<=", endpoint: string) {
  const right = sign === ">=";
  const bounds = [`${variable}${sign}${endpoint}`, `${endpoint}${right ? "<=" : ">="}${variable}`];
  const forms = [
    ...bounds,
    ...bounds.flatMap((bound) => [`{${variable}|${bound}}`, `{${variable}:${bound}}`]),
    ...(right
      ? [`[${endpoint},infinity)`, `[${endpoint},+infinity)`, `[${endpoint},inf)`, `[${endpoint},+inf)`]
      : [`(-infinity,${endpoint}]`, `(-inf,${endpoint}]`]),
  ];
  return { id, label, answer: forms, answerFormat: "closedRay" as const };
}
