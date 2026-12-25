/** Server-side answer key. Send only the prompt and choices before grading. */
export function buildSkillReview(nodeId: string, variant: number) {
  if (!Number.isInteger(variant) || variant < 0 || variant > 1_000_000)
    throw new RangeError("Invalid review variant.");
  const prefix = "math.bm2.skill.";
  if (!nodeId.startsWith(prefix)) throw new Error("Unsupported skill.");
  const skill = nodeId.slice(prefix.length);

  // The multiplier is coprime to the range size. Each variant has a unique value and (a,b) pair.
  const sample = (variant * 2729) % 1_000_001;
  const value = 1000 + sample;
  const lesson = Number(skill[2]);
  const a = 5000 + 100 * lesson + 5 * (sample % 1001);
  const b = 100 + Math.floor(sample / 1001);
  const offset = 1 + (variant % 5);
  const thirdCase = variant > 0 && variant % 3 === 0;

  function choose(
    prompt: string,
    correct: string,
    others: [string, string, string],
    explanation: string,
  ) {
    const correctIndex = (Math.floor(sample / 23) + Number(skill[0]) * 3 + lesson) % 4;
    const choices: string[] = [...others];
    choices.splice(correctIndex, 0, correct);
    return { prompt, choices, correctIndex, explanation };
  }

  function calculate(
    prompt: string,
    result: number,
    errors: [number, number, number],
    work: string,
    unit = "$",
  ) {
    function format(n: number) {
      if (unit === "$") return "$" + n;
      if (unit === "cents") return "$" + (n / 100).toFixed(2);
      if (unit === "ratio") return (n / 100).toFixed(2);
      return String(n) + unit;
    }
    return choose(
      prompt,
      format(result),
      [format(errors[0]), format(errors[1]), format(errors[2])],
      `${work} = ${format(result)}.`,
    );
  }

  switch (skill) {
    case "1.1.apply-accounting-equation": {
      if (thirdCase)
        return choose(
          `A client pays a business $${value} in cash for a recorded receivable. Which totals change in the accounting equation?`,
          "No totals change.",
          ["Assets and liabilities increase.", "Assets and equity increase.", "Assets decrease."],
          "No totals change. Cash replaces the receivable. Both are assets. The business recorded the revenue earlier.",
        );
      const loan = variant % 2 === 0;
      return choose(
        `${loan ? "A bank lends" : "An owner contributes"} $${value} in cash to a business. Which totals increase?`,
        loan ? "Assets and liabilities" : "Assets and equity",
        [
          loan ? "Assets and equity" : "Assets and liabilities",
          "Liabilities and equity",
          "Assets only",
        ],
        loan
          ? "Assets and liabilities increase. The business receives cash and owes the bank the same amount."
          : "Assets and equity increase. The business receives cash and the owner's claim increases by the same amount.",
      );
    }
    case "1.2": {
      const [event, answer, reason] = [
        ["Customers owe the business", "Asset", "The business has a right to collect cash."],
        ["The business owes a supplier", "Liability", "The business must pay a debt."],
        [
          "The owner's capital account contains",
          "Equity",
          "Capital represents the owner's claim on net assets.",
        ],
        [
          "The business holds inventory worth",
          "Asset",
          "Inventory is a resource the business can sell.",
        ],
        [
          "The business must repay a bank loan of",
          "Liability",
          "The loan creates an obligation to repay the bank.",
        ],
        [
          "The business has retained earnings of",
          "Equity",
          "The earnings that remain in the business belong to its owners.",
        ],
      ][variant % 6];
      return choose(
        `${event} $${value}. How do you classify this balance?`,
        answer,
        ["Asset", "Liability", "Equity", "Expense"].filter((label) => label !== answer) as [
          string,
          string,
          string,
        ],
        `${answer}. ${reason}`,
      );
    }
    case "1.3": {
      if (thirdCase)
        return choose(
          `A shop buys equipment for $${value} on credit. It will pay the supplier next month. Which entries record the purchase?`,
          "Equipment increases. Accounts Payable increases.",
          [
            "Equipment increases. Cash decreases.",
            "Equipment decreases. Accounts Payable decreases.",
            "Equipment increases. Accounts Payable decreases.",
          ],
          "Equipment increases. Accounts Payable increases. The shop receives the equipment and owes the supplier the purchase price.",
        );
      const buy = variant % 2 === 0;
      return choose(
        buy
          ? `A shop buys equipment for $${value} in cash. Which entries record the exchange?`
          : `A shop sells equipment for its book value of $${value} in cash. The equipment has no accumulated depreciation. Which entries record the exchange?`,
        buy ? "Cash decreases. Equipment increases." : "Cash increases. Equipment decreases.",
        [
          buy ? "Cash increases. Equipment decreases." : "Cash decreases. Equipment increases.",
          "Cash and Equipment increase.",
          "Cash and Equipment decrease.",
        ],
        buy
          ? "Cash decreases. Equipment increases. The shop exchanges one asset for another of equal value."
          : "Cash increases. Equipment decreases. The shop receives cash and removes the equipment at its book value.",
      );
    }
    case "1.4":
      return calculate(
        `A shop has $${a} in cash, $${b} due from customers next month and $2000 in long-term equipment. What are total current assets?`,
        a + b,
        [a, a + b + 2000, a - b],
        `Include cash and short-term receivables. Add ${a} + ${b}`,
      );
    case "1.5":
      return calculate(
        `A supplier confirms a payable of $${value}. The ledger shows −$${value} instead of +$${value}. By how much must the ledger balance increase?`,
        2 * value,
        [value, 0, 3 * value],
        `Move from the negative amount to zero and then to the positive amount. Add ${value} + ${value}`,
      );
    case "1.6": {
      const code = variant % 2 === 0 ? "A" : "X";
      const negative = variant % 4 < 2;
      const checks = [
        "Both checks pass.",
        "Only the sign passes.",
        "Only the code passes.",
        "Both checks fail.",
      ];
      const answer = checks.splice(variant % 4, 1)[0];
      return choose(
        `A sheet requires code A and a negative amount for accumulated depreciation. The row shows ${code} and ${negative ? "−" : "+"}$${value}. Which checks pass?`,
        answer,
        checks as [string, string, string],
        `${answer} ${code === "A" ? "The asset code is correct." : "Use code A for this account."} ${negative ? "The negative amount reduces asset value." : "The positive amount fails the sign rule."}`,
      );
    }
    case "1.7":
      return calculate(
        `An asset chart shows $${a}. This includes a customer debt of $${b}. The customer pays in full. What total does the linked asset bar show now?`,
        a,
        [a + b, a - b, b],
        `Cash replaces the receivable. Calculate ${a} + ${b} − ${b}`,
      );

    case "2.1": {
      if (thirdCase)
        return choose(
          `A business pays $${value} in cash for last month's rent. It already recorded the expense and the rent payable. Which entry records the payment?`,
          "Debit Rent Payable. Credit Cash.",
          [
            "Debit Rent Expense. Credit Cash.",
            "Debit Cash. Credit Rent Payable.",
            "Debit Rent Expense. Credit Rent Payable.",
          ],
          "Debit Rent Payable. Credit Cash. Paying the bill reduces both the liability and the cash balance.",
        );
      const paid = variant % 2 === 0;
      return choose(
        `A business ${paid ? "pays" : "owes"} $${value} for this month's rent. ${paid ? "It pays in cash." : "It will pay next month."} Which entry records the rent for the first time?`,
        paid ? "Debit Rent Expense. Credit Cash." : "Debit Rent Expense. Credit Rent Payable.",
        [
          paid ? "Debit Rent Expense. Credit Rent Payable." : "Debit Rent Expense. Credit Cash.",
          "Debit Cash. Credit Rent Expense.",
          "Debit Rent Payable. Credit Rent Expense.",
        ],
        paid
          ? "Debit Rent Expense. Credit Cash. The expense increases and cash decreases."
          : "Debit Rent Expense. Credit Rent Payable. The expense increases and the business owes the landlord.",
      );
    }
    case "2.2":
      return calculate(
        `A supplier invoices a shop for $${a} on credit. The shop then pays $${b} against this invoice. What amount remains payable?`,
        a - b,
        [a + b, a, b],
        `The invoice creates a debt. The payment reduces it. Subtract ${a} − ${b}`,
      );
    case "2.3": {
      if (thirdCase)
        return choose(
          `A client pays a $${value} invoice in cash. The business recorded the service revenue and the receivable last month. The bookkeeper debits Cash. Which account receives the equal credit?`,
          "Accounts Receivable",
          ["Service Revenue", "Deferred Revenue", "Cash"],
          "Credit Accounts Receivable. The payment reduces the amount the client owes. The business already recorded the revenue.",
        );
      const earned = variant % 2 === 0;
      return choose(
        `A client pays $${value} in cash ${earned ? "as a service ends" : "before any work begins"}. No previous entry exists. The bookkeeper debits Cash. Which account receives the equal credit?`,
        earned ? "Service Revenue" : "Deferred Revenue",
        [earned ? "Deferred Revenue" : "Service Revenue", "Accounts Receivable", "Cash"],
        earned
          ? "The business has earned the payment. Credit Service Revenue."
          : "The business still owes the service. Credit Deferred Revenue until the work is complete.",
      );
    }
    case "2.4":
      return calculate(
        `Cash starts with a $${a} debit balance. Post a debit of $${2 * b} and a credit of $${b}. What is the ending debit balance?`,
        a + b,
        [a + 3 * b, a - b, a + 2 * b],
        `Add the debit and subtract the credit. Calculate ${a} + ${2 * b} − ${b}`,
      );
    case "2.5":
      return calculate(
        `A trial balance has debits of $${a}. Credits include $${b} in payables and one capital balance. What capital credit balances the columns?`,
        a - b,
        [a, a + b, b],
        `Credits must equal debits. Subtract the other credit. Calculate ${a} − ${b}`,
      );
    case "2.6":
      return calculate(
        `Cash shows $${a} after a clerk posts a $${b} receipt as $${2 * b}. What is the corrected cash balance?`,
        a - b,
        [a + b, a - 2 * b, a],
        `Reverse the wrong posting and add the receipt. Calculate ${a} − ${2 * b} + ${b}`,
      );
    case "2.7":
      return calculate(
        `A shop earns $${a}, incurs expenses of $${2 * b} and borrows $${b}. What is net income?`,
        a - 2 * b,
        [a - b, a - 3 * b, a],
        `Borrowing creates a liability. Subtract expenses from revenue. Calculate ${a} − ${2 * b}`,
      );

    case "3.1":
      return calculate(
        `Revenue is $${b} and expenses are $${a}. There are no owner transactions. By how much does equity decrease?`,
        a - b,
        [a + b, a, b],
        `The loss reduces equity. Subtract revenue from expenses. Calculate ${a} − ${b}`,
      );
    case "3.2":
      return calculate(
        `Sales are $${a}. Goods sold cost $${2 * b}. Other expenses total $${b}. The owner also invests $${4 * b}. What is net income?`,
        a - 3 * b,
        [a - 2 * b, a - b, a + b],
        `Exclude the owner investment. Subtract both costs. Calculate ${a} − ${2 * b} − ${b}`,
      );
    case "3.3":
      return calculate(
        `Retained earnings start at $${a}. Net income is $${2 * b}. The company distributes $${b} to owners. What are ending retained earnings?`,
        a + b,
        [a + 3 * b, a + 2 * b, a - b],
        `Add income and subtract distributions. Calculate ${a} + ${2 * b} − ${b}`,
      );
    case "3.4":
      return calculate(
        `Net income is $${a}. Depreciation is $${b}. Receivables increase by $${2 * b}. With no other adjustments, what is operating cash flow?`,
        a - b,
        [a + 3 * b, a - 2 * b, a + b],
        `Add back depreciation and remove uncollected revenue. Calculate ${a} + ${b} − ${2 * b}`,
      );
    case "3.5":
      return calculate(
        `Cash starts at $${a}. The cash flow statement shows a net increase of $${b}. The balance sheet shows closing cash of $${a - b}. By how much is that balance too low?`,
        2 * b,
        [0, b, a],
        `Compare the expected and reported balances. Calculate ${a} + ${b} − ${a - b}`,
      );
    case "3.6":
      return calculate(
        `Revenue is $${a}. Expenses change from $${2 * b} to $${b}. After you repair the net income link, what amount should flow into retained earnings as income?`,
        a - b,
        [a - 2 * b, a + b, b],
        `Use the new expense amount in the linked result. Calculate ${a} − ${b}`,
      );
    case "3.7":
      return calculate(
        `A business reports profit of $${a} and operating cash flow of $${b}. The increase in receivables is the only adjustment. How much did receivables increase?`,
        a - b,
        [a + b, a, b],
        `The gap is earned revenue that customers still owe. Calculate ${a} − ${b}`,
      );

    case "4.1":
      return calculate(
        `Gross pay is $${a}. Employee deductions total $${b}. What is take-home pay?`,
        a - b,
        [a + b, a, b],
        `Subtract employee deductions. Calculate ${a} − ${b}`,
      );
    case "4.2": {
      if (variant % 3 === 2) {
        const hours = 20 + Math.floor(sample / 10000);
        const cents = 1500 + (sample % 10000);
        const hourly = (cents / 100).toFixed(2);
        return calculate(
          `A worker earns $${hourly} per hour for ${hours} hours this month. All hours use the regular rate. What is gross pay?`,
          hours * cents,
          [cents, (hours - 1) * cents, 2 * hours * cents],
          `Multiply hours by the hourly rate. Calculate ${hours} × $${hourly}`,
          "cents",
        );
      }
      if (thirdCase) {
        const cents = 100000 + sample;
        const annual = ((24 * cents) / 100).toFixed(2);
        return calculate(
          `An employee receives an annual salary of $${annual} in 24 equal payments. What is the gross pay for one payment?`,
          cents,
          [2 * cents, Math.round((24 * cents) / 26), 24 * cents],
          `Divide the annual salary by the number of payments. Calculate $${annual} ÷ 24`,
          "cents",
        );
      }
      const rate = 4 + offset;
      return calculate(
        `A worker earns ${rate}% commission on sales of $${20 * value}. What is the commission to the nearest cent?`,
        20 * value * rate,
        [20 * value, 200 * value * rate, 20 * value * (100 - rate)],
        `Multiply sales by the commission rate. Calculate $${20 * value} × ${rate}%`,
        "cents",
      );
    }
    case "4.3": {
      const hours = 1 + (Math.floor(sample / 31) % 10);
      const rate = 20 + 2 * (sample % 31);
      const bonus = 25 + Math.floor(sample / 310);
      const pay = (40 + 1.5 * hours) * rate + bonus;
      const prompt = `A worker earns $${rate} per hour for 40 hours. Each extra hour pays 1.5 times that rate. The employee works ${40 + hours} hours and earns a $${bonus} bonus.`;
      const work = `Calculate 40 × ${rate} + ${hours} × ${1.5 * rate} + ${bonus}`;
      if (variant % 3 === 2 || thirdCase) {
        // Gross pay is in whole dollars. A 10% deduction takes 10 cents per dollar.
        const cents = thirdCase ? 90 : 10;
        return calculate(
          `${prompt} The only deduction is 10% of gross pay, including the bonus. What is the ${thirdCase ? "net pay" : "deduction"}?`,
          pay * cents,
          [(pay - bonus) * cents, 40 * rate * cents, pay * (100 - cents)],
          `${work} = $${pay}. ${thirdCase ? "Keep 90% after the deduction." : "Deduct 10% of gross pay."} Calculate $${pay} × ${cents}%`,
          "cents",
        );
      }
      return calculate(
        `${prompt} What is gross pay?`,
        pay,
        [(40 + hours) * rate + bonus, 40 * rate + bonus, (40 + hours) * rate * 1.5 + bonus],
        `Apply the higher rate only to extra hours. ${work}`,
      );
    }
    case "4.4": {
      const gross = 100005 + sample;
      const deduction = Math.round(gross / 8);
      const net = gross - deduction;
      return calculate(
        `Gross pay is $${(gross / 100).toFixed(2)}. The only deduction is 12.5%. Round the deduction to cents. Round a half cent up. What is net pay?`,
        net,
        [net + 1, net - 1, deduction],
        `12.5% is one eighth. The rounded deduction is $${(deduction / 100).toFixed(2)}. Subtract $${(gross / 100).toFixed(2)} − $${(deduction / 100).toFixed(2)}`,
        "cents",
      );
    }
    case "4.5":
      return calculate(
        `Gross wages are $${a}. The employer withholds $${2 * b} from wages and contributes another $${b}. What is total employer expense?`,
        a + b,
        [a - b, a + 3 * b, a],
        `Gross wages already include employee deductions. Add the employer contribution. Calculate ${a} + ${b}`,
      );
    case "4.6":
      return calculate(
        `The payroll register shows gross pay of $${a}, net pay of $${a - 3 * b} and deductions of $${2 * b}. By how much does gross pay exceed the other two amounts combined?`,
        b,
        [0, 2 * b, 3 * b],
        `Check gross pay against net pay plus deductions. Calculate ${a} − (${a - 3 * b} + ${2 * b})`,
      );
    case "4.7":
      return calculate(
        `An employer pays net wages of $${a}. It still owes employee withholding of $${2 * b} and employer contributions of $${b}. What payroll liability remains?`,
        3 * b,
        [a, 2 * b, b],
        `Both unpaid amounts are liabilities. Add ${2 * b} + ${b}`,
      );

    case "5.1":
      return calculate(
        `Equipment cost $${a}. Salvage value is $${b}. Depreciation to date is $${b}. What cost remains to allocate?`,
        a - 2 * b,
        [a - b, a, a + b],
        `Exclude salvage and the amount already allocated. Calculate ${a} − ${b} − ${b}`,
      );
    case "5.2":
      return calculate(
        `A machine costs $${a}. Installation costs $${b}. A separate annual maintenance plan costs $${2 * b}. What is the recorded cost of the machine?`,
        a + b,
        [a, a + 2 * b, a + 3 * b],
        `Include installation to prepare the machine for use. Exclude future maintenance. Calculate ${a} + ${b}`,
      );
    case "5.3":
      return calculate(
        `Equipment costs $${5 * a + b}. Salvage value is $${b}. The useful life is five years. What is annual straight-line depreciation?`,
        a,
        [5 * a, a + b, a - b],
        `Divide depreciable cost by useful life. Calculate (${5 * a + b} − ${b}) ÷ 5`,
      );
    case "5.4":
      return calculate(
        `A machine costs $${24000 + b}. Salvage value is $${b}. Expected lifetime output is 12000 units. In year one it makes ${a} units. What is depreciation by units of production?`,
        2 * a,
        [a, 2 * a + b, 24000],
        `The rate is (${24000 + b} − ${b}) ÷ 12000 = $2 per unit. Calculate 2 × ${a}`,
      );
    case "5.5":
      return calculate(
        `An asset costs $${10 * value}. It lasts five years and has zero salvage value. How much higher is first-year double-declining depreciation than straight-line depreciation?`,
        2 * value,
        [4 * value, 6 * value, value],
        `Compare 40% with 20% of original cost. Subtract ${4 * value} − ${2 * value}`,
      );
    case "5.6":
      return calculate(
        `An asset schedule shows cost of $${a} and accumulated depreciation of $${b}. What book value should the balance sheet show?`,
        a - b,
        [a + b, a, b],
        `Subtract accumulated depreciation from cost. Calculate ${a} − ${b}`,
      );
    case "5.7":
      return calculate(
        `Net income is $${a} after depreciation of $${b}. A machine purchase uses $${2 * b} in cash. With no other adjustments, what is operating cash flow?`,
        a + b,
        [a - b, a, a - 2 * b],
        `The purchase is an investing outflow. Add back noncash depreciation. Calculate ${a} + ${b}`,
      );

    case "6.1":
      return calculate(
        `A store starts with ${a} units. It buys ${2 * b} and sells ${b}. A count finds ${a} units. What is the shortage?`,
        b,
        [0, 2 * b, a + b],
        `Subtract the count from expected stock. Calculate ${a} + ${2 * b} − ${b} − ${a}`,
        " units",
      );
    case "6.2":
      return calculate(
        `A shop buys ${a} units at $4 each and then ${2 * b} units at $6 each. It sells ${a + b} units. What is cost of goods sold under first-in, first-out?`,
        4 * a + 6 * b,
        [4 * (a + b), 6 * (a + b), 4 * a + 12 * b],
        `Use all ${a} older units and ${b} newer units. Calculate ${a} × 4 + ${b} × 6`,
      );
    case "6.3":
      return calculate(
        `A shop buys ${a} units at $4 each and then ${a} units at $6 each. It sells ${b} units. How much higher is gross profit under first-in, first-out than under last-in, first-out?`,
        2 * b,
        [4 * b, 6 * b, 0],
        `Sales revenue stays the same. The older units cost $2 less each. Calculate ${b} × (6 − 4)`,
      );
    case "6.4": {
      const machineHours = b - 20;
      const useMachine = variant % 2 === 1;
      const basis = useMachine ? "machine" : "labor";
      const hours = useMachine ? machineHours : b;
      const direct = a + 12 * b;
      return calculate(
        `Materials cost $${a}. The job uses ${b} labor hours and ${machineHours} machine hours. Labor costs $12 per hour. Overhead is $8 per ${basis} hour. What is total job cost?`,
        direct + 8 * hours,
        [direct, a + 8 * hours, direct + 8 * (useMachine ? b : machineHours)],
        `Apply overhead to ${basis} hours. Calculate ${a} + ${b} × 12 + ${hours} × 8`,
      );
    }
    case "6.5": {
      const rate = 15 + 5 * offset;
      const sales = (thirdCase ? 100 + rate : 100) * value;
      const cost = sales - rate * value;
      return calculate(
        `Sales are $${sales}. Cost of goods sold is $${cost}. What is the ${thirdCase ? "markup" : "gross margin"} percentage?`,
        rate,
        [rate + 5, 100 - rate, rate - 5],
        `Divide gross profit by ${thirdCase ? "cost" : "sales"}. Calculate (${sales} − ${cost}) ÷ ${thirdCase ? cost : sales} × 100`,
        "%",
      );
    }
    case "6.6":
      return calculate(
        `Work in progress starts at $${a}. New costs add $${b}. Completed jobs transfer out at $${2 * b}. What cost remains in work in progress?`,
        a - b,
        [a + b, a + 3 * b, a - 2 * b],
        `Add new costs and subtract transfers. Calculate ${a} + ${b} − ${2 * b}`,
      );
    case "6.7":
      return calculate(
        `Variable cost is $7 per unit. At $12, the shop expects to sell ${a} units. At $17, it expects to sell ${a - b} units. How much more total contribution does the higher price give?`,
        5 * a - 10 * b,
        [5 * a, 10 * (a - b), 5 * (a - b)],
        `Compare contribution after variable cost at each volume. Calculate 10 × ${a - b} − 5 × ${a}`,
      );

    case "7.1":
      return calculate(
        `A shop receives $${10 * value} in cash today. A bank loan provides $${2 * value}. The owner contributes $${5 * value}. The rest comes from today's sales. How much of the cash is sales revenue?`,
        3 * value,
        [10 * value, 7 * value, 5 * value],
        `Exclude the loan and owner contribution from total receipts. Calculate ${10 * value} − ${2 * value} − ${5 * value}`,
      );
    case "7.2": {
      const debt = 55 + 5 * offset;
      return calculate(
        `A project needs $${100 * value}. The owner contributes $${(100 - debt) * value} and borrows the rest. What percentage comes from debt?`,
        debt,
        [100 - debt, debt - 5, 100],
        `Divide the borrowed amount by the funding need. Calculate ${debt * value} ÷ ${100 * value} × 100`,
        "%",
      );
    }
    case "7.3":
      return calculate(
        `The opening loan balance is $${100 * a}. Monthly interest is 1%. The payment is $${a + b}. How much of the payment reduces principal?`,
        b,
        [a, a + b, 2 * a + b],
        `Interest is 1% of ${100 * a}, or $${a}. Subtract it from the payment. Calculate ${a + b} − ${a}`,
      );
    case "7.4":
      return calculate(
        `An investor pays $${10 * value} for shares, receives a $${value} distribution and ends with shares worth $${12 * value}. What is the total dollar gain?`,
        3 * value,
        [2 * value, value, 13 * value],
        `Add the distribution to the change in value. Calculate ${value} + ${12 * value} − ${10 * value}`,
      );
    case "7.5": {
      const hundredths = 110 + 10 * offset;
      return calculate(
        `Monthly cash for debt payments falls from $${180 * value} to $${hundredths * value}. The monthly payment is $${100 * value}. What is the new coverage ratio?`,
        hundredths,
        [180, hundredths - 100, hundredths - 10],
        `Divide reduced cash by the payment for the same month. Calculate ${hundredths * value} ÷ ${100 * value}`,
        "ratio",
      );
    }
    case "7.6":
      return calculate(
        `A model applies a nominal annual rate of 12% every month to a $${100 * value} loan. After you correct the rate, what is the first month's interest?`,
        value,
        [12 * value, 3 * value, 6 * value],
        `Divide the annual rate by 12. Apply 1% for one month. Calculate ${100 * value} × 0.01`,
      );
    case "7.7": {
      const interest = b - 10 * offset;
      return calculate(
        `Debt starts at $${a}. New borrowing is $${2 * b}. The business pays $${b} of principal and $${interest} of interest. What is closing debt?`,
        a + b,
        [a + b - interest, a + 2 * b, a + 2 * b - interest],
        `Only principal payments reduce the loan balance. Calculate ${a} + ${2 * b} − ${b}`,
      );
    }

    case "8.1":
      return calculate(
        `A dashboard links sales to price and volume. Volume rises from ${a} to ${a + b} units. Price stays at $5 per unit. What sales amount should appear now?`,
        5 * (a + b),
        [5 * a, 5 * b, 5 * (a - b)],
        `Multiply the price by the new volume. Calculate 5 × ${a + b}`,
      );
    case "8.2":
      return calculate(
        `A shop sells ${a} units for $12 each. Variable cost is $5 per unit. Fixed costs are $${b}. What is operating income?`,
        7 * a - b,
        [7 * a, 12 * a - b, 7 * a + b],
        `Subtract variable and fixed costs. Calculate (12 − 5) × ${a} − ${b}`,
      );
    case "8.3":
      return calculate(
        `Volume falls from ${a} to ${a - b} units. Price stays at $10 and variable cost stays at $4 per unit. Fixed costs do not change. By how much does profit fall?`,
        6 * b,
        [10 * b, 4 * b, 6 * a],
        `Each lost sale removes $6 of contribution. Calculate (${a} − ${a - b}) × 6`,
      );
    case "8.4":
      return calculate(
        `Net income is $${a}. Depreciation is $${b}. Inventory rises by $${2 * b} and payables rise by $${3 * b}. With no other adjustments, what is operating cash flow?`,
        a + 2 * b,
        [a - 4 * b, a + 6 * b, a + b],
        `Add back depreciation. Subtract inventory growth and add the increase in payables. Calculate ${a} + ${b} − ${2 * b} + ${3 * b}`,
      );
    case "8.5":
      return calculate(
        `A downside scenario starts with $${a} in cash. Operating cash inflow is $${b}. Investing cash outflow is $${2 * b}. There are no other flows. What cash balance should the balance sheet show?`,
        a - b,
        [a + b, a + 3 * b, a - 2 * b],
        `Link the balance sheet to closing cash. Calculate ${a} + ${b} − ${2 * b}`,
      );
    case "8.6": {
      const units = Math.ceil((a + b) / 7);
      return calculate(
        `Each unit contributes $7. Fixed costs are $${a}. What is the minimum number of whole units you must sell to earn at least $${b} in profit?`,
        units,
        [units - 1, units + 1, Math.ceil(a / 7)],
        `Round (${a} + ${b}) ÷ 7 up to a whole unit. Check profit. Selling ${units} units gives $${units * 7 - a}. One fewer gives $${(units - 1) * 7 - a}. Minimum volume`,
        " units",
      );
    }
    case "8.7": {
      const gap = 4 + offset;
      return calculate(
        `The downside dashboard shows sales of $${100 * value}, operating profit of $${20 * value} and net profit of $${(20 - gap) * value}. How many percentage points separate the two profit margins?`,
        gap,
        [20, 20 - gap, 40 - gap],
        `Divide both profits by sales. Subtract the net margin from the operating margin. Calculate 20% − ${20 - gap}%`,
        " percentage points",
      );
    }
    default:
      throw new Error("Unsupported skill.");
  }
}
