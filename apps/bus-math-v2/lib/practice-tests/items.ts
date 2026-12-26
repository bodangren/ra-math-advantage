import type { PracticeTestQuestion } from "./types";

export const practiceItems: Record<string, Omit<PracticeTestQuestion, "id" | "lessonId">[]> = {
  "unit-1-lesson-1": [
    {
      prompt: "A bakery uses $360 of cash to repay loan principal. Which two totals decrease?",
      correctAnswer: "Assets and liabilities",
      distractors: ["Assets and equity", "Liabilities and equity", "Assets and revenue"],
      explanation:
        "The bakery has $360 less cash and owes $360 less. The payment of principal leaves equity unchanged.",
    },
    {
      prompt:
        "A studio has $8,600 in assets and $3,100 in liabilities. It earns a $450 fee in cash. What is its new equity?",
      correctAnswer: "$5,950",
      distractors: ["$5,050", "$5,500", "$9,050"],
      explanation:
        "Equity starts at $8,600 − $3,100 = $5,500. The earned fee adds $450 to cash and equity.",
    },
  ],
  "unit-1-lesson-2": [
    {
      prompt:
        "A shop pays a refundable $700 deposit to its landlord. The lease gives the shop the right to collect the full deposit later. How should the shop classify it?",
      correctAnswer: "An asset",
      distractors: ["A liability", "Owner equity", "Rent expense"],
      explanation:
        "The shop has a right to receive cash in the future. The deposit remains a resource of the shop.",
    },
    {
      prompt:
        "A theater holds $90 that it must return when a customer brings back a costume. Which account describes the theater’s obligation?",
      correctAnswer: "Customer deposits payable",
      distractors: ["Accounts receivable", "Rental revenue", "Owner capital"],
      explanation:
        "The theater owes the deposit to the customer. Record the amount due as a liability.",
    },
  ],
  "unit-1-lesson-3": [
    {
      prompt:
        "A store buys $680 of supplies on credit. It pays the supplier $240 the next day. The supplies are still unused. What is the net change in assets?",
      correctAnswer: "An increase of $440",
      distractors: ["An increase of $680", "An increase of $920", "A decrease of $240"],
      explanation:
        "Supplies increase by $680. Cash decreases by $240. The net increase of $440 equals the remaining debt.",
    },
    {
      prompt:
        "A cleaner completes a job that a client paid for last month. The cleaner recorded the advance as deferred revenue. Which change records completion?",
      correctAnswer: "Liabilities decrease and equity increases.",
      distractors: [
        "Assets increase and equity increases.",
        "Assets decrease and liabilities decrease.",
        "Liabilities increase and equity decreases.",
      ],
      explanation:
        "The cleaner no longer owes the service. The earned revenue increases equity. Cash came in last month.",
    },
  ],
  "unit-1-lesson-4": [
    {
      prompt:
        "A shop owes a supplier $460 next week. A $3,000 loan requires $600 of principal this year and the rest in three years. What amount belongs in current liabilities?",
      correctAnswer: "$1,060",
      distractors: ["$460", "$2,400", "$3,460"],
      explanation:
        "Include the supplier balance and the principal due within a year. The current total is $460 + $600 = $1,060.",
    },
    {
      prompt:
        "B4 holds current assets. B8 holds long-term assets. B13 holds total liabilities. B17 holds total equity. Which formula shows assets less all claims?",
      correctAnswer: "=B4+B8-B13-B17",
      distractors: ["=B4+B8-B13+B17", "=B4-B8-B13-B17", "=B4+B8+B13-B17"],
      explanation:
        "Add both asset sections. Subtract both liabilities and equity. A balanced sheet gives zero.",
    },
  ],
  "unit-1-lesson-5": [
    {
      prompt:
        "A clerk adds a $270 supplier debt to assets instead of liabilities. How much does this error add to the difference between assets and total claims?",
      correctAnswer: "$540",
      distractors: ["$270", "$135", "$0"],
      explanation:
        "Assets are $270 too high. Liabilities are $270 too low. Both errors increase the difference.",
    },
    {
      prompt:
        "The ledger shows a $640 cash purchase twice. Both entries balance. Which evidence best distinguishes a duplicate from two separate purchases?",
      correctAnswer: "Compare receipt numbers and bank payments.",
      distractors: [
        "Compare asset totals with total claims.",
        "Compare each entry’s debit and credit.",
        "Compare the two account category codes.",
      ],
      explanation:
        "Match each entry to a receipt and a payment. Two balanced entries can describe the same purchase.",
    },
  ],
  "unit-1-lesson-6": [
    {
      prompt:
        "A sheet requires a positive amount for Cash. It must flag zero and negative amounts with 1. Which formula checks the amount in D7?",
      correctAnswer: "=IF(D7<=0,1,0)",
      distractors: ["=IF(D7<0,1,0)", "=IF(D7>=0,1,0)", "=IF(D7=0,1,0)"],
      explanation:
        "The test D7<=0 includes zero and every negative amount. Only a positive balance returns 0.",
    },
    {
      prompt:
        "A clerk enters a $360 customer invoice as a supplier bill. The sheet accepts the amount and the liability code. Which detail on the invoice identifies the error?",
      correctAnswer: "The name of the party that owes payment",
      distractors: [
        "The number of digits in the amount",
        "The date when payment becomes due",
        "The length of the invoice number",
      ],
      explanation:
        "Check who owes whom. If the customer owes the business, the balance is a receivable. Use the asset code.",
    },
  ],
  "unit-1-lesson-7": [
    {
      prompt:
        "A chart links the asset bar to Cash alone. A customer pays $340 on an existing invoice. What error appears in the chart?",
      correctAnswer: "The asset bar rises by $340.",
      distractors: [
        "The asset bar falls by $340.",
        "The liability bar rises by $340.",
        "Both bars fall by $340.",
      ],
      explanation:
        "Cash increases while receivables decrease. Link the bar to total assets so that this exchange leaves the bar unchanged.",
    },
    {
      prompt:
        "The asset bar shows $7,800. The liability bar shows $3,200. The business pays $500 of recorded supplier debt in cash. What should the linked bars show?",
      correctAnswer: "Assets $7,300 and liabilities $2,700",
      distractors: [
        "Assets $7,800 and liabilities $2,700",
        "Assets $7,300 and liabilities $3,200",
        "Assets $8,300 and liabilities $3,700",
      ],
      explanation:
        "Subtract $500 from each total. The gap stays at $4,600 because the payment leaves equity unchanged.",
    },
  ],
  "unit-2-lesson-1": [
    {
      prompt: "A courier pays $85 in cash for fuel used today. Which entry records the purchase?",
      correctAnswer: "Debit Fuel Expense. Credit Cash.",
      distractors: [
        "Debit Cash. Credit Fuel Expense.",
        "Debit Fuel Expense. Credit Accounts Payable.",
        "Debit Accounts Payable. Credit Cash.",
      ],
      explanation:
        "The fuel cost increases an expense. The cash payment reduces an asset. Record $85 on each side.",
    },
    {
      prompt:
        "A shop receives $960 from a bank loan. A clerk debits Cash for $960 and credits Loan Payable for $690. What does the debit total minus the credit total show for this entry?",
      correctAnswer: "$270",
      distractors: ["−$270", "$0", "$1,650"],
      explanation:
        "Subtract $690 from $960. The $270 difference shows that the credit is too small for this loan.",
    },
  ],
  "unit-2-lesson-2": [
    {
      prompt:
        "A florist receives two $280 bills from the same supplier on June 4. The payment record lists invoice 84. Which detail identifies the bill to reduce?",
      correctAnswer: "Invoice number",
      distractors: ["Supplier name", "Invoice date", "Invoice amount"],
      explanation:
        "Both bills have the same supplier, date and amount. Match the payment reference to invoice 84.",
    },
    {
      prompt:
        "A stationer sends a quote for $420. The shop then receives the goods and an invoice for $395. The shop pays $150. What amount should the purchase entry use before the payment?",
      correctAnswer: "$395",
      distractors: ["$420", "$245", "$150"],
      explanation:
        "The invoice gives the price of the delivered goods. The quote is an estimate. Record the payment separately.",
    },
  ],
  "unit-2-lesson-3": [
    {
      prompt:
        "A tutor completes $720 of work. The student pays $300 now and owes the rest. The tutor credits Service Revenue for $720. Which debits complete the entry?",
      correctAnswer: "Cash $300 and Accounts Receivable $420",
      distractors: [
        "Cash $420 and Accounts Receivable $300",
        "Cash $300 and Deferred Revenue $420",
        "Cash $720 and Accounts Receivable $420",
      ],
      explanation:
        "Debit Cash for the amount received. Debit Accounts Receivable for $720 − $300 = $420. Together the debits equal $720.",
    },
    {
      prompt:
        "A repair shop earns a fee in cash. D6 holds the amount on the receipt. F6 and H6 hold the debit and credit amounts as positive numbers. Which formulas link both amounts directly to the receipt?",
      correctAnswer: "F6 =D6 and H6 =D6",
      distractors: ["F6 =D6 and H6 =-D6", "F6 =D6 and H6 =D5", "F6 =H6 and H6 =F6"],
      explanation:
        "Both sides use the same positive amount from D6. If the shop corrects the receipt, both sides update.",
    },
  ],
  "unit-2-lesson-4": [
    {
      prompt:
        "Accounts Payable starts with a $920 credit balance. A purchase adds a $310 credit. A payment adds a $470 debit. What balance should the ledger show?",
      correctAnswer: "$760 credit",
      distractors: ["$760 debit", "$1,080 credit", "$1,700 credit"],
      explanation:
        "Add the credit and subtract the debit. The supplier balance is $920 + $310 − $470 = $760.",
    },
    {
      prompt:
        "Journal entry 58 records a purchase on credit. Row 7 contains the Supplies debit. Row 8 contains the Accounts Payable credit. Column C holds debits and D holds credits. Which link posts the credit to the payable ledger?",
      correctAnswer: "=Journal!D8",
      distractors: ["=Journal!C7", "=Journal!C8", "=Journal!D7"],
      explanation:
        "Use the credit column on the Accounts Payable row. A link to the Supplies debit can show the same amount but points to the wrong account.",
    },
  ],
  "unit-2-lesson-5": [
    {
      prompt:
        "The clerk places a $190 expense balance in the credit column of a balanced trial balance instead of the debit column. How much larger are credits than debits now?",
      correctAnswer: "$380",
      distractors: ["$190", "$95", "$0"],
      explanation:
        "The debit total falls by $190. The credit total rises by $190. The two changes create a $380 difference.",
    },
    {
      prompt: "A trial balance has equal totals. Which error could still be present?",
      correctAnswer: "A debit went to Repairs Expense instead of Rent Expense.",
      distractors: [
        "A debit appears twice with one matching credit.",
        "A credit appears on the debit side instead.",
        "A payment credit is missing from the ledger.",
      ],
      explanation:
        "Moving a debit between expense accounts leaves the debit total unchanged. Check the account names against the source documents.",
    },
  ],
  "unit-2-lesson-6": [
    {
      prompt:
        "A clerk posts a $215 customer receipt as a credit to Cash. The journal correctly shows a debit. By how much must the clerk increase the current Cash balance to fix the posting?",
      correctAnswer: "$430",
      distractors: ["$215", "$0", "$645"],
      explanation:
        "Reverse the $215 decrease. Then add the $215 receipt. The two changes raise Cash by $430.",
    },
    {
      prompt:
        "An invoice shows $865. The journal shows $865. The ledger shows $685. The trial balance shows $685. Which transfer should the clerk repair first?",
      correctAnswer: "Journal to ledger",
      distractors: [
        "Invoice to journal",
        "Ledger to trial balance",
        "Trial balance to income statement",
      ],
      explanation:
        "The first difference occurs when the clerk posts the journal entry to the ledger. Correct that posting before you update the trial balance.",
    },
  ],
  "unit-2-lesson-7": [
    {
      prompt:
        "A client pays $610 on an invoice from last month. This month the shop earns $480 for new work and incurs $160 in expenses. What profit do these events produce this month?",
      correctAnswer: "$320",
      distractors: ["$930", "$450", "$1,090"],
      explanation:
        "Last month’s invoice already counted as revenue. This month’s profit is $480 − $160 = $320.",
    },
    {
      prompt:
        "A salon reports $830 in profit before recording a $140 bill for electricity used this month. It will pay next month. Which statement explains the correction?",
      correctAnswer: "Profit falls to $690. Cash stays the same.",
      distractors: [
        "Profit stays at $830. Cash falls by $140.",
        "Profit rises to $970. Cash stays the same.",
        "Profit falls to $690. Cash falls by $140.",
      ],
      explanation:
        "Record the expense and a payable this month. The salon will reduce Cash when it pays the bill.",
    },
  ],
  "unit-3-lesson-1": [
    {
      prompt:
        "Equity rose from $4,260 to $4,980 in April. The owner made no deposits or withdrawals. What result should the April income statement show if profit was the only change?",
      correctAnswer: "$720 net income",
      distractors: ["$720 net loss", "$4,980 net income", "$4,260 net income"],
      explanation:
        "Subtract opening equity from closing equity. The $720 increase came from April earnings.",
    },
    {
      prompt:
        "On August 31 a studio records a $230 fee for work completed that day. The customer will pay in September. Which August balances increase?",
      correctAnswer: "Accounts Receivable and retained earnings",
      distractors: [
        "Cash and retained earnings",
        "Accounts Receivable and Accounts Payable",
        "Cash and deferred revenue",
      ],
      explanation:
        "The customer owes $230, so receivables increase. The earned fee increases August profit and flows into retained earnings.",
    },
  ],
  "unit-3-lesson-2": [
    {
      prompt:
        "A shop reports $2,740 in gross profit and $1,180 in net income. It has no other income, interest or tax. How much did it report in operating expenses?",
      correctAnswer: "$1,560",
      distractors: ["$3,920", "$2,740", "$1,180"],
      explanation:
        "Gross profit less operating expenses equals net income. The expenses are $2,740 − $1,180 = $1,560.",
    },
    {
      prompt:
        "B3 holds sales. B4 holds the cost of goods sold. B5 holds gross profit. B6 holds operating expenses. All costs are positive. Which formula calculates operating income without counting a cost twice?",
      correctAnswer: "=B5-B6",
      distractors: ["=B5-B4-B6", "=B3-B6", "=B5+B6"],
      explanation:
        "Gross profit already includes the cost of goods sold. Subtract operating expenses from the gross profit in B5.",
    },
  ],
  "unit-3-lesson-3": [
    {
      prompt:
        "A company starts with $6,400 in retained earnings. It earns $1,250 and ends with $7,300. The only other change is a distribution. How much did the owners receive?",
      correctAnswer: "$350",
      distractors: ["$900", "$1,250", "$2,150"],
      explanation:
        "Before the distribution, retained earnings reach $7,650. The difference between $7,650 and $7,300 is $350.",
    },
    {
      prompt:
        "B2 holds opening retained earnings. B3 holds a net loss as a negative number. B4 holds a distribution as a positive number. Which formula gives closing retained earnings?",
      correctAnswer: "=B2+B3-B4",
      distractors: ["=B2-B3-B4", "=B2+B3+B4", "=B2-B3+B4"],
      explanation:
        "Adding the negative result reduces earnings. Subtract the positive distribution because it also reduces earnings.",
    },
  ],
  "unit-3-lesson-4": [
    {
      prompt:
        "Net income is $1,420. Receivables decrease by $260. Payables decrease by $90. These are the only cash flow adjustments. What is operating cash flow?",
      correctAnswer: "$1,590",
      distractors: ["$1,250", "$1,770", "$1,070"],
      explanation:
        "Collections add $260 to cash relative to income. Payments on prior bills use $90. Calculate $1,420 + $260 − $90.",
    },
    {
      prompt:
        "A cash flow sheet starts with net income. Depreciation of $175 reduced that income. The sheet subtracts $175 again. How much must operating cash flow increase to fix this error?",
      correctAnswer: "$350",
      distractors: ["$175", "$0", "$525"],
      explanation:
        "Depreciation uses no cash in the period. Replace the $175 subtraction with a $175 addition. The result rises by $350.",
    },
  ],
  "unit-3-lesson-5": [
    {
      prompt:
        "The cash flow statement ends at $2,120. The equity statement ends at $5,470 in retained earnings. The balance sheet shows $2,120 in Cash and $5,740 in retained earnings. Which balance sheet amount needs review?",
      correctAnswer: "Retained earnings are $270 too high.",
      distractors: [
        "Retained earnings are $270 too low.",
        "Cash is $270 too high.",
        "Cash is $270 too low.",
      ],
      explanation:
        "Both cash amounts agree. Compare $5,740 with $5,470. The balance sheet reports $270 more in retained earnings.",
    },
    {
      prompt:
        "The Equity sheet shows opening retained earnings in C3 and closing retained earnings in C8. The Balance sheet reports closing retained earnings in D12. Which formula checks that the closing amounts agree?",
      correctAnswer: "=Balance!D12-Equity!C8",
      distractors: ["=Balance!D12-Equity!C3", "=Equity!C8-Equity!C3", "=Balance!D12+Equity!C8"],
      explanation:
        "Compare the two closing balances for the same date. Subtracting one from the other gives zero when they agree.",
    },
  ],
  "unit-3-lesson-6": [
    {
      prompt:
        "The Income sheet shows March net income in C9 and April net income in D9. The April equity sheet still uses =Income!C9. Which replacement keeps the April amount current?",
      correctAnswer: "=Income!D9",
      distractors: ["=Income!C9+Income!D9", "=Income!D9-Income!C9", "=Income!C9"],
      explanation:
        "The April equity calculation needs only April net income. A link to D9 also includes any later April corrections.",
    },
    {
      prompt:
        "A clerk types $940 into the income line on the Equity sheet. A later expense correction reduces net income to $870. What error remains if the clerk leaves the typed value in place?",
      correctAnswer: "Closing retained earnings are $70 too high.",
      distractors: [
        "Closing retained earnings are $70 too low.",
        "Closing retained earnings are $870 too high.",
        "Closing retained earnings are $940 too low.",
      ],
      explanation:
        "The typed amount exceeds the corrected income by $70. Replace it with a link to the net income cell.",
    },
  ],
  "unit-3-lesson-7": [
    {
      prompt:
        "A print shop reports $920 in net income and $1,240 in operating cash flow. Only receivables changed. Which explanation fits both statements?",
      correctAnswer: "Customer collections exceeded sales by $320.",
      distractors: [
        "Sales exceeded customer collections by $320.",
        "Customers paid exactly the amount of sales.",
        "Customers still owed $320 more than before.",
      ],
      explanation:
        "Operating cash exceeds income by $320. A decrease in receivables means the shop collected more than it sold this period.",
    },
    {
      prompt:
        "Profit rose from $780 to $920. Operating cash flow fell from $750 to $680. Which statement accurately reports both changes?",
      correctAnswer: "Profit rose by $140. Operating cash flow fell by $70.",
      distractors: [
        "Profit rose by $140. Operating cash flow rose by $70.",
        "Profit fell by $70. Operating cash flow rose by $140.",
        "Profit rose by $70. Operating cash flow fell by $140.",
      ],
      explanation:
        "Compare each measure with its own prior value. Profit changed by $920 − $780. Operating cash flow changed by $680 − $750.",
    },
  ],
  "unit-4-lesson-1": [
    {
      prompt:
        "A pay slip shows a deposit of $734. The employer withheld $86 and deducted $25 for the employee’s health plan. What was gross pay?",
      correctAnswer: "$845",
      distractors: ["$623", "$820", "$795"],
      explanation:
        "Add both employee deductions back to the deposit. Gross pay was $734 + $86 + $25 = $845.",
    },
    {
      prompt:
        "A worker’s gross pay stays at $960. Withholding rises by $18. The employee’s benefit deduction falls by $7. How does net pay change?",
      correctAnswer: "It falls by $11.",
      distractors: ["It rises by $11.", "It falls by $25.", "It rises by $25."],
      explanation: "Total deductions increase by $18 − $7 = $11. The worker takes home $11 less.",
    },
  ],
  "unit-4-lesson-2": [
    {
      prompt:
        "A salesperson earns a weekly base of $450 plus 3.5% of eligible sales. Sales total $4,200. The plan excludes $400 of those sales. What is gross pay for the week?",
      correctAnswer: "$583",
      distractors: ["$597", "$133", "$463.30"],
      explanation:
        "Eligible sales are $3,800. Commission is $3,800 × 0.035 = $133. Add the $450 base.",
    },
    {
      prompt:
        "A technician earns $46,800 in 26 equal payments. An assistant earns $24 per hour at a single rate. How many hours give the assistant the same gross pay as one technician payment?",
      correctAnswer: "75 hours",
      distractors: ["72 hours", "78 hours", "81.25 hours"],
      explanation: "One salary payment is $46,800 ÷ 26 = $1,800. Divide $1,800 by $24 per hour.",
    },
  ],
  "unit-4-lesson-3": [
    {
      prompt:
        "A class model pays $16 per hour for the first 37.5 hours and $24 per hour after that. A worker logs 40 hours. What is the 8% deduction on all gross pay?",
      correctAnswer: "$52.80",
      distractors: ["$48.00", "$51.20", "$76.80"],
      explanation: "Regular pay is $600. The extra 2.5 hours earn $60. Apply 8% to the full $660.",
    },
    {
      prompt:
        "B2 holds gross pay. B3 holds the deduction rate. B4 holds the part of pay exempt from this deduction. Which formula applies the rate only to pay above the exemption?",
      correctAnswer: "=MAX(B2-B4,0)*B3",
      distractors: ["=MIN(B2,B4)*B3", "=MAX(B2-B3,0)*B4", "=MAX(B4-B2,0)*B3"],
      explanation:
        "Subtract the exemption from gross pay. Use zero if the result is negative. Multiply the remaining pay by the deduction rate.",
    },
  ],
  "unit-4-lesson-4": [
    {
      prompt:
        "Gross pay is $623.36. The two deductions are 7% and 2% of gross pay. A clerk rounds their combined amount to cents. How does net pay change if the clerk rounds each deduction to cents first?",
      correctAnswer: "It falls by $0.01.",
      distractors: ["It rises by $0.01.", "It falls by $0.02.", "It stays the same."],
      explanation:
        "The separate deductions round to $43.64 and $12.47. Their total is $56.11. The combined 9% rounds to $56.10. The extra cent reduces net pay.",
    },
    {
      prompt:
        "B5 holds gross pay in dollars. C5 and D5 hold deduction rates as percentages. Which formula subtracts each deduction after rounding it to cents?",
      correctAnswer: "=B5-ROUND(B5*C5,2)-ROUND(B5*D5,2)",
      distractors: [
        "=B5-ROUND(B5*C5+B5*D5,2)",
        "=B5-ROUND(C5,2)-ROUND(D5,2)",
        "=ROUND(B5-B5*C5-B5*D5,2)",
      ],
      explanation:
        "Multiply each rate by gross pay. Round each dollar amount to two decimal places before subtracting it.",
    },
  ],
  "unit-4-lesson-5": [
    {
      prompt:
        "A company records $2,975 in total payroll expense. Gross wages are $2,760. Employee deductions are $310. What amount did the employer contribute in addition to wages?",
      correctAnswer: "$215",
      distractors: ["$525", "$310", "$95"],
      explanation:
        "Subtract gross wages from total payroll expense. Employee deductions already form part of gross wages.",
    },
    {
      prompt:
        "An employee increases a savings deduction by $35. Gross wages and the employer’s contribution stay fixed. What changes on payday?",
      correctAnswer: "Net pay falls by $35. Employer expense stays the same.",
      distractors: [
        "Net pay falls by $35. Employer expense falls by $35.",
        "Net pay stays the same. Employer expense rises by $35.",
        "Net pay rises by $35. Employer expense stays the same.",
      ],
      explanation:
        "The business sends $35 more of the worker’s pay to savings. The extra deduction does not change the cost of employing the worker.",
    },
  ],
  "unit-4-lesson-6": [
    {
      prompt:
        "A time card shows 18 hours at the packing rate of $19. The register uses the sales rate of $22. Gross pay still equals deductions plus net pay. How much does the rate error add to gross pay?",
      correctAnswer: "$54",
      distractors: ["$3", "$342", "$396"],
      explanation:
        "The rate is $3 too high for each of 18 hours. A balanced pay calculation can still use the wrong rate.",
    },
    {
      prompt:
        "A register must have one row per employee each week. Two rows have the same employee number and week but different hours. What should the clerk do before paying?",
      correctAnswer: "Compare both rows with the approved time record.",
      distractors: [
        "Keep the row with more hours.",
        "Add the hours from both rows.",
        "Keep the most recent row.",
      ],
      explanation:
        "The employee number and week identify a possible duplicate. Use the approved record to confirm the hours for one payment.",
    },
  ],
  "unit-4-lesson-7": [
    {
      prompt:
        "A company pays $1,830 in net wages. It still owes $270 in employee deductions and $145 in employer contributions. What payroll expense should it report for this work?",
      correctAnswer: "$2,245",
      distractors: ["$2,100", "$1,975", "$1,830"],
      explanation:
        "Gross wages are $1,830 + $270 = $2,100. Add the employer’s $145 contribution. The unpaid amounts also create liabilities.",
    },
    {
      prompt:
        "A company recorded payroll expense last week. Today it sends $390 to the agency to settle the recorded liability. Which change belongs in today’s report?",
      correctAnswer: "Cash and payroll liabilities each decrease by $390.",
      distractors: [
        "Cash decreases and payroll expense increases by $390.",
        "Cash and payroll expense each decrease by $390.",
        "Payroll liabilities and payroll expense each increase by $390.",
      ],
      explanation:
        "The payment settles an existing debt. The business recorded the expense when the employees earned their wages.",
    },
  ],
  "unit-5-lesson-1": [
    {
      prompt:
        "A bakery bought an oven for $9,600. Two years later, a buyer offers $7,100. What does the depreciation schedule measure?",
      correctAnswer: "Cost allocated to periods of use",
      distractors: [
        "Change in resale offers",
        "Cash saved for a replacement",
        "Payments left on the loan",
      ],
      explanation:
        "The schedule allocates the oven's depreciable cost over its useful life. A buyer's offer measures resale value.",
    },
    {
      prompt:
        "A van cost $14,000. It has $2,000 of salvage value and $4,500 of accumulated depreciation. What is its book value?",
      correctAnswer: "$9,500",
      distractors: ["$7,500", "$12,000", "$11,500"],
      explanation:
        "Subtract accumulated depreciation from cost. $14,000 − $4,500 = $9,500. The salvage estimate limits future depreciation.",
    },
  ],
  "unit-5-lesson-2": [
    {
      prompt:
        "A print shop pays $900 to install a new press. It pays another $300 for staff training. Which amount increases the recorded cost of the press?",
      correctAnswer: "$900",
      distractors: ["$300", "$1,200", "$600"],
      explanation:
        "Installation prepares the press for use. Training prepares the staff. Add the $900 installation charge to the press cost.",
    },
    {
      prompt:
        "A freezer costs $4,200 plus $180 for delivery. The shop pays $800 in cash and borrows the rest. How much debt does it record?",
      correctAnswer: "$3,580",
      distractors: ["$3,400", "$4,380", "$3,760"],
      explanation:
        "The freezer costs $4,200 + $180 = $4,380. Subtract the $800 cash payment. The loan covers $3,580.",
    },
  ],
  "unit-5-lesson-3": [
    {
      prompt:
        "A tool costs $8,400. Its salvage value is $1,200. Its useful life is six years. What is its book value after two full years of straight-line depreciation?",
      correctAnswer: "$6,000",
      distractors: ["$5,600", "$4,800", "$7,200"],
      explanation:
        "Annual expense is ($8,400 − $1,200) ÷ 6 = $1,200. Subtract two years of expense from $8,400 to get $6,000.",
    },
    {
      prompt:
        "B2 contains cost. C2 contains salvage value. D2 contains useful life in years. Which formula gives annual straight-line expense?",
      correctAnswer: "=(B2-C2)/D2",
      distractors: ["=B2-C2/D2", "=(B2+C2)/D2", "=B2/D2"],
      explanation:
        "Subtract salvage value first. Divide that difference by useful life. The parentheses keep the subtraction together.",
    },
  ],
  "unit-5-lesson-4": [
    {
      prompt:
        "A cutter has $450 of cost left to allocate. Its rate is $0.30 per cut. It makes 1,800 cuts. What expense can the shop record?",
      correctAnswer: "$450",
      distractors: ["$540", "$90", "$990"],
      explanation:
        "The cuts would cost 1,800 × $0.30 = $540. Only $450 remains above salvage value. Stop at that limit.",
    },
    {
      prompt:
        "A printer costs $7,700 and has a salvage value of $500. Its expected output is 90,000 pages. Which rate should the sheet use per page?",
      correctAnswer: "$0.08",
      distractors: ["$0.09", "$0.80", "$0.85"],
      explanation:
        "Divide the cost above salvage value by total expected output. ($7,700 − $500) ÷ 90,000 = $0.08 per page.",
    },
  ],
  "unit-5-lesson-5": [
    {
      prompt:
        "A machine has a four-year life and no salvage value. It cost $12,000. Its book value after year one is $6,000. What is year two's double-declining expense?",
      correctAnswer: "$3,000",
      distractors: ["$6,000", "$1,500", "$4,500"],
      explanation:
        "The rate is 2 ÷ 4 = 50%. Apply it to the opening book value for year two. $6,000 × 50% = $3,000.",
    },
    {
      prompt:
        "A machine cost $10,000. Its life is five years. Its salvage value is $2,000. Year three starts with a book value of $3,600 under double-declining balance. How does year three compare with straight-line depreciation?",
      correctAnswer: "Straight-line by $160",
      distractors: [
        "Double-declining by $160",
        "Straight-line by $560",
        "Both give the same expense",
      ],
      explanation:
        "Straight-line expense is $8,000 ÷ 5 = $1,600. Double-declining expense is $3,600 × 40% = $1,440. The difference is $160.",
    },
  ],
  "unit-5-lesson-6": [
    {
      prompt:
        "A schedule lists $2,400 of opening accumulated depreciation and $650 of annual expense. The balance sheet still uses $2,400. How does this affect net equipment?",
      correctAnswer: "It is $650 too high.",
      distractors: ["It is $650 too low.", "It is $3,050 too high.", "It is correct."],
      explanation:
        "Closing accumulated depreciation is $3,050. The sheet subtracts $650 too little from equipment cost. Net equipment is $650 too high.",
    },
    {
      prompt:
        "B3 contains cost. C3 contains opening accumulated depreciation. D3 contains this year's expense. Which formula gives closing book value if the business keeps the asset?",
      correctAnswer: "=B3-C3-D3",
      distractors: ["=B3-C3+D3", "=B3-D3", "=C3+D3"],
      explanation:
        "Add current expense to prior depreciation. Subtract both amounts from cost to show the closing value.",
    },
  ],
  "unit-5-lesson-7": [
    {
      prompt:
        "A shop raises this year's depreciation expense by $280. Ignore tax. All cash transactions stay the same. How do net income and operating cash flow change?",
      correctAnswer: "Income falls $280. Operating cash flow stays the same.",
      distractors: [
        "Income and operating cash flow both fall $280.",
        "Income stays the same. Operating cash flow falls $280.",
        "Income falls $280. Operating cash flow rises $280.",
      ],
      explanation:
        "The expense reduces income by $280. The indirect cash flow calculation adds the same $280 back.",
    },
    {
      prompt:
        "A workshop buys a drill for $1,600 in cash. It records $320 of depreciation this year. What cash flow belongs in investing activities?",
      correctAnswer: "A $1,600 outflow",
      distractors: ["A $1,280 outflow", "A $1,920 outflow", "A $320 outflow"],
      explanation:
        "The purchase uses $1,600 of cash. The $320 expense allocates part of the cost to this year.",
    },
  ],
  "unit-6-lesson-1": [
    {
      prompt:
        "A florist expects 42 pots at closing. A count finds 47. Which missing record could explain the difference?",
      correctAnswer: "A delivery of 5 pots",
      distractors: ["A sale of 5 pots", "Damage to 5 pots", "A return of 5 pots to a supplier"],
      explanation:
        "The count exceeds the record by 5 pots. An unrecorded delivery adds physical stock without increasing the recorded balance.",
    },
    {
      prompt:
        "A store starts with 64 notebooks and receives 28. It ends with 19. There are no losses or returns. How many notebooks did it sell?",
      correctAnswer: "73",
      distractors: ["45", "83", "111"],
      explanation:
        "The store had 64 + 28 = 92 notebooks available. Subtract the 19 left to find 73 sold.",
    },
  ],
  "unit-6-lesson-2": [
    {
      prompt:
        "A shop starts with 8 mugs at $3 each. It buys 10 more at $5 each. It sells 12. What is the ending inventory value under first-in, first-out?",
      correctAnswer: "$30",
      distractors: ["$18", "$44", "$50"],
      explanation:
        "The sale uses the 8 older mugs and 4 newer mugs. The 6 remaining mugs cost $5 each. Their value is $30.",
    },
    {
      prompt:
        "A store has 6 old lamps at $12 each and 9 new lamps at $15 each. It sells 4 under first-in, first-out. Which quantities remain?",
      correctAnswer: "2 old and 9 new",
      distractors: ["6 old and 5 new", "4 old and 7 new", "5 old and 6 new"],
      explanation:
        "The sale uses 4 of the 6 oldest lamps. Two old lamps remain with all 9 new lamps.",
    },
  ],
  "unit-6-lesson-3": [
    {
      prompt:
        "A store buys 10 bags at $9 each and then 10 at $6 each. It sells 8. Which method gives lower cost of goods sold?",
      correctAnswer: "Last-in, first-out by $24",
      distractors: [
        "First-in, first-out by $24",
        "Last-in, first-out by $30",
        "Both give the same cost",
      ],
      explanation:
        "The newest bags cost $3 less each. Using them first lowers cost by 8 × $3 = $24.",
    },
    {
      prompt:
        "A shop sells all units from two purchases at different prices. It has no other stock. How do first-in, first-out and last-in, first-out affect total gross profit for the period?",
      correctAnswer: "Both give the same gross profit.",
      distractors: [
        "The newer price sets the cost of every sale.",
        "The older price sets the cost of every sale.",
        "The method with the lower first cost gives more profit.",
      ],
      explanation:
        "Both methods charge the full cost of both purchases to sales. Sales revenue also stays the same.",
    },
  ],
  "unit-6-lesson-4": [
    {
      prompt:
        "A job uses 9 labor hours and 4 machine hours. A clerk charges $15 of overhead for each labor hour. The contract sets the same rate per machine hour. How much must the clerk reduce overhead?",
      correctAnswer: "$75",
      distractors: ["$60", "$135", "$195"],
      explanation: "The clerk charged for 5 extra hours. Reduce overhead by (9 − 4) × $15 = $75.",
    },
    {
      prompt:
        "B4 contains materials cost. C4 contains labor hours. D4 contains machine hours. Wages cost $20 per labor hour. Overhead costs $7 per machine hour. Which formula gives job cost?",
      correctAnswer: "=B4+C4*20+D4*7",
      distractors: ["=B4+C4*27", "=B4+D4*20+C4*7", "=B4+D4*27"],
      explanation: "Add materials to wages and overhead. Use C4 for wages and D4 for overhead.",
    },
  ],
  "unit-6-lesson-5": [
    {
      prompt:
        "A shop buys a lamp for $48. It wants a markup of 25% on cost. What selling price should it use?",
      correctAnswer: "$60",
      distractors: ["$64", "$36", "$72"],
      explanation: "The markup is 25% of $48, or $12. Add $12 to the $48 cost to get $60.",
    },
    {
      prompt:
        "B6 contains sales revenue. C6 contains cost of goods sold. The result cell displays a percentage. Which formula gives gross margin?",
      correctAnswer: "=(B6-C6)/B6",
      distractors: ["=(B6-C6)/C6", "=C6/B6", "=B6/C6"],
      explanation:
        "Gross profit equals sales less cost. Divide gross profit by sales for margin. Dividing by cost gives markup.",
    },
  ],
  "unit-6-lesson-6": [
    {
      prompt:
        "A shop finishes a job that cost $760. The customer will pay $1,050 next week. What amount leaves work in progress when the shop finishes the job?",
      correctAnswer: "$760",
      distractors: ["$1,050", "$290", "$0"],
      explanation:
        "Transfer the accumulated job cost of $760. The customer price and payment date do not change the cost.",
    },
    {
      prompt:
        "A workshop starts with $840 of unfinished jobs. It transfers $1,560 of finished jobs and ends with $520 unfinished. How much new cost did it add?",
      correctAnswer: "$1,240",
      distractors: ["$1,880", "$720", "$2,920"],
      explanation:
        "Closing cost equals opening cost plus new cost less transfers. New cost is $520 + $1,560 − $840 = $1,240.",
    },
  ],
  "unit-6-lesson-7": [
    {
      prompt:
        "A stand sells 90 meals at $12 each. Variable cost is $7 per meal. At $13, how many meals must it sell to keep the same total contribution?",
      correctAnswer: "75",
      distractors: ["83", "90", "108"],
      explanation:
        "Current contribution is 90 × ($12 − $7) = $450. At $13 each meal contributes $6. Divide $450 by $6 to get 75 meals.",
    },
    {
      prompt:
        "A printer can sell 80 signs at $25 each or 100 at $22 each. Variable cost is $12 per sign. Fixed costs stay the same. Which plan gives more profit?",
      correctAnswer: "The $25 plan by $40",
      distractors: [
        "The $22 plan by $40",
        "The $22 plan by $200",
        "Both plans give the same profit.",
      ],
      explanation:
        "The $25 plan contributes 80 × $13 = $1,040. The $22 plan contributes 100 × $10 = $1,000. The first plan earns $40 more.",
    },
  ],
  "unit-7-lesson-1": [
    {
      prompt:
        "A shop records a $2,400 bank loan as sales. How should it correct the entry if the cash amount is right?",
      correctAnswer: "Reduce revenue and increase debt by $2,400.",
      distractors: [
        "Reduce revenue and reduce cash by $2,400.",
        "Increase revenue and increase debt by $2,400.",
        "Reduce debt and increase owner equity by $2,400.",
      ],
      explanation:
        "The shop must repay the bank. Keep the cash entry. Move $2,400 from sales revenue to loan payable.",
    },
    {
      prompt:
        "The owner buys $3,200 of new shares in a company. A customer pays $750 for work completed today. How much cash comes from financing?",
      correctAnswer: "$3,200",
      distractors: ["$750", "$3,950", "$2,450"],
      explanation:
        "The share purchase brings $3,200 of owner funds into the company. The $750 payment comes from operations.",
    },
  ],
  "unit-7-lesson-2": [
    {
      prompt:
        "A studio plans to borrow $9,000 and use $6,000 from its owner. The owner adds $1,500 more and keeps the project budget fixed. What share will the loan fund now?",
      correctAnswer: "50%",
      distractors: ["40%", "60%", "70%"],
      explanation:
        "The total remains $15,000. The owner supplies $7,500. The remaining $7,500 loan covers half the budget.",
    },
    {
      prompt:
        "A business replaces $4,000 of a planned bank loan with $4,000 from a new shareholder. How do the balances at funding differ from the original plan?",
      correctAnswer: "Debt falls $4,000. Equity rises $4,000.",
      distractors: [
        "Debt rises $4,000. Equity falls $4,000.",
        "Cash rises $4,000. Debt stays the same.",
        "Cash falls $4,000. Equity stays the same.",
      ],
      explanation:
        "Both plans bring in the same cash. The new plan replaces $4,000 of repayment obligations with owner capital.",
    },
  ],
  "unit-7-lesson-3": [
    {
      prompt:
        "A loan starts at $5,000. Monthly interest is 2%. The borrower pays $600 at the end of month one. How much interest accrues in month two?",
      correctAnswer: "$90",
      distractors: ["$100", "$88", "$110"],
      explanation:
        "First-month interest is $100. The payment reduces principal by $500. Month two starts at $4,500, so interest is $4,500 × 2% = $90.",
    },
    {
      prompt:
        "B5 contains opening debt. C5 contains interest for the period. D5 contains the full payment at period end. All are positive. Which formula gives the next opening debt?",
      correctAnswer: "=B5+C5-D5",
      distractors: ["=B5-C5-D5", "=B5-D5", "=B5+D5-C5"],
      explanation:
        "The payment reduces principal by D5 minus C5. Subtract that difference from B5 to get the next opening debt.",
    },
  ],
  "unit-7-lesson-4": [
    {
      prompt:
        "A lender receives $660 from a borrower. The loan balance falls by $590. There are no fees or new loans. What amount is the lender's interest income?",
      correctAnswer: "$70",
      distractors: ["$590", "$660", "$1,250"],
      explanation:
        "The $590 returns principal. The remaining $660 − $590 = $70 is interest income.",
    },
    {
      prompt:
        "An investor buys shares for $2,500. The shares end the year at $2,320. What distribution would give a total return of zero?",
      correctAnswer: "$180",
      distractors: ["$0", "$232", "$320"],
      explanation:
        "The shares lost $2,500 − $2,320 = $180 in value. A distribution of $180 offsets that loss.",
    },
  ],
  "unit-7-lesson-5": [
    {
      prompt:
        "A store has $2,400 each month for a $1,800 loan payment. What is the largest percentage drop in available cash that still permits full payment?",
      correctAnswer: "25%",
      distractors: ["20%", "33.3%", "75%"],
      explanation:
        "The store can lose $600 of available cash. Divide $600 by the original $2,400 to get 25%.",
    },
    {
      prompt:
        "A workshop expects $1,950 of monthly cash in a weak month. It requires coverage of at least 1.25 times the monthly payment. What is the largest payment it can accept?",
      correctAnswer: "$1,560",
      distractors: ["$1,700", "$1,950", "$2,437.50"],
      explanation:
        "Coverage equals available cash divided by the payment. Divide $1,950 by 1.25 to get a payment limit of $1,560.",
    },
  ],
  "unit-7-lesson-6": [
    {
      prompt:
        "A three-year loan has a nominal annual rate of 8% and quarterly payments. Which rate and payment count belong together in the model?",
      correctAnswer: "2% and 12 payments",
      distractors: ["8% and 12 payments", "2% and 3 payments", "4% and 6 payments"],
      explanation:
        "Each year has four quarters. Divide 8% by 4 for a 2% quarterly rate. Multiply 3 by 4 for 12 payments.",
    },
    {
      prompt:
        "B2 contains a nominal annual rate as a percentage. B3 contains the term in years. B4 contains payments per year. Which pair gives the rate per payment and the total payment count?",
      correctAnswer: "=B2/B4 and =B3*B4",
      distractors: ["=B2*B4 and =B3/B4", "=B2/B3 and =B3*B4", "=B2/B4 and =B3/B4"],
      explanation:
        "Divide the annual rate by payments per year. Multiply the years by payments per year. Both results then use the same period.",
    },
  ],
  "unit-7-lesson-7": [
    {
      prompt:
        "A shop reports opening debt of $4,200 and closing debt of $5,100. It repays $650 of principal and pays $90 of interest. How much new debt did it take on?",
      correctAnswer: "$1,550",
      distractors: ["$900", "$1,640", "$250"],
      explanation:
        "Debt grew by $900 after the $650 repayment. New borrowing was $900 + $650 = $1,550. Interest does not reduce principal.",
    },
    {
      prompt:
        "A company borrows $1,800 and pays owners a $450 distribution. It also pays $120 of interest. The model treats interest as an operating outflow. Which cash flows should it show?",
      correctAnswer: "Financing +$1,350. Operating −$120.",
      distractors: [
        "Financing +$1,230. Operating $0.",
        "Financing +$1,800. Operating −$570.",
        "Financing +$1,470. Operating −$120.",
      ],
      explanation:
        "Borrowing and the distribution give $1,800 − $450 = $1,350 of financing cash. Record the $120 interest payment in operations.",
    },
  ],
  "unit-8-lesson-1": [
    {
      prompt:
        "B2 contains unit price. B3 contains units sold. B4 calculates sales with =B2*B3. A dashboard should show the result from B4. Which formula keeps that link when sales change?",
      correctAnswer: "=B4",
      distractors: ["=B2+B3", "=B4*B3", "=B4/B2"],
      explanation:
        "B4 already calculates sales. Refer to B4 directly so the dashboard follows the model when either input changes.",
    },
    {
      prompt:
        "A café wants to test a 50-cent increase per drink. It expects the same number of sales. Which cell should the analyst edit?",
      correctAnswer: "The unit price",
      distractors: ["The sales formula", "The dashboard total", "The volume input"],
      explanation:
        "Change only the price assumption. Leave the formulas in place to see how the change affects sales.",
    },
  ],
  "unit-8-lesson-2": [
    {
      prompt:
        "A store sells 160 games at $18 each. Each game costs $11. Operating profit is $370. What fixed cost does the model imply?",
      correctAnswer: "$750",
      distractors: ["$1,120", "$1,490", "$2,130"],
      explanation:
        "Each sale contributes $7. Total contribution is 160 × $7 = $1,120. Subtract the $370 profit to get $750 of fixed costs.",
    },
    {
      prompt:
        "A report uses April sales and April fixed costs. Its variable cost formula uses March volume. March sales were 30 units higher. Variable cost is $8 per unit in both months. What happens to April profit?",
      correctAnswer: "It is $240 too low.",
      distractors: ["It is $240 too high.", "It is $30 too low.", "It stays the same."],
      explanation:
        "The report charges April for 30 extra units. That adds 30 × $8 = $240 of cost and reduces reported profit by $240.",
    },
  ],
  "unit-8-lesson-3": [
    {
      prompt:
        "A shop sells 250 kits. The downside case raises variable cost from $6 to $7.20 per kit. Price, sales volume and fixed costs stay the same. How does profit change?",
      correctAnswer: "It falls by $300.",
      distractors: ["It rises by $300.", "It falls by $1,800.", "It falls by $250."],
      explanation:
        "Each kit costs $1.20 more. The extra cost is 250 × $1.20 = $300. Profit falls by that amount.",
    },
    {
      prompt:
        "A team wants to measure the effect of a 10% fall in volume alone. Which test isolates that effect?",
      correctAnswer: "Set volume to 90% and keep the other inputs fixed.",
      distractors: [
        "Set volume and price to 90% of their base values.",
        "Reduce revenue by 10% and keep unit sales fixed.",
        "Set volume to 10% and keep the other inputs fixed.",
      ],
      explanation:
        "A 10% fall leaves 90% of the original volume. Change that input alone and let the formulas update sales and costs.",
    },
  ],
  "unit-8-lesson-4": [
    {
      prompt:
        "Receivables fall by $360. Inventory rises by $140. These are the only working capital changes. What net adjustment should the business make to net income for operating cash flow?",
      correctAnswer: "Add $220.",
      distractors: ["Subtract $220.", "Add $500.", "Subtract $500."],
      explanation:
        "Collecting receivables releases $360 of cash. Extra inventory uses $140. Add the net amount of $220.",
    },
    {
      prompt:
        "A firm reports $900 of net income and $1,100 of operating cash flow. Depreciation is $320. The only other adjustment is a change in payables. What happened to payables?",
      correctAnswer: "They fell by $120.",
      distractors: ["They rose by $120.", "They fell by $520.", "They rose by $200."],
      explanation:
        "Income plus depreciation gives $1,220. Cash flow is $120 lower. A $120 drop in payables means the firm paid out that amount.",
    },
  ],
  "unit-8-lesson-5": [
    {
      prompt:
        "The base case ends with $3,400 in cash. The downside case ends with $2,850. After a switch to the downside case, the balance sheet still uses base cash. All other entries are correct. What is assets minus liabilities and equity?",
      correctAnswer: "+$550",
      distractors: ["−$550", "$0", "+$6,250"],
      explanation:
        "The sheet includes $3,400 instead of $2,850. Assets are $550 too high. The difference is positive.",
    },
    {
      prompt:
        "B2 contains opening cash. B3 contains the selected case's net cash change. B4 contains the base case's net cash change. Which formula keeps closing cash correct when the selected case changes?",
      correctAnswer: "=B2+B3",
      distractors: ["=B2+B4", "=B3+B4", "=B2+B3+B4"],
      explanation:
        "Add the selected change in B3 to opening cash in B2. Using B4 would keep the base case in the calculation.",
    },
  ],
  "unit-8-lesson-6": [
    {
      prompt:
        "A model says 85 units is the minimum volume to earn at least $500. Each unit contributes $12. Fixed costs are $500. Which check disproves the claim?",
      correctAnswer: "84 units earn $508.",
      distractors: ["85 units earn $520.", "83 units earn $496.", "86 units earn $532."],
      explanation:
        "At 84 units, profit is 84 × $12 − $500 = $508. A lower volume already meets the target.",
    },
    {
      prompt:
        "A business sells 75 units. Variable cost is $14 per unit. Fixed costs are $450. What unit price gives exactly $300 of profit?",
      correctAnswer: "$24",
      distractors: ["$20", "$18", "$28"],
      explanation:
        "The units must contribute $450 + $300 = $750. Each must contribute $10. Add $10 to the $14 variable cost.",
    },
  ],
  "unit-8-lesson-7": [
    {
      prompt:
        "A shop will expand only if downside net margin reaches 5% and closing cash reaches $1,500. Downside sales are $12,000. Net income is $720 and closing cash is $1,350. Which decision follows the rule?",
      correctAnswer: "Wait. Cash is $150 below the limit.",
      distractors: [
        "Expand. Net margin is 6%.",
        "Wait. Net margin is 4%.",
        "Expand. Cash exceeds the limit by $150.",
      ],
      explanation:
        "The net margin is $720 ÷ $12,000 = 6%. The shop still needs $150 more cash to meet both conditions.",
    },
    {
      prompt:
        "A dashboard shows sales of $18,000, operating income of $2,160 and interest of $720. Interest is the only other expense. A manager cites a 12% net margin to justify expansion. Which correction should the analyst make?",
      correctAnswer: "Use 8% for net margin.",
      distractors: [
        "Use 4% for net margin.",
        "Use 16% for net margin.",
        "Keep 12% for net margin.",
      ],
      explanation:
        "Operating margin is 12%. Subtract interest to get net income of $1,440. Divide $1,440 by $18,000 to get an 8% net margin.",
    },
  ],
};
