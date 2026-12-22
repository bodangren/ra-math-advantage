// Reconstruct the previous seed text from the authored copy. Compare the entire
// stored activity or section before patching so that local edits cause a conflict.
export function previousTrigPrompt(key: string, mode: "guided" | "independent", prompt: string) {
  const guided = mode === "guided";
  switch (key) {
    case "9.1-2": {
      const prior = prompt.replace(" Keep the same direction for each rotation.", "");
      return guided ? prior.replace(" Then enter the full signed angle measure.", "") : prior;
    }
    case "9.2-4":
      return prompt.replace(" Plot the point.", "");
    case "9.2-5":
      return prompt.replace(
        ". Show your subtraction for teacher review.",
        " and show the subtraction you use.",
      );
    case "9.2-7":
      return guided
        ? prompt.replace("Select the tangent equation.", "Write the tangent equation.")
        : "Use Worksheet #68. A tree is $15\\frac{1}{3}$ feet tall. The tree stands upright on level ground. Parts (a) and (b) show the shadow at two different times. In part (a), find the distance from the top of the tree to the end of its shadow. The 13-degree angle is at the top of the tree between the vertical trunk and the line to the end of the shadow. In part (b), the 58-degree angle is above the ground at the end of the shadow. Find the shadow length. Round each answer to the nearest tenth of a foot.";
    case "9.3-3":
      return prompt
        .replace("Adapted from", "Use")
        .replace(
          "Determine the period of this graph.",
          guided
            ? "The graph shows a repeating sine pattern. Determine its period."
            : "The graph shows a repeating cosine pattern. Determine its period.",
        );
    case "9.3-4":
      return guided
        ? "Use Worksheet #20. A pendulum reaches a high point of $3$ feet and a low point of $1.5$ feet. The time from its low point to a high point is $3$ seconds. It starts at the low point. Find the period, midline, and amplitude. Give a sinusoidal model. Graph one complete cycle using the five quarter-cycle landmarks."
        : prompt.replace(" Measure $t$ in seconds.", "");
    case "9.4-1":
      return prompt.replace(
        ". Measure the horizontal distance between consecutive peaks.",
        ", then use the horizontal distance between matching points on the curve.",
      );
    case "9.4-3":
    case "9.4-4":
      return prompt.replace("amplitude, midline, and period", "amplitude and period");
    case "9.4-5":
      return prompt
        .replace("is signed displacement", "is displacement")
        .replace("period in seconds and the frequency", "period and frequency");
    case "9.4-6":
      return prompt
        .replace("through six complete cycles", "six times")
        .replace(
          "amplitude, midline, period, and cycle frequency",
          "amplitude, period, and cycle frequency",
        );
    case "9.5-1":
    case "9.5-2":
      return prompt
        .replace(" Use the branch through the origin.", "")
        .replace("Give both scale factors and all five", "Give all five");
    case "9.5-3":
    case "9.5-4":
      return prompt.replace(" starting at the asymptote $x=0$", "");
    case "9.5-5":
      return guided
        ? "Use Worksheet Example 5, problem 17. A 300-foot tower casts a shadow of length $y$ at Sun angle $x$. Write the function rule and state its physical domain. Use the right triangle to relate the tower height to the shadow. Then graph one full mathematical branch and enter its two poles and three quarter-cycle points."
        : "Use Worksheet Example 5, problem 16. An acrobat walks on a wire 200 feet above a camera. Let $d$ be the distance from the camera and $x$ the directed viewing angle. Write the function rule. State its period and the physical interval for the usual acute angle of elevation during approach. Use the right triangle to relate the wire height to $d$. Then graph one complete mathematical cycle. Enter all three poles and plot each branch extremum. The negative branch does not represent distance.";
    case "9.6-1":
    case "9.6-2":
      return prompt.replace(
        "Use the signed shift in the given rule. A left shift is negative. Start at that shift and plot five points for one cycle in degrees.",
        key === "9.6-1"
          ? "Then graph one complete cycle from the shifted cosine starting point. Plot the five quarter-cycle points. Use degrees."
          : "Then graph one cycle in degrees. Mark five key points.",
      );
    case "9.6-3":
      return guided
        ? prompt.replace("\\tan x-1", "\\tan\\theta-1")
        : prompt.replace(
            "Start at zero degrees and plot five points for one cycle.",
            "Then graph one cycle in degrees. Mark five key points.",
          );
    case "9.6-4":
      return prompt.replace("how many times", "how often");
    case "9.6-5":
      return prompt.replace(
        "Use positive coefficients for the trigonometric function and the input variable. Use a phase shift",
        "Use a positive amplitude and a phase shift",
      );
    case "9.7-1":
      return prompt.replace("as an exact multiple of $\\pi$ in radians", "radians");
    case "9.7-4":
      return guided
        ? prompt.replace(
            "Two 3-foot kitchen doors meet at the center of a 6-foot opening. A 2-foot cart passes straight through the center. Ignore door thickness and extra clearance.",
            "Each kitchen door is 3 feet wide. The cart is 2 feet wide.",
          )
        : prompt.replace(" Measure the acute angle from south. State which way to turn.", "");
    default:
      return prompt;
  }
}

export function previousTrigWorked(key: string, markdown: string) {
  switch (key) {
    case "9.2-4":
      return markdown.replace(
        "-axis. The angle is coterminal with $180^\\circ$.",
        "-axis, so $\\theta=180^\\circ$.",
      );
    case "9.3-4":
      return markdown.replace(
        "A rider on the rim starts closest to the wall, at a distance of $20$ feet.",
        "A rider starts $20$ feet from the wall.",
      );
    case "9.5-1":
      return (
        markdown +
        "\n\n~~~text\n y\n ↑                 /│\n 1 ─────────────•  │\n 0 ───────────────•─│────→ x\n-1 ───────•       /│\n     −30  −15   0  15  30 (degrees)\n     asymptote       asymptote\n~~~"
      );
    case "9.5-4":
      return (
        markdown +
        "\n\n~~~text\n y\n ↑  │\\\n 4  │            •  /\n 0  │──────•────────→ x\n-4  │ •\n    0°   22.5 45 67.5 90°\n    asymptote             asymptote\n~~~"
      );
    case "9.5-5":
      return markdown
        .replace(
          "A plane tows a banner at a constant height of 1200 feet above level ground at a music festival.",
          "A banner plane is 1200 feet above a music festival.",
        )
        .replace(
          "Draw a horizontal ray from the festival toward the approaching plane. Mark the angle $x$ from that ray to the banner. ",
          "",
        )
        .replace(
          "### Step 2. Write the trigonometric ratio.",
          "~~~text\n         plane •\n               |\\\n  1200 ft      | \\ d\n               |  \\\n festival •----+---\\\n             directed angle x\n~~~\n\n" +
            "### Step 2. Write the trigonometric ratio.",
        )
        .replace(
          "angle of elevation during approach, including the overhead position",
          "usual acute angle of elevation during approach",
        );
    case "9.6-4":
      return markdown.replace(" with a positive leading coefficient", "");
    case "9.7-3":
      return markdown.replace("find the principal angle", "find");
    default:
      return markdown;
  }
}
