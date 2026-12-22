import type { TransferQuestion } from "./transfer-question";

function pair(x: number, y: number) {
  return "⟨" + x + ", " + y + "⟩";
}
function vectorPart(
  id: string,
  label: string,
  x: number,
  y: number,
  alternatives: string[],
  feedback: string,
) {
  const answer = pair(x, y);
  return {
    id,
    label,
    answer,
    choices: [answer, ...alternatives].sort(),
    feedback,
  };
}
function angle(cosine: number) {
  return {
    id: "angle",
    label: "Smaller angle in degrees to the nearest tenth",
    answer: Math.round((Math.acos(cosine) * 1800) / Math.PI) / 10,
    feedback: "Use inverse cosine in degree mode. A negative cosine gives an obtuse angle.",
  };
}
export function vectorsTransfer(row: number, seed: number): TransferQuestion | undefined {
  const k = seed + 1;
  const a = seed % 2 === 0 ? 1 : -1,
    b = seed % 4 < 2 ? -1 : 1;
  const x = 3 * k * a,
    y = 4 * k * b;
  if (row === 934) {
    const u = 4 * k * a,
      v = 3 * k * b;
    return {
      prompt: `Draw vectors OA = ${pair(5 * k, 0)} and OB = ${pair(u, v)} with common tail O. Find angle AOB by the Law of Cosines. Write the equation with the three side lengths on paper.`,
      parts: [
        {
          id: "opposite",
          label: "Side opposite the angle at O",
          answer: "Segment AB",
          choices: ["Segment OA", "Segment AB", "Segment OB"],
          feedback: "Join the two heads. The side opposite O has no endpoint at O.",
        },
        {
          id: "squared",
          label: "Squared distance from A to B",
          answer: (u - 5 * k) ** 2 + v * v,
          feedback: "Square each coordinate difference. Add the squares before taking a root.",
        },
        {
          id: "cosine",
          label: "Cosine of angle AOB",
          answer: u / (5 * k),
          feedback: "Subtract AB² from OA² + OB². Divide by twice the product of OA and OB.",
        },
        angle(u / (5 * k)),
      ],
    };
  }
  if (row === 935) {
    const ax = k - 7,
      ay = 4 - k;
    const m = -a,
      n = 2 * a;
    return {
      prompt: `Draw u from (${ax}, ${ay}) to (${ax + x}, ${ay + y}). Let v = ${pair(m, n)}. Measure direction counterclockwise from the positive x-axis in [0°, 360°). Draw the sum head to tail and show both products.`,
      parts: [
        vectorPart(
          "components",
          "Components of u",
          x,
          y,
          [pair(-x, -y), pair(y, x), pair(-x, y)],
          "Subtract the tail from the head in each coordinate.",
        ),
        {
          id: "magnitude",
          label: "Magnitude of u",
          answer: 5 * k,
          feedback: "Square both signed changes. Take the positive square root of their sum.",
        },
        {
          id: "direction",
          label: "Direction of u in degrees to the nearest tenth",
          answer: [306.9, 233.1, 53.1, 126.9][seed % 4],
          feedback: "Use the reference angle arctan(4/3). Use both signs to select the quadrant.",
        },
        vectorPart(
          "sum",
          "Vector u + v",
          x + m,
          y + n,
          [pair(x - m, y - n), pair(x + m, y - n), pair(x - m, y + n)],
          "Add corresponding components. Keep the signs of both vectors.",
        ),
        vectorPart(
          "scale",
          "Vector −2u",
          -2 * x,
          -2 * y,
          [pair(-x, -y), pair(2 * x, 2 * y), pair(-2 * x, y)],
          "Double each component and reverse both signs.",
        ),
        {
          id: "dot",
          label: "Dot product u · v",
          answer: x * m + y * n,
          feedback:
            "Multiply the two horizontal components. Add the product of the vertical components.",
        },
      ],
    };
  }
  if (row === 965) {
    const c = [1, -1, 2][seed % 3];
    return {
      prompt: `Find a unit vector u in the direction of ${pair(x, y)}. Write u using i and j. Test w = ${c}u for length one and the original direction. Explain what happens if the given vector is zero.`,
      parts: [
        {
          id: "length",
          label: "Length of the given vector",
          answer: 5 * k,
          feedback: "Add the squares of the components and take the positive square root.",
        },
        {
          id: "x",
          label: "Coefficient of i in u",
          answer: x / (5 * k),
          feedback: "Divide the signed horizontal component by the positive length.",
        },
        {
          id: "y",
          label: "Coefficient of j in u",
          answer: y / (5 * k),
          feedback: "Divide the signed vertical component by the same positive length.",
        },
        {
          id: "unit",
          label: "Check length first. Compare directions only if w has length one.",
          choices: ["Same direction", "Length differs from one", "Opposite direction"],
          answer:
            c === 1
              ? "Same direction"
              : c === -1
                ? "Opposite direction"
                : "Length differs from one",
          feedback:
            "The absolute value of the factor gives the new length. A negative factor reverses direction.",
        },
        {
          id: "zero",
          label: "Direction of the zero vector",
          choices: ["Positive x-axis", "No direction", "Positive y-axis"],
          answer: "No direction",
          feedback: "The zero vector has no positive length. You cannot divide by its magnitude.",
        },
      ],
    };
  }
  if (row === 966) {
    const h = 4 * k * b,
      v = 3 * k * a;
    const sx = h,
      sy = 5 * k + v;
    const radicand = sx * sx + sy * sy;
    return {
      prompt: `Use u = ${pair(0, 5 * k)} and v = ${pair(h, v)}. Find the angle by the dot product. Draw the triangle for the sum. Explain which triangle angle is supplementary to the angle between u and v. Check the length with the Law of Cosines.`,
      parts: [
        {
          id: "dot",
          label: "Dot product u · v",
          answer: 5 * k * v,
          feedback: "Add the products of corresponding components. The horizontal product is zero.",
        },
        angle(v / (5 * k)),
        {
          id: "x",
          label: "Horizontal component of u + v",
          answer: sx,
          feedback: "Add the two horizontal components.",
        },
        {
          id: "y",
          label: "Vertical component of u + v",
          answer: sy,
          feedback: "Add the two vertical components with their signs.",
        },
        {
          id: "length",
          label: "Magnitude of u + v",
          answer: "√" + radicand,
          choices: [20, 50, 80, 100].map((n) => "√" + n * k * k),
          feedback: "Square each component of the sum, add the squares and take the square root.",
        },
      ],
    };
  }
  if (row === 936) {
    const z = b * k;
    return {
      prompt: `The position in meters is p(t) = ⟨${x}t, ${z}(5 − t²)⟩ for 1 ≤ t ≤ 3 seconds. Draw the path with an arrow. Use both endpoints to check the average velocity. Explain why the two endpoints alone do not determine the path.`,
      parts: [
        vectorPart(
          "start",
          "Position at 1 second",
          x,
          y,
          [pair(-x, y), pair(x, z), pair(x, -y)],
          "Substitute 1 into both coordinates. Multiply the second coefficient by 5 − 1.",
        ),
        vectorPart(
          "end",
          "Position at 3 seconds",
          3 * x,
          -y,
          [pair(x, -y), pair(3 * x, y), pair(3 * x, 2 * z)],
          "Square 3 before subtracting from 5. Use 3 in both components.",
        ),
        vectorPart(
          "change",
          "Displacement in meters",
          2 * x,
          -2 * y,
          [pair(-2 * x, 2 * y), pair(3 * x, -y), pair(4 * x, 0)],
          "Subtract the initial position from the final position separately along each axis.",
        ),
        vectorPart(
          "velocity",
          "Average velocity in meters per second",
          x,
          -y,
          [pair(2 * x, -2 * y), pair(-x, y), pair(x, y)],
          "Divide both signed changes by the elapsed time of 2 seconds.",
        ),
        {
          id: "distance",
          label: "Distance from the origin at 1 second in meters",
          answer: 5 * k,
          feedback:
            "Use the length of the first position vector. Square each component before adding.",
        },
      ],
    };
  }
  if (row === 967) {
    const h = b * (k + 1),
      v = a * (k - 14);
    const finalSquare = (h + 7 * x) ** 2 + (v + 7 * y) ** 2;
    return {
      prompt: `A cart moves at constant velocity from 0 to 7 seconds. Its position in meters is (${h + 2 * x}, ${v + 2 * y}) at 2 seconds and (${h + 5 * x}, ${v + 5 * y}) at 5 seconds. Write p(t) = ⟨a + ut, b + vt⟩ with its time interval. Explain each sign. Check both observations and endpoints.`,
      parts: [
        vectorPart(
          "initial",
          "Initial position ⟨a, b⟩",
          h,
          v,
          [pair(h + 2 * x, v + 2 * y), pair(h + 4 * x, v + 4 * y), pair(h, v + 4 * y)],
          "Move back two seconds from the first observation. Subtract twice each signed rate.",
        ),
        {
          id: "horizontal",
          label: "Horizontal velocity u in meters per second",
          answer: x,
          feedback: "Divide the change in the first coordinate by 5 − 2.",
        },
        {
          id: "vertical",
          label: "Vertical velocity v in meters per second",
          answer: y,
          feedback: "Divide the change in the second coordinate by 5 − 2.",
        },
        vectorPart(
          "end",
          "Position at 7 seconds",
          h + 7 * x,
          v + 7 * y,
          [pair(h + 5 * x, v + 5 * y), pair(7 * x, 7 * y), pair(h + 2 * x, v + 2 * y)],
          "Add seven times the velocity to the initial position.",
        ),
        {
          id: "speed",
          label: "Speed in meters per second",
          answer: 5 * k,
          feedback: "Take the magnitude of the velocity. Use both rates.",
        },
        {
          id: "final",
          label: "Distance from the origin at 7 seconds in meters",
          answer: "√" + finalSquare,
          choices: [finalSquare, h * h + v * v, 49 * (x * x + y * y)].map((q) => "√" + q).sort(),
          feedback:
            "Use the length of the final position vector. Include both starting coordinates.",
        },
        {
          id: "travel",
          label: "Distance traveled in 7 seconds in meters",
          answer: 35 * k,
          feedback:
            "Multiply the constant speed by 7. A position vector alone cannot give the trip length.",
        },
      ],
    };
  }
  return undefined;
}
