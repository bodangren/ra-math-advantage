/**
 * Module 8: Inferential Statistics
 *
 * Question bank for Module 8 practice tests.
 * 4 questions per lesson covering sampling, probability, simulation and population statistics.
 */

import type { PracticeTestModuleConfig, PracticeTestQuestion } from "../types";
import { registerModuleConfig } from "../question-banks";

const MODULE_8_QUESTIONS: PracticeTestQuestion[] = [
  // Lesson 8-1: Random Sampling
  {
    id: "m8-l1-q1",
    lessonId: "lesson-8-1",
    lessonTitle: "Random Sampling",
    prompt:
      "A school numbers its students. A computer selects 100 distinct numbers at random. Each group of 100 has the same chance. What type of sampling is this?",
    correctAnswer: "Simple random sampling",
    distractors: ["Convenience sampling", "Stratified sampling", "Cluster sampling"],
    explanation:
      "In a simple random sample, every group of 100 students has the same chance of selection.",
    objectiveTags: ["S-IC.1"],
  },
  {
    id: "m8-l1-q2",
    lessonId: "lesson-8-1",
    lessonTitle: "Random Sampling",
    prompt:
      "A researcher starts at a random name among the first 20 on a list. The researcher surveys that person and every 20th person after that. What type of sampling is this?",
    correctAnswer: "Systematic sampling",
    distractors: ["Simple random sampling", "Voluntary response sampling", "Quota sampling"],
    explanation:
      "A systematic sample uses a fixed interval after a random start. Here the interval is 20 names.",
    objectiveTags: ["S-IC.1"],
  },
  {
    id: "m8-l1-q3",
    lessonId: "lesson-8-1",
    lessonTitle: "Random Sampling",
    prompt:
      "A school district randomly selects 5 schools and surveys all teachers within those schools. What sampling method is this?",
    correctAnswer: "Cluster sampling",
    distractors: ["Stratified sampling", "Simple random sampling", "Systematic sampling"],
    explanation:
      "Cluster sampling divides the population into clusters (schools) and randomly selects entire clusters to survey.",
    objectiveTags: ["S-IC.1"],
  },
  {
    id: "m8-l1-q4",
    lessonId: "lesson-8-1",
    lessonTitle: "Random Sampling",
    prompt: "Which of the following sampling methods is most likely to produce bias?",
    correctAnswer: "Surveying only students who are in the cafeteria at lunch time",
    distractors: [
      "Using a random number generator to select students",
      "Selecting every 10th student from an alphabetical roster",
      "Randomly selecting 2 students from each grade level",
    ],
    explanation:
      "Convenience sampling can introduce bias because the sample may not represent the entire population.",
    objectiveTags: ["S-IC.1", "S-IC.3"],
  },

  // Lesson 8-2: Using Statistical Experiments — Probability and Simulation
  {
    id: "m8-l2-q1-v2",
    lessonId: "lesson-8-2",
    lessonTitle: "Using Statistical Experiments — Probability and Simulation",
    prompt:
      "On a fair spinner, 3 of 10 equal sectors are red. Red occurs 32 times in 80 spins. How does the experimental probability compare with the theoretical probability?",
    correctAnswer: "0.10 higher",
    distractors: ["0.10 lower", "0.20 higher", "0.20 lower"],
    explanation:
      "The fair spinner gives 3/10 = 0.30. The experiment gives 32/80 = 0.40. The experimental probability is higher by 0.40 − 0.30 = 0.10.",
    objectiveTags: ["7.SP.6"],
  },
  {
    id: "m8-l2-q2-v2",
    lessonId: "lesson-8-2",
    lessonTitle: "Using Statistical Experiments — Probability and Simulation",
    prompt:
      "The probability that a bus is late is 15%. A simulation uses equally likely integers from 1 through 100. Which range, including both ends, can represent a late bus?",
    correctAnswer: "1 through 15",
    distractors: ["1 through 14", "15 through 30", "15 through 100"],
    explanation: "Use 15 of the 100 outcomes. The integers 1 through 15 give 15/100 = 0.15.",
    objectiveTags: ["7.SP.7"],
  },
  {
    id: "m8-l2-q3-v2",
    lessonId: "lesson-8-2",
    lessonTitle: "Using Statistical Experiments — Probability and Simulation",
    prompt:
      "A simulation models a 40% chance of rain. A random integer from 1 through 10 represents each day. Values 1 through 4 mean rain. The results are 4, 8, 6, 1, 5, 2, 7, 9, 4, 3. What fraction of days had rain in this simulation?",
    correctAnswer: "0.50",
    distractors: ["0.30", "0.40", "0.60"],
    explanation:
      "Count 4, 1, 2, 4 and 3. The simulated fraction is 5/10 = 0.50. One run can differ from the model probability of 0.40.",
    objectiveTags: ["7.SP.6"],
  },
  {
    id: "m8-l2-q4-v2",
    lessonId: "lesson-8-2",
    lessonTitle: "Using Statistical Experiments — Probability and Simulation",
    prompt:
      "A game model gives a 25% chance of a win on each play. In 95% of simulated sets of 40 plays, there were 4 to 16 wins, inclusive. Which win count in 40 plays falls outside this range and suggests checking the model?",
    correctAnswer: "20",
    distractors: ["4", "9", "16"],
    explanation:
      "The range includes 4 and 16. A count of 20 is above 16. An unusual result suggests checking the model. One result alone cannot disprove it.",
    objectiveTags: ["S-IC.2"],
  },

  // Lesson 8-3: Analyzing Population Data — Mean and Standard Deviation
  {
    id: "m8-l3-q1-v2",
    lessonId: "lesson-8-3",
    lessonTitle: "Analyzing Population Data — Mean and Standard Deviation",
    prompt:
      "Population A contains 2, 4, 6, 8. Population B contains 4, 7, 10. What are their means?",
    correctAnswer: "A = 5 and B = 7",
    distractors: ["A = 7 and B = 5", "A = 20 and B = 21", "A = 5 and B = 5"],
    explanation: "Divide each total by its own population size. For A, 20/4 = 5. For B, 21/3 = 7.",
    objectiveTags: ["S-ID.2"],
  },
  {
    id: "m8-l3-q2-v2",
    lessonId: "lesson-8-3",
    lessonTitle: "Analyzing Population Data — Mean and Standard Deviation",
    prompt: "The whole population is 3, 5, 7, 9. What is the population variance?",
    correctAnswer: "5",
    distractors: ["20", "20/3", "√5"],
    explanation:
      "The mean is 6. The squared deviations are 9, 1, 1 and 9. Divide their sum by the population size to get 20/4 = 5.",
    objectiveTags: ["S-ID.2"],
  },
  {
    id: "m8-l3-q3-v2",
    lessonId: "lesson-8-3",
    lessonTitle: "Analyzing Population Data — Mean and Standard Deviation",
    prompt: "The whole population is 3, 3, 9, 9. What is the population standard deviation?",
    correctAnswer: "3",
    distractors: ["6", "9", "√12"],
    explanation:
      "The mean is 6. Each squared deviation is 9. The population variance is 36/4 = 9. The standard deviation is √9 = 3.",
    objectiveTags: ["S-ID.2"],
  },
  {
    id: "m8-l3-q4-v2",
    lessonId: "lesson-8-3",
    lessonTitle: "Analyzing Population Data — Mean and Standard Deviation",
    prompt:
      "Population A contains 4, 4, 8, 8. Population B contains 2, 2, 10, 10. Compare the means and population standard deviations.",
    correctAnswer: "Same mean. B has twice the standard deviation of A.",
    distractors: [
      "Same mean. A has twice the standard deviation of B.",
      "Same mean. Both have the same standard deviation.",
      "B has a larger mean. Both have the same standard deviation.",
    ],
    explanation:
      "Both means are 6. Each value in A is 2 from the mean. Each value in B is 4 from the mean. The standard deviations are √4 = 2 for A and √16 = 4 for B.",
    objectiveTags: ["S-ID.2"],
  },

  // Lesson 8-4: Normal Distributions
  {
    id: "m8-l4-q1",
    lessonId: "lesson-8-4",
    lessonTitle: "Normal Distributions",
    prompt:
      "In a normal distribution, approximately what percentage of data falls within one standard deviation of the mean?",
    correctAnswer: "68%",
    distractors: ["95%", "99.7%", "50%"],
    explanation:
      "The empirical rule states that about 68% of data in a normal distribution lies within one standard deviation of the mean.",
    objectiveTags: ["S-ID.4"],
  },
  {
    id: "m8-l4-q2",
    lessonId: "lesson-8-4",
    lessonTitle: "Normal Distributions",
    prompt:
      "A normally distributed data set has a mean of 50 and a standard deviation of 5. What is the z-score for a value of 60?",
    correctAnswer: "2",
    distractors: ["10", "1", "0"],
    explanation: "z = (x - μ) / σ = (60 - 50) / 5 = 2.",
    objectiveTags: ["S-ID.4"],
  },
  {
    id: "m8-l4-q3",
    lessonId: "lesson-8-4",
    lessonTitle: "Normal Distributions",
    prompt:
      "Use the Empirical Rule. About what percentage of normally distributed values are more than 2 standard deviations above the mean?",
    correctAnswer: "About 2.5%",
    distractors: ["About 5%", "About 16%", "About 0.3%"],
    explanation:
      "About 95% of the values lie within 2 standard deviations of the mean. Split the remaining 5% equally between the two tails to get about 2.5% in the upper tail.",
    objectiveTags: ["S-ID.4"],
  },
  {
    id: "m8-l4-q4",
    lessonId: "lesson-8-4",
    lessonTitle: "Normal Distributions",
    prompt:
      "Test scores are normally distributed with mean 75 and standard deviation 10. What score is approximately at the 84th percentile?",
    correctAnswer: "85",
    distractors: ["75", "95", "65"],
    explanation:
      "The 84th percentile is approximately one standard deviation above the mean: 75 + 10 = 85.",
    objectiveTags: ["S-ID.4"],
  },

  // Lesson 8-5: Estimating Population Parameters
  {
    id: "m8-l5-q1",
    lessonId: "lesson-8-5",
    lessonTitle: "Estimating Population Parameters",
    prompt:
      "A poll estimates voter support at 52% with a margin of error of 3 percentage points. What is the confidence interval?",
    correctAnswer: "49% to 55%",
    distractors: ["51% to 53%", "49% to 52%", "50% to 55%"],
    explanation:
      "Subtract and add 3 percentage points to 52%. The lower bound is 49%. The upper bound is 55%.",
    objectiveTags: ["S-IC.4"],
  },
  {
    id: "m8-l5-q2",
    lessonId: "lesson-8-5",
    lessonTitle: "Estimating Population Parameters",
    prompt: "Which of the following best describes a point estimate?",
    correctAnswer: "A single value used to estimate a population parameter",
    distractors: [
      "A range of plausible values for a parameter",
      "The exact value of a population parameter",
      "The maximum possible error in a survey",
    ],
    explanation:
      "A point estimate uses a single sample statistic, such as a sample mean or proportion, to estimate a population parameter.",
    objectiveTags: ["S-IC.4"],
  },
  {
    id: "m8-l5-q3",
    lessonId: "lesson-8-5",
    lessonTitle: "Estimating Population Parameters",
    prompt:
      "Two independent random surveys have the same confidence level and the same estimated proportion of 40%. What happens to the margin of error as the sample size increases?",
    correctAnswer: "It decreases",
    distractors: ["It increases", "It stays the same", "It becomes zero"],
    explanation:
      "With a fixed estimate and confidence level, the margin of error is proportional to 1/√n. It decreases as the sample size n increases.",
    objectiveTags: ["S-IC.4"],
  },
  {
    id: "m8-l5-q4",
    lessonId: "lesson-8-5",
    lessonTitle: "Estimating Population Parameters",
    prompt:
      "A random survey of 100 people gives 60% approval with a margin of error of 10 percentage points. A second random survey of 400 gives 60% approval at the same confidence level. How does the margin of error change?",
    correctAnswer: "It is approximately halved",
    distractors: [
      "It stays the same",
      "It is approximately doubled",
      "It is reduced to one-fourth",
    ],
    explanation:
      "The estimated proportion and confidence level stay fixed. Multiply the margin by √(100/400) = 1/2. It falls to about 5 percentage points.",
    objectiveTags: ["S-IC.4"],
  },
];

const MODULE_8_CONFIG: PracticeTestModuleConfig = {
  moduleNumber: 8,
  title: "Inferential Statistics",
  description:
    "Compare samples and probability models. Use simulation results. Find population means and standard deviations. Interpret normal distributions and confidence intervals.",
  lessons: [
    { lessonId: "lesson-8-1", lessonNumber: 1, title: "Random Sampling" },
    {
      lessonId: "lesson-8-2",
      lessonNumber: 2,
      title: "Using Statistical Experiments — Probability and Simulation",
    },
    {
      lessonId: "lesson-8-3",
      lessonNumber: 3,
      title: "Analyzing Population Data — Mean and Standard Deviation",
    },
    { lessonId: "lesson-8-4", lessonNumber: 4, title: "Normal Distributions" },
    { lessonId: "lesson-8-5", lessonNumber: 5, title: "Estimating Population Parameters" },
  ],
  questions: MODULE_8_QUESTIONS,
  phaseContent: {
    introduction: {
      heading: "Module 8 Practice Test",
      body: "Inferential Statistics. Select the lessons you want to include and choose how many questions to answer.",
    },
    assessment: {
      questionNumberLabel: "Question {current} of {total}",
      correctFeedback: "Correct!",
      incorrectFeedback: "Incorrect. See the explanation below.",
      continueButton: "Continue",
    },
    closing: {
      heading: "Test Complete!",
      scoreLabel: "Your Score",
      perLessonBreakdownLabel: "Breakdown by Lesson",
      retryButton: "Retry Test",
      backToModulesButton: "Back to Modules",
    },
  },
  messaging: {
    selectLessons: "Select lessons to include in this practice test:",
    questionCountLabel: "Number of questions:",
    questionCountPlaceholder: "10",
    startTest: "Start Test",
    noQuestionsAvailable:
      "No questions available for the selected lessons. Please select at least one lesson.",
  },
};

registerModuleConfig(MODULE_8_CONFIG);

export default MODULE_8_CONFIG;
