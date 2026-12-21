import type { LessonCheck } from "@math-platform/lesson-renderer/components";

export const lessonChecks: Record<string, LessonCheck[]> = {
  "module-10-lesson-2": [
    // 422 → 427
    {
      title: "Justify the intersection of two planes",
      earlierLesson: "Integrated Math 1, Lesson 10.1",
      entry: {
        prompt:
          "Distinct points G and H lie in planes P and Q. Point K lies in P but outside Q. Name the intersection of the planes. Justify your answer with a postulate.",
        choices: ["Segment GH", "Point K", "Line GH", "Plane P"],
        answer: "Line GH",
        explanation:
          "Point K shows that the planes are distinct. Each contains two points of line GH, so each contains that whole line. Two distinct intersecting planes meet in exactly one line.",
      },
      step: {
        prompt:
          "Exactly one line passes through two distinct points. Lines a and b both contain the distinct points S and T. What follows from the rule?",
        choices: ["They meet only at S.", "They are the same line.", "They are parallel lines."],
        answer: "They are the same line.",
        explanation:
          "Both lines pass through S and T. The rule allows only one line through this pair, so a and b name the same line.",
      },
      retry: {
        prompt:
          "A plane that contains two points of a line contains the line. Plane M contains distinct points U and V. What does this rule put in M?",
        choices: ["Only the segment UV", "Only the ray from U through V", "The entire line UV"],
        answer: "The entire line UV",
        explanation:
          "Both U and V lie in M. The rule applies to the line through them, including its points beyond the segment.",
      },
      returnTask: {
        prompt:
          "Points Q, R and S are noncollinear. Plane W contains Q and R but excludes S. What is the intersection of W and the plane determined by Q, R and S? Justify each step.",
        choices: ["Line QR", "Line QS", "Segment QR", "Line RS"],
        answer: "Line QR",
        explanation:
          "Three noncollinear points determine one plane. S makes that plane distinct from W. Each plane contains line QR because it contains Q and R. Their intersection is one line, so it is line QR.",
      },
    },
  ],
  "module-10-lesson-3": [
    // 435 → 433
    {
      title: "Reject a root that makes a length negative",
      earlierLesson: "Integrated Math 1, Lesson 10.3",
      entry: {
        prompt:
          "Point B lies between A and C. The lengths are AB = x², BC = x + 2 and AC = 22. Write the segment equation. Factor the quadratic and check both roots. Which values of x fit?",
        choices: ["−5 only", "4 only", "Both 4 and −5"],
        answer: "4 only",
        explanation:
          "Use AB + BC = AC. Then x² + x + 2 = 22, so x² + x − 20 = 0. Factor to get (x − 4)(x + 5) = 0. The roots are 4 and −5. With 4, the lengths 16 and 6 sum to 22. With −5, the lengths would be 25 and −3. Reject −5 because BC cannot be negative.",
      },
      step: {
        prompt:
          "Point C lies between A and B. Which equation adds the two parts to give the total length?",
        choices: ["AC + CB = AB", "AB + CB = AC", "AB + AC = CB"],
        answer: "AC + CB = AB",
        explanation:
          "The middle point C splits AB into AC and CB. Add the adjacent lengths to get AC + CB = AB.",
      },
      retry: {
        prompt:
          "Point T lies between R and S. The lengths are RT = x², TS = 3x and RS = 28. Which equation adds the two parts?",
        choices: ["x² + 28 = 3x", "3x + 28 = x²", "x² + 3x = 28"],
        answer: "x² + 3x = 28",
        explanation:
          "T splits RS into RT and TS. Substitute the lengths into RT + TS = RS to get x² + 3x = 28.",
      },
      returnTask: {
        prompt:
          "Point E lies between D and F. The lengths are DE = x², EF = 3 − 2x and DF = 18. Write the segment equation. Factor and test each root. Which values of x fit?",
        choices: ["5 only", "−3 only", "Both 5 and −3"],
        answer: "−3 only",
        explanation:
          "Use DE + EF = DF to get x² + 3 − 2x = 18. Then x² − 2x − 15 = 0, so (x − 5)(x + 3) = 0. With 5, the lengths would be 25 and −7. Reject 5. With −3, the lengths 9 and 9 sum to 18. A negative value of x can give positive lengths.",
      },
    },
  ],
  "module-10-lesson-4": [
    // 436 → 437
    {
      title: "Use a map scale to find the actual distance",
      earlierLesson: "Integrated Math 1, Lesson 10.4",
      entry: {
        prompt:
          "A footbridge runs straight from (5, −4) to (−4, 8) on a plan. Each unit represents 7 m. Use the distance formula. Give the length in grid units and meters.",
        choices: [
          "21 units and 147 m",
          "15 units and 105 m",
          "225 units and 1,575 m",
          "15 units and 22 m",
        ],
        answer: "15 units and 105 m",
        explanation:
          "The changes are −4 − 5 = −9 and 8 − (−4) = 12. The length is √((−9)² + 12²) = √225 = 15 units. Multiply 15 by 7 m to get 105 m.",
      },
      step: {
        prompt:
          "Move from (4, 10) to (−3, −14). Which pair gives the changes in x and y, in that order? Which distance follows?",
        choices: [
          "(−7, −24) and 25 units",
          "(7, 24) and 25 units",
          "(−7, −24) and 31 units",
          "(−7, −4) and √65 units",
        ],
        answer: "(−7, −24) and 25 units",
        explanation:
          "Subtract the starting values. The changes are −3 − 4 = −7 and −14 − 10 = −24. The distance is √(49 + 576) = √625 = 25.",
      },
      retry: {
        prompt:
          "Start at (−7, 9) and end at (5, −7). Find the changes in x and y, in that order. Then calculate the distance.",
        choices: [
          "(−12, 16) and 20 units",
          "(12, −16) and 28 units",
          "(12, −16) and 20 units",
          "(−2, 2) and √8 units",
        ],
        answer: "(12, −16) and 20 units",
        explanation:
          "The changes are 5 − (−7) = 12 and −7 − 9 = −16. The distance is √(12² + (−16)²) = √400 = 20.",
      },
      returnTask: {
        prompt:
          "A survey map places two towers at (−12, 8) and (8, −13). One grid unit represents 3 km. Find their straight distance in grid units and kilometers.",
        choices: [
          "41 units and 123 km",
          "29 units and 32 km",
          "841 units and 2,523 km",
          "29 units and 87 km",
        ],
        answer: "29 units and 87 km",
        explanation:
          "The changes are 8 − (−12) = 20 and −13 − 8 = −21. The distance is √(400 + 441) = √841 = 29 units. The towers are 29 × 3 = 87 km apart.",
      },
    },
  ],
  "module-11-lesson-7": [
    // 464 → 463
    {
      title: "Find area bounds from rounded side lengths",
      earlierLesson: "Integrated Math 1, Lesson 11.7",
      entry: {
        prompt:
          "A rectangular tile measures 5 cm by 7 cm to the nearest centimeter. Round halfway values up. Give the range for each side. What are the tightest bounds for its area A?",
        choices: ["29.25 < A ≤ 41.25 cm²", "34.5 ≤ A < 35.5 cm²", "29.25 ≤ A < 41.25 cm²"],
        answer: "29.25 ≤ A < 41.25 cm²",
        explanation:
          "The side lengths in centimeters satisfy 4.5 ≤ a < 5.5 and 6.5 ≤ b < 7.5. Both are positive. The minimum area is 4.5 × 6.5 = 29.25 cm². The upper bound is 5.5 × 7.5 = 41.25 cm². Neither upper endpoint is possible.",
      },
      step: {
        prompt:
          "A length L rounds to 14 cm to the nearest centimeter. Round halfway values up. What is the range of L?",
        choices: ["13.5 < L ≤ 14.5 cm", "13.5 ≤ L < 14.5 cm", "13 ≤ L < 15 cm"],
        answer: "13.5 ≤ L < 14.5 cm",
        explanation:
          "Move half a centimeter on each side of 14 cm. The value 13.5 cm rounds to 14 cm. The value 14.5 cm rounds to 15 cm, so exclude it.",
      },
      retry: {
        prompt:
          "A width w rounds to 2.4 m to the nearest tenth of a meter. Round halfway values up. Which bounds apply?",
        choices: ["2.35 ≤ w < 2.45 m", "2.35 < w ≤ 2.45 m", "2.3 ≤ w < 2.5 m"],
        answer: "2.35 ≤ w < 2.45 m",
        explanation:
          "Half a tenth of a meter is 0.05 m. Subtract and add 0.05 to get 2.35 and 2.45. The lower endpoint rounds up to 2.4 m. The upper one rounds up to 2.5 m.",
      },
      returnTask: {
        prompt:
          "A rectangular floor has length 3.2 m to the nearest tenth of a meter. Its width is 3 m to the nearest meter. Round halfway values up. Find each side interval. What are the tightest bounds for area A?",
        choices: ["7.875 < A ≤ 11.375 m²", "9.2925 ≤ A < 9.9125 m²", "7.875 ≤ A < 11.375 m²"],
        answer: "7.875 ≤ A < 11.375 m²",
        explanation:
          "The lengths in meters satisfy 3.15 ≤ a < 3.25 and 2.5 ≤ b < 3.5. Both are positive. The minimum area is 3.15 × 2.5 = 7.875 m². The upper bound is 3.25 × 3.5 = 11.375 m². Exclude the upper bound because both upper endpoints round up.",
      },
    },
  ],
  "module-12-lesson-6": [
    // 474 → 478
    {
      title: "Give reasons for equal supplements and right angles",
      earlierLesson: "Integrated Math 1, Lesson 12.4",
      entry: {
        prompt:
          "Angles J and K are supplementary. Angles L and M are supplementary. Angles J and L are congruent. Write a two-column proof that K and M are congruent. After writing the sums, how do you prove that K and M have equal measures?",
        choices: [
          "Add both sums.",
          "Use the definition of vertical angles.",
          "Subtract equal measures from 180°.",
          "Use the definition of complements.",
        ],
        answer: "Subtract equal measures from 180°.",
        explanation:
          "List the givens. Each pair sums to 180° by the definition of supplements. The measures of J and L are equal by congruence. Subtract them from 180° to get equal measures for K and M. Equal measures give congruent angles.",
      },
      step: {
        prompt:
          "Ray BD bisects ∠ABC. After the given, a proof states ∠ABD ≅ ∠DBC. Which reason belongs in the second column?",
        choices: [
          "Definition of a midpoint",
          "Definition of an angle bisector",
          "Addition property of equality",
        ],
        answer: "Definition of an angle bisector",
        explanation:
          "An angle bisector divides an angle into two congruent angles. The given bisector BD creates exactly the pair in this row.",
      },
      retry: {
        prompt:
          "In a two-column proof, the previous row gives u + w = v + w. The next row gives u = v. Which property justifies the step?",
        choices: [
          "Subtraction property of equality",
          "Reflexive property of equality",
          "Definition of supplementary angles",
        ],
        answer: "Subtraction property of equality",
        explanation: "Subtract w from both sides. The common term cancels. This leaves u = v.",
      },
      returnTask: {
        prompt:
          "Angles P and Q are complementary. Angles S and T are complementary. P and S are congruent. Ray BD lies inside ∠ABC. Its two parts ∠ABD and ∠DBC have the measures of P and T, respectively. Write a two-column proof that ∠ABC is right. Which reasons finish the proof?",
        choices: [
          "Segment addition and the midpoint definition",
          "The linear pair theorem and subtraction",
          "Vertical angles and the definition of supplements",
          "Angle addition and the definition of a right angle",
        ],
        answer: "Angle addition and the definition of a right angle",
        explanation:
          "The two sums are 90° by definition. Subtract the equal measures of P and S to show that Q and T have equal measures. Substitute T for Q in the first sum. By the given measures and angle addition, ∠ABC measures 90°. It is right by definition.",
      },
    },
  ],
  "module-12-lesson-8": [
    // 52 → 481
    {
      title: "Interpret a slope with its units",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A freezer cools at a constant rate. Its temperature is 9 °C after 2 hours and −15 °C after 6 hours. What slope describes the temperature change? Explain the sign.",
        choices: ["6 °C per hour", "−24 °C per hour", "−6 °C per hour", "−1/6 hour per °C"],
        answer: "−6 °C per hour",
        explanation:
          "The temperature falls by 24 °C in 4 hours. The slope is (−15 − 9)/(6 − 2) = −6 °C per hour. Each hour the temperature drops by 6 °C.",
      },
      step: {
        prompt: "Find the slope from (−4, −8) to (−4, 1). Reverse the point order to check.",
        choices: ["0", "Undefined", "9", "−9"],
        answer: "Undefined",
        explanation:
          "The change in x is zero. The two orders give 9/0 and −9/0. Both quotients are undefined because the line is vertical.",
      },
      retry: {
        prompt:
          "Compute the slope through (−8, 2) and (5, 2) in both orders. What value do you get?",
        choices: ["Undefined", "13", "−13", "0"],
        answer: "0",
        explanation:
          "The rise is zero and the run is 13 or −13. Both quotients are zero because the line is horizontal.",
      },
      returnTask: {
        prompt:
          "A vine grows at a constant rate. Its length goes from 34 cm in week 3 to 74 cm in week 8. What slope describes length against time? Explain its meaning.",
        choices: ["8 cm per week", "40 cm per week", "−8 cm per week", "1/8 week per cm"],
        answer: "8 cm per week",
        explanation:
          "Use the change in length over the change in time. The slope is (74 − 34)/(8 − 3) = 40/5 = 8 cm per week. The vine grows 8 cm each week.",
      },
    },
    // 106 → 482
    {
      title: "Find parallel and perpendicular lines through a point",
      earlierLesson: "Integrated Math 1, Lesson 5.1",
      entry: {
        prompt:
          "Use the line y = 3x + 4. Through (3, 2), write the parallel line and then the perpendicular line. Check both intercepts.",
        choices: [
          "y = 3x + 4 and y = −x/3 + 3",
          "y = 3x − 7 and y = x/3 + 1",
          "y = 3x − 7 and y = −x/3 + 3",
          "y = 3x − 7 and y = −3x + 11",
        ],
        answer: "y = 3x − 7 and y = −x/3 + 3",
        explanation:
          "The slopes are 3 and −1/3. Use b = y − mx. The intercepts are 2 − 9 = −7 and 2 − (−1) = 3. The parallel line has a different intercept from the given line. The perpendicular slopes have product −1.",
      },
      step: {
        prompt:
          "A line has slope −2 and passes through (−4, 9). Find its equation in slope-intercept form.",
        choices: ["y = −2x + 17", "y = −2x + 9", "y = 2x + 1", "y = −2x + 1"],
        answer: "y = −2x + 1",
        explanation:
          "Use y = mx + b. Substitute 9 = (−2)(−4) + b. Subtract 8 to get b = 1. The line is y = −2x + 1.",
      },
      retry: {
        prompt: "A line through (−8, −9) has slope 1/4. Write it in slope-intercept form.",
        choices: ["y = x/4 − 7", "y = x/4 − 11", "y = x/4 − 9", "y = 4x + 23"],
        answer: "y = x/4 − 7",
        explanation:
          "Substitution gives −9 = −8/4 + b. Add 2 to get b = −7. The line is y = x/4 − 7.",
      },
      returnTask: {
        prompt:
          "Start with x + 2y = 8. Through (4, 5), write the parallel line and then the perpendicular line. Check that the parallel line is distinct.",
        choices: [
          "y = −x/2 + 4 and y = 2x − 3",
          "y = −x/2 + 7 and y = 2x − 3",
          "y = −x/2 + 7 and y = −2x + 13",
          "y = x/2 + 3 and y = 2x − 3",
        ],
        answer: "y = −x/2 + 7 and y = 2x − 3",
        explanation:
          "The original line is y = −x/2 + 4. Use slopes −1/2 and 2. Substitution gives b = 5 − (−2) = 7 and b = 5 − 8 = −3. The parallel intercept 7 differs from 4. The product of the two slopes is −1.",
      },
    },
  ],
  "module-13-lesson-2": [
    // 493 → 492
    {
      title: "Find a translation and use it on another point",
      earlierLesson: "Integrated Math 1, Lesson 13.2",
      entry: {
        prompt:
          "A translation takes (2, −5) to (−3, 3). Find the vector and use it to move (2, −6). Give both results.",
        choices: [
          "⟨5, −8⟩ and (7, −14)",
          "⟨−5, 8⟩ and (−3, 2)",
          "⟨−5, 8⟩ and (−3, −14)",
          "⟨8, −5⟩ and (10, −11)",
        ],
        answer: "⟨−5, 8⟩ and (−3, 2)",
        explanation:
          "Subtract the original coordinates to get ⟨−3 − 2, 3 − (−5)⟩ = ⟨−5, 8⟩. Add that vector to the second point. Its image is (2 − 5, −6 + 8) = (−3, 2).",
      },
      step: {
        prompt: "Move the point (4, −9) by ⟨−7, 8⟩. Where does it land?",
        choices: ["(11, −17)", "(12, −16)", "(−3, −1)", "(−3, −17)"],
        answer: "(−3, −1)",
        explanation:
          "Add −7 to the x-coordinate and 8 to the y-coordinate. The image is (4 − 7, −9 + 8) = (−3, −1).",
      },
      retry: {
        prompt: "Apply ⟨6, −5⟩ to (−4, −2). Which point is the image?",
        choices: ["(2, −7)", "(−10, 3)", "(−9, 4)", "(2, 3)"],
        answer: "(2, −7)",
        explanation:
          "The translation goes right 6 and down 5. Add each component to its coordinate to get (−4 + 6, −2 − 5) = (2, −7).",
      },
      returnTask: {
        prompt:
          "A translation moves (−5, 2) to (1, −1). Find its vector. Then apply it to (−7, 4). Which pair gives both results?",
        choices: [
          "⟨−6, 3⟩ and (−13, 7)",
          "⟨6, −3⟩ and (−1, 7)",
          "⟨−3, 6⟩ and (−10, 10)",
          "⟨6, −3⟩ and (−1, 1)",
        ],
        answer: "⟨6, −3⟩ and (−1, 1)",
        explanation:
          "Subtract to get ⟨1 − (−5), −1 − 2⟩ = ⟨6, −3⟩. Add to get (−7 + 6, 4 − 3) = (−1, 1).",
      },
    },
  ],
  "module-14-lesson-2": [
    // 474 → 509
    {
      title: "Prove congruence by matching all six parts",
      earlierLesson: "Integrated Math 1, Lesson 12.4",
      entry: {
        prompt:
          "In triangles LMN and FGH, LM = HF, MN = FG and NL = GH. Also ∠L ≅ ∠H and ∠M ≅ ∠F. Write a two-column proof by definition. Which two statements finish it in the given correspondence?",
        choices: ["∠N ≅ ∠H and △LMN ≅ △FGH", "∠N ≅ ∠G and △LMN ≅ △HFG", "∠N ≅ ∠G and △LMN ≅ △FHG"],
        answer: "∠N ≅ ∠G and △LMN ≅ △HFG",
        explanation:
          "List the three side matches and two angle matches as givens. The third angles theorem gives ∠N ≅ ∠G. All six parts now match in order L to H, M to F and N to G. The definition of congruent triangles gives △LMN ≅ △HFG.",
      },
      step: {
        prompt:
          "A proof starts with the given that B is the midpoint of AC. Which reason justifies the next row AB = BC?",
        choices: [
          "Definition of congruent triangles",
          "Reflexive property of equality",
          "Definition of midpoint",
        ],
        answer: "Definition of midpoint",
        explanation:
          "The midpoint divides a segment into two segments of equal length. B divides AC into AB and BC.",
      },
      retry: {
        prompt:
          "A proof lists JK = PQ and PQ = RS as givens. Which reason supports JK = RS in the next row?",
        choices: [
          "Transitive property of equality",
          "Definition of a bisector",
          "Addition property of equality",
        ],
        answer: "Transitive property of equality",
        explanation:
          "Both lengths equal PQ. The transitive property links the two equalities through PQ to give JK = RS.",
      },
      returnTask: {
        prompt:
          "In triangles STU and HJK, ST = JK, TU = KH and SU = JH. Also ∠S ≅ ∠J and ∠U ≅ ∠H. Write a paragraph proof by definition. Pair each statement with its reason. Which ending matches the givens?",
        choices: ["∠T ≅ ∠J and △STU ≅ △KJH", "∠T ≅ ∠K and △STU ≅ △HKJ", "∠T ≅ ∠K and △STU ≅ △JKH"],
        answer: "∠T ≅ ∠K and △STU ≅ △JKH",
        explanation:
          "The given angles match S to J and U to H. The third angles theorem matches T to K. The three given side pairs agree with this order. All six parts match, so △STU ≅ △JKH by definition.",
      },
    },
  ],
  "module-14-lesson-3": [
    // 474 → 511
    {
      title: "Write proof rows for three sides or an included angle",
      earlierLesson: "Integrated Math 1, Lesson 12.4",
      entry: {
        prompt:
          "F is the midpoint of EG. T lies off line EG and ET = GT. Write a two-column proof using three pairs of sides. Which final row matches the midpoint halves and the common side?",
        choices: ["△EFT ≅ △GTF by SSS", "△EFT ≅ △GFT by SAS", "△EFT ≅ △GFT by SSS"],
        answer: "△EFT ≅ △GFT by SSS",
        explanation:
          "Record the givens. EF = GF follows from the midpoint definition. FT = FT follows from reflexivity. ET = GT is given. These three pairs give △EFT ≅ △GFT by side-side-side (SSS).",
      },
      step: {
        prompt:
          "Triangles LMN and PMN share side MN. Which reason justifies MN = MN in a two-column proof?",
        choices: [
          "Reflexive property of equality",
          "Definition of midpoint",
          "Third angles theorem",
        ],
        answer: "Reflexive property of equality",
        explanation:
          "The length MN equals itself. The reflexive property supplies this row without any midpoint condition.",
      },
      retry: {
        prompt:
          "Lines KL and LM are perpendicular. What reason lets a proof state that ∠KLM is a right angle?",
        choices: [
          "Definition of parallel lines",
          "Definition of perpendicular lines",
          "Vertical angles theorem",
        ],
        answer: "Definition of perpendicular lines",
        explanation:
          "Perpendicular lines form right angles where they meet. KL and LM meet at L, so ∠KLM is right.",
      },
      returnTask: {
        prompt:
          "In triangles WXY and RXS, WX = RX and XY = XS. The rays XW and XR are opposite. The rays XY and XS are opposite. Write a two-column proof using the angles at X. Which conclusion fits?",
        choices: ["△WXY ≅ △RXS by SSS", "△WXY ≅ △RXS by SAS", "△WXY ≅ △SXR by SAS"],
        answer: "△WXY ≅ △RXS by SAS",
        explanation:
          "List the equalities and opposite rays as givens. The vertical angles theorem gives ∠WXY ≅ ∠RXS. These angles lie between the matched sides. The side-angle-side (SAS) postulate gives △WXY ≅ △RXS.",
      },
    },
    // 476 → 511
    {
      title: "Connect the facts in a flow proof for SSS or SAS",
      earlierLesson: "Integrated Math 1, Lesson 12.4",
      entry: {
        prompt:
          "Segments AD and BE cross at C. AC = DC and BC = EC. Draw a flow proof of △ACB ≅ △DCE. What supplies the missing branch and the final reason?",
        choices: [
          "Parallel lines, then SAS",
          "The midpoint definition, then SSS",
          "Vertical angles, then SAS",
        ],
        answer: "Vertical angles, then SAS",
        explanation:
          "The two given side equalities enter the last box. The crossing gives ∠ACB ≅ ∠DCE by the vertical angles theorem. These included angles complete the side-angle-side (SAS) proof.",
      },
      step: {
        prompt:
          "In a flow proof, the box “D is the midpoint of CE” has one arrow labeled “definition of midpoint.” Which fact belongs at its tip?",
        choices: ["CE = DE", "CD = DE", "CD = CE"],
        answer: "CD = DE",
        explanation:
          "The midpoint divides CE into equal parts. Those parts are CD and DE. The arrow therefore leads to CD = DE.",
      },
      retry: {
        prompt:
          "Ray XY lies inside ∠WXZ. Its two parts measure 28° and 37°. A flow proof combines these facts to show m∠WXZ = 65°. Which reason joins them?",
        choices: ["Angle addition", "Subtraction property", "Definition of an angle bisector"],
        answer: "Angle addition",
        explanation:
          "The interior ray divides ∠WXZ into adjacent parts. The angle addition postulate gives the whole measure as 28° + 37° = 65°.",
      },
      returnTask: {
        prompt:
          "H and K are on opposite sides of line LM. LH = LK and MH = MK. Draw a flow proof of △LHM ≅ △LKM. Use the two given equalities and LM = LM directly. What enters the last box and what reason finishes it?",
        choices: [
          "Two angle pairs and one side, then ASA",
          "Two sides and their included angle, then SAS",
          "Three pairs of equal sides, then SSS",
        ],
        answer: "Three pairs of equal sides, then SSS",
        explanation:
          "The givens supply two pairs. Reflexivity gives LM = LM. Draw an arrow from each equality to the congruence box. The three pairs prove △LHM ≅ △LKM by side-side-side (SSS).",
      },
    },
    // 512 → 511
    {
      title: "Choose the included angles for a congruence proof",
      earlierLesson: "Integrated Math 1, Lesson 14.3",
      entry: {
        prompt:
          "In triangles JKL and UVW, JK = UV and KL = VW. Which extra pair of angles lets you prove △JKL ≅ △UVW directly by side-angle-side (SAS)? Write the proof as a paragraph.",
        choices: ["∠J ≅ ∠U", "∠K ≅ ∠V", "∠L ≅ ∠W"],
        answer: "∠K ≅ ∠V",
        explanation:
          "JK and KL meet at K. UV and VW meet at V. With ∠K ≅ ∠V, the equal sides surround congruent angles. SAS gives △JKL ≅ △UVW.",
      },
      step: {
        prompt: "Which angle lies between RQ and QP in △PQR?",
        choices: ["∠QRP", "∠RPQ", "∠RQP"],
        answer: "∠RQP",
        explanation: "The sides meet at Q. Put Q in the middle of the angle name to get ∠RQP.",
      },
      retry: {
        prompt:
          "In triangles CDE and GHI, CD = GH and DE = HI. Which angles do these pairs of sides include?",
        choices: ["∠D and ∠H", "∠C and ∠G", "∠E and ∠I"],
        answer: "∠D and ∠H",
        explanation:
          "The common endpoint of CD and DE is D. The common endpoint of GH and HI is H. These are the vertices of the included angles.",
      },
      returnTask: {
        prompt:
          "RS = LN, RT = LM and ∠SRT ≅ ∠NLM. Draw a flow proof from these facts. Which conclusion and reason fit the given correspondence?",
        choices: ["△RST ≅ △LMN by SAS", "△RST ≅ △LNM by SSS", "△RST ≅ △LNM by SAS"],
        answer: "△RST ≅ △LNM by SAS",
        explanation:
          "The equal sides meet at R and L. The given angles lie between them. Match S to N and T to M. Both side facts and the angle fact lead to △RST ≅ △LNM by SAS.",
      },
    },
  ],
  "module-14-lesson-4": [
    // 474 → 515
    {
      title: "Justify the side choice in a two-column proof",
      earlierLesson: "Integrated Math 1, Lesson 12.4",
      entry: {
        prompt:
          "In triangles FGH and JKL, ∠F ≅ ∠K, ∠G ≅ ∠J and FG = KJ. Write a two-column proof. Use the given angle pairs directly. Which final row fits?",
        choices: ["△FGH ≅ △KJL by ASA", "△FGH ≅ △JKL by ASA", "△FGH ≅ △KJL by AAS"],
        answer: "△FGH ≅ △KJL by ASA",
        explanation:
          "Enter both angle pairs and the side equality as givens. FG joins F to G and KJ joins K to J. The matched side lies between the known angles. Angle-side-angle (ASA) gives △FGH ≅ △KJL.",
      },
      step: {
        prompt:
          "The first row gives m∠U = m∠V. The next states ∠U ≅ ∠V. Which reason belongs beside that statement?",
        choices: [
          "Definition of perpendicular lines",
          "Definition of supplementary angles",
          "Definition of congruent angles",
        ],
        answer: "Definition of congruent angles",
        explanation:
          "Congruent angles have equal measures. The definition also lets you use equal measures to show congruence.",
      },
      retry: {
        prompt:
          "In a two-column proof, m∠P = m∠Q and m∠P + m∠R = 90°. Which operation produces m∠Q + m∠R = 90° from these rows?",
        choices: ["Division", "Substitution", "Subtraction"],
        answer: "Substitution",
        explanation:
          "Replace m∠P in the sum with the equal quantity m∠Q. This substitution leaves the sum equal to 90°.",
      },
      returnTask: {
        prompt:
          "In triangles CDE and PQR, ∠C ≅ ∠R, ∠D ≅ ∠Q and DE = QP. Write a two-column proof with these givens. Without finding another angle, which row completes it?",
        choices: ["△CDE ≅ △RQP by ASA", "△CDE ≅ △RQP by AAS", "△CDE ≅ △QRP by AAS"],
        answer: "△CDE ≅ △RQP by AAS",
        explanation:
          "List the two angle pairs and side equality as givens. CD and RQ lie between the known angles. DE and QP do not. Angle-angle-side (AAS) gives △CDE ≅ △RQP.",
      },
    },
    // 476 → 515
    {
      title: "Trace angle and side facts in a flow proof",
      earlierLesson: "Integrated Math 1, Lesson 12.4",
      entry: {
        prompt:
          "B and D lie on opposite sides of line AC. Ray CA bisects ∠BCD. Also ∠ABC ≅ ∠ADC. Draw a flow proof of △ABC ≅ △ADC. Use only these angle pairs and AC. Which reason fits the last box?",
        choices: [
          "ASA with the shared side",
          "SAS with the shared side",
          "AAS with the shared side",
        ],
        answer: "AAS with the shared side",
        explanation:
          "The bisector gives ∠BCA ≅ ∠ACD. The other pair is given. Reflexivity gives AC = AC. This side does not join the known angles at B and C or D and C. The three branches prove congruence by angle-angle-side (AAS).",
      },
      step: {
        prompt:
          "Ray JK bisects ∠HJL. In a flow proof, a single arrow leads from this fact to which conclusion by definition?",
        choices: ["∠HJK ≅ ∠KJL", "HJ = JL", "∠HJL ≅ ∠KJL"],
        answer: "∠HJK ≅ ∠KJL",
        explanation:
          "The bisector creates two congruent angles with the same vertex J. Its ray JK separates ∠HJK and ∠KJL.",
      },
      retry: {
        prompt:
          "Lines BD and CE intersect at A. A lies between B and D and between C and E. Which rule labels the arrow to ∠BAC ≅ ∠DAE?",
        choices: [
          "All right angles are congruent.",
          "Vertical angles are congruent.",
          "All supplementary angles are congruent.",
        ],
        answer: "Vertical angles are congruent.",
        explanation:
          "The sides of one angle are opposite rays to the sides of the other. This makes the angles vertical. Vertical angles are congruent.",
      },
      returnTask: {
        prompt:
          "Triangles UVW and XYZ have right angles at U and X. Also ∠V ≅ ∠Y and UV = XY. Draw a flow proof of △UVW ≅ △XYZ. Which reason uses these facts directly?",
        choices: [
          "AAS with a side outside the angle pair",
          "SAS with two side pairs",
          "ASA with the included side",
        ],
        answer: "ASA with the included side",
        explanation:
          "The right angles are congruent. The other angle pair and side equality are given. UV and XY join the two known angles in each triangle. Draw these three arrows into the conclusion by angle-side-angle (ASA).",
      },
    },
  ],
  "module-14-lesson-5": [
    // 474 → 518
    {
      title: "Prove that two right triangle frames match",
      earlierLesson: "Integrated Math 1, Lesson 12.4",
      entry: {
        prompt:
          "Each of two triangular supports has a vertical post perpendicular to a level base. Each post is 8 m long. Each diagonal from the top to the far end of its base is 17 m long. Write a two-column proof of congruence. Which right triangle theorem uses these lengths directly?",
        choices: ["Leg-leg", "Hypotenuse-leg", "Leg-angle"],
        answer: "Hypotenuse-leg",
        explanation:
          "Perpendicular parts give right angles. The opposite diagonals are the hypotenuses. Their lengths match by the given 17 m. The posts give equal legs by the given 8 m. The hypotenuse-leg theorem proves congruence.",
      },
      step: {
        prompt:
          "The given angle at the foot of a ladder measures 90°. A proof labels it a right angle. Which reason supports this row?",
        choices: [
          "Definition of an angle bisector",
          "Addition property of equality",
          "Definition of a right angle",
        ],
        answer: "Definition of a right angle",
        explanation:
          "An angle with measure 90° is a right angle by definition. This row establishes the right angle before a right triangle theorem is used.",
      },
      retry: {
        prompt:
          "Two triangular panels share brace RS. What justifies the row RS = RS in a proof about the panels?",
        choices: [
          "Reflexive property of equality",
          "Definition of perpendicular lines",
          "Triangle angle sum theorem",
        ],
        answer: "Reflexive property of equality",
        explanation:
          "Both triangles use the very same brace. Its length equals itself by reflexivity.",
      },
      returnTask: {
        prompt:
          "Two triangular shelf brackets each have a 26 cm wall arm and a 40 cm shelf arm. Each pair of arms meets at a right angle. Write a paragraph proof that the brackets form congruent triangles. Which right triangle theorem uses the given lengths directly?",
        choices: ["Hypotenuse-angle", "Hypotenuse-leg", "Leg-leg"],
        answer: "Leg-leg",
        explanation:
          "Each bracket forms a right triangle by the given angle. The arms meet at that angle, so they are the legs. Both wall arms match and both shelf arms match. The leg-leg theorem proves congruence.",
      },
    },
  ],
  "module-14-lesson-6": [
    // 474 → 519
    {
      title: "Choose the isosceles triangle theorem or its converse",
      earlierLesson: "Integrated Math 1, Lesson 12.4",
      entry: {
        prompt:
          "In △JKL, JK = JL. In △MNP, ∠M ≅ ∠K and ∠P ≅ ∠L. Write a two-column proof that MN = NP. Which order uses the Isosceles Triangle Theorem and its converse?",
        choices: ["Converse, then theorem", "Theorem twice", "Theorem, then converse"],
        answer: "Theorem, then converse",
        explanation:
          "Enter the givens. JK = JL gives ∠L ≅ ∠K by the theorem. The given matches and transitivity give ∠M ≅ ∠P. The converse makes their opposite sides equal, so NP = MN.",
      },
      step: {
        prompt:
          "A proof gives segment AB congruent to segment AC. The next row states AB = AC. Which reason converts this congruence to equal lengths?",
        choices: [
          "Definition of congruent segments",
          "Definition of supplementary angles",
          "Reflexive property of equality",
        ],
        answer: "Definition of congruent segments",
        explanation:
          "Segments are congruent exactly when their lengths are equal. The next row gives that equality.",
      },
      retry: {
        prompt: "Previous rows show ∠J ≅ ∠K and ∠K ≅ ∠L. What reason permits ∠J ≅ ∠L?",
        choices: [
          "Definition of perpendicular lines",
          "Transitive property of congruence",
          "Addition property of equality",
        ],
        answer: "Transitive property of congruence",
        explanation:
          "Both rows use the same middle angle K. Transitivity links the first angle to the last.",
      },
      returnTask: {
        prompt:
          "In △BCD, ∠B ≅ ∠D. In △FGH, FG = BC and FH = CD. Write a two-column proof that ∠G ≅ ∠H. Which order uses the Isosceles Triangle Theorem and its converse?",
        choices: ["Converse twice", "Theorem, then converse", "Converse, then theorem"],
        answer: "Converse, then theorem",
        explanation:
          "Record the given angle and side matches. By the converse, the sides CD and BC opposite B and D are equal. Substitute to get FG = FH. By the theorem, the opposite angles H and G are congruent.",
      },
    },
  ],
};
