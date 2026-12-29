const ROOTS: Record<string, string> = {
  sqrt: "",
  "√": "",
  cuberoot: "3",
  fourthroot: "4",
  fifthroot: "5",
};

/** Give the index after the bracket that closes the one at `open`, or -1. */
function closing(text: string, open: number) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")" && --depth === 0) return i + 1;
  }
  return -1;
}

/** Change plain notation such as "sqrt(x)", "x^(2/3)" and "log_2 8" to TeX. */
export function plainTex(text: string): string {
  const root = /(√|sqrt|cuberoot|fourthroot|fifthroot)(?:\[(\d+)\])?\(|([\^_])\(/.exec(text);
  if (root) {
    const open = root.index + root[0].length - 1;
    const end = closing(text, open);
    if (end > 0) {
      const body = plainTex(text.slice(open + 1, end - 1));
      const index = root[2] ?? ROOTS[root[1] ?? ""];
      const tex = root[3]
        ? root[3] + "{" + body + "}"
        : "\\sqrt" + (index ? "[" + index + "]" : "") + "{" + body + "}";
      return plainTex(text.slice(0, root.index)) + tex + plainTex(text.slice(end));
    }
  }
  return text
    .replace(/([\^_])([-−]\d+|\d+\.\d+|\d{2,})/g, "$1{$2}")
    .replace(
      /(?<![a-z])(log|ln|sin|cos|tan|csc|sec|cot)(\d+)?(?![a-z])/gi,
      (_, name, base) => "\\" + name.toLowerCase() + (base ? "_{" + base + "}" : "") + " ",
    )
    .replace(/(?<![a-z])(pi|theta)(?![a-z])/g, "\\$1 ")
    .replace(/√(\d+|[a-z])/g, "\\sqrt{$1}")
    .replace(/\+\/-/g, "\\pm ")
    .replace(/<=/g, "\\le ")
    .replace(/>=/g, "\\ge ")
    .replace(/!=/g, "\\ne ")
    .replace(/\*/g, "\\cdot ")
    .replace(/[%$]/g, "\\$&");
}
