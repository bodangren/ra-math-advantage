import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");
const signed = (n: number) => (n < 0 ? "− " : "+ ") + Math.abs(n);

export function compositionTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 899) {
    const m = [2, -2, 3, -3][seed % 4];
    const n = Math.abs(m) * (3 + (seed % 4));
    const c = seed + 1;
    const x = 1 + (seed % 3);
    const g = m * x + n;
    const f = x * x + c;
    const bound = show(-n / m);
    const domain = "x " + (m > 0 ? "≥" : "≤") + " " + bound;
    return {
      prompt: `Let f(t) = t² + ${c} for t ≥ 0. Let g(x) = ${show(m)}x + ${n} for all real x. Evaluate both orders. On paper, write both composite rules and their domains. Show the substitution for each. Your teacher checks the written work.`,
      parts: [
        {
          id: "forward",
          label: `f(g(${x}))`,
          answer: g * g + c,
          feedback: `Start with g(${x}) = ${g}. This value is in the domain of f. Then f(${g}) = ${g}² + ${c} = ${g * g + c}.`,
        },
        {
          id: "reverse",
          label: `g(f(${x}))`,
          answer: m * f + n,
          feedback: `Start with f(${x}) = ${f}. Then g(${f}) = ${show(m)} × ${f} + ${n} = ${show(m * f + n)}.`,
        },
        {
          id: "middle",
          label: "Coefficient of x in the expanded rule for f(g(x))",
          answer: 2 * m * n,
          feedback: `In (${show(m)}x + ${n})² each cross term is ${show(m * n)}x. Together they give ${show(2 * m * n)}x.`,
        },
        {
          id: "constant",
          label: "Constant term in the expanded rule for f(g(x))",
          answer: n * n + c,
          feedback: `Use x = 0. Then g(0) = ${n}, so the constant is ${n}² + ${c} = ${n * n + c}.`,
        },
        {
          id: "domain",
          label: "Domain of f(g(x))",
          choices: [`x ≤ ${bound}`, `x ≥ ${bound}`, "x ≥ 0", "All real inputs"],
          answer: domain,
          feedback: `Require ${show(m)}x + ${n} ≥ 0. ${m < 0 ? "Reverse the inequality when dividing by the negative coefficient." : "The coefficient is positive, so keep the inequality direction."} This gives ${domain}.`,
        },
      ],
    };
  }
  if (row === 900) {
    const p = seed % 2 === 0 ? seed + 1 : -(seed + 1);
    const c = 2 + (seed % 3);
    const b = p * c;
    const d = seed + 3;
    const q = seed + 2;
    const a = q * c * c;
    const x = 2 - (seed % 2) - p;
    const value = a / (c * x + b) ** 2 + d;
    return {
      prompt: `Write H(x) = ${a}/(${c}x ${signed(b)})² + ${d} as F(G(x)). Use G(x) = x + p and F(u) = q/u² + d. Show the substitution and a different decomposition on paper. Your teacher checks both rules and their domains.`,
      parts: [
        {
          id: "shift",
          label: "Constant p in G",
          answer: p,
          feedback: `Factor the entire expression in parentheses. This gives ${c}(x ${signed(p)}). The constant in G is ${show(p)}.`,
        },
        {
          id: "scale",
          label: "Numerator q in F",
          answer: q,
          feedback: `The denominator contains ${c}² times the square of G(x). Divide the original numerator ${a} by ${c * c} to get ${q}.`,
        },
        {
          id: "outside",
          label: "Constant d in F",
          answer: d,
          feedback: `The last addition occurs outside the fraction. The outer rule adds ${d} after division.`,
        },
        {
          id: "excluded",
          label: "Excluded input x of the composition",
          answer: -p,
          feedback: `Solve ${c}x ${signed(b)} = 0. At x = ${show(-p)} the inner output is zero and the outer division is undefined.`,
        },
        {
          id: "check",
          label: `F(G(${show(x)}))`,
          answer: value,
          feedback: `The inner output is ${x + p}. The outer result is ${q}/${x + p}² + ${d} = ${value}.`,
        },
      ],
    };
  }
  if (row === 901) {
    const h = seed + 1;
    const k = h + 2;
    const right = seed % 2 === 0;
    const offset = 2 + (seed % 3);
    const input = k + offset ** 2;
    const result = h + (right ? offset : -offset);
    const plus = seed % 4 < 2;
    const delta = 1 + (seed % 2);
    const z = h + (right ? delta : -delta);
    const verify = h + (plus ? delta : -delta);
    const rotate = (options: string[]) => {
      const start = seed % options.length;
      return [...options.slice(start), ...options.slice(0, start)];
    };
    return {
      prompt: `Let f(x) = (x − ${h})² + ${k} for x ${right ? "≥" : "≤"} ${h}. Find its inverse. On paper, draw both graphs and the line y = x. Mark the reflected vertices. Verify both compositions on their domains. Your teacher checks the graphs and the proof.`,
      parts: [
        {
          id: "branch",
          label: "Sign before the square root in the inverse rule",
          choices: ["Plus", "Minus"],
          answer: right ? "Plus" : "Minus",
          feedback: `Solving gives ${h} ± √(x − ${k}). The inverse outputs must be ${right ? "at least" : "at most"} ${h}. Use the ${right ? "plus" : "minus"} sign.`,
        },
        {
          id: "domain",
          label: "Domain of the inverse",
          choices: rotate([`x ≥ ${h}`, `x ≤ ${k}`, `x ≥ ${k}`, `x ≤ ${h}`]),
          answer: `x ≥ ${k}`,
          feedback: `The original function has minimum ${k}. Its range becomes the inverse domain. Include ${k} because the vertex belongs to the graph.`,
        },
        {
          id: "vertex",
          label: "Image of the original vertex on the inverse graph",
          choices: rotate([`(${k}, ${h})`, `(${h}, ${k})`, `(−${k}, −${h})`]),
          answer: `(${k}, ${h})`,
          feedback: `The original vertex is (${h}, ${k}). Reflection across y = x exchanges the coordinates, giving (${k}, ${h}).`,
        },
        {
          id: "value",
          label: `Inverse value at input ${input}`,
          answer: result,
          feedback: `The equation (x − ${h})² = ${offset ** 2} gives two candidates. The original domain requires x ${right ? "≥" : "≤"} ${h}. Choose ${show(result)}.`,
        },
        {
          id: "verify",
          label: `Test a proposed rule P(t) = ${h} ${plus ? "+" : "−"} √(t − ${k}). What is P(f(${show(z)}))?`,
          answer: verify,
          feedback:
            `The original output is ${k + delta ** 2}. Its image under P is ${h} ${plus ? "+" : "−"} ${delta} = ${show(verify)}. ` +
            (plus === right
              ? "This point agrees. Check both compositions. "
              : "The proposed rule uses the wrong branch. ") +
            `Use G(t) = ${h} ${right ? "+" : "−"} √(t − ${k}). For x ${right ? "≥" : "≤"} ${h}, G(f(x)) = ${h} ${right ? "+" : "−"} |x − ${h}| = x. For t ≥ ${k}, f(G(t)) = t − ${k} + ${k} = t.`,
        },
      ],
    };
  }
  return undefined;
}
