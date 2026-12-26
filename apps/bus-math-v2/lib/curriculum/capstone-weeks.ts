// Adapted from the 13 weekly lessons in bodangren/Business-Operations,
// bus-math-nextjs/src/app/capstone and dev-docs/capstone_content.md.
// Skills are review links. A project submission cannot establish individual mastery.
export const capstoneWeeks = [
  {
    title: "Concept Proposal",
    summary:
      "Choose a local problem. Propose a service that solves it. Assign the work for the first four weeks.",
    objectives: [
      "Connect a specific customer need to a testable solution.",
      "Use a schedule and status counts to identify work that needs attention.",
    ],
    skills: ["math.bm2.skill.8.1", "math.bm2.skill.1.6"],
    feedback: "Ask your teacher to check the need, the proposed solution and the division of work.",
    brief: `## Who needs your service?

Start with an event you can observe. For example, riders at a school gate wait two days for a bicycle repair. A repair stand could collect bikes before school and return them that afternoon. Count how many repairs the stand could finish by dismissal. That count tests the promise.

Choose one community problem. Identify the customer, the present difficulty and a result you can measure. State what would make you abandon your idea.

Use the assigned data for each workbook calculation. Apply the results to your own venture in the written responses. Keep the two sets of evidence distinct. Your team can discuss the idea. Submit your own workbook each week.`,
    workshop: `## Build a timeline that shows a delay

A task starts in Week 2 and ends in Week 4. It needs three weekly cells, including the start and end. The pattern for Weeks 1 to 4 is 0, 1, 1, 1. If the task finishes one week early, the last cell must change to 0.

1. List the task, owner, start, finish and status. Assign research, modeling and design roles by strength.
2. Use IF and AND to mark the weeks from start through finish. Check that no task ends before it starts.
3. Use COUNTIF to count tasks for each status code. Code 0 means the task has not started. Code 1 means work is in progress. Code 2 means the task is complete. The counts must add to the number of tasks.
4. Select **Test a change** to try a different numeric input. Predict the effect first. Select **Restore workbook** to leave the temporary test.

Choose three models from Semester 1 that could support your venture. Record the unit, a useful cell and what it measures. Keep this list for your final plan.`,
    checkpoint: `## Submit a one-page proposal

Give one real example of the problem. State the intended result. Explain how you will test it. Describe the team roles and your contribution. Include a timeline for Weeks 1 to 4. Cite the source of each outside fact. Check that everyone has a task.

Write your 150-word journal before you submit. Describe a moment that required courage, adaptability or persistence. Explain which assumption you challenged. Name the evidence that could change your proposal.`,
    reflection: `## Prepare to test demand

Tell a partner what a customer would pay for. Ask which part is still unclear. Choose three sources that could help you compare alternatives next week.`,
  },
  {
    title: "Market Research",
    summary:
      "Compare offers for the same service. Use price data and customer needs to find a gap in the market.",
    objectives: [
      "Calculate a mean, a median and a sample standard deviation.",
      "Check an unusual quote against its source before recommending a price.",
    ],
    skills: ["math.bm2.skill.2.2", "math.bm2.skill.1.6", "math.bm2.skill.1.7"],
    feedback:
      "Use peer checklist 1 to verify a source, a calculation and a claim about the market.",
    brief: `## Which prices can you compare?

A workshop quotes $20 for labor. A second shop quotes $32 with a $12 part included. The two labor prices match. Comparing the original quotes alone would hide this.

Collect evidence from at least three recent sources. Combine a direct observation or anonymous customer response with published offers. Record the provider, date, price, unit, included features and source for each observation. Omit personal information. Identify one unmet customer need.`,
    workshop: `## Test an unusual price

Consider three comparable prices of $10, $10 and $16. The mean is $12. The median is $10. The squared distances from the mean are 4, 4 and 16. Divide their sum by 2 for the sample variance. The square root of 12 is about $3.46. A quote above $15.46 exceeds the mean by more than one sample standard deviation.

1. Use AVERAGE on the assigned prices. For exactly three values, subtract the minimum and maximum from the sum to find the median.
2. Square each difference from the mean. Divide the sum by the sample size minus one. Use SQRT on the result.
3. Use IF to flag a price above the mean plus one sample standard deviation. This flag asks you to investigate a possible outlier. It does not justify deleting it.
4. Check the price bars against the cells. Identify the unit and the provider for each bar.`,
    checkpoint: `## Present the market evidence

Write a 250-word research memo with your sources. Identify the provider, title, date and location of each source. Describe what the data can establish. Include three or four sentences on the effect of the findings on your price or features.

For peer checklist 1, compare one quote with its source. Recalculate one statistic. Check whether the comparison supports the conclusion. Record a specific correction and the expected effect.

In your 150-word journal, describe a claim that changed after a source check. Explain how you handled the disagreement.`,
    reflection: `## Choose a price range

Explain whether the mean or median better represents the typical offer. Select a low and high price to test against your costs. Identify one limitation of the sample.`,
  },
  {
    title: "Revenue Streams",
    summary:
      "Calculate what each sale contributes to fixed costs. Find the price that meets a target margin.",
    objectives: [
      "Determine the minimum whole sales volume for break-even.",
      "Solve for a target price and verify the result by substitution.",
    ],
    skills: ["math.bm2.skill.6.5", "math.bm2.skill.6.7", "math.bm2.skill.8.6"],
    feedback:
      "Show your teacher how one changed input affects the target margin during a short conference.",
    brief: `## Can each sale cover its share of costs?

A repair sells for $30. Parts cost $12 per repair. Each sale contributes $18 toward fixed costs and profit. The contribution margin percentage is $18 divided by $30, or 60%. Dividing by the cost instead would give a 150% markup.

Use one period for the forecast. Label the price, variable cost per unit, monthly fixed cost and expected sales volume. Which assumption comes from your Week 2 research?`,
    workshop: `## Solve for the missing price

Suppose monthly fixed costs are $910. At $18 contribution per sale, 50 sales cover $900. The business needs 51 sales to break even. Check that one fewer sale leaves a loss.

1. Calculate contribution per unit. Divide by price to get the contribution margin as a fraction.
2. Divide fixed costs by positive unit contribution. Use ROUNDUP for whole units. If contribution is zero or negative, extra sales cannot cover positive fixed costs.
3. To reach a target margin, divide unit cost by one minus the target fraction. For $12 cost and a 70% target, divide $12 by 0.30. The price must be $40. Substitute it to check that $28 divided by $40 is 70%.
4. Test a different price. Compare the effect on margin with the effect of a change in volume. Volume changes total contribution even when the margin percentage stays fixed.`,
    checkpoint: `## Defend the target

Submit the unit calculations and monthly break-even check. Identify the target, the input you changed and the calculated result. Cite a cell that proves the result.

Write four to six sentences on the result of changing price or cost. Identify the most important driver. Compare the target price with the offers from Week 2. In your 150-word journal, describe a failed estimate and the check that helped you correct it.`,
    reflection: `## Test the sales promise

Tell your teacher what happens if demand falls below break-even at your chosen price. Identify one fixed cost you need to verify before making a commitment.`,
  },
  {
    title: "Start-up Budget",
    summary:
      "Classify purchases and recurring expenses. Reconcile a monthly budget with the expense log.",
    objectives: [
      "Distinguish capital expenditure from operating expenditure.",
      "Detect an invalid expense code and verify the monthly totals.",
    ],
    skills: ["math.bm2.skill.1.6", "math.bm2.skill.2.2", "math.bm2.skill.5.2"],
    feedback:
      "Use peer checklist 2 to audit the expense codes and trace a monthly total to the source entries.",
    brief: `## What must you pay before opening?

A shop pays $900 for a machine that will last three years. It also pays $120 for this month's rent. The machine is capital expenditure. Rent is operating expenditure. Both reduce cash this month. The machine cost enters expenses over its useful life.

Use source documents to list costs. Record date, supplier, amount, category and purpose. Distinguish a one-time opening cost from an expense that repeats each month.`,
    workshop: `## Find a cost missing from the budget

The shop adds a $30 cleaning bill without a category. Cash paid is $1,050. The two valid category totals still add to $1,020. The $30 difference directs you to the uncoded bill.

1. Enter CapEx for capital expenditure and OpEx for operating expenditure. Use IF to flag a blank or invalid code. Check each flagged row against its source.
2. Use SUMIFS with month and category to total the assigned expenses. Check that each range starts and ends on the same rows.
3. Sum the monthly category totals. Subtract that sum from the expense log total. Find the cause of any difference.
4. Check one valid code against its invoice. A zero difference cannot detect every classification error.`,
    checkpoint: `## Show the funding need

Submit the coded log and monthly totals. In three to five sentences, identify the three largest March costs. Explain which payment could cause a cash shortage.

For peer checklist 2, trace one equipment cost and one operating cost. Verify the month and code. Recalculate a subtotal. Record any fault and a specific fix.

In your 150-word journal, explain how you resolved a classification question. Include a source and the effect on your budget.`,
    reflection: `## Plan the opening cash balance

Decide how much cash you need before the first customer pays. Explain how a delay in receipts could change the amount you need to raise next week.`,
  },
  {
    title: "Funding Strategy",
    summary:
      "Compare a loan with a share issue for the same funding need. Trace each option into the statements.",
    objectives: [
      "Calculate ownership after the business issues new shares.",
      "Separate loan payments into interest and principal.",
      "Check whether cash can cover the payment if sales fall.",
    ],
    skills: [
      "math.bm2.skill.7.2",
      "math.bm2.skill.7.3",
      "math.bm2.skill.7.5",
      "math.bm2.skill.7.7",
    ],
    feedback:
      "Ask your teacher to check one ownership percentage and one month of the loan schedule.",
    brief: `## What does the funding cost?

A founder owns 900 shares. A new investor buys 100 new shares at $5 each. The company receives $500. The investor owns 100 of 1,000 shares, or 10%. At that price, all shares together are worth $5,000 after the investment.

Compare offers that provide the same amount of cash. Record the share counts, price and ownership for each owner. Check that the percentages add to 100%. A loan leaves ownership unchanged but requires payments even in a slow month.`,
    workshop: `## Follow one loan payment

A loan opens the month at $2,000. At a 6% annual rate, the monthly rate is 0.5%. Interest is $10. A $180 payment reduces principal by $170. The closing loan balance is $1,830. Only $10 reduces profit. The full $180 reduces cash.

1. Use the monthly rate and number of payments in PMT. Use a consistent sign for outgoing payments.
2. Build all 12 months of the schedule. Use IPMT and PPMT to separate interest from principal. Carry each closing balance to the next month.
3. Compare total principal paid with the original loan. Keep full precision until you display the values.
4. Link interest expense to the income statement. Link outstanding principal to the balance sheet.

**20-minute scenario practice.** Use **Test a change** to raise the interest rate. Trace the first payment and closing balance. Restore the original inputs. Compare both payments with cash available in a slow month.`,
    checkpoint: `## Recommend one offer

Show the loan payment beside the ownership percentage the investor would receive. In five to seven sentences, explain the effect on cash, control and risk. Cite a balanced ownership table and a payment you verified.

In your 150-word journal, identify a financing assumption you questioned. Describe the evidence that changed or confirmed your choice.`,
    reflection: `## Set a warning level

State the monthly cash amount below which you would reconsider the loan. Explain which price and sales combinations you need to test next.`,
  },
  {
    title: "Pricing and Forecast",
    summary:
      "Test how price and demand affect profit. Compare the forecast with the break-even point.",
    objectives: [
      "Calculate profit for a range of prices and volumes.",
      "Use a cost-volume-profit chart to defend a price.",
    ],
    skills: ["math.bm2.skill.6.7", "math.bm2.skill.8.3", "math.bm2.skill.8.6"],
    feedback:
      "Use peer checklist 3 to verify a profit calculation and the cost-volume-profit chart.",
    brief: `## Could a higher price reduce profit?

A repair costs $9 in parts. Fixed costs are $360 per month. At $24 per repair and 40 repairs, monthly profit is ($24 − $9) × 40 − $360 = $240. At $29 and 27 repairs, profit falls to $180.

The higher price increased contribution per repair. Demand fell enough to reduce monthly profit. Use your market evidence to explain which combinations are realistic.`,
    workshop: `## Change two assumptions

1. Arrange three prices in rows and three sales volumes in columns. Use the row price and column volume at each intersection.
2. Calculate revenue as price times volume. Add fixed costs to total variable costs. Subtract total costs from revenue to find profit.
3. Read across a row. The change in profit should equal the change in units times contribution per unit.
4. Compare the linked bars for revenue, total cost and profit. Identify the sales volume where revenue covers cost. Label the period, dollars and units when you explain the chart.

At $24 per repair, 24 repairs produce $576 revenue and $576 total cost. At 25 repairs, profit rises to $15. Check the two volumes on either side of your break-even result. Use **Test a change** to check that a revised input changes both the table and the chart.`,
    checkpoint: `## Choose a defensible price

Submit the nine profit cases and chart. Write four to six sentences explaining your choice. Cite a profitable case and a case where weak demand defeats the strategy.

For peer checklist 3, recompute one intersection. Trace a chart value to a cell. Identify a demand assumption that needs evidence. Record your suggestion and its effect.

In your 150-word journal, explain why you rejected one attractive result. Use a customer observation or a cost limit to support your reasoning.`,
    reflection: `## Check capacity

Identify the busiest month you can support. Estimate how many staff hours it would take. Keep the estimate for the payroll plan.`,
  },
  {
    title: "Payroll Plan",
    summary: "Match workers to wage bands. Check deductions and show the cash needed for payroll.",
    objectives: [
      "Look up the pay rate for each job.",
      "Reconcile gross pay, deductions and net pay.",
      "Test the effect of a change in hours on monthly pay.",
    ],
    skills: [
      "math.bm2.skill.4.2",
      "math.bm2.skill.4.3",
      "math.bm2.skill.4.5",
      "math.bm2.skill.4.6",
    ],
    feedback:
      "Ask your teacher to review a pay calculation and the control totals against the rubric.",
    brief: `## How much cash goes to employees?

A worker earns $16 per hour for 25 hours. Gross pay is $400. A fictional classroom deduction of 8% reduces the payment by $32. The worker receives $368. The business still owes the withheld $32 until it pays the receiving organization.

Use the assigned classroom rates. Use fictional worker labels. Keep a separate line for any cost that the employer pays in addition to gross wages.`,
    workshop: `## Reconcile two wage bands

1. Match each role to its band. Use XLOOKUP to retrieve the rate. Give the function the band code, the band column and the rate column in that order. Check that each band has one match.
2. Calculate gross pay from hours and rate. All assigned hours use the regular rate. Use the assigned deduction table and rounding rule.
3. Subtract the deduction from gross pay. Check each row by adding net pay and deductions.
4. Total weekly amounts by role and across the business. For this forecast, repeat the same week four times. Compare the monthly total with the sum of the four weekly totals.

In this example, four equal weeks give $1,600 gross pay, $128 withheld and $1,472 net pay. A real calendar month can have a different number of pay dates. Identify the period whenever you use a total.`,
    checkpoint: `## Justify the staffing plan

Submit the pay register and summaries. Recalculate one worker's pay independently. In three to five sentences, explain how a change in hours or pay band affects cash. Identify a risk in assuming four equal weeks for your venture.

In your 150-word journal, describe how you checked a pay decision for fairness and accuracy. Cite one row that supports your conclusion.`,
    reflection: `## Check the operating plan

Compare the planned hours with demand at your chosen price. Explain which labor costs you would count in a job estimate. Identify a way to avoid counting wages twice.`,
  },
  {
    title: "Inventory Planning",
    summary:
      "Track purchases and sales by lot. Compare cost methods and estimate how long stock will last.",
    objectives: [
      "Reconcile units and dollars under two inventory methods.",
      "Calculate inventory turnover and days on hand.",
      "Explain how a stock decision affects cash and service.",
    ],
    skills: ["math.bm2.skill.6.1", "math.bm2.skill.6.2", "math.bm2.skill.6.3"],
    feedback: "Demonstrate the lot calculations live and ask a peer to challenge one allocation.",
    brief: `## Which costs belong to the sale?

A shop buys two parts at $4 each, then three parts at $6 each. It sells three parts. Under first in, first out (FIFO), the oldest costs leave first. Cost of sales is $14. The two remaining parts cost $12. Under last in, first out (LIFO), cost of sales is $18. The remaining parts cost $8.

Each method accounts for five parts and $26. The method changes the costs assigned to the sale. It does not change the number of parts sold.`,
    workshop: `## Build a repeatable lot calculation

**20-minute formula practice.** Treat all sales in the period together. Start with the lot at the correct end of the purchase list. Take the smaller of the units available in that lot and the units still needed. Subtract those units from demand before you move to the next lot.

1. Trace three purchases and three sales. Record the order, quantity and purchase cost. Check that sales do not exceed available units.
2. Repeat the allocation from the opposite end. Multiply quantities by lot costs. Check that cost of sales and ending inventory add to available cost under each method.
3. Use **Test a change** to switch methods. Verify the selected total. Restore the workbook.
4. Average the opening and closing inventory costs. For annual data, divide cost of sales by this average. Divide 365 by turnover for days on hand. Check that each divisor is positive.

Annual cost of sales of $7,300 and average inventory of $1,000 give 7.3 turns, or 50 days on hand.`,
    checkpoint: `## Demonstrate the stock decision

Show a peer how a sale uses more than one lot. Ask them to trace the final units and identify an error risk. Record what you checked. In three to five sentences, recommend how to reduce the risk of excess stock or a shortage.

In your 150-word journal, describe where you had to persist with a calculation. Explain which check confirmed the result.`,
    reflection: `## Plan the next purchase

Compare days on hand with the time a supplier needs to deliver. Explain how a late delivery could change the cash or sales forecast.`,
  },
  {
    title: "Depreciation and Asset Management",
    summary:
      "Compare two ways to allocate equipment cost. Show how the choice affects the financial statements.",
    objectives: [
      "Build straight-line and double-declining balance schedules.",
      "Apply the salvage limit and verify the final book value.",
      "Trace depreciation expense and equipment value to their statements.",
    ],
    skills: [
      "math.bm2.skill.5.3",
      "math.bm2.skill.5.5",
      "math.bm2.skill.5.6",
      "math.bm2.skill.5.7",
    ],
    feedback: "Ask your teacher to check the last period and the effect of a change in method.",
    brief: `## How quickly does the equipment lose service value?

A machine costs $1,000. The owner expects $100 at disposal after four years. The amount to allocate is $900. Straight-line depreciation allocates $225 each year. Double-declining balance uses twice the straight-line rate. Here the rate is 2 divided by 4, or 50% of the opening book value each year.

The purchase uses cash. The later expense allocates the purchase cost. Recording the expense does not require another payment.`,
    workshop: `## Follow the asset through its useful life

Under double-declining balance, the machine ends Year 1 at $500. It ends Year 2 at $250 and Year 3 at $125. In Year 4, half of $125 would reduce the balance below salvage. Limit the final expense to $25.

1. Identify cost, useful life and salvage value. Compute both schedules from the same inputs.
2. Subtract each expense from opening book value. Carry the result to the next period. Follow the assigned final-year adjustment.
3. Check that lifetime expense equals cost less salvage. Compare the expense patterns.
4. Use **Test a change** to switch the selected method. Trace the expense to the income statement and closing equipment to the balance sheet. Restore the workbook.`,
    checkpoint: `## Explain the method choice

Submit both schedules and the statement links. Write three to five sentences on which pattern best describes how your venture uses its equipment. Compare both expenses and book values at the end of Year 1. Explain the effect on profit and cash.

In your 150-word journal, describe a case where a reasonable formula gave an unreasonable result. Explain how you corrected it and how you will check the next asset.`,
    reflection: `## Prepare for the annual model

Identify which costs from your opening budget belong on the asset schedule. Explain how to avoid recording the same cost as both a purchase expense and depreciation.`,
  },
  {
    title: "Integrated Model",
    summary:
      "Link income, cash and financial position for 12 months. Use checks to find the first month with a broken link.",
    objectives: [
      "Trace net income and cash through three linked statements.",
      "Reconcile cash and the accounting equation for every month.",
      "Find the first incorrect link and explain its effect on a later month.",
    ],
    skills: [
      "math.bm2.skill.3.3",
      "math.bm2.skill.3.5",
      "math.bm2.skill.3.6",
      "math.bm2.skill.8.4",
    ],
    feedback:
      "Use peer checklist 4 to trace one month through all three statements and check the next opening balance.",
    brief: `## How can a profitable business lose cash?

A shop starts with $2,000 cash. Net income is $400 after $80 depreciation. Customers pay immediately. There are no other operating adjustments. Operating cash flow is $480. The shop pays $900 for equipment and borrows $300. It ends with $1,880 cash. Despite the profit, cash fell by $120.

Identify at least three models from Semester 1 that can support your plan. Cite the source unit, formula and revision. Explain how the new assumptions change those earlier results.`,
    workshop: `## Close one month before you extend the model

1. Build the income statement from sales and cost of sales. Subtract operating expenses, depreciation, interest and the assigned tax. Check that each expense enters once.
2. Start the cash flow statement with net income. Add back depreciation. Apply the assigned changes in operating balances. Show investment and financing separately.
3. Link ending cash to the balance sheet. Update equipment, loan principal and equity. Carry closing balances into the next month.
4. For each of the 12 months, calculate assets less liabilities and equity. Check cash against the cash flow statement. Both differences must be zero.
5. Check for missing inputs. A missing amount can make two linked values agree for the wrong reason. Trace the first difference to a source cell. Never type a balancing amount.

Use a fixed reference such as Inputs!$B$1 for a price that stays the same. Use a relative reference such as B2 for a monthly amount. Check the first month. Select a formula. Select **Fill empty cells below** to extend it. For opening cash and equity, enter the second month before you extend the column. Link each amount to the first month’s closing balance. Check the last month.

Add monthly flows for the annual totals. Use the final closing balance for year-end cash. Adding monthly cash balances would count the same money repeatedly.`,
    checkpoint: `## Submit the linked draft

Show the three statements and visible checks. Describe an assumption, one limitation and your next fix in four to six sentences. Apply the result to your venture.

For peer checklist 4, trace a sale through income, cash and equity. Compare closing cash with the next opening balance. Identify one suspect link. Explain how you would test and repair it.

In your 150-word journal, describe how a peer's question changed your verification process. Cite the month and cell.`,
    reflection: `## Choose the assumptions to test

Identify one price, one cost and one volume assumption that could threaten the plan. Predict the direction of the effect on annual profit before you run scenarios.`,
  },
  {
    title: "Sensitivity and Risk",
    summary:
      "Compare three forecasts. Rank five drivers by their effect on annual profit and decide when to act.",
    objectives: [
      "Separate a combined scenario from a one-input sensitivity test.",
      "Rank five profit effects using one scale and a common base.",
      "Set a warning level and a response for each of the three largest risks.",
    ],
    skills: ["math.bm2.skill.8.3", "math.bm2.skill.8.5", "math.bm2.skill.8.7"],
    feedback:
      "Ask your teacher to check the scenario evidence, ranking and proposed actions against the rubric.",
    brief: `## Which assumption can change the decision?

A shop expects $8,000 annual profit. A lower selling price gives $6,700. A higher price gives $9,300. The range is $2,600. A separate cost test gives profits of $7,300 and $8,700. Its range is $1,400. Price has the larger effect for these tests.

This comparison measures the size of a possible change. It cannot tell you how likely that change is.`,
    workshop: `## Compare scenarios and isolate each risk

1. Check the base result against the 12-month model. Use the same annual period and tax assumptions.
2. Calculate best, base and worst cases. Several inputs can change together in these scenarios. Explain why the combination is plausible.
3. Return to the base. For each of five drivers, vary only that input. Hold the other four fixed.
4. Subtract the smaller profit from the larger profit for each test. Check the direction. Higher costs reduce profit. Higher sales volume increases profit when contribution is positive.
5. Read the five bars. Rank the effects from greatest to least in your response. A tornado chart uses this order. Use the same dollar scale for every bar. Check the largest range against its two source values.

Trace one change into cash. Identify a payment or a noncash expense that could make cash and profit move by different amounts.`,
    checkpoint: `## Set an action rule

Submit the three scenarios and five ranked effects. Write five to seven sentences on the three most important drivers. For each one, give a warning level and an action. State which result would change your recommendation.

In your 150-word journal, identify a result that surprised you. Explain how you checked it and what you will change in the plan.`,
    reflection: `## Select evidence for investors

Choose a chart that explains a risk and a second chart that supports a decision. Prepare one sentence explaining each chart without reading the cell values aloud.`,
  },
  {
    title: "Pitch Deck",
    summary:
      "Build a 10-slide storyboard in the workbook. Use financial evidence to explain what the venture needs.",
    objectives: [
      "Organize a 10-slide pitch around a specific investment request.",
      "Trace each financial claim to evidence in the workbook.",
      "Revise the pitch after a timed rehearsal and peer critique.",
    ],
    skills: ["math.bm2.skill.1.7", "math.bm2.skill.3.7", "math.bm2.skill.8.7"],
    feedback: "Run a peer gallery walk and ask which claim needs stronger evidence.",
    brief: `## What should the investor decide?

Compare two requests. “We need more tools” gives the investor no measure of success. “We request $800 for four tools at $200 each. They let us handle eight extra repairs per week” states the cost and the expected result. The investor can now ask whether customers will buy those extra repairs.

Use one message per slide. Pair each number with a period, a unit and a source cell. Distinguish observed sales from forecasts.`,
    workshop: `## Build the ten slides in order

1. Give the venture name and a short description.
2. Show the customer problem with one real example.
3. Explain how your solution addresses that problem.
4. Identify the market and estimate how many customers you can reach.
5. Explain how one sale earns money.
6. Show a research finding or evidence of actual demand.
7. Compare a base result with a downside result. Cite the financial model.
8. Compare your offer with the strongest alternative.
9. Identify the team roles and the contribution of each role.
10. Ask for a specific amount. Explain the use of funds and the result you expect.

Prepare two backup charts for questions. Use the assigned annual case for the comparisons. Keep the forecasts for your own venture separate. Compare profit before and after tax. Compare opening cash with closing cash. Test every number against its source. Explain each visual in words. Check that a person at the back of the room can read the labels.`,
    checkpoint: `## Rehearse and revise

Present the storyboard in 9 to 11 minutes. Allow extra time for questions. During a gallery walk, ask a peer to challenge a financial claim. Give another team a specific correction with evidence. Record the feedback, your change and the reason for it.

Submit the storyboard and both backup comparisons. In your 150-word journal, explain how you adapted the pitch after the rehearsal. Identify the remaining question that worries you most.`,
    reflection: `## Prepare the live defense

Rehearse a short answer to the question you identified. Open the exact sheet and cell that support it. Choose the assumption you will change in the live tour.`,
  },
  {
    title: "Demo Day and Final Reflection",
    summary:
      "Submit the business plan and linked model. Give a live pitch and model tour. Defend your assumptions and assess your growth.",
    objectives: [
      "Defend a funding choice using the statements, tested assumptions and downside cash.",
      "Demonstrate an input change and verify the effect on the linked model.",
      "Use a peer critique and specific revisions to evaluate your own work.",
    ],
    skills: [
      "math.bm2.skill.3.7",
      "math.bm2.skill.7.2",
      "math.bm2.skill.8.5",
      "math.bm2.skill.8.7",
    ],
    feedback: "Your teacher observes the live defense and confirms the final scores.",
    brief: `## Make a case for the investment

An investor asks whether the plan can survive lower sales. Suppose 20 fewer sales reduce contribution by $15 each. With all other costs fixed and no taxes, profit falls by $300. Cash falls by $300 only if the timing of collections and payments supports that result.

Give the sales assumption, the calculation and the cash consequence. State what you would do if the result threatened a payment. Use the assigned case to demonstrate the method. Distinguish your own venture's evidence from the assigned case.`,
    workshop: `## Prepare the plan and the live tour

1. Verify opening balances. Follow revenue to net income and equity. Trace operating cash, equipment purchases and financing to closing cash. Check the closing balance.
2. Verify both margins and the minimum whole sales volume. Test one fewer sale. Compare loan interest with the ownership share required for the investor option.
3. Rehearse the 10-slide pitch in 9 to 11 minutes. Keep both backup charts available for questions.
4. Limit the live model tour to 3 minutes. Predict a result. Select **Test a change**. Change one input. Follow the formula through the income statement, cash flow and balance sheet. Show the checks. Select **Restore workbook**.
5. Practice a question about the assumption you changed. Explain how you would revise the decision. Each person must explain their own contribution.`,
    checkpoint: `## Submit the plan before the live pitch

Complete the model and write your investment thesis. Include an executive summary, operating plan, funding recommendation and one remaining risk. Cite at least three earlier unit models. Identify the cells you reused, what you changed and who did the work. Cite your sources and disclose any assistance.

Check the cash, margins and downside result against your plan. Submit your own workbook. Your teacher grades the plan and model out of 24 points. The app scales that score to 25 points for the final assessment.`,
    reflection: `## Present, defend and reflect

Give your live pitch. Show the model tour. Answer an investor question with a cell reference and explain what the result means for your decision.

Complete the presentation record after your defense. Include slide evidence, timing, your model change and the observed result. Record a peer critique that identified the cause of an error and a way to correct it.

Write a 500-word final reflection on courage, adaptability and persistence. Describe a moment when you wanted to stop. What kept you working? Which feedback led to the most important revision? Cite the values before and after the change. Which skill can you now demonstrate independently? What would you do with two more weeks? End with the most important lesson you learned.

Your teacher evaluates the live performance. The remaining 15 points complete the 40-point final assessment.

- Pitch (10 points). The story earns 4 points, visuals earn 3 points and delivery earns 3 points.
- Model tour (3 points). A clear explanation earns 2 points. Technical accuracy earns 1 point.
- Peer critique (2 points). Identify a specific error, its cause and a practical correction.`,
  },
];
