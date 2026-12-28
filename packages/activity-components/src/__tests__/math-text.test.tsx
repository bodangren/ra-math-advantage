import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { MathText } from "../components/math-text";

it.each([
  ["Solve (x+2)^2(x-5) <= 0.", "Solve (x+2)<sup>2</sup>(x-5) ≤ 0."],
  ["y = 2^x - 1 >= x^10", "y = 2<sup>x</sup> - 1 ≥ x<sup>10</sup>"],
  ["4^(5/2) + x^{-2}", "4<sup>5/2</sup> + x<sup>-2</sup>"],
  ["y = e^-x + 10^−3", "y = e<sup>-x</sup> + 10<sup>−3</sup>"],
  ["The value is x^2.", "The value is x<sup>2</sup>."],
])("shows %s as math and keeps the typed text for screen readers", (text, html) => {
  const { container } = render(<MathText text={text} />);
  expect(container.querySelector("[aria-hidden]")!.innerHTML).toBe(html);
  expect(container.querySelector(".sr-only")!.textContent).toBe(text);
});

it.each(["Use ^ for powers.", "x > 3 and x < 5"])("does not change %s", (text) => {
  const { container } = render(<MathText text={text} />);
  expect(container.textContent).toBe(text);
});
