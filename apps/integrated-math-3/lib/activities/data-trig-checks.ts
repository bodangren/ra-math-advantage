import type { StepCheck } from "./step-check";

const sample: StepCheck = [
  "IM1 Lesson 9.3",
  "Of 300 students, 24 answer a poll. Who is in the sample?",
  "The 24 respondents",
  "All 300 students",
  "The 276 who did not respond",
  "Identify who supplied data.",
  "The sample consists of the 24 students whose responses were recorded.",
];
const population: StepCheck = [
  "IM1 Lesson 9.3",
  "A poll of 40 riders estimates the opinions of all city bus riders. Who is the target population?",
  "All city bus riders",
  "Only the 40 respondents",
  "Every city resident",
  "Whose views should the estimate describe?",
  "The sample is small, but the estimate is about all city bus riders.",
];
const systematic: StepCheck = [
  "Current step",
  "After a random start, a researcher selects every fifth entry. What method is this?",
  "Systematic sampling",
  "Voluntary response",
  "A census",
  "Look at the interval between selections.",
  "The interval stays at five entries. A census would include every entry.",
];
const samplingBias: StepCheck = [
  "IM1 Lesson 9.3",
  "Which sample is most likely to overstate school interest in chess?",
  "Chess club members only",
  "All students",
  "A random sample from each grade",
  "Consider who is missing.",
  "Students outside the club have no opportunity to respond to the club survey.",
];
const coverage: StepCheck = [
  "IM1 Lesson 9.3",
  "A survey of all residents uses a list of homeowners. Who has no chance of selection if excluded from this list?",
  "Renters who own no home",
  "Homeowners on the list",
  "Every homeowner",
  "An unbiased draw cannot repair a missing group.",
  "Random selection from a list still leaves out anyone absent from that list.",
];
const leading: StepCheck = [
  "IM1 Lesson 9.3",
  "Which question encourages a yes answer?",
  "Should we keep our wonderful library?",
  "Should we keep the library?",
  "How often do you visit the library?",
  "Look for praise in the question.",
  "The adjective “wonderful” suggests a favorable judgment.",
];
const neutral: StepCheck = [
  "IM1 Lesson 9.3",
  "Which replacement asks for a preference without suggesting one?",
  "Which route do you prefer?",
  "Why prefer the slow route?",
  "Is the new route better as everyone says?",
  "Remove judgments from the question.",
  "Asking for a preference allows either route. The other questions suggest an answer.",
];
const purpose: StepCheck = [
  "Current step",
  "A clinic asks how long patients waited. Which quantity can it estimate?",
  "Reported waiting time",
  "Treatment effectiveness",
  "Effect of hiring more staff",
  "Use the variable the clinic measured.",
  "The clinic requested times. It did not compare treatments or staffing levels.",
];
const survey: StepCheck = [
  "Current step",
  "A researcher asks people which games they play. What kind of study is this?",
  "A survey",
  "A randomized experiment",
  "A simulation",
  "Consider how the researcher obtained data.",
  "Participants report information. Nobody assigns a treatment or generates artificial trials.",
];
const observe: StepCheck = [
  "Current step",
  "A scientist records wild birds at a pond without feeding them. What kind of study is this?",
  "Observational study",
  "Sample survey",
  "Controlled experiment",
  "Check for interviews and assigned treatments.",
  "The scientist records existing behavior without asking questions or assigning a treatment.",
];
const treatment: StepCheck = [
  "Current step",
  "Which action makes a study an experiment?",
  "Assign a diet to each group",
  "Ask which diet people chose",
  "Record existing diet choices",
  "Find the deliberate change.",
  "An experiment assigns a treatment. Recording choices alone leaves the diet unchanged.",
];
const mean: StepCheck = [
  "IM1 Lesson 9.1",
  "Find the mean of 3, 3 and 9.",
  "5",
  "3",
  "7.5",
  "Count repeated observations separately.",
  "Divide the sum 15 by the three observations to get 5.",
];
const higher: StepCheck = [
  "IM1 Lesson 9.6",
  "Group A totals 24 in 4 trials. Group B totals 30 in 6 trials. Which mean is greater?",
  "A",
  "B",
  "They are equal",
  "Divide each total by its own count.",
  "The means are 6 for A and 5 for B. The larger total does not give the larger mean.",
];
const association: StepCheck = [
  "IM1 Lesson 5.4",
  "An observational study finds that taller plants get more light. What does this show?",
  "An association in the data",
  "Light alone explained all height differences",
  "Height must cause more light",
  "The study did not assign light levels.",
  "Other differences such as water supply may explain the pattern. The study alone cannot prove cause.",
];
const confound: StepCheck = [
  "IM1 Lesson 5.4",
  "One team trains outdoors for 20 minutes and another indoors for 40. What else changes with location?",
  "Training duration",
  "Only the location",
  "The unit of time",
  "Compare both descriptions.",
  "The duration also differs. A difference in results cannot be attributed to location alone.",
];
const control: StepCheck = [
  "Current step",
  "One group uses a new filter and the other keeps its usual filter. Which group is the control?",
  "The usual filter group",
  "The new filter group",
  "Both groups together",
  "Identify the comparison condition.",
  "The usual filter provides the baseline for measuring the effect of the new filter.",
];
const experimental: StepCheck = [
  "Current step",
  "A trial compares a new fertilizer with no fertilizer. Which group receives the treatment?",
  "Plants given fertilizer",
  "Plants without fertilizer",
  "All plants",
  "Identify the variable introduced in the trial.",
  "Applying the new fertilizer defines the experimental group.",
];
const assign: StepCheck = [
  "Current step",
  "Which method randomly assigns two treatments?",
  "Use a fair coin for each person",
  "Let people choose",
  "Separate people by age",
  "Each person must have a chance of either treatment.",
  "The coin gives each person the same chance of either treatment.",
];
const hold: StepCheck = [
  "Current step",
  "A trial compares fertilizers. What should the researcher keep the same to isolate the effect?",
  "Water per plant",
  "Fertilizer type",
  "Plant growth after treatment",
  "Keep other growing conditions alike.",
  "Water also affects growth. Vary the fertilizer and measure the growth.",
];
const decimal: StepCheck = [
  "Entry skill",
  "Write 37% as a probability.",
  "0.37",
  "3.7",
  "0.037",
  "Percent means per hundred.",
  "Divide 37 by 100 to get 0.37.",
];
const cutoff: StepCheck = [
  "IM2 Lesson 7.1",
  "Integers 1 through 50 are equally likely. Success uses 1 through k. Find k for a 30% chance.",
  "15",
  "14",
  "30",
  "Count the favorable outcomes among 50 equally likely outcomes.",
  "There are 0.30 × 50 = 15 favorable integers. The list starts at 1.",
];
const trials: StepCheck = [
  "Current step",
  "A run simulates 80 spins and records 12 wins. How many trials were there?",
  "80",
  "12",
  "68",
  "Count wins and losses.",
  "Each spin is one trial. The 12 wins are part of the 80 trials.",
];
const count: StepCheck = [
  "Current step",
  "A run gives W, L, W, W, L, L, W. How many wins were observed?",
  "4",
  "3",
  "7",
  "Count only the W entries.",
  "The first, third, fourth and seventh trials are wins.",
];
const relative: StepCheck = [
  "IM2 Lesson 7.2",
  "A team wins 6 of 15 games. What is its observed win frequency as a proportion?",
  "0.4",
  "0.6",
  "2.5",
  "Divide wins by total games.",
  "The observed fraction is 6/15 = 0.4.",
];
const compare: StepCheck = [
  "Entry skill",
  "How does 0.58 compare with 61%?",
  "Lower",
  "Higher",
  "Equal",
  "Write both values as percentages.",
  "The observed 58% is three percentage points below 61%.",
];
const variation: StepCheck = [
  "Current step",
  "A fair coin lands heads 6 times in 10 flips. What follows?",
  "Such variation is possible",
  "The coin must be unfair",
  "The next toss must be tails",
  "A probability is a long-run proportion.",
  "A short run can differ from 50%. This result alone does not establish bias.",
];
const total: StepCheck = [
  "IM2 Lesson 7.1",
  "A bag has 6 red and 9 blue beads. How many individual beads can be drawn first?",
  "15",
  "6",
  "54",
  "Count every possible first selection.",
  "The two groups contain 6 + 9 = 15 beads.",
];
const favorable: StepCheck = [
  "IM2 Lesson 7.2",
  "Of 30 tickets, 8 belong to club members. How many tickets favor a club winner?",
  "8",
  "22",
  "30",
  "Identify which tickets meet the condition.",
  "The eight member tickets are the favorable outcomes.",
];
const draws: StepCheck = [
  "IM2 Lesson 7.5",
  "Four prizes go to different people. One draw selects each winner. How many selections make one complete trial?",
  "4",
  "1",
  "3",
  "Include the final winner.",
  "Four winners require four successive selections. Together these form one trial.",
];
const firstDraw: StepCheck = [
  "IM2 Lesson 7.2",
  "A bag holds 4 gold and 6 blue tokens. What is the probability of gold on the first random draw?",
  "4/10",
  "4/6",
  "6/10",
  "Use every token in the denominator.",
  "Four of the ten tokens are gold.",
];
const secondDraw: StepCheck = [
  "IM2 Lesson 7.5",
  "A bag starts with 4 gold and 6 blue tokens. One gold token is removed. What is the chance of gold on the next random draw?",
  "3/9",
  "4/10",
  "3/10",
  "Reduce both the gold count and the total.",
  "Three gold tokens remain among nine tokens.",
];
const thirdDraw: StepCheck = [
  "IM2 Lesson 7.5",
  "A bag starts with 5 gold and 7 blue tokens. Two gold tokens are removed. What is the chance of gold on the next random draw?",
  "3/10",
  "4/11",
  "3/12",
  "Update the counts after both removals.",
  "There are 5 − 2 = 3 gold tokens and 12 − 2 = 10 tokens in total.",
];
const multiply: StepCheck = [
  "IM2 Lesson 7.5",
  "The first success has probability 1/2. Given that success, the second has probability 1/3. Find the probability of both.",
  "1/6",
  "5/6",
  "1/3",
  "Use the multiplication rule for conditional probability.",
  "Multiply 1/2 by 1/3 to get 1/6.",
];
const squares: StepCheck = [
  "IM1 Lesson 9.4",
  "For 2, 4 and 6, the mean is 4. Find the sum of squared deviations.",
  "8",
  "0",
  "4",
  "Square each difference before adding.",
  "The deviations are −2, 0 and 2. Their squares add to 4 + 0 + 4 = 8.",
];
const variance: StepCheck = [
  "IM1 Lesson 9.4",
  "Four values form the entire population. The sum of squared deviations is 36. Find the population variance.",
  "9",
  "12",
  "3",
  "Divide by the population size.",
  "Population variance is 36/4 = 9. Use 4 because this is the entire population.",
];
const deviation: StepCheck = [
  "IM1 Lesson 9.4",
  "The variance is 49 square units. Find the standard deviation.",
  "7 units",
  "49 units",
  "−7 units",
  "Take the nonnegative square root.",
  "The standard deviation is √49 = 7 in the original units.",
];
const populationDeviation: StepCheck = [
  "IM1 Lesson 9.4",
  "Five scores form the entire population. The sum of squared deviations from the mean is 80. Find the population standard deviation to the nearest hundredth.",
  "4.00",
  "4.47",
  "16.00",
  "Choose the divisor for a full population. Then take the square root.",
  "Divide by 5 to get the variance, 16. The population standard deviation is σx = √16 = 4.00. The sample standard deviation is Sx = √(80 ÷ 4) ≈ 4.47.",
];
const within: StepCheck = [
  "IM1 Lesson 9.4",
  "The mean is 14 and the standard deviation is 3. Which interval extends one standard deviation on both sides?",
  "11 to 17",
  "8 to 20",
  "14 to 17",
  "Subtract and add the same amount.",
  "The endpoints are 14 − 3 = 11 and 14 + 3 = 17.",
];
const spread: StepCheck = [
  "IM1 Lesson 9.6",
  "Two groups have equal means. Standard deviations are 2 for A and 5 for B. Which group has greater spread by this measure?",
  "B",
  "A",
  "They have equal spread",
  "Compare the standard deviations directly.",
  "The larger standard deviation of 5 indicates greater spread about the mean.",
];
const list: StepCheck = [
  "IM1 Lesson 9.2",
  "A table shows two scores of 5 and one score of 8. Which list preserves the frequencies?",
  "5, 5, 8",
  "5, 8",
  "2, 1, 8",
  "Repeat each score as often as it occurs.",
  "Two observations equal 5. The third equals 8.",
];
const prize: StepCheck = [
  "IM2 Lesson 7.2",
  "A box has 50 equally likely tokens. Eight pay the same prize. What is the probability of that prize?",
  "0.16",
  "0.08",
  "0.84",
  "Use the number of matching tokens over the total.",
  "The prize occurs on 8/50 = 0.16 of the tokens.",
];
const expected: StepCheck = [
  "Current step",
  "A game pays $6 with probability 0.25 and $0 otherwise. Find the mean payout per play.",
  "$1.50",
  "$3",
  "$4.50",
  "Weight each payout by its probability.",
  "The mean is 6 × 0.25 + 0 × 0.75 = 1.50 dollars.",
];
const union: StepCheck = [
  "IM2 Lesson 7.6",
  "Two disjoint income groups have probabilities 0.32 and 0.21. What is the probability of either group?",
  "0.53",
  "0.11",
  "0.0672",
  "No observations belong to both groups.",
  "Add the two probabilities because the groups cannot overlap.",
];
const majority: StepCheck = [
  "Entry skill",
  "Exactly 50% chose A. Did a majority choose A?",
  "No",
  "Yes",
  "Only if there are 100 voters",
  "A majority means more than half.",
  "Exactly half does not exceed half, regardless of the number of voters.",
];
const axisStart: StepCheck = [
  "IM1 Lesson 9.2",
  "A vertical scale starts at 40 and ends at 90. What is the baseline value for bars drawn from the first tick?",
  "40",
  "50",
  "90",
  "Read the starting tick.",
  "The bars start at 40. The difference of 50 is the displayed span.",
];
const scale: StepCheck = [
  "IM1 Lesson 9.2",
  "Bars for 91 and 92 start at 90. What happens to the apparent difference compared with a zero baseline?",
  "It looks larger",
  "It looks smaller",
  "The recorded values change",
  "Compare the displayed lengths.",
  "Lengths of 1 and 2 exaggerate a one-unit difference between values near 90.",
];
const baseline: StepCheck = [
  "IM1 Lesson 9.2",
  "Which change lets readers compare bar lengths in proportion to positive values?",
  "Start the scale at zero",
  "Remove the scale",
  "Start near the smaller value",
  "A bar length should represent its whole value.",
  "A zero baseline makes length proportional to value.",
];
const bin: StepCheck = [
  "IM1 Lesson 9.2",
  "How many of 1, 2, 2.5, 3.8 and 4 belong to the interval 2 ≤ x < 4?",
  "3",
  "4",
  "2",
  "Check each endpoint separately.",
  "Count 2, 2.5 and 3.8. Include the lower endpoint and exclude the upper endpoint.",
];
const normal: StepCheck = [
  "IM1 Lesson 9.5",
  "Which histogram shape gives the strongest reason to try a normal model?",
  "One symmetric bell",
  "Two separated peaks",
  "A long tail on one side",
  "Consider both symmetry and the number of peaks.",
  "A normal density has one central peak and symmetric tails. Shape alone does not prove the model.",
];
const upperCut: StepCheck = [
  "Current step",
  "Use the empirical rule with mean 50 and standard deviation 4. Where does the top 2.5% start approximately?",
  "58",
  "42",
  "54",
  "About 95% lies within two standard deviations.",
  "The upper boundary is 50 + 2 × 4 = 58. About half the remaining 5% lies above it.",
];
const tailBound: StepCheck = [
  "Current step",
  "A normal model describes values above 80. Is there a finite upper endpoint?",
  "No",
  "Yes, 80",
  "Yes, the mean plus three standard deviations",
  "Consider the full normal curve.",
  "A normal curve extends indefinitely to the right even where its density is small.",
];
const rightTail: StepCheck = [
  "Current step",
  "Which region represents a score of at least 72?",
  "From 72 to the right",
  "From 72 to the left",
  "Between 0 and 72",
  "Translate “at least” to an inequality.",
  "Scores x ≥ 72 lie on or to the right of the cutoff.",
];
const zScore: StepCheck = [
  "IM3 Lesson 8.3",
  "A score is 46. The mean is 40 and the standard deviation is 3. How many standard deviations above the mean is it?",
  "2",
  "6",
  "−2",
  "Measure the difference in units of 3.",
  "Compute (46 − 40)/3 = 2.",
];
const tailProbability: StepCheck = [
  "IM2 Lesson 7.6",
  "The area at or below a cutoff is 0.92. What is the area above it?",
  "0.08",
  "0.92",
  "0.46",
  "The entire area is 1.",
  "Subtract the area at or below the cutoff from 1 to get 0.08.",
];
const percent: StepCheck = [
  "Entry skill",
  "Express 0.136 as a percent.",
  "13.6%",
  "1.36%",
  "136%",
  "How many hundredths does 0.136 represent?",
  "Multiply by 100 to convert the decimal to 13.6%.",
];
const critical: StepCheck = [
  "IM3 Lesson 8.4",
  "A central normal interval covers 98% of the area. What cumulative area identifies its upper critical value?",
  "0.99",
  "0.98",
  "0.01",
  "Divide the remaining area equally between the tails.",
  "Each tail has area 0.01. The cumulative area at the upper boundary is 1 − 0.01.",
];
const meanError: StepCheck = [
  "Current step",
  "Use E = zσ/√n with z = 2, σ = 6 and n = 36. Find E.",
  "2",
  "12",
  "1/3",
  "Take the square root of the sample size.",
  "The margin is 2 × 6/6 = 2.",
];
const low: StepCheck = [
  "Entry skill",
  "An estimate is 0.62 with margin 0.04. Find the lower endpoint.",
  "0.58",
  "0.66",
  "0.04",
  "Move down by one margin.",
  "Subtract 0.04 from 0.62 to get 0.58. Use the full estimate and margin in the original problem. Round only the final endpoint.",
];
const high: StepCheck = [
  "Entry skill",
  "An estimate is 0.62 with margin 0.04. Find the upper endpoint.",
  "0.66",
  "0.58",
  "0.62",
  "Move up by one margin.",
  "Add 0.04 to 0.62 to get 0.66. Use the full estimate and margin in the original problem. Round only the final endpoint.",
];
const complement: StepCheck = [
  "IM2 Lesson 7.6",
  "If 30% of responses are yes and the rest are no, what fraction are no?",
  "0.70",
  "0.30",
  "1.30",
  "The response proportions add to 1.",
  "The remaining fraction is 1 − 0.30 = 0.70.",
];
const successes: StepCheck = [
  "Entry skill",
  "A survey has 80 responses. The positive proportion is 0.25. How many responses are positive?",
  "20",
  "60",
  "25",
  "Multiply the total by the proportion.",
  "One quarter of 80 is 20.",
];
const failures: StepCheck = [
  "Entry skill",
  "Of 80 responses, 25% are positive. How many are not positive?",
  "60",
  "20",
  "55",
  "Use the remaining percentage.",
  "The remaining 75% of 80 gives 60.",
];
const propError: StepCheck = [
  "Current step",
  "Use E = 2√(pq/n) for p = q = 0.5 and n = 100. Find E.",
  "0.10",
  "0.05",
  "0.01",
  "Divide the product by n before taking the square root.",
  "Twice the square root of 0.0025 equals 0.10.",
];
const radius: StepCheck = [
  "IM2 Lesson 4.2",
  "A point is at (−5, 12). Find its distance from the origin.",
  "13",
  "7",
  "17",
  "Use both legs of a right triangle.",
  "The distance is √(25 + 144) = 13. Both squares are positive.",
];
const sine: StepCheck = [
  "Current step",
  "A terminal ray contains (−3, 4) with radius 5. Find sin θ.",
  "4/5",
  "−3/5",
  "−4/3",
  "Use the signed vertical coordinate.",
  "Divide y by the radius to get 4/5.",
];
const cosine: StepCheck = [
  "Current step",
  "A terminal ray contains (−3, 4) with radius 5. Find cos θ.",
  "−3/5",
  "4/5",
  "3/5",
  "Keep the sign of the horizontal coordinate.",
  "Divide x by the radius to get −3/5.",
];
const tangent: StepCheck = [
  "Current step",
  "A terminal ray from the origin passes through (−3, 4). What is its slope, tan θ?",
  "−4/3",
  "−3/4",
  "4/5",
  "Use rise over run from the origin.",
  "The signed ratio y/x is 4/(−3).",
];
const csc: StepCheck = [
  "IM2 Lesson 13.1",
  "If sin θ = −3/5, find csc θ.",
  "−5/3",
  "5/3",
  "−3/5",
  "Take the reciprocal of sine.",
  "The product of sine and cosecant is 1. The negative sign remains.",
];
const sec: StepCheck = [
  "IM2 Lesson 13.1",
  "If cos θ = 5/13, find sec θ.",
  "13/5",
  "5/13",
  "12/5",
  "Find the reciprocal of cosine.",
  "The reciprocal of 5/13 is 13/5.",
];
const cot: StepCheck = [
  "IM2 Lesson 13.1",
  "If tan θ = −5/12, find cot θ.",
  "−12/5",
  "−5/12",
  "12/5",
  "Use the reciprocal identity.",
  "The reciprocal of −5/12 is −12/5.",
];
const axisCsc: StepCheck = [
  "IM2 Lesson 13.1",
  "When sin θ = 0, what is csc θ?",
  "Undefined",
  "0",
  "1",
  "Write cosecant as a quotient.",
  "Cosecant would require division of 1 by 0.",
];
const axisCot: StepCheck = [
  "IM2 Lesson 13.1",
  "If sin θ = 0 and cos θ = −1, find cot θ.",
  "Undefined",
  "−1",
  "0",
  "Write cotangent as cosine divided by sine.",
  "The quotient −1/0 is undefined.",
];
const zeroDivide: StepCheck = [
  "Entry skill",
  "Which expression is undefined?",
  "4 ÷ 0",
  "0 ÷ 4",
  "4 ÷ 1",
  "Check the denominator.",
  "No number multiplied by 0 gives 4.",
];
const point: StepCheck = [
  "IM1 Lesson 10.6",
  "How do you plot (−2, 5) from the origin?",
  "Left 2 and up 5",
  "Right 2 and down 5",
  "Left 5 and up 2",
  "Use the first coordinate for horizontal movement.",
  "Negative x means left. Positive y means up.",
];
const coterminal: StepCheck = [
  "IM3 Lesson 9.1",
  "Which angle in [0, 2π) ends on the same ray as −π/3?",
  "5π/3",
  "π/3",
  "2π/3",
  "Add one full turn.",
  "Adding 6π/3 to −π/3 gives 5π/3.",
];
const quadrant: StepCheck = [
  "IM1 Lesson 10.6",
  "Which quadrant contains (−4, −7)?",
  "III",
  "II",
  "IV",
  "Check both coordinate signs.",
  "Negative x and negative y place the point in quadrant III.",
];
const reference: StepCheck = [
  "Current step",
  "Find the reference angle in radians for 7π/6 in Quadrant III.",
  "π/6",
  "5π/6",
  "7π/6",
  "Measure from the negative x-axis at π radians.",
  "Subtract π from 7π/6. The acute angle is 7π/6 − 6π/6 = π/6.",
];
const trigValue: StepCheck = [
  "IM2 Lesson 4.5",
  "An angle lies in Quadrant III. Its reference triangle has adjacent leg 3 and hypotenuse 5. Find the cosine of the original angle.",
  "−3/5",
  "3/5",
  "−4/5",
  "Find the cosine of the reference angle. Then check the sign of the horizontal coordinate.",
  "The reference angle has cosine 3/5. The horizontal coordinate is negative in Quadrant III, so the original angle has cosine −3/5.",
];
const unitCos: StepCheck = [
  "IM3 Lesson 9.2",
  "At the unit circle point (−4/5, 3/5), what is cos θ?",
  "−4/5",
  "3/5",
  "4/5",
  "Look for the signed x-coordinate.",
  "The radius is 1. Divide the horizontal coordinate by 1.",
];
const unitSin: StepCheck = [
  "IM3 Lesson 9.2",
  "At the unit circle point (4/5, −3/5), what is sin θ?",
  "−3/5",
  "4/5",
  "3/5",
  "Read the signed y-coordinate.",
  "The radius is 1. The point lies below the horizontal axis, so sine is negative.",
];
const amplitude: StepCheck = [
  "IM3 Lesson 9.3",
  "A wave rises to 7 and falls to −1. What is its amplitude?",
  "4",
  "8",
  "3",
  "Find half of the total vertical change.",
  "The distance between the extremes is 8. Half of it is 4.",
];
const period: StepCheck = [
  "IM3 Lesson 9.3",
  "A sinusoid has consecutive peaks at 20° and 140°. What is the period?",
  "120°",
  "160°",
  "60°",
  "Measure horizontal separation between matching points.",
  "Subtract 20° from 140° to obtain one full cycle.",
];
const midline: StepCheck = [
  "IM3 Lesson 9.3",
  "A wave has maximum 8 and minimum 2. Find its midline.",
  "y = 5",
  "y = 3",
  "y = 6",
  "Find the midpoint of the vertical extremes.",
  "Average the extreme values to get (8 + 2)/2 = 5.",
];
const wavePlot: StepCheck = [
  "Current step",
  "A cycle starts at 0° and ends at 240°. How far apart are its quarter-cycle points?",
  "60°",
  "48°",
  "120°",
  "Count the gaps between five points.",
  "Five points from start to finish make four equal gaps of 240°/4.",
];
const wheelRadius: StepCheck = [
  "Entry skill",
  "A point travels around a wheel of diameter 12 m. How far above the axle is its highest point?",
  "6 m",
  "12 m",
  "3 m",
  "The axle is at the center.",
  "The distance from the center to the rim is half the diameter.",
];
const wheelPeriod: StepCheck = [
  "IM3 Lesson 9.3",
  "A wheel makes 5 turns per minute. How long does one turn take in minutes?",
  "0.2",
  "5",
  "0.5",
  "Share one minute among five equal turns.",
  "Each turn takes 1/5 minute.",
];
const rate: StepCheck = [
  "IM1 Lesson 4.2",
  "A wheel makes 12 turns in 4 minutes. Find the number of turns per minute.",
  "3",
  "48",
  "1/3",
  "Use minutes in the denominator.",
  "Divide 12 turns by 4 minutes to get 3 turns per minute.",
];
const cycles: StepCheck = [
  "Entry skill",
  "A wheel makes 3 turns per minute. How many turns does it make in 5 minutes?",
  "15",
  "8",
  "3/5",
  "Multiply the rate by the time.",
  "The minute units cancel in 3 turns per minute times 5 minutes.",
];
const wheelModel: StepCheck = [
  "Current step",
  "A rider starts 8 m below the axle. Which rule gives this signed height at t = 0?",
  "−8 cos t",
  "8 cos t",
  "−8 sin t",
  "Evaluate each rule at zero.",
  "Cosine begins at 1 and sine at 0. Only −8 cos t begins at −8.",
];
const tanPeriod: StepCheck = [
  "Current step",
  "Tangent repeats every 180°. What is the period of y = tan(3x) in degrees?",
  "60°",
  "120°",
  "540°",
  "The argument must increase by 180°.",
  "Solve 3P = 180° to get P = 60°.",
];
const tanZero: StepCheck = [
  "Current step",
  "Where is the zero of y = 4 tan x on −90° < x < 90°?",
  "0°",
  "45°",
  "−45°",
  "Set the numerator of tangent to zero.",
  "Sine vanishes at 0° and cosine is 1 there. The vertical multiplier preserves the zero.",
];
const vScale: StepCheck = [
  "IM2 Lesson 8.7",
  "A graph changes from f(x) to −3f(x). If the original output is 2, what is the new output?",
  "−6",
  "6",
  "−1",
  "Multiply the output by the signed factor.",
  "Multiplication by −3 reflects the point across the horizontal axis and triples its distance.",
];
const hScale: StepCheck = [
  "IM2 Lesson 8.7",
  "A feature of f(x) occurs at x = 6. Where does it occur in f(x/3)?",
  "18",
  "2",
  "6",
  "Set the new input expression equal to 6.",
  "Solving x/3 = 6 gives x = 18. Horizontal distances triple.",
];
const tanPlot: StepCheck = [
  "IM3 Lesson 9.2",
  "At x = 45°, what is the height of y = −3 tan x?",
  "−3",
  "3",
  "0",
  "Find tan 45° before multiplying.",
  "Sine and cosine agree at 45°. Their ratio is 1, so the height is −3.",
];
const cscPeriod: StepCheck = [
  "IM3 Lesson 9.4",
  "What is the least positive period of sin x in radians?",
  "2π",
  "π",
  "π/2",
  "Find the length of a full turn.",
  "Sine repeats after 2π radians. Its reciprocal repeats over the same interval.",
];
const sinePole: StepCheck = [
  "IM2 Lesson 13.1",
  "Which input makes the denominator zero in both 1/sin x and cos x/sin x?",
  "π",
  "π/2",
  "3π/2",
  "Find a zero of sine.",
  "Sine vanishes at integer multiples of π. Both quotients are undefined there.",
];
const cscPlot: StepCheck = [
  "IM2 Lesson 13.1",
  "If sin x = −1, what is the height of y = 3 csc x?",
  "−3",
  "3",
  "−1/3",
  "Find the reciprocal of sine first.",
  "The reciprocal is −1. Multiply by 3 to get −3.",
];
const cotPeriod: StepCheck = [
  "Current step",
  "How far apart are consecutive vertical asymptotes of cot x in degrees?",
  "180°",
  "90°",
  "360°",
  "Look for successive zeros of sine.",
  "Sine is zero at 0° and 180°, with no zero between them.",
];
const cotZero: StepCheck = [
  "IM2 Lesson 13.1",
  "Where does cot x equal zero for 0° < x < 180°?",
  "90°",
  "45°",
  "135°",
  "The numerator cos x must be zero.",
  "At 90° the numerator is zero and the denominator is 1.",
];
const cotPlot: StepCheck = [
  "IM2 Lesson 13.1",
  "At 45°, what is the height of y = −4 cot x?",
  "−4",
  "4",
  "−1/4",
  "Compare sine and cosine at 45°.",
  "Cosine and sine are equal and nonzero. Their ratio is 1.",
];
const phase: StepCheck = [
  "IM2 Lesson 8.7",
  "Which translation changes f(x) to f(x + 25)?",
  "Left 25",
  "Right 25",
  "Up 25",
  "Find where the new input equals zero.",
  "At x = −25 the input is zero. The graph moves left by 25.",
];
const domain: StepCheck = [
  "IM3 Lesson 9.4",
  "For which real x is sin x defined?",
  "All real x",
  "Only −1 ≤ x ≤ 1",
  "Only x ≥ 0",
  "Distinguish the allowed inputs from the possible outputs.",
  "Every real angle has a sine. Its outputs lie between −1 and 1.",
];
const range: StepCheck = [
  "IM3 Lesson 9.4",
  "If −1 ≤ sin x ≤ 1, what is the range of 3 sin x + 2?",
  "[−1, 5]",
  "[−3, 3]",
  "[1, 5]",
  "Transform both extreme outputs.",
  "The lower value is −3 + 2 = −1. The upper value is 3 + 2 = 5.",
];
const shiftPlot: StepCheck = [
  "IM2 Lesson 8.7",
  "A graph passes through (0, 2). Translate it left 3 and up 1. Where does that point move?",
  "(−3, 3)",
  "(3, 3)",
  "(−3, 1)",
  "Change the coordinates separately.",
  "Subtract 3 from x and add 1 to y.",
];
const sineModel: StepCheck = [
  "IM3 Lesson 9.4",
  "Which curve starts at its midline at x = 0 and rises immediately, with amplitude 2 and midline y = 1?",
  "2 sin x + 1",
  "2 cos x + 1",
  "−2 sin x + 1",
  "Check the starting height and the direction of motion.",
  "Sine starts at zero and rises. Multiply by 2 and add 1.",
];
const arcSin: StepCheck = [
  "Current step",
  "Which angle is in the principal range of arcsine and has sine −1/2?",
  "−30°",
  "210°",
  "30°",
  "The principal range is −90° through 90°.",
  "Sine is negative for the required angle. Of the two choices with negative sine, only −30° is in range.",
];
const radians: StepCheck = [
  "IM3 Lesson 9.1",
  "Convert −45° to radians.",
  "−π/4",
  "−π/2",
  "π/4",
  "Multiply the angle by π/180°.",
  "Cancel 45 with 180 and keep the negative sign.",
];
const composite: StepCheck = [
  "IM2 Lesson 4.5",
  "An acute angle has tangent 3/4. Find its cosine.",
  "4/5",
  "3/5",
  "4/3",
  "Draw legs of lengths 3 and 4.",
  "Use a similar triangle with legs 3 and 4. Its hypotenuse is 5. Divide the adjacent leg 4 by 5.",
];
const arcCos: StepCheck = [
  "Current step",
  "If cos θ is negative, where is its principal inverse cosine angle?",
  "90° < θ ≤ 180°",
  "0° ≤ θ < 90°",
  "180° < θ ≤ 270°",
  "Use the range of inverse cosine.",
  "The principal angle lies between 0° and 180°. Its cosine is negative above 90° in that interval.",
];
const bearingAngle: StepCheck = [
  "IM2 Lesson 4.5",
  "Travel 3 km west and 5 km south. Which ratio gives the tangent of the angle measured from south?",
  "3/5",
  "5/3",
  "3/8",
  "Find the side opposite the angle with the south direction.",
  "The westward distance is opposite the angle and the southward distance is adjacent.",
];
const bearing: StepCheck = [
  "Current step",
  "A route goes north and west. Which direction completes a bearing measured from north?",
  "West",
  "East",
  "South",
  "Draw the direction of the horizontal movement.",
  "The destination lies west of the north line. Turn from north toward west.",
];
const trialRaffle: StepCheck = [
  "Current step",
  "A program runs 40 drawings with 3 winners in each. How many complete raffles did it simulate?",
  "40",
  "120",
  "3",
  "Treat one complete drawing as a trial.",
  "Each raffle has three winners. Counting raffles gives 40 trials.",
];
const raffleCount: StepCheck = [
  "Current step",
  "Three trials give RRR, RBR and RRR. How many trials selected only red tokens?",
  "2",
  "8",
  "3",
  "Count entire trials, not individual tokens.",
  "Only the first and third trials have all three tokens red.",
];
const upperLower: StepCheck = [
  "Current step",
  "The largest 5% of values lie above 84. Which bound of this region is 84?",
  "Lower bound",
  "Upper bound",
  "Midpoint",
  "Sketch the region to the right of 84.",
  "The region starts at 84 and extends toward larger values.",
];
const rightCut: StepCheck = [
  "Current step",
  "A test asks for P(X > 65) in original units. Which number is the cutoff?",
  "65",
  "0.65",
  "100",
  "Read the boundary from the inequality.",
  "The number 65 separates the requested region from the rest of the distribution.",
];
const normalReason: StepCheck = [
  "IM1 Lesson 9.5",
  "Which feature casts doubt on a normal model?",
  "A pronounced right tail with no matching left tail",
  "A symmetric bell shape",
  "One peak centered at the mean",
  "Compare the shapes on either side of the center.",
  "A pronounced one-sided tail indicates skew. A normal model is symmetric.",
];
const meaning: StepCheck = [
  "IM1 Lesson 9.4",
  "What does a standard deviation of 4 cm describe?",
  "Spread about the mean",
  "The mean length",
  "The difference between the greatest and least lengths",
  "Separate a measure of spread from a measure of center.",
  "Standard deviation measures spread around the mean in the original units. The difference between the extremes is the range.",
];
const rayPlot: StepCheck = [
  "IM1 Lesson 10.6",
  "A ray goes from the origin through (0, −2). Which direction does it point?",
  "Down",
  "Up",
  "Left",
  "Decide which coordinate changes.",
  "The x-coordinate stays zero and the y-coordinate decreases.",
];
const anglePeriod: StepCheck = [
  "IM3 Lesson 9.4",
  "A sinusoid has consecutive minima at π/4 and 5π/4. Find the period.",
  "π",
  "π/2",
  "3π/2",
  "Subtract the earlier input from the later input.",
  "The distance between these consecutive minima is 4π/4 = π.",
];
const hPhase: StepCheck = [
  "IM2 Lesson 8.7",
  "Which translation changes f(x) to f(x − π/3)?",
  "Right π/3",
  "Left π/3",
  "Down π/3",
  "Find where the new argument is zero.",
  "The new argument is zero at π/3, so the graph moves right.",
];
const zeroPhase: StepCheck = [
  "IM2 Lesson 8.7",
  "The rule g(x) = f(x) + 4 changes only the output. What horizontal translation does the rule specify?",
  "None",
  "Right 4",
  "Left 4",
  "Look inside the parentheses.",
  "The argument stays x. Only the vertical position changes.",
];
const vShift: StepCheck = [
  "IM2 Lesson 8.7",
  "A curve moves from f(x) to f(x) − 6. Which translation occurs?",
  "Down 6",
  "Left 6",
  "Up 6",
  "Check whether 6 changes the input or output.",
  "Every output decreases by 6. The graph moves down 6 units.",
];
const cscMid: StepCheck = [
  "IM2 Lesson 8.7",
  "A graph has central line y = 0. After a vertical translation up 2, what is the central line?",
  "y = 2",
  "x = 2",
  "y = −2",
  "Translate every y-coordinate by the same amount.",
  "The line remains horizontal. The new height is 0 + 2 = 2.",
];
const poleLeft: StepCheck = [
  "Current step",
  "A tangent graph has consecutive poles centered around 0 with separation 60°. What is the left pole?",
  "−30°",
  "−60°",
  "30°",
  "Move half the separation left of zero.",
  "Half of 60° is 30°. Moving left gives −30°.",
];
const poleRight: StepCheck = [
  "Current step",
  "A tangent graph has consecutive poles centered around 0 with separation 120°. What is the right pole?",
  "60°",
  "120°",
  "−60°",
  "Move half the separation right of zero.",
  "Half of 120° is 60°. The right pole has a positive input.",
];
const axisTan: StepCheck = [
  "Current step",
  "A terminal ray from the origin passes through (−2, 0). Find y/x.",
  "0",
  "Undefined",
  "−2",
  "Identify the numerator and the denominator.",
  "The numerator is zero and the denominator is nonzero. The quotient equals zero.",
];
const axisSec: StepCheck = [
  "IM2 Lesson 13.1",
  "Find sec θ when cos θ = −1.",
  "−1",
  "1",
  "Undefined",
  "Find the reciprocal of −1.",
  "Dividing 1 by −1 gives −1. Only a zero denominator would be undefined.",
];
const exerciseAssumption: StepCheck = [
  "Current step",
  "A course formula uses z√(pq/n) without a finite population correction. Which quantity does the formula omit?",
  "Population size N",
  "Sample size n",
  "Critical value z",
  "Compare the symbols in the formula.",
  "The formula uses the sample size n. It has no adjustment for the fraction of the population sampled. Check this assumption before applying the model.",
];
const binReason: StepCheck = [
  "IM1 Lesson 9.2",
  "Which bin contains the value 6 when the intervals include only their left endpoints?",
  "6 to less than 8",
  "4 to less than 6",
  "8 to less than 10",
  "Check which lower endpoint equals 6.",
  "The bin that begins at 6 includes 6. The previous bin excludes its upper endpoint.",
];

const fixedInterval: StepCheck = [
  "Current step",
  "A technician inspects items 4, 11, 18 and 25. What makes this systematic sampling?",
  "A fixed gap of 7 items",
  "A different random choice each time",
  "A sample of 7 items",
  "Compare consecutive item numbers.",
  "The numbers increase by 7 each time. The gap determines which item comes next.",
];
const preferenceMeasure: StepCheck = [
  "IM1 Lesson 9.3",
  "A club wants to choose a new activity. Which question measures preference without leading respondents?",
  "Which activity would you prefer, if any?",
  "Would you join our exciting new dance class?",
  "How many times did you visit last month?",
  "Find a question that asks for a choice without praising one option.",
  "“Which activity would you prefer, if any?” lets the respondent choose an activity or decline all options. Praise can bias a response. A visit count measures attendance.",
];
const factorMeasure: StepCheck = [
  "Current step",
  "A survey asks why a rider chooses one route over another. Which response set measures the main factor?",
  "Travel time, fare, comfort, other or no preference",
  "Route A, Route B or Route C",
  "Zero, one or two trips",
  "Distinguish the reason for a choice from the choice itself.",
  "Travel time, fare and comfort are reasons. A route name identifies the choice. A trip count measures use.",
];
const randomQuantity: StepCheck = [
  "Current step",
  "Select a bulb at random. A timer runs from switch-on until the bulb fails. What numerical variable does the timer measure?",
  "Lifetime of the bulb in hours",
  "Brand of the bulb",
  "Number of bulbs in the shipment",
  "Identify what can vary from bulb to bulb and has units of time.",
  "The timer records elapsed time for the selected bulb. Brand is a category. Shipment size is fixed for that shipment.",
];
const discreteCount: StepCheck = [
  "IM1 Lesson 9.2",
  "Which quantity must take discrete values?",
  "Number of visitors",
  "Exact waiting time",
  "Exact walking distance",
  "Decide which result must be a whole number.",
  "The number of visitors is a count. A time or distance can include a fractional part.",
];
const continuousReason: StepCheck = [
  "Current step",
  "Why can the exact time to run a race be continuous even if a clock displays whole seconds?",
  "Times between consecutive seconds are possible",
  "Every time is a count of runners",
  "The display rules out fractional times",
  "Separate the actual time from the rounded display.",
  "An actual finish can occur between clock readings. Rounding changes only the record.",
];
const belowMean: StepCheck = [
  "IM3 Lesson 8.3",
  "A value is 15.2 and the mean is 18.6. What is the signed deviation from the mean?",
  "−3.4",
  "3.4",
  "33.8",
  "Subtract the mean from the observation.",
  "15.2 − 18.6 = −3.4. The value is below the mean.",
];
const negativeZ: StepCheck = [
  "Current step",
  "The deviation from the mean is −9 and the standard deviation is 6. Find the z-value.",
  "−1.5",
  "1.5",
  "−54",
  "Divide the signed deviation by the positive standard deviation.",
  "The calculation −9/6 = −1.5 puts the value 1.5 standard deviations below the mean.",
];
const aboveMean: StepCheck = [
  "IM3 Lesson 8.3",
  "A measurement is 12.4 cm. The mean is 9.8 cm. What is the signed deviation?",
  "2.6 cm",
  "−2.6 cm",
  "22.2 cm",
  "Decide which quantity is larger before subtracting.",
  "Subtract 9.8 cm from 12.4 cm. The result is positive because the measurement exceeds the mean.",
];
const negativeTable: StepCheck = [
  "Current step",
  "A standard normal table gives left area 0.8849 at 1.20. What is the left area at −1.20?",
  "0.1151",
  "0.8849",
  "0.3849",
  "Reflect the negative cutoff across zero.",
  "By symmetry the left area at −1.20 equals the right area at 1.20. Subtract 0.8849 from 1.",
];
const positiveTable: StepCheck = [
  "Current step",
  "In a cumulative normal table, rows give z to tenths and columns add hundredths. Where do you look up 1.37?",
  "Row 1.3 and column 0.07",
  "Row 1.7 and column 0.03",
  "Row 1.0 and column 0.03",
  "Separate the hundredths digit from the rest of the number.",
  "The row gives 1.3. Add 0.07 to reach 1.37.",
];
const intervalArea: StepCheck = [
  "Current step",
  "Two cutoffs have cumulative probabilities of 0.23 and 0.81. What probability lies between them for a continuous variable?",
  "0.58",
  "0.19",
  "0.77",
  "Find the area included at the larger cutoff but missing at the smaller cutoff.",
  "The larger cumulative region contains the smaller. Subtract 0.23 from 0.81 to get 0.58.",
];
const estimateCenter: StepCheck = [
  "IM1 Lesson 10.7",
  "A symmetric interval runs from 0.36 to 0.54. What is its center?",
  "0.45",
  "0.09",
  "0.18",
  "Use the midpoint of the endpoints.",
  "Average the endpoints. The result (0.36 + 0.54)/2 = 0.45 is equally far from each end.",
];
const estimateMargin: StepCheck = [
  "Current step",
  "What is the margin of error for a symmetric interval from 0.42 to 0.58?",
  "0.08",
  "0.16",
  "0.50",
  "Measure from the midpoint to one endpoint.",
  "The midpoint is 0.50. Either endpoint is 0.08 from the midpoint. The full width is twice the margin.",
];
const wholeCount: StepCheck = [
  "IM1 Lesson 9.2",
  "A sample of 18 people is reported to have exactly 30% in favor. Can that exact proportion occur?",
  "No, because 5.4 is not a whole count",
  "Yes, because 30% is below 100%",
  "Yes, because 5.4 rounds to 5",
  "An exact count must be an integer.",
  "Multiplying 18 by 0.30 gives 5.4. Rounding it to 5 would change the stated proportion.",
];
const largeCount: StepCheck = [
  "Current step",
  "The course requires at least 5 successes and 5 failures. A survey has 19 successes and 4 failures. Does it pass?",
  "No, because there are only 4 failures",
  "Yes, because 19 exceeds 5",
  "Yes, because the total exceeds 10",
  "Check each group separately.",
  "Both counts must reach 5. The 19 successes pass but the 4 failures do not.",
];
const standardDirection: StepCheck = [
  "Current step",
  "Start on the positive x-axis and turn 20° counterclockwise past the negative x-axis. What positive angle did you draw in one turn?",
  "200°",
  "160°",
  "−200°",
  "Measure to the negative x-axis first.",
  "A counterclockwise half turn is +180°. Add 20° to get +200°.",
];
const signedRemainder: StepCheck = [
  "Current step",
  "A clockwise rotation measures −500°. Remove one whole turn. What signed rotation remains?",
  "−140°",
  "140°",
  "−860°",
  "Keep the direction of the original rotation.",
  "The full clockwise turn contributes −360°. The remainder is −500° − (−360°) = −140°.",
];
const fullTurns: StepCheck = [
  "Current step",
  "How many signed complete turns occur in a rotation of −810° before the final partial turn?",
  "−2",
  "2",
  "−3",
  "Count how many 360° turns fit, then use the direction.",
  "Two turns use 720° and leave 90°. The clockwise direction gives a signed count of −2.",
];
const fullMeasure: StepCheck = [
  "Current step",
  "A dial turns once clockwise and then 35° farther clockwise. What is the total signed angle?",
  "−395°",
  "−325°",
  "395°",
  "Combine the full and partial turns with the same sign.",
  "Clockwise rotation is negative. Add −360° and −35° to get −395°.",
];
const positiveRay: StepCheck = [
  "Current step",
  "What positive angle below 360° ends on the same ray as −70°?",
  "290°",
  "70°",
  "110°",
  "Add a complete turn to the signed angle.",
  "Adding 360° gives −70° + 360° = 290°. The ray does not change.",
];
const negativeRay: StepCheck = [
  "Current step",
  "Which negative angle differs from 80° by exactly one full turn?",
  "−280°",
  "−80°",
  "−440°",
  "Subtract a full turn from the given angle.",
  "80° − 360° = −280°. The difference is 360°.",
];
const toRadians: StepCheck = [
  "IM2 Lesson 5.2",
  "Convert −120° to radians.",
  "−2π/3",
  "−3π/2",
  "2π/3",
  "Use π radians for 180° and keep the sign.",
  "Multiply −120 by π/180 to get −120π/180 = −2π/3 radians.",
];
const toDegrees: StepCheck = [
  "IM2 Lesson 5.2",
  "How many degrees are in −5π/4 radians?",
  "−225°",
  "−135°",
  "225°",
  "Use 180° per π radians.",
  "Cancel π in (−5π/4)(180°/π). The result is −5(45°) = −225°.",
];
const clockRadius: StepCheck = [
  "IM2 Lesson 5.1",
  "The tip of a pointer traces a circle 16 cm across. How far is the tip from the pivot at the center?",
  "8 cm",
  "16 cm",
  "32 cm",
  "Relate a diameter to a radius.",
  "The pivot-to-tip distance is the radius. Half of 16 cm is 8 cm.",
];
const clockAngle: StepCheck = [
  "IM2 Lesson 5.2",
  "A hand turns through one third of a circle. What is the magnitude of the central angle in radians?",
  "2π/3",
  "π/3",
  "3π/2",
  "A complete circle measures 2π radians.",
  "Divide 2π by 3. Angle magnitude is positive in either direction.",
];
const clockDirection: StepCheck = [
  "Current step",
  "The minute hand moves forward from 12 to 3 in 15 minutes. Which direction does the tip travel?",
  "Clockwise",
  "Counterclockwise",
  "No rotation",
  "Picture the tip moving from the top toward the right.",
  "Moving from 12 through 1 and 2 to 3 is clockwise.",
];
const arcExact: StepCheck = [
  "IM2 Lesson 5.2",
  "A tip moves on a circle of radius 9 cm through π/6 radians. Find the exact arc length.",
  "3π/2 cm",
  "3π cm",
  "π/54 cm",
  "Use the radius and the angle in radians.",
  "The length is rθ = 9(π/6) cm = 3π/2 cm.",
];
const arcRound: StepCheck = [
  "IM1 Lesson 1.6",
  "An arc is 8π/3 cm long. What is its length to the nearest hundredth?",
  "8.38 cm",
  "8.37 cm",
  "8.40 cm",
  "Keep the calculator value of π until you round the length.",
  "The length is about 8.37758 cm. The thousandths digit 7 rounds the hundredths digit up.",
];
const signedDirection: StepCheck = [
  "IM3 Lesson 9.1",
  "From the positive x-axis, turn clockwise through 130°. Which signed rotation represents this motion?",
  "−130°",
  "130°",
  "230°",
  "Preserve the direction of the motion, even if a different rotation ends on the same ray.",
  "The clockwise turn has a negative sign. A turn of 230° reaches the same ray in the opposite direction.",
];
const degreeRay: StepCheck = [
  "IM3 Lesson 9.1",
  "What angle between 0° and 360° has the same terminal ray as −290°?",
  "70°",
  "290°",
  "110°",
  "Add 360° to the original measure.",
  "A complete turn leaves the ray unchanged. The sum −290° + 360° is 70°.",
];
const acuteReference: StepCheck = [
  "Current step",
  "An angle of 125° lies in Quadrant II. How far is the terminal ray from the nearest part of the x-axis?",
  "55°",
  "35°",
  "125°",
  "Use the negative x-axis as the boundary.",
  "The negative x-axis corresponds to 180°. The acute angle between the two rays is 180° − 125° = 55°.",
];
const topRatio: StepCheck = [
  "IM2 Lesson 4.5",
  "An acute angle θ has adjacent leg 7 and hypotenuse d. Which equation uses those two sides?",
  "cos θ = 7/d",
  "sin θ = 7/d",
  "tan θ = d/7",
  "Identify the hypotenuse and the leg touching the angle.",
  "Cosine is adjacent over hypotenuse. The ratio is 7/d.",
];
const hypotenuseLength: StepCheck = [
  "IM2 Lesson 4.5",
  "Given cos θ = 12/d and cos θ = 0.8, find d.",
  "15",
  "9.6",
  "0.067",
  "Multiply by d to remove the denominator.",
  "Solve 0.8d = 12 by dividing 12 by 0.8. The hypotenuse is 15.",
];
const elevationRatio: StepCheck = [
  "IM2 Lesson 4.6",
  "A vertical pole of height 8 casts a shadow of length s on level ground. At the top, θ is the angle between the pole and the line to the tip of the shadow. Which equation applies?",
  "tan θ = s/8",
  "tan θ = 8/s",
  "sin θ = 8/s",
  "Find the opposite and adjacent legs from the angle at the top.",
  "The shadow is opposite θ. The pole is adjacent. Tangent gives s/8.",
];
const horizontalLength: StepCheck = [
  "IM2 Lesson 4.6",
  "A 10 m pole casts a shadow of length s. At the top, tan θ = 1.25 = s/10. Find s.",
  "12.5 m",
  "8 m",
  "0.125 m",
  "Multiply both sides by the height of the pole.",
  "The shadow length is 1.25 × 10 = 12.5 m.",
];
const peakInput: StepCheck = [
  "IM1 Lesson 3.6",
  "A graph has a peak at (3,8). What input gives that peak?",
  "3",
  "8",
  "5",
  "Read the horizontal coordinate.",
  "An ordered pair lists the input first. At input 3 the output reaches 8.",
];
const nextPeak: StepCheck = [
  "Current step",
  "A sinusoid turns at (1,6), (4,−2), (7,6) and (10,−2) in order. Where is the next maximum after x = 1?",
  "x = 7",
  "x = 4",
  "x = 10",
  "Look for the next peak with the same height.",
  "The point at x = 4 is a minimum. The height returns to 6 at x = 7.",
];
const peakGap: StepCheck = [
  "Current step",
  "Two consecutive peaks of a sinusoid occur at x = 3 and x = 13. What is its period?",
  "10",
  "5",
  "16",
  "Measure the horizontal distance between neighboring peaks.",
  "A full cycle runs from one peak to the next. The difference is 13 − 3 = 10.",
];
const turnSeconds: StepCheck = [
  "IM1 Lesson 2.7",
  "A wheel turns uniformly at 10 revolutions per minute. How many seconds does one revolution take?",
  "6 s",
  "0.1 s",
  "10 s",
  "Convert a minute to seconds before dividing by the number of turns.",
  "Ten turns take 60 s. One turn takes 60/10 = 6 s.",
];
const nearestEdge: StepCheck = [
  "Current step",
  "The center of a disk is 17 cm from a straight edge. The radius is 5 cm. What is the least distance from its rim to the edge?",
  "12 cm",
  "22 cm",
  "7 cm",
  "Move from the center toward the edge by one radius.",
  "Subtract the radius once. The nearest rim point is 17 − 5 = 12 cm from the edge.",
];
const farthestEdge: StepCheck = [
  "Current step",
  "The nearest point on a disk is 7 cm from a straight edge. Its diameter is 10 cm. How far from the edge is the farthest point?",
  "17 cm",
  "12 cm",
  "27 cm",
  "The distance from nearest to farthest spans the whole disk.",
  "Add one diameter to the minimum. The greatest distance is 7 + 10 = 17 cm.",
];
const extraTurn: StepCheck = [
  "IM3 Lesson 9.1",
  "Which angle in [0°, 360°) is coterminal with 570°?",
  "210°",
  "30°",
  "150°",
  "Remove a full turn.",
  "Subtract 360° from 570° to get 210°. A half turn would reverse the ray.",
];
const positiveSine: StepCheck = [
  "IM3 Lesson 9.2",
  "A ray in Quadrant II has reference angle 30°. What is the sine of its angle?",
  "1/2",
  "−1/2",
  "√3/2",
  "Use the sign of the vertical coordinate and sin 30°.",
  "The vertical coordinate is positive in Quadrant II. The sine equals sin 30° = 1/2.",
];
const wheelCenter: StepCheck = [
  "Current step",
  "A point on a turning wheel reaches 4 m and 18 m at its lowest and highest positions. What is the height of the center?",
  "11 m",
  "7 m",
  "14 m",
  "Place the center halfway between the extreme heights.",
  "The midpoint is (4 + 18)/2 = 11 m. The radius is 7 m.",
];
const cosAmplitude: StepCheck = [
  "Current step",
  "Find the amplitude of y = −6 cos(4x).",
  "6",
  "−6",
  "4",
  "Consider the distance from the midline to a peak.",
  "The factor −6 reflects and stretches the wave. The distance to a peak is |−6| = 6.",
];
const degreePeriod: StepCheck = [
  "Current step",
  "For y = 2 sin(4x) with x in degrees, how much must x increase for one complete cycle?",
  "90°",
  "180°",
  "1440°",
  "Use one full turn in the argument of sine.",
  "The argument increases by 360° when 4P = 360°. Thus P = 90°.",
];
const angularRate: StepCheck = [
  "Current step",
  "In y = 7 cos(3t), the angle is in radians and t is in seconds. At what rate does the cosine argument increase?",
  "3 rad/s",
  "7 rad/s",
  "2π/3 rad/s",
  "Examine the expression inside the cosine.",
  "When t increases by one second, 3t increases by 3 radians. The factor 7 changes the amplitude.",
];
const radianPeriod: StepCheck = [
  "Current step",
  "A model uses cos(4t), with its angle in radians. How much must t increase for one full cycle?",
  "π/2",
  "π/4",
  "8π",
  "A cosine cycle uses 2π radians.",
  "Set 4P = 2π. Dividing by 4 gives P = π/2.",
];
const reciprocalTime: StepCheck = [
  "IM1 Lesson 4.2",
  "A vibration takes 0.25 seconds per cycle. How many cycles occur in one second?",
  "4",
  "0.25",
  "2.5",
  "Find cycles per second instead of seconds per cycle.",
  "Divide one second by 0.25 seconds per cycle to get 4 cycles.",
];
const elapsedTime: StepCheck = [
  "IM1 Lesson 3.3",
  "A sensor runs continuously from switch-on, when t = 0. The model covers all elapsed times from that instant onward. What is the domain?",
  "All real t ≥ 0",
  "All real t",
  "Positive integers only",
  "Include the start and times between whole seconds.",
  "Elapsed time includes zero and positive fractions. Negative times precede switch-on.",
];
const cosineRange: StepCheck = [
  "IM2 Lesson 8.7",
  "The outputs of f cover [−1,1]. What is the range of g(t) = (π/3)f(t)?",
  "[−π/3, π/3]",
  "[0, π/3]",
  "[−1, 1]",
  "Multiply both endpoints by the positive scale factor.",
  "The output scale π/3 changes the endpoints from −1 and 1 to −π/3 and π/3.",
];
const physicalRange: StepCheck = [
  "IM2 Lesson 4.6",
  "A balloon is 35 m above level ground. For elevation angles from just above 0° through 90°, which distances d to a ground observer are possible?",
  "d ≥ 35 m",
  "0 < d ≤ 35 m",
  "All real distances",
  "Compare the line of sight with the vertical leg.",
  "The line of sight is at least the height. It equals 35 m directly overhead and grows without bound as the elevation tends to zero.",
];
const overheadAngle: StepCheck = [
  "IM3 Lesson 9.3",
  "At which angle between 0° and 180° does sin x reach its greatest value?",
  "90°",
  "45°",
  "135°",
  "Use the highest point on the unit circle.",
  "At 90° the point is (0,1), so sine reaches 1. A positive constant divided by sine is then smallest on this branch.",
];
const overheadDistance: StepCheck = [
  "IM2 Lesson 13.1",
  "If d = 45/sin x meters and sin x reaches 1, what is the minimum distance for positive sine?",
  "45 m",
  "0 m",
  "90 m",
  "Find the greatest possible positive denominator.",
  "Sine is at most 1. Dividing 45 by 1 gives 45 m. A smaller positive denominator increases the distance.",
];
const reciprocalCenter: StepCheck = [
  "IM2 Lesson 8.7",
  "The graph of csc x has central line y = 0. What is the central line after multiplying every output by 7?",
  "y = 0",
  "y = 7",
  "y = −7",
  "Check the image of the central line under a vertical stretch.",
  "Multiplying zero by 7 leaves it at zero. There is no vertical translation.",
];
const sineStart: StepCheck = [
  "IM3 Lesson 9.3",
  "For y = 1/sin x, which x in [0°,90°] gives a zero denominator?",
  "0°",
  "45°",
  "90°",
  "Read sine from the vertical coordinate on the unit circle.",
  "The unit circle begins at (1,0). The sine at 0° is 0. Its reciprocal is undefined there.",
];
const sineHalf: StepCheck = [
  "IM3 Lesson 9.3",
  "Where does sin x vanish strictly between 0° and 360°?",
  "180°",
  "90°",
  "270°",
  "Find the other crossing of the horizontal axis on the unit circle.",
  "At 180° the point is (−1,0). Its vertical coordinate is zero, so cosecant has a vertical asymptote.",
];
const sineEnd: StepCheck = [
  "IM3 Lesson 9.1",
  "The first zero of sine in a cycle is at 0°. What angle returns to that same ray after one positive full turn?",
  "360°",
  "180°",
  "90°",
  "The terminal side must return to the positive x-axis.",
  "A full turn adds 360°. At 180° sine also vanishes, but the ray points the opposite way.",
];
const tidePeriod: StepCheck = [
  "IM3 Lesson 9.3",
  "Water falls from a peak to the next trough in 4 hours and rises back to a peak in another 4 hours. What is the period?",
  "8 hours",
  "4 hours",
  "2 hours",
  "Measure from one peak to the next.",
  "Both the fall and rise are parts of one cycle. The total time is 4 + 4 = 8 hours.",
];
const startingMaximum: StepCheck = [
  "IM3 Lesson 9.4",
  "A wave with midline 6 and amplitude 2 starts at a maximum. Which rule fits?",
  "6 + 2 cos t",
  "6 − 2 cos t",
  "6 + 2 sin t",
  "Check the initial value at t = 0.",
  "The initial value must be 8. At zero, cosine is 1 and sine is 0. Only 6 + 2 cos t gives 8.",
];
const cosineAtTime: StepCheck = [
  "IM3 Lesson 9.3",
  "Using radians, evaluate h(t) = 9 + 4 cos(πt/6) when t = 4.",
  "7",
  "11",
  "5",
  "Substitute the time before finding the cosine.",
  "At t = 4 the argument is 2π/3. Its cosine is −1/2. The result is 9 + 4(−1/2) = 7.",
];

export const dataAndTrigChecks: Record<string, Record<string, StepCheck>> = {
  "8.1-1": {
    "independent-2-population": population,
    "independent-2-sample": sample,
    "independent-2-method": systematic,
    "independent-2-reason": fixedInterval,
  },
  "8.1-2": {
    "independent-5-sample": sample,
    "independent-5-population": population,
    "independent-5-method": systematic,
    "independent-5-bias": samplingBias,
    "independent-5-reason": coverage,
  },
  "8.1-3": {
    "independent-10-bias": leading,
    "independent-10-reason": neutral,
  },
  "8.1-4": {
    "independent-11-purpose": purpose,
    "independent-11-type": survey,
    "independent-11-sample": sample,
    "independent-11-population": population,
    "independent-11-reason": treatment,
  },
  "8.1-5": {
    "independent-16-objective": purpose,
    "independent-16-population": population,
    "independent-16-item1-measure": preferenceMeasure,
    "independent-16-item2-measure": factorMeasure,
  },
  "8.1-6": {
    "independent-18-study-type": observe,
    "independent-18-engaged-mean": mean,
    "independent-18-not-engaged-mean": mean,
    "independent-18-higher-group": higher,
    "independent-18-supported-conclusion": association,
    "independent-18-limit": association,
  },
  "8.1-7": {
    "independent-20-confound": confound,
    "independent-20-control": control,
    "independent-20-experimental": experimental,
    "independent-20-assignment": assign,
    "independent-20-controls": hold,
    "independent-20-conclusion-limit": association,
  },
  "8.2-1": {
    "independent-3-theoretical": firstDraw,
    "independent-3-experimental": relative,
    "independent-3-compare": compare,
    "independent-3-gap": [
      "Entry skill",
      "A model predicts 35%. The observed rate is 0.41. How far apart are the rates in percentage points?",
      "6 percentage points",
      "0.06 percentage points",
      "41 percentage points",
      "Write both rates as percentages before subtracting.",
      "The observed rate is 41%. The difference is 41 − 35 = 6 percentage points.",
    ],
  },
  "8.2-2": {
    "independent-17-ace-probability": decimal,
    "independent-17-random-cutoff": cutoff,
    "independent-17-trial-count": trials,
    "independent-17-observed-aces": count,
    "independent-17-experimental-probability": relative,
    "independent-17-compare": compare,
    "independent-17-meaning": variation,
  },
  "8.2-3": {
    "independent-15-population": total,
    "independent-15-basketball": favorable,
    "independent-15-prizes": draws,
    "independent-15-first-draw": firstDraw,
    "independent-15-second-draw": secondDraw,
    "independent-15-third-draw": thirdDraw,
    "independent-15-theoretical-probability": multiply,
    "independent-15-raffle-count": trialRaffle,
    "independent-15-all-basketball-count": raffleCount,
    "independent-15-frequency": relative,
    "independent-15-compare": compare,
    "independent-15-conclusion": variation,
  },
  "8.3-1": {
    "independent-2-mean": mean,
    "independent-2-squared-deviation-sum": squares,
    "independent-2-variance": variance,
    "independent-2-standard-deviation": deviation,
    "independent-2-within-one-sigma": within,
    "independent-2-meaning": meaning,
  },
  "8.3-2": {
    "independent-4-list": list,
    "independent-4-mean": mean,
    "independent-4-standard-deviation": populationDeviation,
  },
  "8.3-3": {
    "independent-8-class1-list": list,
    "independent-8-class2-list": list,
    "independent-8-class1-mean": mean,
    "independent-8-class1-standard-deviation": populationDeviation,
    "independent-8-class2-mean": mean,
    "independent-8-class2-standard-deviation": populationDeviation,
    "independent-8-higher-mean": higher,
    "independent-8-greater-spread": spread,
  },
  "8.4-1": {
    "independent-3-variable": randomQuantity,
    "independent-3-type": discreteCount,
    "independent-3-reason": continuousReason,
  },
  "8.4-2": {
    "independent-fresh-p0": prize,
    "independent-fresh-p1": prize,
    "independent-fresh-p5": prize,
    "independent-fresh-p20": prize,
    "independent-fresh-expected-value": expected,
  },
  "8.4-3": {
    "independent-fresh-over30": union,
    "independent-fresh-majority": majority,
    "independent-fresh-axis-start": axisStart,
    "independent-fresh-scale-effect": scale,
    "independent-fresh-improvement": baseline,
  },
  "8.4-4": {
    "independent-fresh-bin-1": bin,
    "independent-fresh-bin-2": binReason,
    "independent-fresh-bin-3": bin,
    "independent-fresh-bin-4": binReason,
    "independent-fresh-bin-5": bin,
    "independent-fresh-bin-6": binReason,
    "independent-fresh-normal-model": normal,
    "independent-fresh-reason": normalReason,
  },
  "8.4-5": {
    "independent-7-upper-2-5-cutoff": upperCut,
    "independent-7-upper-2-5-lower": upperLower,
    "independent-7-upper-2-5-upper": tailBound,
  },
  "8.4-6": {
    "independent-9-numerator": belowMean,
    "independent-9-z": negativeZ,
    "independent-10-numerator": aboveMean,
    "independent-10-z": zScore,
  },
  "8.4-7": {
    "independent-13-lower-table-area": negativeTable,
    "independent-13-upper-table-area": positiveTable,
    "independent-13-interval-area": intervalArea,
  },
  "8.4-8": {
    "independent-14b-lower": rightCut,
    "independent-14b-region": rightTail,
    "independent-14b-z": zScore,
    "independent-14b-probability": tailProbability,
    "independent-14b-percent": percent,
  },
  "8.5-1": {
    "independent-2-z": critical,
    "independent-2-error": meanError,
  },
  "8.5-2": {
    "independent-5-z": critical,
    "independent-5-error": meanError,
    "independent-5-lower": low,
    "independent-5-upper": high,
  },
  "8.5-3": {
    "independent-8-phat": relative,
    "independent-8-qhat": complement,
    "independent-8-nphat": successes,
    "independent-8-nqhat": failures,
    "independent-8-error": propError,
    "independent-8-lower": low,
    "independent-8-upper": high,
    "independent-8-assumption": exerciseAssumption,
  },
  "8.5-4": {
    "independent-10-center": estimateCenter,
    "independent-10-advertised-error": estimateMargin,
    "independent-10-implied-success-count": successes,
    "independent-10-nphat": successes,
    "independent-10-nqhat": failures,
    "independent-10-impossible-count": wholeCount,
    "independent-10-large-count": largeCount,
  },
  "9.1-1": {
    "terminal-angle-degrees": standardDirection,
  },
  "9.1-2": {
    "terminal-angle-degrees": signedRemainder,
    "whole-revolutions": fullTurns,
    "full-angle-degrees": fullMeasure,
  },
  "9.1-3": {
    "positive-coterminal-degrees": positiveRay,
    "negative-coterminal-degrees": negativeRay,
  },
  "9.1-4": {
    radians: toRadians,
  },
  "9.1-5": {
    degrees: toDegrees,
  },
  "9.1-6": {
    radius: clockRadius,
    "central-angle": clockAngle,
    direction: clockDirection,
    "arc-length-exact": arcExact,
    "arc-length-approx": arcRound,
  },
  "9.2-3": {
    radius: radius,
    sine: sine,
    cosine: cosine,
    tangent: tangent,
    cosecant: csc,
    secant: sec,
    cotangent: cot,
    plot: point,
  },
  "9.2-4": {
    radius: radius,
    sine: sine,
    cosine: cosine,
    tangent: axisTan,
    cosecant: axisCsc,
    secant: axisSec,
    cotangent: axisCot,
    "undefined-reason": zeroDivide,
    plot: rayPlot,
  },
  "9.2-5": {
    "terminal-angle": signedDirection,
    "coterminal-angle-degrees": degreeRay,
    quadrant: quadrant,
    "reference-angle-degrees": acuteReference,
  },
  "9.2-6": {
    "coterminal-angle": coterminal,
    quadrant: quadrant,
    "reference-angle": reference,
    "trig-value": trigValue,
  },
  "9.2-7": {
    "part-a-equation": topRatio,
    "part-a-distance": hypotenuseLength,
    "part-b-equation": elevationRatio,
    "part-b-shadow": horizontalLength,
  },
  "9.3-1": {
    cosine: unitCos,
    sine: unitSin,
  },
  "9.3-2": {
    sine: unitSin,
    cosine: unitCos,
    tangent: tangent,
    cosecant: csc,
    secant: sec,
    cotangent: cot,
  },
  "9.3-3": {
    "first-maximum": peakInput,
    "next-maximum": nextPeak,
    period: peakGap,
  },
  "9.3-4": {
    period: turnSeconds,
    minimum: nearestEdge,
    maximum: farthestEdge,
    midline: wheelCenter,
    model: wheelModel,
    plot: wavePlot,
  },
  "9.3-5": {
    "coterminal-angle": extraTurn,
    sine: positiveSine,
  },
  "9.4-1": {
    "independent-4-amplitude": amplitude,
    "independent-4-midline": midline,
    "independent-4-period": period,
  },
  "9.4-2": {
    "independent-10-amplitude": cosAmplitude,
    "independent-10-period": degreePeriod,
  },
  "9.4-3": {
    "independent-14-amplitude": amplitude,
    "independent-14-period": period,
    "independent-14-midline": midline,
    plot: wavePlot,
  },
  "9.4-4": {
    "independent-15-amplitude": amplitude,
    "independent-15-period": period,
    "independent-15-midline": midline,
    plot: wavePlot,
  },
  "9.4-5": {
    "independent-18-angular-frequency": angularRate,
    "independent-18-period": radianPeriod,
    "independent-18-cycle-frequency": reciprocalTime,
    "independent-18-domain": elapsedTime,
    "independent-18-range": cosineRange,
  },
  "9.4-6": {
    "independent-20-amplitude": wheelRadius,
    "independent-20-period": wheelPeriod,
    "independent-20-frequency": rate,
    "independent-20-midline": midline,
    "independent-20-cycles": cycles,
    "independent-20-model": wheelModel,
    plot: wavePlot,
  },
  "9.5-1": {
    period: tanPeriod,
    midline: cscMid,
    "left-pole": poleLeft,
    "right-pole": poleRight,
    "x-intercept": tanZero,
    "vertical-factor": vScale,
    "horizontal-factor": hScale,
    plot: tanPlot,
  },
  "9.5-2": {
    period: tanPeriod,
    midline: cscMid,
    "left-pole": poleLeft,
    "right-pole": poleRight,
    "x-intercept": tanZero,
    "vertical-factor": vScale,
    "horizontal-factor": hScale,
    plot: tanPlot,
  },
  "9.5-3": {
    period: cscPeriod,
    midline: cscMid,
    "left-pole": sinePole,
    "middle-pole": sinePole,
    "right-pole": sinePole,
    plot: cscPlot,
  },
  "9.5-4": {
    period: cotPeriod,
    midline: cscMid,
    "left-pole": sinePole,
    "right-pole": sinePole,
    "x-intercept": cotZero,
    plot: cotPlot,
  },
  "9.5-5": {
    period: cscPeriod,
    range: physicalRange,
    "minimum-angle": overheadAngle,
    "minimum-distance": overheadDistance,
    midline: reciprocalCenter,
    "left-pole": sineStart,
    "middle-pole": sineHalf,
    "right-pole": sineEnd,
    plot: cscPlot,
  },
  "9.6-1": {
    "i1-amplitude": amplitude,
    "i1-period": period,
    "i1-shift": phase,
    "i1-midline": midline,
    "i1-domain": domain,
    "i1-range": range,
    plot: shiftPlot,
  },
  "9.6-2": {
    "i2-amplitude": amplitude,
    "i2-period": period,
    "i2-shift": phase,
    "i2-midline": midline,
    "i2-domain": domain,
    "i2-range": range,
    plot: shiftPlot,
  },
  "9.6-3": {
    "i3-amplitude": amplitude,
    "i3-period": period,
    "i3-phase": zeroPhase,
    "i3-shift": vShift,
    "i3-domain": domain,
    "i3-range": range,
    plot: shiftPlot,
  },
  "9.6-4": {
    "i4-amplitude": amplitude,
    "i4-midline": midline,
    "i4-period": tidePeriod,
    "i4-model": startingMaximum,
    "i4-at-9": cosineAtTime,
    plot: wavePlot,
  },
  "9.6-5": {
    "i5-shift": midline,
    "i5-amplitude": amplitude,
    "i5-phase": hPhase,
    "i5-period": anglePeriod,
    "i5-model": sineModel,
  },
  "9.7-1": {
    "independent-2-degrees": arcSin,
    "independent-2-radians": radians,
  },
  "9.7-2": {
    "independent-14-value": composite,
  },
  "9.7-3": {
    "independent-22-angle": arcCos,
  },
  "9.7-4": {
    "independent-32-angle": bearingAngle,
    "independent-32-bearing": bearing,
  },
};
