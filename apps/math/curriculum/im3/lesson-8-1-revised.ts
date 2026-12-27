import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

type Lesson11Field = Lesson11Example["guided"]["fields"][number];

const choiceField = (
  id: string,
  label: string,
  answer: string,
  options: string[],
  hint?: string,
): Lesson11Field => ({
  id,
  label,
  answer,
  options: [...options].sort((first, second) => first.localeCompare(second)),
  ...(hint ? { hint } : {}),
});

const reviewTextField = (id: string, label: string, hint?: string): Lesson11Field => ({
  id,
  label,
  answer: "",
  reviewText: true,
  ...(hint ? { hint } : {}),
});

const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });

export const lesson81Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Classify a Sampling Method",
    worked: String.raw`The administration of Jefferson High School developed a free app for studying and organization. At the end of the school year, the school asks students to complete an online questionnaire about their satisfaction with the app.

### Step 1. Identify the population.

The target population is the student body that the administration wants to describe.

### Step 2. Identify the sample.

The sample is the students who respond to the online questionnaire.

### Step 3. Classify the sample.

The sample is self-selected because students volunteer by choosing to complete the questionnaire. The school did not select respondents at random. Students who do not respond are not in the sample.

### Step 4. Consider possible bias.

Students with strong opinions may be more likely to respond. This can make the respondents different from the full student body.`,
    guided: {
      prompt: String.raw`Use Worksheet #1. Berton divides his sports T-shirts by team. Then he randomly selects four T-shirts from each team and records the size. Identify the population and sample. Classify the sample and explain why the method has that name.

### Step 1. Identify the full group Berton wants to describe.

### Step 2. Identify the items selected from each group.

### Step 3. Name the sampling method. Think about how Berton groups the shirts and selects them.`,
      fields: [
        choiceField("guided-1-population", "#1 population", "All of Berton's sports T-shirts", [
          "All of Berton's sports T-shirts",
          "All T-shirts sold in Berton's state",
          "The four T-shirts selected from each team",
        ]),
        choiceField(
          "guided-1-sample",
          "#1 sample",
          "Four T-shirts randomly selected from each team",
          [
            "Four T-shirts randomly selected from each team",
            "All of Berton's sports T-shirts",
            "All T-shirts sold in Berton's state",
          ],
        ),
        choiceField(
          "guided-1-method",
          "#1 sampling method",
          "Stratified",
          ["Simple random", "Systematic", "Self-selected", "Convenience", "Stratified"],
          "A team is a group. Check how the selection uses each team.",
        ),
        choiceField(
          "guided-1-reason",
          "#1 reason for the method",
          "The shirts are divided into team groups, and a random sample is selected from each group.",
          [
            "The shirts are divided into team groups, and a random sample is selected from each group.",
            "A shirt is selected at a fixed interval from one list.",
            "Shirt owners volunteer to join the sample.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #2. A project manager at a new business inspects every tenth smartphone produced to check whether it works correctly. Identify the population and sample. Classify the sample and explain why.`,
      fields: [
        choiceField(
          "independent-2-population",
          "#2 population",
          "All smartphones produced by the business",
          [
            "All smartphones produced by the business",
            "Every tenth smartphone inspected",
            "All smartphones produced by every business",
          ],
        ),
        choiceField("independent-2-sample", "#2 sample", "Every tenth smartphone produced", [
          "Every tenth smartphone produced",
          "All smartphones produced by the business",
          "Only smartphones that do not work",
        ]),
        choiceField("independent-2-method", "#2 sampling method", "Systematic", [
          "Simple random",
          "Systematic",
          "Self-selected",
          "Convenience",
          "Stratified",
        ]),
        choiceField(
          "independent-2-reason",
          "#2 reason for the method",
          "The manager selects phones at a fixed interval of every tenth phone.",
          [
            "The manager selects phones at a fixed interval of every tenth phone.",
            "The manager randomly selects phones from each product type.",
            "The phones are selected because they are easiest to inspect.",
          ],
        ),
      ],
    },
  },
  {
    number: 2,
    title: "Identify Sample Bias",
    worked: String.raw`A traffic commission takes a random sample of 10 travelers who use Route 15 during rush hour. It reports an average commute of 26.3 minutes and a standard deviation of 4.4 minutes. The commission uses the result to consider expanding the road from two lanes to four.

### Step 1. State the target population and the sample.

The target in the expansion decision is all travelers who use Route 15. The sample is the 10 travelers selected during rush hour.

### Step 2. Separate bias from precision.

The random selection can represent rush-hour travelers if it uses a valid list or selection process. If the commission wants to describe all daily travelers, a rush-hour-only sample leaves out other travel times. This is undercoverage for that broader target. A sample of 10 can give a less precise estimate, but its small size alone does not prove bias.

### Step 3. Identify possible interests.

Road contractors may benefit if the commission expands the road. This is a possible interest to disclose. It does not, by itself, prove that the sample is biased.`,
    guided: {
      prompt: String.raw`Use Worksheet #6. Every fifth person entering a museum is asked to name a favorite type of book. The survey aims to describe reading interests of people in the city. Identify the sample and the target population. State the sampling method, identify a source of bias, and explain how it affects the target.

### Step 1. Identify who is asked and who the survey aims to describe.

### Step 2. Name the sampling method.

### Step 3. Decide whether the sampling frame covers the target population.`,
      fields: [
        choiceField("guided-6-sample", "#6 sample", "Every fifth person entering the museum", [
          "Every fifth person entering the museum",
          "All people in the city",
          "Every fifth person in the city",
        ]),
        choiceField("guided-6-population", "#6 target population", "All people in the city", [
          "All people in the city",
          "People who enter the museum",
          "All museum employees",
        ]),
        choiceField(
          "guided-6-method",
          "#6 sampling method",
          "Systematic",
          ["Simple random", "Systematic", "Self-selected", "Convenience", "Stratified"],
          "Look for a fixed selection interval.",
        ),
        choiceField("guided-6-bias", "#6 source of bias", "Undercoverage", [
          "Undercoverage",
          "Nonresponse",
          "Leading question",
          "Double-barreled question",
          "No clear bias",
        ]),
        choiceField(
          "guided-6-reason",
          "#6 reason for the bias conclusion",
          "People who do not enter the museum cannot be selected, so the sample does not cover all people in the city.",
          [
            "People who do not enter the museum cannot be selected, so the sample does not cover all people in the city.",
            "The survey asks two questions at once.",
            "Some selected people may not respond, but the prompt gives no response information.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #5. Every tenth student at band camp is asked to name a favorite band. The survey aims to describe the campers. Identify the sample and target population. Classify the sampling method. State whether the setup shows a clear source of bias. Use the full camp roster. Assume a random start, full response and no repeating pattern related to favorite bands.`,
      fields: [
        choiceField("independent-5-sample", "#5 sample", "Every tenth student at band camp", [
          "Every tenth student at band camp",
          "All campers",
          "Every tenth student in the country",
        ]),
        choiceField(
          "independent-5-population",
          "#5 target population",
          "All campers at the band camp",
          [
            "All campers at the band camp",
            "All students in the country",
            "Only the students selected",
          ],
        ),
        choiceField("independent-5-method", "#5 sampling method", "Systematic", [
          "Simple random",
          "Systematic",
          "Self-selected",
          "Convenience",
          "Stratified",
        ]),
        choiceField(
          "independent-5-bias",
          "#5 bias conclusion under the stated assumptions",
          "No clear source of bias is shown.",
          [
            "No clear source of bias is shown.",
            "Undercoverage, because the sample is drawn from a different group than the campers.",
            "Nonresponse, because selected students do not answer.",
            "Periodicity, because the roster repeats by favorite band.",
          ],
        ),
        choiceField(
          "independent-5-reason",
          "#5 reason for the bias conclusion",
          "The frame includes the campers, students respond, and the roster has no relevant repeating pattern.",
          [
            "The frame includes the campers, students respond, and the roster has no relevant repeating pattern.",
            "The sample excludes campers who are not on the roster.",
            "Every tenth student is a volunteer.",
          ],
        ),
      ],
    },
  },
  {
    number: 3,
    title: "Identify Biased Questions",
    worked: String.raw`A restaurant owner asks customers, “Do you prefer a plain salad or a delicious steak?” The owner wants to learn which meal options customers prefer.

### Step 1. State the purpose of the question.

The question asks which meal customers prefer.

### Step 2. Identify the wording that can bias responses.

The words “plain” and “delicious” give the choices unequal descriptions. “Delicious” makes the steak sound more appealing.

### Step 3. Rewrite the question with balanced wording.

Ask, “Which do you prefer: a salad or a steak?”`,
    guided: {
      prompt: String.raw`Use Worksheet #7. The question is: “Do you think that the workout facility needs a new treadmill and racquetball court?” Identify the problem with the question. Rewrite it so that the two decisions are separate and neutral.

### Step 1. Identify how many decisions the question asks at once.

### Step 2. Write one neutral question about the treadmill.

### Step 3. Write a second neutral question about the racquetball court.`,
      fields: [
        choiceField("guided-7-bias", "#7 question problem", "Double-barreled", [
          "Leading",
          "Double-barreled",
          "Undercoverage",
          "No clear bias",
        ]),
        choiceField(
          "guided-7-reason",
          "#7 reason for the classification",
          "It asks about a treadmill and a racquetball court in one question.",
          [
            "It asks about a treadmill and a racquetball court in one question.",
            "It describes one choice more positively than the other.",
            "Only people who enter a museum can respond.",
          ],
        ),
        reviewTextField(
          "guided-7-treadmill-rewrite",
          "#7 neutral question about adding a treadmill (teacher review)",
          "Ask one neutral question about the treadmill only.",
        ),
        reviewTextField(
          "guided-7-court-rewrite",
          "#7 neutral question about adding a racquetball court (teacher review)",
          "Ask one neutral question about the racquetball court only.",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #10. The question is: “Don’t you agree that employees should pack their lunch?” Identify the problem with the wording. Rewrite it as a neutral question with balanced response options.`,
      fields: [
        choiceField("independent-10-bias", "#10 question problem", "Leading", [
          "Leading",
          "Double-barreled",
          "Undercoverage",
          "No clear bias",
        ]),
        choiceField(
          "independent-10-reason",
          "#10 reason for the classification",
          "The phrase 'Don't you agree' prompts agreement.",
          [
            "The phrase 'Don't you agree' prompts agreement.",
            "The question asks about two separate actions.",
            "The sample excludes people who do not use a museum.",
          ],
        ),
        reviewTextField(
          "independent-10-rewrite",
          "#10 neutral question about packing lunch (teacher review)",
        ),
        reviewTextField("independent-10-options", "#10 balanced response options (teacher review)"),
      ],
    },
  },
  {
    number: 4,
    title: "Classify Study Types",
    worked: String.raw`A research team wants to learn whether new football uniform designs appeal to young adults. It randomly selects 100 young adults to view the designs. The team observes and records their reactions.

### Step 1. State the purpose of the study.

The purpose is to learn whether the new uniforms appeal to young adults.

### Step 2. Classify the study.

This is an observational study. The team observes and records reactions. It does not assign participants to different treatment groups or compare a treatment group with a control group.

### Step 3. Identify the sample and population.

The sample is the 100 young adults selected for the study. The population is all young adults the team wants to describe.`,
    guided: {
      prompt: String.raw`Use Worksheet #12. A research group randomly selects 100 business owners. Half started their own businesses. The researchers compare their success.

Identify the purpose, study type, sample, and a suitable population.`,
      fields: [
        choiceField(
          "guided-12-purpose",
          "#12 purpose",
          "Compare the success of owners who started their businesses with the success of other owners.",
          [
            "Compare the success of owners who started their businesses with the success of other owners.",
            "Count how many businesses opened this year.",
            "Compare the price of starting two types of businesses.",
          ],
        ),
        choiceField(
          "guided-12-type",
          "#12 study type",
          "Observational study",
          ["Survey", "Experiment", "Observational study"],
          "Check whether the researchers assign owners to groups or compare groups that already exist.",
        ),
        choiceField(
          "guided-12-sample",
          "#12 sample",
          "The 100 selected owners, including 50 founders and 50 other owners.",
          [
            "The 100 selected owners, including 50 founders and 50 other owners.",
            "All business owners in the area.",
            "Only the 50 founders.",
          ],
        ),
        choiceField(
          "guided-12-population",
          "#12 suitable population",
          "The business owners eligible for selection.",
          [
            "The business owners eligible for selection.",
            "All adults.",
            "Only the 100 selected owners.",
          ],
        ),
        choiceField(
          "guided-12-reason",
          "#12 reason for the study classification",
          "The researchers compare existing groups. They assign no treatment.",
          [
            "The researchers compare existing groups. They assign no treatment.",
            "The researchers decide which owners start a business.",
            "The study only describes how owners answer a questionnaire.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #11. An Internet service provider randomly selects some customers for an online study. It asks them to give feedback on customer service. Assume each selected customer responds. State the purpose, classify the study, and identify the sample and population.`,
      fields: [
        choiceField(
          "independent-11-purpose",
          "#11 purpose",
          "To learn customers' views of the provider's customer service",
          [
            "To learn customers' views of the provider's customer service",
            "To compare how quickly different routers transfer data",
            "To count how many customers own a computer",
          ],
        ),
        choiceField("independent-11-type", "#11 study type", "Survey", [
          "Survey",
          "Experiment",
          "Observational study",
        ]),
        choiceField(
          "independent-11-sample",
          "#11 sample",
          "The randomly selected customers who respond online",
          [
            "The randomly selected customers who respond online",
            "All customers of the provider",
            "All people who use the internet",
          ],
        ),
        choiceField(
          "independent-11-population",
          "#11 population",
          "All customers of the Internet service provider",
          [
            "All customers of the Internet service provider",
            "Only the randomly selected customers who respond",
            "All people across the country",
          ],
        ),
        choiceField(
          "independent-11-reason",
          "#11 reason for the study classification",
          "The provider asks customers questions and records their responses.",
          [
            "The provider asks customers questions and records their responses.",
            "The provider assigns customers to different service plans.",
            "The provider only observes customers' existing behavior.",
          ],
        ),
      ],
    },
  },
  {
    number: 5,
    title: "Design a Neutral Survey",
    worked: String.raw`A company wants to learn whether its employees would use an exercise room in a converted conference room.

### Step 1. State the survey objective.

Find whether employees would use the exercise room.

### Step 2. Define the population.

The population is all employees who work in the building.

### Step 3. Choose the measure.

Measure whether each employee expects to use the room. Do not suggest that the employee should use it.

### Step 4. Write a neutral survey item.

Ask, “If the conference room becomes an exercise room, would you use it?”

### Step 5. Give balanced response categories.

Use “Yes,” “No,” and “Not sure.” Each employee can select one response. The categories include both answers and uncertainty.

### Step 6. Write a second item that measures expected use.

Ask, “If the room opens, on how many days in a usual workweek would you expect to use it?” Use “0 days,” “1 day,” “2 or 3 days,” “4 or more days,” and “Not sure.” The choices cover every possible number of days without overlap.`,
    guided: {
      prompt: String.raw`Use Worksheet #15. A prom committee wants to estimate how many juniors and seniors plan to attend prom. Select the objective, population, and measure for each item. Then write two survey questions and response sets in the review fields. Your teacher will check the drafts. The score covers only the selections.

**Check your draft**

- Each question asks about attendance without favoring an answer.
- The choices are clear and balanced.
- The choices include a positive response, a negative response, and uncertainty where they fit.`,
      fields: [
        choiceField(
          "guided-15-objective",
          "#15 survey objective",
          "Estimate prom attendance among juniors and seniors.",
          [
            "Estimate prom attendance among juniors and seniors.",
            "Estimate prom attendance among all students' parents.",
            "Find which prom theme students prefer.",
          ],
        ),
        choiceField(
          "guided-15-population",
          "#15 population",
          "All juniors and seniors at the school",
          [
            "All juniors and seniors at the school",
            "All teachers at the school",
            "Students who attend prom",
          ],
        ),
        choiceField(
          "guided-15-item1-measure",
          "#15 Item 1 measure",
          "Whether the student plans to attend prom",
          [
            "Whether the student plans to attend prom",
            "Which prom activity the student likes best",
            "How much the student will spend at prom",
          ],
        ),
        reviewTextField(
          "guided-15-item1-question",
          "#15 Item 1 question",
          "Ask about attendance. Avoid words that suggest a preferred answer.",
        ),
        reviewTextField("guided-15-item1-categories", "#15 Item 1 response choices"),
        choiceField(
          "guided-15-item2-measure",
          "#15 Item 2 measure",
          "How likely the student is to attend prom",
          [
            "How likely the student is to attend prom",
            "Whether the student prefers a formal dance",
            "Which month the student prefers for prom",
          ],
        ),
        reviewTextField("guided-15-item2-question", "#15 Item 2 question"),
        reviewTextField("guided-15-item2-categories", "#15 Item 2 response choices"),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #16. A restaurant manager wants to learn which new food items customers want on the menu. Select the objective, population, and measure for each item. Then write two survey questions and response sets in the review fields. Your teacher will check the drafts. The score covers only the selections.

**Check your draft**

- Each question asks about new food items in neutral words.
- The choices do not overlap.
- Include “Other” and an option for customers who do not want a change or have no preference.`,
      fields: [
        choiceField(
          "independent-16-objective",
          "#16 survey objective",
          "Learn which new menu items restaurant customers want.",
          [
            "Learn which new menu items restaurant customers want.",
            "Learn which menu items employees prefer.",
            "Estimate the number of customers each day.",
          ],
        ),
        choiceField("independent-16-population", "#16 population", "All restaurant customers", [
          "All restaurant customers",
          "Restaurant employees",
          "Customers who order a new item",
        ]),
        choiceField(
          "independent-16-item1-measure",
          "#16 Item 1 measure",
          "Type of new food item preferred",
          [
            "Type of new food item preferred",
            "Number of menu items ordered",
            "Preferred restaurant location",
          ],
        ),
        reviewTextField("independent-16-item1-question", "#16 Item 1 question"),
        reviewTextField("independent-16-item1-categories", "#16 Item 1 response choices"),
        choiceField(
          "independent-16-item2-measure",
          "#16 Item 2 measure",
          "Factor that matters when choosing a new menu item",
          [
            "Factor that matters when choosing a new menu item",
            "Favorite current menu item",
            "Number of times the customer visits",
          ],
        ),
        reviewTextField("independent-16-item2-question", "#16 Item 2 question"),
        reviewTextField("independent-16-item2-categories", "#16 Item 2 response choices"),
      ],
    },
  },
  {
    number: 6,
    title: "Draw Conclusions from Study Data",
    worked: String.raw`Researchers let each randomly selected participant choose a type of virtual-reality goggles. They record the number of people who choose each type and the percentage with a positive reaction.

| Type | Number of people | Positive reactions |
| --- | ---: | ---: |
| A | 11 | 45% |
| B | 17 | 53% |
| C | 45 | 91% |
| D | 52 | 92% |
| E | 6 | 33% |

### Step 1. Identify the study type.

This is an observational study. Participants choose the goggle type. Researchers do not assign a type.

### Step 2. Compare the results.

Types C and D have the highest positive-reaction percentages. They also have the largest participant counts, at 45 and 52. Type D's positive rate is one percentage point higher than type C's.

$$92\%-91\%=1\text{ percentage point}$$

### Step 3. State a conclusion that the data support.

Types C and D received the most favorable results in this study. The results support further consideration of these types.

### Step 4. State a limit on the conclusion.

Participants chose their own goggles. The study does not show that a goggle type caused a positive reaction. The percentages describe these participants.`,
    guided: {
      prompt: String.raw`Use Worksheet #17. At a mall, a sports-drink company gives out samples of a new drink. The company records that 62% of teens and 20% of adults take a sample. Identify the study type. Compare the rates and draw a conclusion that fits the observed data. State one limit on the conclusion.`,
      fields: [
        choiceField(
          "guided-17-study-type",
          "#17 study type",
          "Observational study",
          ["Observational study", "Experiment", "Survey"],
          "Check whether researchers assigned a treatment or recorded what people did.",
        ),
        choiceField("guided-17-higher-rate", "#17 group with the higher take rate", "Teens", [
          "Teens",
          "Adults",
          "Both groups had the same rate",
        ]),
        numberField("guided-17-difference", "#17 difference in take rates (percentage points)", 42),
        choiceField(
          "guided-17-supported-conclusion",
          "#17 conclusion supported by these data",
          "At this mall, teens took samples at a higher rate than adults.",
          [
            "At this mall, teens took samples at a higher rate than adults.",
            "The drink caused teens to prefer it more than adults.",
            "All teens prefer this drink more than all adults.",
          ],
        ),
        choiceField(
          "guided-17-limit",
          "#17 limit on the conclusion",
          "The observed rates do not prove a cause or describe all teens and adults.",
          [
            "The observed rates do not prove a cause or describe all teens and adults.",
            "The observed rates prove that age causes people to prefer the drink.",
            "The observed rates show that no adults like the drink.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use the five classroom observations from Worksheet #18.

| Topic difficulty | Student engagement | Teacher effectiveness |
| --- | --- | ---: |
| Easy | Engaged | 91% |
| Difficult | Engaged | 97% |
| Medium | Engaged | 93% |
| Difficult | Not engaged | 60% |
| Easy | Not engaged | 55% |

Identify the study type. Enter the mean effectiveness rating for engaged periods and for periods marked not engaged. Enter each mean as a percentage to the nearest tenth of a percentage point. Compare the means. Give a conclusion and a limit on the conclusion.`,
      fields: [
        choiceField("independent-18-study-type", "#18 study type", "Observational study", [
          "Observational study",
          "Experiment",
          "Survey",
        ]),
        { ...numberField(
          "independent-18-engaged-mean",
          "#18 mean effectiveness for engaged periods (%)",
          93.7,
        ), answerFormat: "percent" },
        { ...numberField(
          "independent-18-not-engaged-mean",
          "#18 mean effectiveness for not-engaged periods (%)",
          57.5,
        ), answerFormat: "percent" },
        choiceField(
          "independent-18-higher-group",
          "#18 group with the higher mean effectiveness",
          "Engaged periods",
          ["Engaged periods", "Not-engaged periods", "Both groups had the same mean"],
        ),
        choiceField(
          "independent-18-supported-conclusion",
          "#18 conclusion supported by these observations",
          "The engaged periods had a higher mean effectiveness rating in these five observations.",
          [
            "The engaged periods had a higher mean effectiveness rating in these five observations.",
            "Engagement caused every higher effectiveness rating.",
            "The teacher is effective in every class.",
          ],
        ),
        choiceField(
          "independent-18-limit",
          "#18 limit on the conclusion",
          "These five observations do not show cause or describe all of the teacher's classes.",
          [
            "These five observations do not show cause or describe all of the teacher's classes.",
            "The observations prove engagement caused the higher ratings.",
            "The observations describe all of the teacher's classes.",
          ],
        ),
      ],
    },
  },
  {
    number: 7,
    title: "Identify and Correct Experiment Design Flaws",
    worked: String.raw`A teacher wants to study whether music affects test scores. The teacher gives the same test to an Algebra 2 class in a quiet room and to a Geometry class with soft music. The Geometry class has a higher mean score.

### Step 1. Identify the study type and groups.

This is an experiment because the teacher changes the test condition. The Algebra 2 class is the control group. The Geometry class is the experimental group.

### Step 2. Identify the design flaw.

The teacher changes both the music condition and the class. The students may have different skill levels. The class difference is confounded with the music condition.

### Step 3. State what the results show.

The Geometry class had the higher mean score. The result does not show that music caused the difference.

### Step 4. Correct the design.

Select students from both courses. Randomly assign students within each course to a quiet-room group or a music group. Give both groups the same test, at the same time, with the same teacher and instructions. Change only the music condition. Compare the mean scores.`,
    guided: {
      prompt: String.raw`Use Worksheet #19. A principal selects students at random and gives every selected student a gift card to a local restaurant. The principal then compares student morale. Identify the missing control and assignment steps. Design control and experimental groups. State how to measure morale in the same way for both groups.`,
      fields: [
        choiceField(
          "guided-19-flaw",
          "#19 flaw in the stated design",
          "The source gives every selected student a card and does not state a no-card control group.",
          [
            "The source gives every selected student a card and does not state a no-card control group.",
            "The source uses too many students in the control group.",
            "The source measures morale twice in each group.",
          ],
          "Identify the students who provide a baseline for comparison.",
        ),
        choiceField(
          "guided-19-control",
          "#19 control group",
          "Selected students randomly assigned to receive no gift card",
          [
            "Selected students randomly assigned to receive no gift card",
            "Selected students who receive two gift cards",
            "Students who choose whether to receive a card",
          ],
        ),
        choiceField(
          "guided-19-experimental",
          "#19 experimental group",
          "Selected students randomly assigned to receive the same gift card",
          [
            "Selected students randomly assigned to receive the same gift card",
            "Selected students randomly assigned to receive no gift card",
            "Students who choose whether to receive a card",
          ],
        ),
        choiceField(
          "guided-19-assignment",
          "#19 assignment method",
          "Randomly assign selected students to the two groups.",
          [
            "Randomly assign selected students to the two groups.",
            "Let students choose their group.",
            "Put all students in the gift-card group.",
          ],
        ),
        choiceField(
          "guided-19-measure",
          "#19 morale measure",
          "Use the same morale survey at the same time for both groups.",
          [
            "Use the same morale survey at the same time for both groups.",
            "Use different surveys at different times.",
            "Ask only the gift-card group about morale.",
          ],
        ),
        choiceField(
          "guided-19-controlled-condition",
          "#19 only planned difference between groups",
          "Whether students receive the gift card",
          [
            "Whether students receive the gift card",
            "The survey and the gift card",
            "The time and place of the survey",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #20. A team plays three away games in old uniforms. It then plays one home game in new uniforms. The owner compares ticket sales. Assume the team announces the uniform for each game before tickets go on sale. Identify the confounding variable. Design a comparison that tests the uniform condition while controlling the game location. State how to assign the uniform condition and what to keep the same.`,
      fields: [
        choiceField(
          "independent-20-confound",
          "#20 confounding variable",
          "Game location is confounded with uniform type.",
          [
            "Game location is confounded with uniform type.",
            "Ticket sales are confounded with the survey time.",
            "The team used the old uniforms at home and away.",
          ],
        ),
        choiceField(
          "independent-20-control",
          "#20 control group",
          "Comparable home games played in the old uniforms",
          [
            "Comparable home games played in the old uniforms",
            "Away games played in the new uniforms",
            "Home games played in the new uniforms",
          ],
        ),
        choiceField(
          "independent-20-experimental",
          "#20 experimental group",
          "Comparable home games played in the new uniforms",
          [
            "Comparable home games played in the new uniforms",
            "Away games played in the old uniforms",
            "Home games played in the old uniforms",
          ],
        ),
        choiceField(
          "independent-20-assignment",
          "#20 assignment method",
          "Randomly assign the new or old uniform condition to comparable home games.",
          [
            "Randomly assign the new or old uniform condition to comparable home games.",
            "Let the team choose which games use each uniform.",
            "Use new uniforms only for away games.",
          ],
        ),
        choiceField(
          "independent-20-controls",
          "#20 conditions to keep the same",
          "Keep venue, opponents, promotions, ticket-sales time window, and measure comparable.",
          [
            "Keep venue, opponents, promotions, ticket-sales time window, and measure comparable.",
            "Keep only the uniform condition the same.",
            "Compare one home game with three away games.",
          ],
        ),
        choiceField(
          "independent-20-conclusion-limit",
          "#20 limit on the conclusion",
          "The original comparison cannot separate uniform effects from home-game effects.",
          [
            "The original comparison cannot separate uniform effects from home-game effects.",
            "The original comparison proves the new uniforms increased ticket sales.",
            "The original comparison controls the game location.",
          ],
        ),
      ],
    },
  },
];
