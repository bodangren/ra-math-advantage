import { guidedBalance, independentBalance } from '../workbooks/balance-sheet';
// Authored Unit 1 lessons — formerly generated, now hand-maintained.
// SOURCE REMOVED: the generator (scripts/generate-unit1-authored-module.ts) and
// its supabase/seed/unit1 source modules were deleted in the BM2 Drizzle
// dead-layer removal (commit 369cd52f). There is no regeneration step anymore —
// this file is the canonical source. Edit it directly.

export const AUTHORED_UNIT_1_LESSONS = [
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000001",
      "slug": "unit-1-lesson-1",
      "title": "Launch Unit: A = L + E",
      "unitNumber": 1,
      "orderIndex": 1,
      "description": "Introduce the fundamental accounting equation and explore why financial balance is the cornerstone of every business.",
      "learningObjectives": [
        "Define Assets, Liabilities, and Equity in plain language",
        "Explain why the accounting equation must always balance",
        "Identify how a simple business event affects the equation"
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000100000002",
      "title": "Launch Unit: A = L + E",
      "description": "Discover the accounting equation through Sarah Chen's TechStart story.",
      "status": "published"
    },
    "standards": [
      {
        "code": "ACC-1.1",
        "isPrimary": true
      }
    ],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000100000100",
        "phaseNumber": 1,
        "title": "Hook: Sarah's Messy Notebook",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The Messy Notebook Challenge\n\nSarah Chen opened her laptop and stared at her screen. TechStart Solutions had just completed its best month ever — three new clients, two hardware orders, and a server upgrade. But her accounting notebook was a mess.\n\n\"Laptop purchase: $2,400.\" \"Client deposit: $1,500.\" \"Internet bill: $89.\" \"Owner's investment: $5,000.\"\n\nNothing was organized. Every business — from a lemonade stand to a Fortune 500 company — faces this problem. The solution has existed for over 500 years."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "### Turn-and-Talk\nIf you were Sarah, how would you figure out if you're actually **\"ahead\"** or **\"behind\"** right now? Share your idea with a partner."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "why-this-matters",
              "content": "The accounting equation **A = L + E** is the foundation of every financial statement ever made. Banks use it to decide whether to give loans. Investors use it to decide whether to buy stock. You will use it to run TechStart. Once you understand it, you can read any company's financial health at a glance."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000100000200",
        "phaseNumber": 2,
        "title": "Introduction: What Is A = L + E?",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "video",
            "content": {
              "videoUrl": "https://www.youtube.com/watch?v=IN4MBaOdLRY",
              "duration": 5,
              "transcript": "Welcome to Unit 1 of Math for Business Operations. I'm excited to introduce you to the most important idea in all of accounting: the accounting equation.\n\nEvery business — no matter how big or small — keeps track of three things. First: everything it owns. Second: everything it owes. Third: everything that belongs to the owner. These three buckets have names. Assets, Liabilities, and Equity.\n\nHere's the rule that connects them, and it never breaks: Assets equal Liabilities plus Equity.\n\nLet's think about TechStart Solutions, the company we'll follow all year. When Sarah Chen started TechStart, she put in five thousand dollars of her own money. That five thousand is an Asset because TechStart now has cash. It's also Equity because it's Sarah's own investment. Assets equal Equity. The equation balances.\n\nThen Sarah borrowed three thousand dollars from a bank to buy equipment. Now TechStart has eight thousand dollars in Assets. But three thousand of that came from the bank — that's a Liability. And five thousand still belongs to Sarah — that's Equity. Eight thousand equals three thousand plus five thousand. The equation still balances.\n\nEvery single transaction in TechStart's history follows this pattern. Something changes on the left side, something changes on the right side, and the equation always stays balanced.\n\nIn this unit, you'll learn to classify every account as an Asset, a Liability, or Equity. You'll trace how business events move money between these categories. And you'll build TechStart's first real Balance Sheet.\n\nThe accounting equation isn't just a formula to memorize. It's a lens for understanding every financial decision a business makes. Let's get started."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The Three Building Blocks\n\nEvery dollar in a business belongs to one of three categories:\n\n**Assets (A)** — Things the business *owns* or controls that have value.\n- TechStart examples: Cash in the bank, laptops, accounts receivable (money clients owe you)\n\n**Liabilities (L)** — Things the business *owes* to others.\n- TechStart examples: Bank loan, unpaid internet bill, credit card balance\n\n**Equity (E)** — The owner's stake in the business. What's left over after paying all debts.\n- TechStart examples: Sarah's original investment, profits kept in the business\n\n**The rule that never breaks:**\n\n> **Assets = Liabilities + Equity**\n> (What you own) = (What you owe) + (Owner's share)\n\nThink of it this way: everything TechStart owns was paid for either by borrowing money (Liabilities) or by Sarah's own contributions (Equity). There is no third option. This is why the equation *always* balances."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000100000300",
        "phaseNumber": 3,
        "title": "Guided Practice: Sort It Out",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The Notebook Organizer\n\nSarah has dozens of scraps of paper representing different parts of TechStart. Before we can build a proper spreadsheet, we need to sort these \"buckets.\"\n\nOpen the simulation below and help Sarah categorize her records into **Assets**, **Liabilities**, and **Equity**."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000100001002",
              "required": true
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Why did it stay balanced?\nAs you sorted the items, did you notice how every \"Asset\" Sarah had was either something she bought with a loan (Liability) or something she provided herself (Equity)? \n\nIf Sarah buys a new laptop using $2,000 from her bank account, her total Assets stay the same (Cash goes down, Equipment goes up). If she buys it on credit, her Assets go up and her Liabilities go up. **The equation always stays in balance.**"
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000100000400",
        "phaseNumber": 4,
        "title": "Independent Practice: Pair Sort & Share",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Your Turn: Sort TechStart's Full Account List\n\nSarah has compiled her complete account list for Month 1. Work individually to classify each account, then compare your answers with a partner.\n\n| Account Name | Balance | Category (A / L / E) |\n|---|---|---|\n| Cash | $4,200 | ? |\n| Office Supplies | $310 | ? |\n| Accounts Receivable | $1,500 | ? |\n| Laptops (2) | $2,400 | ? |\n| Bank Loan | $3,000 | ? |\n| Accounts Payable | $450 | ? |\n| Sarah's Capital | $5,000 | ? |\n| Retained Earnings | $960 | ? |\n\n**Step 1:** Classify each account individually (2 minutes).\n**Step 2:** Compare with your partner. Discuss any differences.\n**Step 3:** Calculate the total for each category. Does A = L + E?"
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000100001003",
              "required": true
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Share-Out Preparation\n\nAfter you finish the sort, prepare to share one insight with the class:\n\n1. **Which account was the hardest to classify?** Why did it confuse you?\n2. **Did your totals balance?** If not, which side was larger — and what does that tell you?\n3. **In your own words:** Why must Assets always equal Liabilities plus Equity?\n\nWrite two to three sentences for question 3. You will use this explanation in your exit ticket."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000100000500",
        "phaseNumber": 5,
        "title": "Assessment: Exit Ticket",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Prove Your Understanding\n\nAnswer all five questions on your own. Do not use notes. You need at least four correct answers to continue.\n\nIf you miss the target, select **Try again**. The app keeps your correct answers. Review the other questions and submit your answers again."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000100001001",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000100000600",
        "phaseNumber": 6,
        "title": "Closing: Why Balance Builds Trust",
        "estimatedMinutes": 5,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Explain the equation\n\nChoose one event. Name the two accounts that change. Check the equation after the event. In Lesson 2, you will classify each account."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000100001002",
        "componentKey": "notebook-organizer",
        "displayName": "The Notebook Organizer",
        "description": "Help Sarah sort her messy desk into 'What she has' vs 'What she owes'.",
        "props": {
          "mode": "guided_practice",
          "title": "The Notebook Organizer",
          "description": "Sort Sarah's scraps of paper into the correct accounting buckets.",
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 3000,
                "max": 9000,
                "step": 100
              },
              "liabilities": {
                "min": 1000,
                "max": 5000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, compute equity.",
            "tolerance": 1
          },
          "initialMessage": "Sarah's desk is a mess! Help her sort these items so she can see if her business is in balance.",
          "successMessage": "Great job! Sarah's records are now organized. Now we can see the A = L + E equation in action.",
          "items": [
            {
              "id": "item1",
              "label": "Cash in Bank",
              "amount": 4200,
              "category": "asset",
              "description": "Money available for business use.",
              "icon": "cash"
            },
            {
              "id": "item2",
              "label": "New Laptop",
              "amount": 1200,
              "category": "asset",
              "description": "Computer used for client server work.",
              "icon": "equipment"
            },
            {
              "id": "item3",
              "label": "Bank Loan",
              "amount": 1450,
              "category": "liability",
              "description": "Money borrowed to buy equipment.",
              "icon": "bill"
            },
            {
              "id": "item4",
              "label": "Sarah's Investment",
              "amount": 5000,
              "category": "equity",
              "description": "Personal savings put into the business.",
              "icon": "owner"
            },
            {
              "id": "item5",
              "label": "Client Unpaid Invoice",
              "amount": 1500,
              "category": "asset",
              "description": "Money a client owes TechStart.",
              "icon": "receivable"
            },
            {
              "id": "item6",
              "label": "Credit Card Bill",
              "amount": 450,
              "category": "liability",
              "description": "Unpaid balance for office supplies.",
              "icon": "bill"
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 83,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000100001003",
        "componentKey": "notebook-organizer",
        "displayName": "Independent Notebook Sort",
        "description": "Sort a larger set of accounts into A, L, and E categories without hints.",
        "props": {
          "mode": "independent_practice",
          "title": "Independent Notebook Sort",
          "description": "Classify each account into the correct accounting bucket — no hints this time.",
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 3000,
                "max": 9000,
                "step": 100
              },
              "liabilities": {
                "min": 1000,
                "max": 5000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, compute equity.",
            "tolerance": 1
          },
          "successMessage": "Nice work! You classified every account correctly on your own.",
          "items": [
            {
              "id": "item1",
              "label": "Cash in Bank",
              "amount": 4200,
              "category": "asset",
              "description": "Money available for business use.",
              "icon": "cash"
            },
            {
              "id": "item2",
              "label": "New Laptop",
              "amount": 1200,
              "category": "asset",
              "description": "Computer used for client server work.",
              "icon": "equipment"
            },
            {
              "id": "item3",
              "label": "Bank Loan",
              "amount": 3000,
              "category": "liability",
              "description": "Money borrowed to buy equipment.",
              "icon": "bill"
            },
            {
              "id": "item4",
              "label": "Sarah's Investment",
              "amount": 2500,
              "category": "equity",
              "description": "Personal savings put into the business.",
              "icon": "owner"
            },
            {
              "id": "item5",
              "label": "Client Unpaid Invoice",
              "amount": 1500,
              "category": "asset",
              "description": "Money a client owes TechStart.",
              "icon": "receivable"
            },
            {
              "id": "item6",
              "label": "Credit Card Bill",
              "amount": 450,
              "category": "liability",
              "description": "Unpaid balance for office supplies.",
              "icon": "bill"
            },
            {
              "id": "item7",
              "label": "Prepaid Insurance",
              "amount": 600,
              "category": "asset",
              "description": "Insurance paid in advance for 6 months.",
              "icon": "receivable"
            },
            {
              "id": "item8",
              "label": "Unearned Revenue",
              "amount": 800,
              "category": "liability",
              "description": "Client deposit for services not yet performed.",
              "icon": "bill"
            },
            {
              "id": "item9",
              "label": "Retained Earnings",
              "amount": 750,
              "category": "equity",
              "description": "Profits kept in the business from prior months.",
              "icon": "owner"
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 83,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000100001001",
        "componentKey": "comprehension-quiz",
        "displayName": "Exit Ticket: Define A, L, and E",
        "description": "Five questions to confirm you understand the three parts of the accounting equation.",
        "props": {
          "title": "Exit Ticket: Define A, L, and E",
          "description": "Answer each question on your own. Score 4/5 to unlock Lesson 2.",
          "showExplanations": true,
          "allowRetry": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 4000,
                "max": 12000,
                "step": 100
              },
              "liabilities": {
                "min": 1000,
                "max": 6000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "TechStart has assets {{assets}} and liabilities {{liabilities}}. Find equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "q1",
              "text": "Which of the following BEST describes an Asset?",
              "type": "multiple-choice",
              "options": [
                "Something the business owes to another party",
                "Something the business owns or controls that has economic value",
                "The owner's share of the business",
                "Money received from selling goods or services"
              ],
              "correctAnswer": "Something the business owns or controls that has economic value",
              "explanation": "Assets are things the business owns (cash, equipment, receivables). They appear on the left side of the equation: A = L + E."
            },
            {
              "id": "q2",
              "text": "TechStart borrowed $3,000 from the bank. How does this affect the accounting equation?",
              "type": "multiple-choice",
              "options": [
                "Assets +$3,000; Equity +$3,000",
                "Assets +$3,000; Liabilities +$3,000",
                "Liabilities +$3,000; Equity −$3,000",
                "Assets −$3,000; Liabilities −$3,000"
              ],
              "correctAnswer": "Assets +$3,000; Liabilities +$3,000",
              "explanation": "The loan gives TechStart cash (Asset ↑) but creates an obligation to repay the bank (Liability ↑). Both sides of the equation increase by the same amount, so it stays balanced."
            },
            {
              "id": "q3",
              "text": "Sarah invested $5,000 of her own money into TechStart. What category does this belong to?",
              "type": "multiple-choice",
              "options": [
                "Asset",
                "Liability",
                "Equity",
                "Revenue"
              ],
              "correctAnswer": "Equity",
              "explanation": "When an owner puts money into a business, it increases Equity (the owner's stake). The cash received is an Asset, and the owner's claim to that cash is Equity."
            },
            {
              "id": "q4",
              "text": "The accounting equation must always balance.",
              "type": "true-false",
              "options": [
                "True",
                "False"
              ],
              "correctAnswer": "True",
              "explanation": "Every transaction affects at least two accounts in a way that keeps A = L + E balanced. This is called the dual-entry principle and is why the equation always holds."
            },
            {
              "id": "q5",
              "text": "Which account below is a Liability for TechStart?",
              "type": "multiple-choice",
              "options": [
                "Cash in the bank",
                "Laptop computer",
                "Unpaid electricity bill",
                "Sarah's original investment"
              ],
              "correctAnswer": "Unpaid electricity bill",
              "explanation": "An unpaid bill is money TechStart owes to the utility company — that's a Liability. Cash and equipment are Assets; Sarah's investment is Equity."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000002",
      "slug": "unit-1-lesson-2",
      "title": "Classify Accounts: A, L, and E",
      "unitNumber": 1,
      "orderIndex": 2,
      "description": "Classify each TechStart account as an asset, a liability or equity. Check the totals against the opening ledger.",
      "learningObjectives": [
        "Classify business accounts as Assets, Liabilities, or Equity",
        "Explain the logic behind each classification using real examples",
        "Identify \"gray zone\" accounts that require careful analysis"
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000200000002",
      "title": "Classify Accounts: A, L, and E",
      "description": "Sort TechStart's accounts into the right buckets and fix Sarah's balance sheet.",
      "status": "published"
    },
    "standards": [
      {
        "code": "ACC-1.2",
        "isPrimary": true
      }
    ],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000200000100",
        "phaseNumber": 1,
        "title": "Hook: Sarah's Balance Sheet Is Wrong",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The Report That Didn't Add Up\n\nSarah checks the first balance sheet for TechStart. She sees these totals.\n\n- Total Assets: **$9,410**\n- Total Liabilities + Equity: **$7,910**\n\nAssets exceed Liabilities + Equity by **$1,500**. Did Sarah miss a payment of $1,500?\n\nSarah checks the records. She finds two accounts in the wrong categories.\n\n- **Prepaid Insurance** ($350) belongs in Assets. Sarah listed it under Liabilities.\n- **Deferred Revenue** ($1,100) belongs in Liabilities. Sarah listed it under Assets.\n\nMove each amount to the correct side. Check both totals.\n\n- Assets = $9,410 + $350 − $1,100 = **$8,660**\n- Liabilities + Equity = $7,910 − $350 + $1,100 = **$8,660**\n\nAssets decrease by $750. Liabilities increase by $750. Together, these changes close the $1,500 gap. No cash is missing."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "why-this-matters",
              "content": "Every account belongs in exactly one category: Asset, Liability, or Equity. A wrong category can change the totals. The equation can still balance if you confuse a liability with equity. Banks, investors, and even the IRS use these classifications to evaluate a business. Getting this right is one of the most practical accounting skills you'll ever develop."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Today's Goal\n\nBy the end of this lesson, you will be able to look at any business account and correctly answer: \"Is this an Asset, a Liability, or Equity?\"\n\nYou'll also learn to handle the tricky \"gray zone\" accounts that trip up even experienced bookkeepers.\n\n### Quick Case: The Uncle's Loan\nSarah's Uncle lent her **$5,000** to start TechStart. Is this $5,000 something Sarah **OWNS** or something she **OWES**? \n\n*Discuss with your neighbor: how does this affect the accounting equation?*\n\nLet's fix Sarah's books — and your future ones."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000200000200",
        "phaseNumber": 2,
        "title": "Introduction: What Belongs in Each Bucket?",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Introduction: The Three-Question Classification Test\n\nEvery account in TechStart's ledger belongs to exactly one of three categories. Apply these three questions in order — the first \"yes\" determines the category:\n\n1. Does TechStart **own or control it** with future economic value? → **Asset**\n2. Does TechStart **owe it** to someone else? → **Liability**\n3. Is it the **owner's stake** — original investment or accumulated profit? → **Equity**\n\nThe trickiest accounts are \"gray zone\" accounts that seem to fit two categories. **Prepaid Insurance** is an Asset because TechStart still owns unused coverage. **Deferred Revenue** is a Liability because TechStart owes the client a future service. The rule: ask *who has a claim* — if TechStart can use it freely, it's an Asset; if someone else can demand it back or demand delivery, it's a Liability."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The Classification Test\n\nBefore you can sort accounts, you need a reliable test. Use these three questions in order:\n\n**1. Does TechStart own or control it, and does it have future value?**\n→ If yes → **Asset**\n\n**2. Does TechStart owe it to someone else?**\n→ If yes → **Liability**\n\n**3. Is it the owner's stake (investment or accumulated profit)?**\n→ If yes → **Equity**\n\nEvery account passes exactly one of these tests. If you're unsure, work through all three before deciding.\n\n---\n\n### Assets — What TechStart Owns\n\n| Account | Why It's an Asset |\n|---------|------------------|\n| Cash | TechStart controls it; can spend it anytime |\n| Laptops | Equipment TechStart owns and uses |\n| Accounts Receivable | Money clients owe TechStart — TechStart controls the future payment |\n| Prepaid Insurance | TechStart paid for 6 months of coverage; it has future value |\n| Office Supplies | TechStart owns them; they'll be used in operations |\n\n### Liabilities — What TechStart Owes\n\n| Account | Why It's a Liability |\n|---------|---------------------|\n| Bank Loan | TechStart must repay the principal |\n| Accounts Payable | Vendor invoices TechStart hasn't paid yet |\n| Credit Card Balance | TechStart charged it; must pay it off |\n| Deferred Revenue | Client paid in advance; TechStart owes the service |\n| Accrued Wages | Employees earned it; TechStart must pay |\n\n### Equity — What's Left for the Owner\n\n| Account | Why It's Equity |\n|---------|----------------|\n| Sarah's Capital | Her original investment in TechStart |\n| Retained Earnings | Profits kept in the business from prior periods |\n| Current Month Net Income | This period's profit (before closing to retained earnings) |"
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "example",
              "content": "**Worked Example: Prepaid Insurance vs. Deferred Revenue**\n\nIf TechStart has already paid for six months of insurance, that future coverage is still an **Asset** because the business can use it later.\n\nIf a client has paid TechStart in advance for work that has not been delivered yet, that obligation is a **Liability** because the service is still owed.\n\nThe account name alone is not enough. Ask who still has the claim."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The Gray Zone: Tricky Accounts\n\nSome accounts look like they could go two ways. Here's how to handle the most common ones:\n\n**Prepaid Expenses** (e.g., Prepaid Insurance, Prepaid Rent)\n→ **Asset.** TechStart paid cash but hasn't used the benefit yet. The future benefit is the asset.\n\n**Deferred Revenue** (e.g., a client pays for 3 months of consulting upfront)\n→ **Liability.** TechStart received the cash but hasn't done the work. The obligation to deliver is the liability.\n\n**Accrued Wages**\n→ **Liability.** Employees worked; TechStart owes the payroll but hasn't paid yet.\n\n**Owner Drawings / Withdrawals**\n→ **Reduces Equity.** When Sarah takes money out for personal use, it lowers her equity stake.\n\n**Memory trick:** If someone else can knock on TechStart's door and demand something, it's probably a Liability. If TechStart can walk in the door and use it, it's probably an Asset."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000200000300",
        "phaseNumber": 3,
        "title": "Guided Practice: Sort the Accounts",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Classify the opening ledger\n\nUse the balances below for Lessons 2 and 3. Identify the category of each of the first eleven accounts. Explain your choices. Leave the last three for independent practice.\n\n| Account | Balance |\n|---|---:|\n| Cash | 4,200 |\n| Accounts Receivable | 1,500 |\n| Office Equipment | 2,400 |\n| Prepaid Insurance | 350 |\n| Bank Loan | 3,000 |\n| Accounts Payable | 450 |\n| Accrued Wages | 600 |\n| Deferred Revenue | 900 |\n| Sarah's Capital | 2,810 |\n| Retained Earnings | 960 |\n| Current Net Income | 340 |\n| Office Supplies | 310 |\n| Credit Card Balance | 200 |\n| Sarah's Drawings | -500 |\n\nUse A for assets, L for liabilities and E for equity. The sorting activity gives you a different set of accounts to practice the same rule."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "example",
              "content": "**Walk-Through: Two Accounts**\n\n**Deferred Revenue ($900):**\nDoes TechStart own it and get future value? → No (TechStart received cash but owes work)\nDoes TechStart owe something? → **Yes** — the service hasn't been delivered yet → **Liability**\n\n**Prepaid Insurance ($350):**\nDoes TechStart own it and get future value? → **Yes** — the coverage hasn't been used yet → **Asset**\n\nThese are the same two accounts as in the first example. This ledger has a different balance for Deferred Revenue."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000200001001",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000200000400",
        "phaseNumber": 4,
        "title": "Independent Practice: Sort the Accounts",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Complete the ledger\n\nClassify Office Supplies, Credit Card Balance and Sarah's Drawings. Keep the minus sign on drawings. A withdrawal reduces the owner's equity.\n\nHere is how a workbook adds the opening balances. In this example, column B contains signed balances. Column C contains category codes. SUMIF adds a balance only when its code matches.\n\n- Assets `=SUMIF(C2:C15,\"A\",B2:B15)`\n- Liabilities `=SUMIF(C2:C15,\"L\",B2:B15)`\n- Equity `=SUMIF(C2:C15,\"E\",B2:B15)`\n\nCompare total assets with total liabilities plus equity. Explain how the sign of drawings affects the result."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Verify the opening balances\n\nAssets total $8,760. Liabilities total $5,150. Equity equals $2,810 + $960 + $340 − $500 = $3,610.\n\nThe difference is $8,760 − $5,150 − $3,610 = $0. Keep these opening balances for Lesson 3.\n\nIn the activity below, sort a separate set of accounts. Use the description of each account to select its category. The amounts differ from the opening ledger."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000200001003",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000200000500",
        "phaseNumber": 5,
        "title": "Assessment: Exit Ticket",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Prove Your Classification Skills\n\nFive questions. No notes. Score at least 4 out of 5 to move on.\n\nFocus on the classification test you practiced today:\n- Asset: TechStart owns it and it has future value\n- Liability: TechStart owes it to someone else\n- Equity: The owner's stake"
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000200001002",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000200000600",
        "phaseNumber": 6,
        "title": "Closing: Gray Zones and What's Next",
        "estimatedMinutes": 5,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The \"Gray Zone\" Recap\n\nYou've classified 14 accounts today. The ones students most often get wrong:\n\n| Account | Common Mistake | Why It's Actually... |\n|---------|---------------|----------------------|\n| Prepaid Insurance | Listed as Liability (\"we paid the insurer, so we owe them\") | **Asset** — we've already paid; the future coverage belongs to us |\n| Deferred Revenue | Listed as Asset (\"we have the cash!\") | **Liability** — we owe the client their service |\n| Owner Drawings | Listed as Expense (\"Sarah spent money\") | **Reduces Equity** — it's not an operating cost; it's the owner reclaiming her stake |\n\nThe trick: don't ask \"did money move in or out?\" Ask \"who has a claim on this?\"\n\n**Reflection prompt:** In your own words, explain why Deferred Revenue is a Liability, not an Asset. What does TechStart owe, and to whom?"
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## What's Coming in Lesson 3\n\nYou can now classify accounts. Next, you'll see what happens to those classifications **when business events occur**.\n\nIn **Lesson 3**, TechStart has five new transactions — and for each one, you'll track which category goes up and which goes down, without worrying about debits or credits yet.\n\n**Before Lesson 3:** Make sure you can explain the gray zone accounts without looking at your notes. The dual-impact concept in Lesson 3 builds directly on today's classification skill."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000200001001",
        "componentKey": "notebook-organizer",
        "displayName": "Sort TechStart Month 2 Accounts",
        "description": "Select Asset, Liability or Equity for each account.",
        "props": {
          "title": "Classify TechStart's Accounts",
          "description": "Select Asset for a resource, Liability for a debt or Equity for the owner's share.",
          "items": [
            {
              "id": "cash",
              "label": "Cash",
              "amount": 3200,
              "category": "asset",
              "description": "TechStart's bank account balance",
              "icon": "cash"
            },
            {
              "id": "accounts-receivable",
              "label": "Accounts Receivable",
              "amount": 1800,
              "category": "asset",
              "description": "Money clients owe TechStart for completed work",
              "icon": "receivable"
            },
            {
              "id": "office-equipment",
              "label": "Office Equipment",
              "amount": 2500,
              "category": "asset",
              "description": "Laptops and monitors purchased for client work",
              "icon": "equipment"
            },
            {
              "id": "prepaid-insurance",
              "label": "Prepaid Insurance",
              "amount": 1200,
              "category": "asset",
              "description": "Six months of business insurance paid upfront",
              "icon": "bill"
            },
            {
              "id": "bank-loan",
              "label": "Bank Loan",
              "amount": 4000,
              "category": "liability",
              "description": "Startup loan from First National Bank",
              "icon": "bill"
            },
            {
              "id": "accounts-payable",
              "label": "Accounts Payable",
              "amount": 900,
              "category": "liability",
              "description": "Unpaid vendor invoices (software subscriptions, supplies)",
              "icon": "bill"
            },
            {
              "id": "accrued-wages",
              "label": "Accrued Wages",
              "amount": 600,
              "category": "liability",
              "description": "Wages earned by part-time staff, not yet paid",
              "icon": "bill"
            },
            {
              "id": "deferred-revenue",
              "label": "Deferred Revenue",
              "amount": 2400,
              "category": "liability",
              "description": "A client paid 3 months of retainer upfront",
              "icon": "bill"
            },
            {
              "id": "sarahs-capital",
              "label": "Sarah's Capital",
              "amount": 500,
              "category": "equity",
              "description": "Sarah's remaining owner claim after the month's changes",
              "icon": "owner"
            },
            {
              "id": "retained-earnings",
              "label": "Retained Earnings",
              "amount": 200,
              "category": "equity",
              "description": "Profits from prior months kept in the business",
              "icon": "owner"
            },
            {
              "id": "net-income",
              "label": "Current Net Income",
              "amount": 100,
              "category": "equity",
              "description": "This month's profit (Revenue minus Expenses)",
              "icon": "owner"
            }
          ],
          "showHintsByDefault": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 3000,
                "max": 9000,
                "step": 100
              },
              "liabilities": {
                "min": 1000,
                "max": 5000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, compute equity.",
            "tolerance": 1
          }
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": true
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000200001003",
        "componentKey": "notebook-organizer",
        "displayName": "Classify TechStart Month 2 Accounts Independently",
        "description": "Classify a new set of accounts on your own.",
        "props": {
          "title": "Classify TechStart's Fresh Account Set",
          "description": "Select Asset, Liability or Equity for each new account.",
          "items": [
            {
              "id": "cash",
              "label": "Cash",
              "amount": 4100,
              "category": "asset",
              "description": "TechStart's bank account balance",
              "icon": "cash"
            },
            {
              "id": "accounts-receivable",
              "label": "Accounts Receivable",
              "amount": 2200,
              "category": "asset",
              "description": "Money clients owe TechStart for completed work",
              "icon": "receivable"
            },
            {
              "id": "office-supplies",
              "label": "Office Supplies",
              "amount": 350,
              "category": "asset",
              "description": "Paper, printer ink, and other small operating supplies",
              "icon": "equipment"
            },
            {
              "id": "prepaid-insurance",
              "label": "Prepaid Insurance",
              "amount": 900,
              "category": "asset",
              "description": "Six months of business insurance paid upfront",
              "icon": "bill"
            },
            {
              "id": "security-deposit",
              "label": "Security Deposit",
              "amount": 500,
              "category": "asset",
              "description": "Rent deposit TechStart expects to recover at lease end",
              "icon": "cash"
            },
            {
              "id": "bank-loan",
              "label": "Bank Loan",
              "amount": 3500,
              "category": "liability",
              "description": "Startup loan from First National Bank",
              "icon": "bill"
            },
            {
              "id": "accounts-payable",
              "label": "Accounts Payable",
              "amount": 1100,
              "category": "liability",
              "description": "Unpaid vendor invoices (software subscriptions, supplies)",
              "icon": "bill"
            },
            {
              "id": "accrued-wages",
              "label": "Accrued Wages",
              "amount": 750,
              "category": "liability",
              "description": "Wages earned by part-time staff, not yet paid",
              "icon": "bill"
            },
            {
              "id": "deferred-consulting-revenue",
              "label": "Deferred Consulting Revenue",
              "amount": 1800,
              "category": "liability",
              "description": "A client paid TechStart upfront for future consulting work",
              "icon": "bill"
            },
            {
              "id": "sarahs-capital",
              "label": "Sarah's Capital",
              "amount": 500,
              "category": "equity",
              "description": "Sarah's remaining owner claim after the month's changes",
              "icon": "owner"
            },
            {
              "id": "retained-earnings",
              "label": "Retained Earnings",
              "amount": 250,
              "category": "equity",
              "description": "Profits from prior months kept in the business",
              "icon": "owner"
            },
            {
              "id": "current-net-income",
              "label": "Current Net Income",
              "amount": 150,
              "category": "equity",
              "description": "This month's profit (Revenue minus Expenses)",
              "icon": "owner"
            }
          ],
          "showHintsByDefault": false,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 3000,
                "max": 12000,
                "step": 100
              },
              "liabilities": {
                "min": 800,
                "max": 7000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, compute equity.",
            "tolerance": 1
          }
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000200001002",
        "componentKey": "comprehension-quiz",
        "displayName": "Exit Ticket: Classify Accounts (L2)",
        "description": "Five questions to confirm you can classify Assets, Liabilities, and Equity correctly.",
        "props": {
          "title": "Exit Ticket: Account Classification",
          "description": "Classify each account correctly. Score 4/5 to move on to Lesson 3.",
          "showExplanations": true,
          "allowRetry": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 3000,
                "max": 12000,
                "step": 100
              },
              "liabilities": {
                "min": 800,
                "max": 7000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, what is equity?",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "q1",
              "text": "TechStart paid 6 months of rent upfront ($1,800). Before any of the months pass, this payment is a:",
              "type": "multiple-choice",
              "options": [
                "Asset (Prepaid Rent)",
                "Liability (Rent Payable)",
                "Equity (Owner Expense)",
                "Expense (Rent Expense)"
              ],
              "correctAnswer": "Asset (Prepaid Rent)",
              "explanation": "The payment is already made, but the benefit (the right to use the space) hasn't been consumed yet. Future economic benefit owned by TechStart = Asset."
            },
            {
              "id": "q2",
              "text": "A client paid TechStart $2,400 upfront for three months of consulting. TechStart has yet to start the work. How do you classify its obligation to provide the service?",
              "type": "multiple-choice",
              "options": [
                "Asset — TechStart has the cash",
                "Liability — TechStart owes the client three months of work",
                "Equity — it's Sarah's profit",
                "Revenue — TechStart earned it when payment was received"
              ],
              "correctAnswer": "Liability — TechStart owes the client three months of work",
              "explanation": "Deferred Revenue is a Liability. TechStart has the cash, but it also has an obligation to deliver work. Until the work is done, TechStart \"owes\" the client."
            },
            {
              "id": "q3",
              "text": "Sarah withdrew $500 from TechStart's bank account for personal expenses. This withdrawal:",
              "type": "multiple-choice",
              "options": [
                "Is an Expense that reduces profit",
                "Increases Liabilities (TechStart owes Sarah)",
                "Reduces Equity (Owner Drawings decrease the owner's stake)",
                "Has no effect on the accounting equation"
              ],
              "correctAnswer": "Reduces Equity (Owner Drawings decrease the owner's stake)",
              "explanation": "Owner Drawings are not expenses — they're withdrawals of the owner's own equity. They reduce both Cash (Asset) and Equity simultaneously, keeping the equation balanced."
            },
            {
              "id": "q4",
              "text": "Which of these is a Liability for TechStart?",
              "type": "multiple-choice",
              "options": [
                "Accounts Receivable",
                "Office Supplies",
                "Accrued Wages (payroll earned but not yet paid)",
                "Retained Earnings"
              ],
              "correctAnswer": "Accrued Wages (payroll earned but not yet paid)",
              "explanation": "Accrued Wages are a Liability — TechStart's staff earned the wages, so TechStart owes them. AR and Supplies are Assets; Retained Earnings is Equity."
            },
            {
              "id": "q5",
              "text": "The accounting equation ALWAYS balances.",
              "type": "true-false",
              "options": [
                "True",
                "False"
              ],
              "correctAnswer": "True",
              "explanation": "Every transaction changes two or more accounts in a way that keeps Assets = Liabilities + Equity. If your Balance Sheet doesn't balance, there's a misclassification or missing entry."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000003",
      "slug": "unit-1-lesson-3",
      "title": "Apply A/L/E to Business Events",
      "unitNumber": 1,
      "orderIndex": 3,
      "description": "Trace how each of TechStart's business events shifts Assets, Liabilities, and Equity — without touching debits or credits yet.",
      "learningObjectives": [
        "Describe how a business event affects the accounting equation",
        "Identify the affected accounts and the net change in each category",
        "Verify that the equation remains balanced after a series of events"
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000300000002",
      "title": "Apply A/L/E to Business Events",
      "description": "Follow TechStart's Month 2 transactions and watch the equation stay balanced.",
      "status": "published"
    },
    "standards": [
      {
        "code": "ACC-1.4",
        "isPrimary": true
      }
    ],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000300000100",
        "phaseNumber": 1,
        "title": "Hook: TechStart's Busiest Week",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Five Events. One Equation.\n\nIt's Week 2 of TechStart's second month. Sarah Chen has had a busy seven days:\n\n1. A new client paid **$3,000** upfront for a consulting retainer\n2. Sarah bought **$1,200** in new office equipment — paid with TechStart's cash\n3. TechStart received a **$500** electricity bill (not yet paid)\n4. A long-time client paid off their **$1,500** accounts receivable balance\n5. Sarah made a **$200** payment toward the bank loan principal\n\nAt the end of the week, Sarah's bookkeeper asks: \"Did the accounting equation stay balanced after all five of these?\"\n\nSarah thinks for a moment. \"I have no idea,\" she admits.\n\n### Quick Case: The Coffee Bean Swap\nIf Sarah spends **$100** of her cash to buy **$100** worth of coffee beans, did her total Assets go **up**, **down**, or **stay the same**?\n\n*Discuss with your partner. Does the \"Equation Check\" still pass?*\n\nThat's what this lesson fixes. By the end of today, you'll be able to trace exactly how each of these five events moves money between Assets, Liabilities, and Equity — and verify that the equation never breaks."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "why-this-matters",
              "content": "Most business owners track income and expenses. Fewer understand how every transaction shifts the balance between what they own, what they owe, and what's theirs. This skill — called **transaction analysis** — is what separates someone who reads a financial report from someone who truly understands their business. You don't need debits and credits to do it. You just need the equation."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The Key Insight\n\nEach transaction changes at least two accounts. Both accounts can belong to the same category. This is called the **dual-impact** of transactions.\n\n- Pay cash for equipment → Assets rearrange (Cash ↓, Equipment ↑) — no net change\n- Borrow money from a bank → Assets ↑ AND Liabilities ↑\n- Earn revenue in cash → Assets ↑ AND Equity ↑\n- Pay an expense → Assets ↓ AND Equity ↓\n\nThe equation stays balanced because every change on one side is matched by a change somewhere else. Let's trace Sarah's five events."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000300000200",
        "phaseNumber": 2,
        "title": "Introduction: The Dual-Impact Concept",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Introduction: The Dual-Impact Principle\n\nEvery business transaction changes at least two accounts in the accounting equation — this is the dual-impact principle, and it's why **A = L + E** always stays balanced.\n\nFour patterns cover nearly every transaction you'll see: (1) one asset trades for another (rearranges A), (2) both A and L grow together (borrowing), (3) both A and L shrink together (paying off debt), (4) A and E grow together (earning revenue). The trickiest pattern: receiving an unpaid bill — L increases and E decreases, but A is unchanged. This is the **accrual principle**: expenses are recognized when incurred, not when cash is paid.\n\nToday you'll trace five of TechStart's Week-2 transactions and verify that the equation stays balanced after every single one."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## How Events Move the Equation\n\nWhen analyzing any business event, ask two questions:\n1. **What did TechStart get or give up?** (This tells you which account changes)\n2. **Where did it come from or go to?** (This tells you the other account)\n\nEvery answer maps to A, L, or E. And when you're done, both sides of **A = L + E** must still be equal.\n\n---\n\n### Event Analysis: TechStart's Five Week-2 Transactions\n\n| # | Event | What Changes | Direction | Equation Check |\n|---|-------|-------------|-----------|----------------|\n| 1 | Client pays $3,000 retainer upfront | Cash (Asset) ↑, Deferred Revenue (Liability) ↑ | +3,000 / +3,000 | ✅ Both sides ↑ equally |\n| 2 | Buy $1,200 equipment with cash | Equipment (Asset) ↑, Cash (Asset) ↓ | +1,200 / -1,200 | ✅ Assets rearrange, no net change |\n| 3 | Receive $500 electricity bill (unpaid) | Electricity Expense → reduces Equity ↓, Accounts Payable (Liability) ↑ | -500 / +500 | ✅ E ↓ balanced by L ↑ |\n| 4 | Client pays $1,500 AR balance | Cash (Asset) ↑, Accounts Receivable (Asset) ↓ | +1,500 / -1,500 | ✅ Assets rearrange |\n| 5 | Pay $200 on bank loan principal | Cash (Asset) ↓, Bank Loan (Liability) ↓ | -200 / -200 | ✅ Both sides ↓ equally |\n\n**Key observation:** The equation balanced after every single event — even though each event moved money in completely different ways."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Why Expenses Reduce Equity\n\nEvent 3 is the trickiest. When TechStart gets the electricity bill, no cash leaves yet. But the equation still changes:\n\n- Accounts Payable ↑ $500 (Liability — TechStart now owes the utility company)\n- Equity ↓ $500 (Expenses reduce the owner's stake — the cost came out of TechStart's \"worth\")\n\nThis is confusing at first because nothing seems to happen visibly. But the obligation to pay is real, and it reduces what belongs to Sarah. This is why recognizing expenses when they're *incurred* (not when they're *paid*) is a core accounting principle.\n\n**Accrual concept in plain language:** If TechStart used the electricity this month, the cost belongs to this month — even if the bill arrives next week."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000300000300",
        "phaseNumber": 3,
        "title": "Guided Practice: Trace the Five Events",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Trace the first five events\n\nStart with the Lesson 2 opening ledger. Identify both account changes for each event. Add each change to the previous balance. Check the accounting equation after each event.\n\n| Event | Accounts and balances before the event |\n|---|---|\n| 1. Receive the retainer | Cash $4,200 and Deferred Revenue $900 |\n| 2. Buy equipment | Cash $7,200 and Office Equipment $2,400 |\n| 3. Receive the electricity bill | Accounts Payable $450 and Current Net Income $340 |\n| 4. Collect the receivable | Accounts Receivable $1,500 and Cash $6,000 |\n| 5. Repay loan principal | Bank Loan $3,000 and Cash $7,500 |\n\nShow why Events 2 and 4 leave total assets unchanged."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "tip",
              "content": "**Check the totals**\n\nAfter the retainer, assets increase by $3,000. Liabilities also increase by $3,000. Equity stays the same. The difference is $11,760 − $8,150 − $3,610 = $0. A zero difference cannot detect an omitted event.\n\nFill in each blank below. Use the account changes to check your answers."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000300001002",
              "required": true
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Discussion Questions\n\nAfter you've traced all five events:\n\n1. **Which event surprised you most?** Why?\n2. **Event 4 (client pays AR):** Why doesn't this event change Equity, even though TechStart receives cash?\n3. **Event 5 (pay loan):** Why do *both* Assets and Liabilities decrease? Who \"loses\" in this transaction?\n\nWrite your answers in two to three sentences each. You'll use these in the reflection at the end of the lesson."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000300000400",
        "phaseNumber": 4,
        "title": "Independent Practice: Two More Events",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Apply It Yourself\n\nTechStart had two more events this month. Work individually to trace each one.\n\n**Event 6:** Sarah invoices a new client **$2,000** for a completed project. The client hasn't paid yet.\n\n- What account goes up? (Hint: TechStart is owed money — what kind of account is that?)\n- What else changes? (Hint: TechStart earned revenue — which category does earned revenue affect?)\n- Does the equation stay balanced?\n\n**Event 7:** TechStart pays **$600** in accrued wages that were recorded last week.\n\n- What account goes down? (Cash is leaving — which category?)\n- What else changes? (The obligation is paid off — which category tracked that obligation?)\n- Does the equation stay balanced?\n\n| Event | Accounts Affected | Change ($) | Equation Check |\n|---|---|---|---|\n| 6: Invoice client $2,000 | ? | ? | ✅ or ❌ |\n| 7: Pay $600 wages | ? | ? | ✅ or ❌ |"
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check the first five events\n\nCompare your results with the running balances. All amounts are in dollars.\n\n| Event | Assets | Liabilities | Equity |\n|---|---:|---:|---:|\n| Opening | 8,760 | 5,150 | 3,610 |\n| 1 | 11,760 | 8,150 | 3,610 |\n| 2 | 11,760 | 8,150 | 3,610 |\n| 3 | 11,760 | 8,650 | 3,110 |\n| 4 | 11,760 | 8,650 | 3,110 |\n| 5 | 11,560 | 8,450 | 3,110 |\n\nThe equipment purchase exchanges Cash for Equipment. The collection exchanges Accounts Receivable for Cash. Each exchange changes total assets by $0.\n\nUse the workbook below for events 6 and 7. Row 2 contains the balances after event 5. Start each formula with an equal sign. For example, the formula =B2+B3 adds the values in two cells. Check that the closing assets equal liabilities plus equity."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000300000500",
        "phaseNumber": 5,
        "title": "Assessment: Exit Ticket",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Show What You Know\n\nFive questions about how business events affect the accounting equation.\n\nThink through the dual-impact of each event before answering. You're not guessing — you're tracing.\n\nScore 4 out of 5 to move on to Lesson 4."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000300001001",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000300000600",
        "phaseNumber": 6,
        "title": "Closing: What Surprised You?",
        "estimatedMinutes": 5,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Review your work\n\nWhich events move value between assets? Explain why cash can fall while total assets stay constant. Use the closing ledger for the next balance sheet."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000300001002",
        "componentKey": "fill-in-the-blank",
        "displayName": "Guided Practice: Event Effects Check (L3)",
        "description": "Complete key statements about how each event changes Assets, Liabilities, and Equity.",
        "props": {
          "title": "Guided Practice: Trace Event Effects",
          "description": "Fill in each blank to verify the dual-impact pattern before the exit ticket.",
          "showExplanations": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 6000,
                "max": 15000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 9000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "If assets are {{assets}} and liabilities are {{liabilities}}, compute equity.",
            "tolerance": 1
          },
          "sentences": [
            {
              "id": "gp-1",
              "text": "When TechStart receives an unpaid utility bill, Accounts Payable increases and {blank} decreases.",
              "answer": "Equity",
              "alternativeAnswers": [
                "equity",
                "owner equity"
              ],
              "hint": "Think about which side absorbs expenses.",
              "explanation": "An unpaid expense raises a liability and reduces equity at the same time."
            },
            {
              "id": "gp-2",
              "text": "When a client pays an old Accounts Receivable balance, {blank} increases and Accounts Receivable decreases.",
              "answer": "Cash",
              "alternativeAnswers": [
                "cash"
              ],
              "hint": "The customer is paying now.",
              "explanation": "This event swaps one asset for another, so total assets stay the same."
            },
            {
              "id": "gp-3",
              "text": "Paying bank loan principal decreases Cash and {blank}.",
              "answer": "Bank Loan",
              "alternativeAnswers": [
                "bank loan",
                "liabilities",
                "liability"
              ],
              "hint": "A debt account is being reduced.",
              "explanation": "Principal payments reduce both an asset and a liability."
            },
            {
              "id": "gp-4",
              "text": "Buying equipment with cash keeps total Assets {blank} because one asset rises while another falls.",
              "answer": "unchanged",
              "alternativeAnswers": [
                "the same",
                "constant",
                "equal"
              ],
              "hint": "No net gain or loss in assets.",
              "explanation": "This is an asset rearrangement event."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": false,
          "passingScore": 70,
          "partialCredit": true
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000300001001",
        "componentKey": "comprehension-quiz",
        "displayName": "Exit Ticket: Event Effects on A/L/E (L3)",
        "description": "Five questions tracing how business events affect Assets, Liabilities, and Equity.",
        "props": {
          "title": "Exit Ticket: How Events Change A = L + E",
          "description": "Trace the dual-impact of each event. Score 4/5 to unlock Lesson 4.",
          "showExplanations": true,
          "allowRetry": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 5000,
                "max": 15000,
                "step": 100
              },
              "liabilities": {
                "min": 1200,
                "max": 9000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "TechStart has assets {{assets}} and liabilities {{liabilities}}. Determine equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "q1",
              "text": "TechStart receives $3,000 cash from a client for work to be done next month. Which accounts change?",
              "type": "multiple-choice",
              "options": [
                "Cash (Asset) ↑ and Revenue (Equity) ↑",
                "Cash (Asset) ↑ and Deferred Revenue (Liability) ↑",
                "Accounts Receivable (Asset) ↑ and Revenue (Equity) ↑",
                "Cash (Asset) ↑ and Equity ↑ directly"
              ],
              "correctAnswer": "Cash (Asset) ↑ and Deferred Revenue (Liability) ↑",
              "explanation": "Cash increases because TechStart received money. But the work isn't done yet, so it's not earned revenue — it's a Liability (Deferred Revenue). TechStart owes the client the service."
            },
            {
              "id": "q2",
              "text": "TechStart pays $1,200 cash for new office equipment. How does this affect the equation?",
              "type": "multiple-choice",
              "options": [
                "Total Assets decrease by $1,200",
                "Assets rearrange: Cash ↓ $1,200, Equipment ↑ $1,200 — no net change",
                "Equity decreases by $1,200 (it's an expense)",
                "Liabilities increase by $1,200 (TechStart used credit)"
              ],
              "correctAnswer": "Assets rearrange: Cash ↓ $1,200, Equipment ↑ $1,200 — no net change",
              "explanation": "Paying cash for equipment swaps one Asset for another. Cash goes down; Equipment goes up. Total Assets stay the same, and the equation stays balanced."
            },
            {
              "id": "q3",
              "text": "TechStart receives a $500 electricity bill but hasn't paid it yet. What happens?",
              "type": "multiple-choice",
              "options": [
                "Nothing changes until TechStart actually pays",
                "Cash (Asset) decreases by $500",
                "Accounts Payable (Liability) ↑ $500 and Equity ↓ $500 (expense incurred)",
                "Equity increases by $500 (TechStart saved cash)"
              ],
              "correctAnswer": "Accounts Payable (Liability) ↑ $500 and Equity ↓ $500 (expense incurred)",
              "explanation": "Under accrual accounting, expenses are recorded when incurred — not when paid. The bill creates an obligation (Liability ↑) and reduces TechStart's net worth (Equity ↓ via expense)."
            },
            {
              "id": "q4",
              "text": "A client pays off their $1,500 Accounts Receivable balance. How does this affect Equity?",
              "type": "multiple-choice",
              "options": [
                "Equity increases by $1,500 (TechStart received cash)",
                "Equity decreases by $1,500 (AR is removed)",
                "Equity is unchanged — this just swaps two Assets",
                "Equity increases by $3,000 (double-entry effect)"
              ],
              "correctAnswer": "Equity is unchanged — this just swaps two Assets",
              "explanation": "Collecting on an AR balance swaps Accounts Receivable (Asset ↓) for Cash (Asset ↑). The revenue was already recognized when the work was done. This collection event only affects Assets."
            },
            {
              "id": "q5",
              "text": "TechStart invoices a client $2,000 for completed work (client will pay next week). The accounting equation effect is:",
              "type": "multiple-choice",
              "options": [
                "No effect — TechStart hasn't received cash yet",
                "Accounts Receivable (Asset) ↑ $2,000 and Revenue (Equity) ↑ $2,000",
                "Cash (Asset) ↑ $2,000 and Revenue (Equity) ↑ $2,000",
                "Accounts Receivable (Asset) ↑ $2,000 and Liability ↑ $2,000"
              ],
              "correctAnswer": "Accounts Receivable (Asset) ↑ $2,000 and Revenue (Equity) ↑ $2,000",
              "explanation": "Under accrual accounting, revenue is earned when work is completed — not when cash is received. TechStart has a right to collect (AR = Asset ↑) and has earned the revenue (Equity ↑)."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000004",
      "slug": "unit-1-lesson-4",
      "title": "Build the Balance Sheet",
      "unitNumber": 1,
      "orderIndex": 4,
      "description": "Assemble TechStart's first formal Balance Sheet by mapping classified accounts into labeled sections with subtotals — turning raw data into a document investors can actually read.",
      "learningObjectives": [
        "Identify the three main sections of a Balance Sheet",
        "Organize accounts into Current and Non-Current subsections",
        "Calculate section subtotals and verify the Balance Sheet equation"
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000400000002",
      "title": "Build the Balance Sheet",
      "description": "Map TechStart's accounts into a structured Balance Sheet and verify it balances.",
      "status": "published"
    },
    "standards": [
      {
        "code": "ACC-1.3",
        "isPrimary": true
      }
    ],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000400000100",
        "phaseNumber": 1,
        "title": "Hook: The Document That Opens Doors",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Sarah's First Investor Meeting\n\nThree months after launching TechStart, Sarah received an email that made her hands shake a little:\n\n> *\"Hi Sarah — loved your pitch last week. Before we discuss terms, can you send over TechStart's current Balance Sheet?\"*\n\nIt was from a potential angel investor. A real one.\n\nSarah had the data — three weeks of careful account tracking, all classified, all balanced. But she had never organized it into an actual Balance Sheet. She had numbers. She didn't have a *document*.\n\nThis lesson is about turning numbers into a document. A Balance Sheet is not just a list of accounts — it's a structured statement with labeled sections, subtotals, and a clear story: here's what TechStart owns, here's what it owes, and here's what belongs to Sarah.\n\nBy the end of today, you'll build TechStart's first real Balance Sheet from the accounts you've been tracking."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Compare two reports\n\nA transaction list shows events during a period. A balance sheet shows balances on one date. Which report tells an investor how much cash the company holds today?"
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "why-this-matters",
              "content": "A Balance Sheet is one of three financial statements every lender, investor, and regulator asks for. It shows the financial position of a business at a specific point in time. Knowing how to read one — and build one — is a skill that applies to every business, every industry, and every career that touches money. This is not a classroom exercise. This is a real skill."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## What a Balance Sheet Looks Like\n\nHere's TechStart's Balance Sheet skeleton — before the numbers go in:\n\n```\nTechStart Solutions\nBalance Sheet\nAs of [Date]\n\nASSETS\n  Current Assets\n    Cash                        $___\n    Accounts Receivable         $___\n    Office Supplies             $___\n    Prepaid Insurance           $___\n    Total Current Assets        $___\n\n  Non-Current Assets\n    Office Equipment            $___\n    Total Non-Current Assets    $___\n\n  TOTAL ASSETS                  $===\n\nLIABILITIES\n  Current Liabilities\n    Accounts Payable            $___\n    Accrued Wages               $___\n    Deferred Revenue            $___\n    Total Current Liabilities   $___\n\n  Non-Current Liabilities\n    Bank Loan                   $___\n    Total Non-Current Liab.     $___\n\n  TOTAL LIABILITIES             $===\n\nEQUITY\n  Sarah's Capital               $___\n  Retained Earnings             $___\n  Current Net Income            $___\n  TOTAL EQUITY                  $===\n\nTOTAL LIABILITIES + EQUITY      $===\n```\n\nNotice: Total Assets = Total Liabilities + Equity. The equation that's been governing everything now appears as the final check on a formal document."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000400000200",
        "phaseNumber": 2,
        "title": "Introduction: Sections, Subtotals, and Structure",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## The Three Sections of a Balance Sheet\n\nUse these three sections in this order. A double underline marks a final total.\n\n### Section 1: Assets (What TechStart Owns)\n\nGroup the assets by when the business expects to collect or use them.\n\n**Current Assets** — Cash and resources the business expects to collect or use within one year or the operating cycle, whichever is longer\n- Cash ← most liquid; always listed first\n- Accounts Receivable ← expected to be collected within 30–90 days\n- Office Supplies ← will be used up this year\n- Prepaid Insurance ← the unused coverage will expire this year\n\n**Non-Current Assets** — Long-lived resources, not expected to convert to cash within a year\n- Office Equipment ← TechStart expects to use these laptops for 3–5 years\n\n*Rule of thumb: List Current Assets from most liquid to least liquid.*\n\n---\n\n### Section 2: Liabilities (What TechStart Owes)\n\nLike Assets, Liabilities split into Current and Non-Current:\n\n**Current Liabilities** — Due within one year\n- Accounts Payable ← typically due within 30 days\n- Accrued Wages ← due on next payday\n- Deferred Revenue ← service owed to client within the contract period\n\n**Non-Current Liabilities** — Due beyond one year\n- Bank Loan ← principal due in full in 3 years\n\n---\n\n### Section 3: Equity (Sarah's Stake)\n\nEquity doesn't split into \"current\" and \"non-current.\" It shows:\n- Owner's original contributions (Sarah's Capital)\n- Accumulated profits left in the business (Retained Earnings)\n- Current period profit (Net Income) — before closing to Retained Earnings"
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Read the closing balances\n\nAfter seven events, TechStart has $12,960 in assets and $7,850 in liabilities. The owner's equity is $5,110.\n\n**Check in dollars**\n\n12,960 = 7,850 + 5,110\n\nA positive equity balance means that assets exceed liabilities. To assess the next loan payment, compare the cash available with the amount due.\n\n## Worked example\n\nCash and receivables contribute $6,700 + $2,000 = $8,700 to current assets. Add supplies of $310 and prepaid insurance of $350. Current assets total $9,360. Add equipment of $3,600 to get $12,960 in assets.\n\nUse the code CA for each current asset. In B17, `=SUMIF($C$2:$C$15,C17,$B$2:$B$15)` checks the codes in C2:C15. It adds balances in B2:B15 when the code matches C17. The dollar signs keep the ranges fixed when you copy the formula. The reference C17 changes to C18 on the next row."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000400000300",
        "phaseNumber": 3,
        "title": "Guided Practice: Map Accounts to Sections",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Classify the closing accounts\n\nUse the closing balances from Lesson 3. Classify each asset and liability as current or noncurrent. The bank loan has no principal due in the next 12 months. All other obligations are due within 12 months.\n\n| Account | Balance | Category | Section |\n|---|---:|---|---|\n| Cash | $6,700 | A | Current assets |\n| Accounts Receivable | $2,000 | A | ? |\n| Office Supplies | $310 | A | ? |\n| Prepaid Insurance | $350 | A | ? |\n| Office Equipment | $3,600 | A | ? |\n| Accounts Payable | $950 | L | ? |\n| Accrued Wages | $0 | L | ? |\n| Deferred Revenue | $3,900 | L | ? |\n| Credit Card Balance | $200 | L | ? |\n| Bank Loan | $2,800 | L | ? |\n| Sarah's Capital | $2,810 | E | Equity |\n| Retained Earnings | $960 | E | ? |\n| Current Net Income | $1,840 | E | ? |\n| Sarah's Drawings | -$500 | E | ? |\n\nCalculate each section subtotal. Verify that assets equal liabilities plus equity."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "example",
              "content": "**Classify two accounts**\n\nTechStart expects to collect the $2,000 receivable within 60 days. Include it in current assets. The $2,800 loan principal is due after 12 months. Include it in noncurrent liabilities. If a payment were due within 12 months, that portion would be current."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Complete the closing balance sheet\n\nUse the workbook below. Complete the section codes in C2:C15. Use the formula in B17 as a model for B18:B21. Keep drawings negative. Compare B22 and B24. Check B25 for a zero difference. A zero difference alone cannot show that each code is correct."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000400001001",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000400000400",
        "phaseNumber": 4,
        "title": "Independent Practice: Draft TechStart's Balance Sheet",
        "estimatedMinutes": 25,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Prepare an independent balance sheet\n\nUse this separate case. The balances differ from the seven-event close. Read the loan term before you classify the accounts. Calculate the five section totals. Check both sides of the equation. Explain your cash test in the workbook. Submit your work for teacher review."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000400001003",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000400000500",
        "phaseNumber": 5,
        "title": "Assessment: Balance Sheet Structure Quiz",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Prove You Know the Structure\n\nFive questions about Balance Sheet organization and interpretation.\n\nYou should be able to answer these without looking at your notes — the structure you built today should be clear in your memory.\n\nScore 4 out of 5 to move on to Lesson 5."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000400001002",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000400000600",
        "phaseNumber": 6,
        "title": "Closing: What Makes a Balance Sheet Readable?",
        "estimatedMinutes": 5,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Design Matters as Much as Data\n\nYou could list all 11 accounts in a single column with no labels or subtotals. Technically, the data would be there. But nobody would trust it.\n\nA readable Balance Sheet has three qualities:\n\n**1. Clear section labels and hierarchy**\nInvestors skim before they read. Bold headers and indented accounts tell them where to look without making them search.\n\n**2. Subtotals at every level**\n\"Total Current Assets\" is not just a number — it's a signal. Compare current assets with current liabilities. Check when cash will be available and when each payment is due.\n\n**3. The equation visible at a glance**\nPutting TOTAL ASSETS and TOTAL LIABILITIES + EQUITY on adjacent lines (with a double underline) makes the verification check obvious. If the totals match, the equation balances. A missing transaction can still leave both totals equal.\n\n**Reflection prompt:** Look at the Balance Sheet you built today. In two sentences, describe one thing that makes it easy to read and one thing you'd improve if you were presenting it to an investor."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Prepare for Lesson 5\n\nA balanced statement can contain mistakes. In Lesson 5, you will compare ledger entries with source records and identify errors that the balance check misses."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000400001001",
        "componentKey": "spreadsheet",
        "displayName": "TechStart Mini Balance Sheet Guided Build",
        "description": "Walk through TechStart's Balance Sheet using the shared guided scaffold and class prompts.",
        "props": guidedBalance,
        "gradingConfig": {
          "autoGrade": false,
          "passingScore": 60,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000400001003",
        "componentKey": "spreadsheet-evaluator",
        "displayName": "TechStart Mini Balance Sheet Independent Draft",
        "description": "Classify a new set of accounts. Reconcile both sides. Explain a change to Cash.",
        "props": independentBalance,
        "gradingConfig": {
          "autoGrade": false,
          "passingScore": 60,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000400001002",
        "componentKey": "comprehension-quiz",
        "displayName": "Exit Ticket: Balance Sheet Structure (L4)",
        "description": "Five questions about Balance Sheet organization, sections, and interpretation.",
        "props": {
          "title": "Exit Ticket: Balance Sheet Structure",
          "description": "Answer each question about the Balance Sheet structure. Score 4/5 to unlock Lesson 5.",
          "showExplanations": true,
          "allowRetry": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 10000,
                "max": 22000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 12000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, compute equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "q1",
              "text": "On a Balance Sheet, assets are listed in order from:",
              "type": "multiple-choice",
              "options": [
                "Largest to smallest dollar amount",
                "Most liquid to least liquid",
                "Oldest to newest acquisition",
                "Alphabetical order"
              ],
              "correctAnswer": "Most liquid to least liquid",
              "explanation": "Assets are listed from most liquid (Cash — available immediately) to least liquid (long-term equipment). This ordering helps readers quickly assess the business's short-term financial health."
            },
            {
              "id": "q2",
              "text": "Deferred Revenue for services due within six months appears under:",
              "type": "multiple-choice",
              "options": [
                "Current Assets",
                "Non-Current Assets",
                "Current Liabilities",
                "Equity"
              ],
              "correctAnswer": "Current Liabilities",
              "explanation": "Deferred Revenue is a Liability — TechStart owes the client future services. It's Current because the obligation will typically be fulfilled within a year."
            },
            {
              "id": "q3",
              "text": "TechStart's Balance Sheet shows Total Assets of $12,260 and Total Liabilities of $6,250. What is Total Equity?",
              "type": "multiple-choice",
              "options": [
                "$18,510",
                "$6,010",
                "$6,250",
                "$12,260"
              ],
              "correctAnswer": "$6,010",
              "explanation": "Using A = L + E: $12,260 = $6,250 + E, so E = $12,260 - $6,250 = $6,010. Equity is always the residual — what's left after subtracting Liabilities from Assets."
            },
            {
              "id": "q4",
              "text": "A bank loan with principal due in full in three years appears under:",
              "type": "multiple-choice",
              "options": [
                "Current Liabilities — it's a liability",
                "Non-Current Liabilities — it's not due within one year",
                "Current Assets — TechStart received cash from it",
                "Equity — the bank is a partner in the business"
              ],
              "correctAnswer": "Non-Current Liabilities — it's not due within one year",
              "explanation": "Long-term debt (due more than one year from now) is Non-Current. The portion due within the next year would be Current, but the remainder stays in Non-Current Liabilities."
            },
            {
              "id": "q5",
              "text": "The \"double underline\" used for grand totals on a Balance Sheet means:",
              "type": "multiple-choice",
              "options": [
                "The number is approximate",
                "This is a final, verified total — no more additions below it",
                "The number is negative",
                "This row should be ignored in calculations"
              ],
              "correctAnswer": "This is a final, verified total — no more additions below it",
              "explanation": "In accounting, a single underline means \"subtotal\" and a double underline means \"final total\" — nothing else will be added below. It's a formatting convention that signals the calculation is complete."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000005",
      "slug": "unit-1-lesson-5",
      "title": "Detect and Fix Ledger Errors",
      "unitNumber": 1,
      "orderIndex": 5,
      "description": "Find ledger errors. Use highlighted cells and source records to verify your corrections.",
      "learningObjectives": [
        "Identify misclassified accounts in a ledger",
        "Recognize the impact of missing entries on the accounting equation",
        "Use highlighted cells and source records to check suspect balances"
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000500000002",
      "title": "Detect and Fix Ledger Errors",
      "description": "Find ledger errors. Use highlighted cells and source records to verify your corrections.",
      "status": "published"
    },
    "standards": [
      {
        "code": "ACC-1.5",
        "isPrimary": true
      }
    ],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000500000100",
        "phaseNumber": 1,
        "title": "Hook: The Investor Found Three Errors",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check the investor report\n\nSarah receives a draft ledger for a separate case. An investor asks about three items.\n\n1. The ledger lists Office Supplies as a liability.\n2. A payroll record shows unpaid wages of $600. The ledger has no wage entry.\n3. The ledger shows retained earnings of −$180. The prior closing statement shows $960.\n\nWhich errors can you find by comparing totals? Which errors require source records?"
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "why-this-matters",
              "content": "A Balance Sheet with errors isn't just incorrect — it's untrustworthy. Banks use it to set loan terms. Investors use it to value the business. Even a single misclassified account can make a healthy business look like a struggling one, or hide a real problem. Learning to find and fix errors before they leave your desk is one of the highest-value skills in accounting."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## What can a balance check miss?\n\nA category error can change the two sides of the equation. A swap within one category can leave the totals unchanged. A transaction can also be missing from both sides. Compare the ledger with the source records even if the totals agree."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000500000200",
        "phaseNumber": 2,
        "title": "Introduction: How to Spot and Flag Errors",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Inspect three types of error\n\n- **Classification.** Office Supplies is an asset. Moving its positive balance from assets to liabilities decreases assets and increases liabilities.\n- **Missing entry.** Recording only one side of a transaction can break the equation. Omitting both sides can leave the totals equal. Check source documents for missing events.\n- **Sign.** Negative retained earnings can reflect losses. Compare the amount with the prior closing statement before you change it."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check highlighted cells\n\nThe workbook highlights a required blank category in amber. A missing code can exclude a balance from a subtotal. Choose A for assets, L for liabilities or E for equity. Use the source records to check values and codes. Accumulated Depreciation is a contra-asset. Its negative balance reduces the value of equipment on the balance sheet.\n\n**Check a negative asset balance**\n\nUse column B for the amount and column C for the code. In `=IF(AND(C2=\"A\",B2<0),1,0)`, AND checks both conditions. IF returns 1 for a negative asset and 0 otherwise. A result of 1 means you must check the account before you change the entry."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000500000300",
        "phaseNumber": 3,
        "title": "Guided Practice: Check Three Types of Error",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check the draft ledger\n\nThe payroll record shows $600 in unpaid wages. The draft omits both the expense and the liability. The prior closing statement confirms retained earnings of $960.\n\n| Account | Balance | Category |\n|---|---:|---|\n| Cash | $3,800 | A |\n| Accounts Receivable | $2,000 | A |\n| Office Supplies | $310 | L |\n| Prepaid Insurance | $350 | A |\n| Office Equipment | $3,600 | A |\n| Accounts Payable | $450 | L |\n| Accrued Wages | | |\n| Deferred Revenue | $3,000 | L |\n| Bank Loan | $2,800 | L |\n| Sarah's Capital | $2,310 | E |\n| Retained Earnings | -$180 | E |\n| Current Net Income | $540 | E |\n\nFind the blank category, the incorrect category and the balance that conflicts with the prior closing statement. Use the payroll record to identify both missing effects."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "example",
              "content": "**Review the corrections**\n\nClassify Office Supplies as an asset. Restore Retained Earnings to $960 from the prior closing statement. Record Accrued Wages of $600 as a liability. The wage expense reduces Current Net Income from $540 to −$60.\n\nCheck the result. Assets total $10,060. Liabilities total $6,850. Equity totals $3,210."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000500001001",
              "required": true
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Discuss the errors\n\nWhich mistake changes the total? Which error can leave the equation balanced?"
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000500000400",
        "phaseNumber": 4,
        "title": "Independent Practice: Fix the Full Dataset",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Correct the Month 3 ledger\n\nThe supplier statement confirms Accounts Payable of $380. Compare the table with the source records and the account descriptions.\n\n| Account | Balance | Category |\n|---------|---------|----------|\n| Cash | $5,100 | A |\n| Accounts Receivable | $1,800 | A |\n| Office Supplies | $220 | *(blank)* |\n| Prepaid Rent | $600 | L |\n| Office Equipment | $3,600 | A |\n| Accumulated Depreciation | -$300 | A |\n| Accounts Payable | $830 | L |\n| Accrued Wages | $750 | L |\n| Deferred Revenue | $1,500 | L |\n| Bank Loan | $2,600 | L |\n| Sarah's Capital | $3,730 | E |\n| Retained Earnings | $1,140 | E |\n| Current Net Income | $920 | E |\n\nUse the workbook below. Correct the required category codes. Enter the amount from the supplier statement. Use formulas to total each category and check the difference. Explain the sign of Accumulated Depreciation.\n\nSelect **Submit for review**. Your teacher reviews the formulas and explanation."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000500000500",
        "phaseNumber": 5,
        "title": "Assessment: Error Detection Quiz",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check for ledger errors\n\nUse the source facts in each question. Answer five questions. Score at least four correct."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000500001002",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000500000600",
        "phaseNumber": 6,
        "title": "Closing: What Errors Did You Catch Today?",
        "estimatedMinutes": 5,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Review the evidence\n\nExplain why Prepaid Rent is an asset. Compare the sign of Accumulated Depreciation with its effect on the equipment balance. Explain how a transaction can be missing even when the ledger balances. Name one source document that could reveal it."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Prepare for Lesson 6\n\nKeep your corrected Month 3 ledger. In Lesson 6 you will restrict entries to valid category codes. A valid code can still be the wrong category for an account."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000500001001",
        "componentKey": "comprehension-quiz",
        "displayName": "Error Identification: TechStart Ledger Errors",
        "description": "Identify the error type and correct classification for each flagged account.",
        "props": {
          "title": "Identify and Fix the Errors",
          "description": "For each error Sarah's investor flagged, identify the error type and the correct fix.",
          "showExplanations": true,
          "allowRetry": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 18000,
                "step": 100
              },
              "liabilities": {
                "min": 3000,
                "max": 10000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, determine equity before error correction.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "q1",
              "text": "Office Supplies ($310) is listed under Category 'L' (Liabilities). What is the error type and correct fix?",
              "type": "multiple-choice",
              "options": [
                "Missing Entry — add the Office Supplies row to Assets",
                "Negative Balance — flip the sign to make it positive",
                "Misclassification — move Office Supplies to Category A (Assets)",
                "No error — Office Supplies can be a Liability if purchased on credit"
              ],
              "correctAnswer": "Misclassification — move Office Supplies to Category A (Assets)",
              "explanation": "Office Supplies is something TechStart owns and uses — future economic benefit. That makes it an Asset. The dollar amount is correct; only the category is wrong. This is a classic misclassification error."
            },
            {
              "id": "q2",
              "text": "The prior statement shows retained earnings of $960. The draft shows −$180. What should you do?",
              "type": "multiple-choice",
              "options": [
                "TechStart lost money this period, so -$180 is correct",
                "Trace the difference to the prior statement and correct the opening balance",
                "Retained Earnings is always negative for new businesses",
                "The bank loan payment reduced Equity"
              ],
              "correctAnswer": "Trace the difference to the prior statement and correct the opening balance",
              "explanation": "The prior statement supports $960. A negative value alone does not establish an error."
            },
            {
              "id": "q3",
              "text": "Accrued Wages ($600) is missing from the ledger entirely. Which accounts need to be added to fix this?",
              "type": "multiple-choice",
              "options": [
                "Only Accrued Wages (Liability) +$600",
                "Accrued Wages (Liability) +$600 AND a Wage Expense that reduces Equity -$600",
                "Cash (Asset) -$600 AND Accrued Wages (Liability) +$600",
                "Retained Earnings (Equity) +$600 AND Accrued Wages (Liability) +$600"
              ],
              "correctAnswer": "Accrued Wages (Liability) +$600 AND a Wage Expense that reduces Equity -$600",
              "explanation": "The dual-impact principle requires two changes. Adding Accrued Wages creates a Liability (+$600). But TechStart also incurred the expense of employing those workers, which reduces Equity (-$600 through Wage Expense). Both sides of the equation must be updated."
            },
            {
              "id": "q4",
              "text": "After fixing all three errors, what should the equation-check cell show?",
              "type": "multiple-choice",
              "options": [
                "$0",
                "$1,450",
                "-$180",
                "$600"
              ],
              "correctAnswer": "$0",
              "explanation": "After correcting all misclassifications, adding missing entries, and fixing negative balances, the equation-check cell (Total Assets - (Total Liabilities + Equity)) must equal $0. Any other value indicates there's still an error to find."
            },
            {
              "id": "q5",
              "text": "A required Category cell is amber. What must you do?",
              "type": "multiple-choice",
              "options": [
                "Choose the account's category code.",
                "Change the balance to zero.",
                "Change the account name.",
                "Enter the same code as the previous row."
              ],
              "correctAnswer": "Choose the account's category code.",
              "explanation": "The amber mark shows that a required category is blank. Identify the account and choose A, L or E."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000500001002",
        "componentKey": "comprehension-quiz",
        "displayName": "Exit Ticket: Error Detection and Correction (L5)",
        "description": "Five questions on identifying error types and applying corrections to a ledger.",
        "props": {
          "title": "Exit Ticket: Detect and Fix Ledger Errors",
          "description": "Identify error types and choose a correction. Score at least four correct.",
          "showExplanations": true,
          "allowRetry": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 18000,
                "step": 100
              },
              "liabilities": {
                "min": 3000,
                "max": 10000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "TechStart assets are {{assets}} and liabilities are {{liabilities}}. Compute equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "q1",
              "text": "A student's ledger shows Prepaid Rent ($1,200) under Liabilities. What type of error is this?",
              "type": "multiple-choice",
              "options": [
                "Missing Entry",
                "Negative Balance Error",
                "Misclassification",
                "Rounding Error"
              ],
              "correctAnswer": "Misclassification",
              "explanation": "Prepaid Rent is an Asset — TechStart paid cash for future use of a space. The benefit hasn't been consumed yet, making it a current asset. Placing it under Liabilities is a misclassification: the balance is correct, but the category is wrong."
            },
            {
              "id": "q2",
              "text": "TechStart's Cash balance shows -$350. What should you do first?",
              "type": "multiple-choice",
              "options": [
                "Accept it — negative cash means TechStart is overdrawn",
                "Delete the row — negative assets should not exist",
                "Investigate upstream entries for a sign error or missing offsetting transaction",
                "Add $350 to Cash manually to restore the positive balance"
              ],
              "correctAnswer": "Investigate upstream entries for a sign error or missing offsetting transaction",
              "explanation": "Check the source records. A duplicate payment, a missing receipt or a deposit recorded as a credit to Cash can reduce the balance. A deposit increases Cash with a debit."
            },
            {
              "id": "q3",
              "text": "A $600 loan increased Cash. The ledger shows assets of $12,500 and liabilities plus equity of $11,900. The loan liability is missing. Which error explains the gap?",
              "type": "multiple-choice",
              "options": [
                "TechStart has $600 of hidden profit",
                "A missing entry — one side of a dual-impact transaction was not recorded",
                "An Asset account was misclassified as Equity",
                "The investor made an arithmetic error"
              ],
              "correctAnswer": "A missing entry — one side of a dual-impact transaction was not recorded",
              "explanation": "Only the cash side of the loan appears. Record the $600 liability and check the totals again."
            },
            {
              "id": "q4",
              "text": "Which formula returns 1 for a negative asset balance and 0 for any other balance?",
              "type": "multiple-choice",
              "options": [
                "=IF($B2<0,1,0)",
                "=IF(AND($C2=\"A\",$B2<0),1,0)",
                "=IF($C2=\"A\",1,0)",
                "=IF($B2>=0,1,0)"
              ],
              "correctAnswer": "=IF(AND($C2=\"A\",$B2<0),1,0)",
              "explanation": "AND tests the asset code and the negative sign. IF returns 1 when both tests pass. Review a flagged account. Accumulated Depreciation can have a negative balance."
            },
            {
              "id": "q5",
              "text": "The workbook highlights a Category cell in amber. What does the highlight show?",
              "type": "multiple-choice",
              "options": [
                "The balance is negative.",
                "A required category is blank.",
                "The account has the wrong amount.",
                "The account has an invalid formula."
              ],
              "correctAnswer": "A required category is blank.",
              "explanation": "Choose a category for the highlighted account. Check the source record to verify the choice."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000006",
      "slug": "unit-1-lesson-6",
      "title": "Data Validation and Integrity",
      "unitNumber": 1,
      "orderIndex": 6,
      "description": "Use the category list and a formula to check ledger entries.",
      "learningObjectives": [
        "Explain why a valid entry can still be inaccurate",
        "Choose a category from the workbook list",
        "Use a formula to check the sign of a balance"
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000600000002",
      "title": "Data Validation and Integrity",
      "description": "Use the category list and a formula to check ledger entries.",
      "status": "published"
    },
    "standards": [
      {
        "code": "ACC-1.6",
        "isPrimary": true
      }
    ],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000600000100",
        "phaseNumber": 1,
        "title": "Hook: What Makes an Entry Valid?",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check entries before you use them\n\nA ledger contains a blank balance and an invalid category. How could each error affect the totals?"
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000600000200",
        "phaseNumber": 2,
        "title": "Introduction to validation rules",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Prevent invalid entries\n\nA category list limits entries to A, L and E. A required field needs a value. A balance rule checks the number and its sign. Check the account name before applying a sign exception.\n\nA valid entry can still be inaccurate. Compare each amount with the source record."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Use the workbook controls\n\nChoose A, L or E for each required category. The workbook highlights blank categories in amber. Before you submit, fill each required blank. Compare each amount with its source record. Use a formula to report the sign test as 1 or 0."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000600000300",
        "phaseNumber": 3,
        "title": "Guided Practice: Check the Month 3 Ledger",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Review the corrected Month 3 ledger\n\nCheck each code in the Category column. Compare each amount with the corrected source ledger from Lesson 5.\n\n| Account | Balance | Category |\n|---------|---------|----------|\n| Cash | $5,100 | A |\n| Accounts Receivable | $1,800 | A |\n| Office Supplies | $220 | A |\n| Prepaid Rent | $600 | A |\n| Office Equipment | $3,600 | A |\n| Accumulated Depreciation | -$300 | A |\n| Accounts Payable | $380 | L |\n| Accrued Wages | $750 | L |\n| Deferred Revenue | $1,500 | L |\n| Bank Loan | $2,600 | L |\n| Sarah's Capital | $3,730 | E |\n| Retained Earnings | $1,140 | E |\n| Current Net Income | $920 | E |\n\nAccumulated Depreciation reduces the reported value of Office Equipment. That is why its balance is negative. It is a contra-asset."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "tip",
              "content": "**Read a balance check**\n\nThis example uses row 2. COUNT returns 1 when B2 contains a number. AND and OR check the sign and the account. IF returns 1 if the balance passes the check and 0 otherwise.\n\n`=IF(AND(COUNT($B2)=1,OR($B2>=0,AND($C2=\"A\",$A2=\"Accumulated Depreciation\"))),1,0)`\n\nA blank balance, text or negative Cash gives 0. Negative Accumulated Depreciation in category A gives 1. If you copy this formula, the row number changes."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000600001001",
              "required": true
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Predict the result\n\nExplain what the workbook shows for a blank category. Use the example formula to compare negative Cash with negative Accumulated Depreciation."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000600000400",
        "phaseNumber": 4,
        "title": "Independent Practice: Clean Dataset, Pass Validation",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Correct a separate case\n\nThe equipment invoice confirms $1,930. The supplier statement confirms a payable of $200. Use both records to correct the ledger.\n\n| Account | Balance | Category |\n|---------|---------|----------|\n| Cash | $4,200 | Asset |\n| Office Equipment | | A |\n| Accounts Receivable | $1,500 | a |\n| Office Supplies | $300 | A |\n| Prepaid Insurance | $400 | asset |\n| Bank Loan | $2,500 | Liability |\n| Accounts Payable | -$200 | L |\n| Deferred Revenue | $800 | L |\n| Sarah's Capital | $3,730 | E |\n| Current Net Income | $1,100 | EQUITY |\n\nChoose a code for each highlighted category. Enter the two verified amounts. In B15, enter `=IF(B8>0,1,0)` without a leading space. In this case, 1 means the payable is positive and 0 means it is zero or negative. In B16, explain how the same test treats Accumulated Depreciation.\n\nSelect **Submit for review**. Your teacher reviews the formulas and explanation."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000600000500",
        "phaseNumber": 5,
        "title": "Assessment: Data Validation Quiz",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check your understanding\n\nDecide which control prevents each error. Explain why a check on the total can miss a bad entry."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000600001002",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000600000600",
        "phaseNumber": 6,
        "title": "Closing: How Did Validation Change Your Confidence?",
        "estimatedMinutes": 5,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Compare two checks\n\nWhich errors can you prevent with a list? Which errors require a source document? Prepare to use your clean ledger for a balance snapshot."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000600001001",
        "componentKey": "fill-in-the-blank",
        "displayName": "Validation Rule Logic — Complete the Statements",
        "description": "Fill in the missing terms to complete statements about data validation rules.",
        "props": {
          "title": "Data Validation: Complete the Rules",
          "description": "Fill in each blank with the correct term to complete the validation logic statement.",
          "showExplanations": true,
          "problemTemplate": {
            "parameters": {
              "total": {
                "min": 8,
                "max": 20,
                "step": 1
              },
              "correct": {
                "min": 6,
                "max": 20,
                "step": 1
              }
            },
            "answerFormula": "correct / total * 100",
            "questionTemplate": "If {{correct}} entries out of {{total}} pass validation, compute the success rate.",
            "tolerance": 1
          },
          "sentences": [
            {
              "id": "b1",
              "text": "The Category control is a {blank} of codes A, L and E.",
              "answer": "list",
              "alternativeAnswers": [
                "dropdown",
                "drop-down"
              ],
              "hint": "You choose one of the supplied values.",
              "explanation": "The list limits the choices to the three category codes."
            },
            {
              "id": "b2",
              "text": "The workbook marks a required blank category in {blank}.",
              "answer": "amber",
              "alternativeAnswers": [
                "yellow"
              ],
              "hint": "Look at the color of a required category before you choose a code.",
              "explanation": "Choose a code for each highlighted required category."
            },
            {
              "id": "b3",
              "text": "In the example formula, {blank}($B2) counts the numbers in cell B2.",
              "answer": "COUNT",
              "alternativeAnswers": [
                "count"
              ],
              "hint": "The result is 1 for a number and 0 for a blank or text.",
              "explanation": "COUNT gives the formula a way to check that the balance is numeric."
            },
            {
              "id": "b4",
              "text": "Use a source {blank} to check that a valid amount is also accurate.",
              "answer": "record",
              "alternativeAnswers": [
                "document"
              ],
              "hint": "Use the invoice, receipt or statement associated with the amount.",
              "explanation": "A valid number can differ from the actual amount. Compare it with the source."
            },
            {
              "id": "b5",
              "text": "The formula =IF(B8>0,1,0) returns {blank} when the payable in B8 is positive.",
              "answer": "1",
              "alternativeAnswers": [
                "one"
              ],
              "hint": "The first result after the test applies when the test is true.",
              "explanation": "IF returns 1 when B8 is positive and 0 otherwise."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": true
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000600001002",
        "componentKey": "comprehension-quiz",
        "displayName": "Exit Ticket: Data Validation and Integrity (L6)",
        "description": "Five questions on data validation concepts and their application to ledger integrity.",
        "props": {
          "title": "Exit Ticket: Data Validation",
          "description": "Use the category and sign checks. Score at least four correct.",
          "showExplanations": true,
          "allowRetry": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 20000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 10000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, compute equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "q1",
              "text": "The category list permits only A, L or E. What happens if a user wants to enter the word asset?",
              "type": "multiple-choice",
              "options": [
                "The list adds a new option.",
                "The user must choose one of the three codes.",
                "The workbook changes the balance.",
                "The workbook closes."
              ],
              "correctAnswer": "The user must choose one of the three codes.",
              "explanation": "Choose A for an asset. A restricted list prevents other entries."
            },
            {
              "id": "q2",
              "text": "Which result does =IF(B8>0,1,0) show when the payable in B8 is −$200?",
              "type": "multiple-choice",
              "options": [
                "1",
                "0",
                "−200",
                "The formula changes the payable to $200."
              ],
              "correctAnswer": "0",
              "explanation": "The payable is negative, so the formula returns 0. Use the supplier statement to find the correct amount."
            },
            {
              "id": "q3",
              "text": "The balance check has an exception for one named account. Which entry can pass with a negative balance?",
              "type": "multiple-choice",
              "options": [
                "Cash in category A",
                "Equipment in category A",
                "Accumulated Depreciation in category A",
                "Accounts Payable in category L"
              ],
              "correctAnswer": "Accumulated Depreciation in category A",
              "explanation": "Accumulated Depreciation is a contra-asset. Its balance reduces the reported value of Equipment."
            },
            {
              "id": "q4",
              "text": "Which error can pass both a valid category selection and a positive balance test?",
              "type": "multiple-choice",
              "options": [
                "A category outside A, L and E",
                "A blank required category",
                "Cash of $4,200 when the source shows $2,400",
                "A negative payable"
              ],
              "correctAnswer": "Cash of $4,200 when the source shows $2,400",
              "explanation": "A balance of $4,200 is positive. Compare it with the source record to find the incorrect amount."
            },
            {
              "id": "q5",
              "text": "The workbook accepts all category codes. Each balance passes its sign test. What can you conclude?",
              "type": "multiple-choice",
              "options": [
                "Every account amount is accurate.",
                "Each category code and balance sign meets the checks.",
                "The ledger includes every transaction.",
                "The accounting equation must balance."
              ],
              "correctAnswer": "Each category code and balance sign meets the checks.",
              "explanation": "Compare source records and check the accounting equation as separate steps."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000007",
      "slug": "unit-1-lesson-7",
      "title": "Whole-Class Guided Build: Balance Snapshot",
      "unitNumber": 1,
      "orderIndex": 7,
      "description": "Build a class balance snapshot. Link the totals to the chart and test a change in the workbook.",
      "learningObjectives": [
        "Build a balance sheet from a validated ledger",
        "Link a bar chart to assets and liabilities",
        "Trace the effect of collecting a receivable on the chart totals"
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000700000002",
      "title": "Whole-Class Guided Build: Balance Snapshot",
      "description": "Build a class balance snapshot. Link the totals to the chart and test a change in the workbook.",
      "status": "published"
    },
    "standards": [
      {
        "code": "ACC-1.7",
        "isPrimary": true
      }
    ],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000700000100",
        "phaseNumber": 1,
        "title": "Hook: The Whole-Class Guided Build",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Build a balance snapshot\n\nUse the corrected Month 3 ledger. Identify the two totals an investor should compare. State the currency for each total."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000700000200",
        "phaseNumber": 2,
        "title": "Introduction: Shared Workbook and Quality Bar",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Link the chart to the totals\n\nUse SUMIF to total the signed balances by category. Subtract liabilities and equity from assets. The workbook reads the chart values from B19 and B20. Link these cells to the asset and liability totals. The app displays both amounts in dollars."
            }
          },
          {
            "sectionType": "callout",
            "content": {
              "variant": "example",
              "content": "Worked Example. Assets of $900 and liabilities of $300 give equity of $600. A $100 cash loan raises assets to $1,000 and liabilities to $400. Both bars grow by $100. Equity stays at $600."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000700000300",
        "phaseNumber": 3,
        "title": "Guided Practice: Verify the Chart Totals",
        "estimatedMinutes": 20,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check the class ledger\n\nComplete the missing categories. B15 contains the asset formula. Use it as a model for liabilities in B16 and equity in B17. Check the difference in B18. Assets are $11,020. Liabilities are $5,230. Equity is $5,790. The difference is zero."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000700001001",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000700000400",
        "phaseNumber": 4,
        "title": "Independent Practice: Finish the Shared Balance Snapshot",
        "estimatedMinutes": 25,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Prepare your snapshot\n\nLink B19 to the assets in B15. Link B20 to the liabilities in B16. Check both bars in **Linked totals in dollars**.\n\nSelect **Test a change**. Model a $100 collection from an existing receivable. Increase Cash in B2 by $100. Decrease Accounts Receivable in B3 by $100. Compare the two bars. Select **Restore workbook**. Explain the result in B21.\n\nSelect **Submit for review**. Your teacher reviews the formulas and explanation."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000700001003",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000700000500",
        "phaseNumber": 5,
        "title": "Assessment: Balance Snapshot Quiz",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Check the balance snapshot\n\nUse the two chart amounts and the accounting equation. Answer five questions. Score at least four correct."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000700001002",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000700000600",
        "phaseNumber": 6,
        "title": "Closing: What Story Does Your Snapshot Tell?",
        "estimatedMinutes": 5,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Explain your result\n\nCompare the two bars. What does the gap represent? Prepare to repeat the calculation for a different business."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000700001001",
        "componentKey": "spreadsheet",
        "displayName": "TechStart Balance Snapshot v0.9 Guided Build",
        "description": "Build TechStart's Balance Snapshot with the shared class dataset and guided workbook scaffold.",
        "props": {
          "title": "TechStart Solutions — Balance Snapshot v0.9 Guided Build",
          "description": "Complete the category totals. Use the asset formula in B15 as a model.",
          "template": "balance-sheet",
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 20000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 12000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Build the snapshot with assets {{assets}} and liabilities {{liabilities}}.",
            "cellExpectations": [
              {
                "cellRef": "B15",
                "expectedFormula": "assets",
                "tolerance": 1
              },
              {
                "cellRef": "B16",
                "expectedFormula": "liabilities",
                "tolerance": 1
              },
              {
                "cellRef": "B17",
                "expectedFormula": "assets - liabilities",
                "tolerance": 1
              }
            ],
            "tolerance": 1
          },
          "allowFormulaEntry": true,
          "showColumnLabels": true,
          "showRowLabels": true,
          "readOnly": false,
          "validateFormulas": true
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 60,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000700001003",
        "componentKey": "spreadsheet",
        "displayName": "TechStart Balance Snapshot v0.9 Independent Draft",
        "description": "Finish the shared Balance Snapshot as an independent draft with no guided scaffold.",
        "props": {
          "title": "TechStart Solutions — Balance Snapshot v0.9 Independent Draft",
          "description": "Link B19 and B20 to the totals. Use Test a change to verify what happens when a customer pays on account.",
          "template": "balance-sheet",
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 20000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 12000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Build the snapshot with assets {{assets}} and liabilities {{liabilities}}.",
            "cellExpectations": [
              {
                "cellRef": "B15",
                "expectedFormula": "assets",
                "tolerance": 1
              },
              {
                "cellRef": "B16",
                "expectedFormula": "liabilities",
                "tolerance": 1
              },
              {
                "cellRef": "B17",
                "expectedFormula": "assets - liabilities",
                "tolerance": 1
              }
            ],
            "tolerance": 1
          },
          "allowFormulaEntry": true,
          "showColumnLabels": true,
          "showRowLabels": true,
          "readOnly": false,
          "validateFormulas": true
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 60,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000700001002",
        "componentKey": "comprehension-quiz",
        "displayName": "Exit Ticket: Balance Snapshot and Visual Communication (L7)",
        "description": "Five questions about the Balance Snapshot, chart interpretation, and financial communication.",
        "props": {
          "title": "Exit Ticket: Balance Snapshot",
          "description": "Interpret the chart and the balance check. Score at least four correct.",
          "showExplanations": true,
          "allowRetry": true,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 20000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 12000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, compute equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "q1",
              "text": "The chart shows assets of $11,020 and liabilities of $5,230. What does the $5,790 gap represent?",
              "type": "multiple-choice",
              "options": [
                "Revenue for the month",
                "Total equity",
                "Cash on hand",
                "Borrowing for the month"
              ],
              "correctAnswer": "Total equity",
              "explanation": "Subtract liabilities of $5,230 from assets of $11,020. Total equity is $5,790."
            },
            {
              "id": "q2",
              "text": "If the liabilities bar is taller than the assets bar, what does the chart show?",
              "type": "multiple-choice",
              "options": [
                "Revenue exceeds expenses.",
                "Liabilities exceed assets and equity is negative.",
                "Cash exceeds liabilities.",
                "The business paid all outstanding debt."
              ],
              "correctAnswer": "Liabilities exceed assets and equity is negative.",
              "explanation": "Equity is assets less liabilities. If liabilities are larger, the difference is negative."
            },
            {
              "id": "q3",
              "text": "Why link B19 and B20 to the totals with formulas?",
              "type": "multiple-choice",
              "options": [
                "The formulas change the chart labels.",
                "The formulas round every category total.",
                "The chart amounts follow the workbook totals.",
                "The formulas remove the liabilities bar."
              ],
              "correctAnswer": "The chart amounts follow the workbook totals.",
              "explanation": "The app reads assets from B19 and liabilities from B20. Cell references update those numbers when the totals change."
            },
            {
              "id": "q4",
              "text": "A customer pays $250 on an existing receivable. What happens to the two chart amounts?",
              "type": "multiple-choice",
              "options": [
                "Both increase by $250.",
                "Both decrease by $250.",
                "Both keep their original amounts.",
                "Assets increase by $250 and liabilities decrease by $250."
              ],
              "correctAnswer": "Both keep their original amounts.",
              "explanation": "Cash increases by $250. Accounts Receivable decreases by $250. Total assets and total liabilities keep the same values."
            },
            {
              "id": "q5",
              "text": "Sarah's Balance Snapshot shows Total Assets = $11,020 and Total Liabilities + Equity = $11,020. What does this confirm?",
              "type": "multiple-choice",
              "options": [
                "TechStart made a $11,020 profit this month",
                "The accounting equation balances — the data is internally consistent",
                "TechStart has no debt",
                "TechStart's equity equals its assets"
              ],
              "correctAnswer": "The accounting equation balances — the data is internally consistent",
              "explanation": "The two sides agree. The check cannot detect an omitted event or a balanced duplicate."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 80,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000008",
      "slug": "unit-1-lesson-8",
      "title": "Group Build: Balance Snapshot",
      "unitNumber": 1,
      "orderIndex": 8,
      "description": "Apply the Lesson 7 build process to one of six differentiated datasets and produce a balanced draft workbook before advanced polish begins.",
      "learningObjectives": [
        "Prepare a balance snapshot from the assigned ledger.",
        "Explain and verify a change to the model.",
        "Defend the results with a chart and a balance check."
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000800000002",
      "title": "Group Build: Balance Snapshot",
      "description": "Build the first group workbook draft from one of six differentiated datasets.",
      "status": "published"
    },
    "standards": [],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000800000100",
        "phaseNumber": 1,
        "title": "Brief: Dataset Assignment + Task Framing",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Six Dataset Challenge\n\nLesson 8 is not a generic work day. Each group receives one new dataset and must build the same Balance Snapshot product the class just completed in Lesson 7.\n\nThe six differentiated files are:\n- `unit_01_group_dataset_01.csv`\n- `unit_01_group_dataset_02.csv`\n- `unit_01_group_dataset_03.csv`\n- `unit_01_group_dataset_04.csv`\n- `unit_01_group_dataset_05.csv`\n- `unit_01_group_dataset_06.csv`\n\nToday your job is to open the assigned case, confirm roles, and restate the shared deliverable: a balanced workbook draft built from new data, not the common class dataset."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000800000200",
        "phaseNumber": 2,
        "title": "Workshop: Foundational-Proficiency Build",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Foundational-Proficiency Build\n\nUse the **foundational-proficiency build guide** (`unit_01_foundational_build_guide.pdf`) to complete the non-negotiable sequence:\n\n1. classify each account correctly\n2. verify the accounting equation\n3. organize the Balance Sheet sections\n4. prepare the chart inputs\n\nEvery group must keep the **same product structure as Lesson 7** even though the numbers and business case are different. By the end of this phase, the workbook should be technically correct and ready for checkpoint review."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000800000300",
        "phaseNumber": 3,
        "title": "Checkpoint: Draft Workbook Handoff",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Checkpoint: Draft Workbook Handoff\n\nExchange your draft workbook with another group. The checkpoint is simple: can another team follow the same product structure as Lesson 7, confirm the workbook balances, and identify the most important next revision before polish? Complete the handoff form below so the next team receives specific feedback."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000800001001",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000800000400",
        "phaseNumber": 4,
        "title": "Reflection: Prepare for Lesson 9 Polish",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Reflection: What Still Needs Support?\n\nBefore class ends, make sure your group has:\n\n- a **balanced workbook draft**\n- a revision list based on the checkpoint feedback\n- one named priority for **Lesson 9 polish**\n\nRecord which part of the workbook still needs the most support tomorrow: account logic, layout, chart clarity, or explanation. Lesson 9 is reserved for investor-ready polish, so foundational fixes must already be visible in this draft."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000800001001",
        "componentKey": "peer-critique-form",
        "displayName": "Peer Critique: Draft Workbook Handoff",
        "description": "Structured peer feedback on another group's draft Balance Snapshot workbook.",
        "props": {
          "projectTitle": "Draft Workbook Handoff",
          "peerName": "Partner group",
          "description": "Review the draft workbook you've been assigned. Use this form to give precise feedback on whether the group has met the foundational build expectations before polish.",
          "categories": [
            {
              "id": "r1",
              "title": "Workbook Structure",
              "description": "Does the workbook follow the same product structure as Lesson 7?",
              "prompt": "Note any missing product elements the group still needs to add before polish.",
              "placeholder": "Call out missing sections, chart pieces, or workbook evidence.",
              "ratingLabel": "Structure"
            },
            {
              "id": "r2",
              "title": "Balance Check",
              "description": "Does the draft workbook reconcile cleanly?",
              "prompt": "Record whether the workbook balances and what the team should inspect next if it does not.",
              "placeholder": "Note the equation result and the next verification step.",
              "ratingLabel": "Balance check"
            },
            {
              "id": "r3",
              "title": "Foundational Completion",
              "description": "Has the group completed the essential moves from the foundational guide?",
              "prompt": "List any unfinished foundational steps before the class can move to advanced polish.",
              "placeholder": "Identify unfinished build steps or weak evidence.",
              "ratingLabel": "Completeness"
            },
            {
              "id": "r4",
              "title": "Specific Feedback",
              "description": "Provide two specific next steps for the group.",
              "prompt": "Write two actionable next steps the group should take before Lesson 9 polish.",
              "placeholder": "Reference exact workbook moves, chart changes, or explanation gaps.",
              "ratingLabel": "Actionability"
            }
          ],
          "overallPrompt": "List the single highest-leverage change this group should make before Lesson 9 polish."
        },
        "gradingConfig": {
          "autoGrade": false,
          "passingScore": 0,
          "partialCredit": true
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000009",
      "slug": "unit-1-lesson-9",
      "title": "Group Polish: Investor-Ready Snapshot",
      "unitNumber": 1,
      "orderIndex": 9,
      "description": "Apply the advanced polish guide to the Lesson 8 workbook so the group product becomes investor-ready and presentation-ready.",
      "learningObjectives": [
        "Prepare a balance snapshot from the assigned ledger.",
        "Explain and verify a change to the model.",
        "Defend the results with a chart and a balance check."
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-000900000002",
      "title": "Group Polish: Investor-Ready Snapshot",
      "description": "Polish the group workbook and script using the advanced guidance assets.",
      "status": "published"
    },
    "standards": [],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000900000100",
        "phaseNumber": 1,
        "title": "Brief: Advanced-Quality Criteria",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Advanced-Quality Criteria\n\nLesson 9 is the explicit polish day. Open your **Lesson 8 workbook** and separate what counts as foundational completion from what counts as advanced communication quality.\n\nToday's target is an **investor-ready** workbook:\n- layout is readable and deliberate\n- the chart supports the story instead of distracting from it\n- the explanation is clear enough for a non-accountant\n\nKeep the workbook technically correct first. Then use the polish assets to improve the presentation quality."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000900000200",
        "phaseNumber": 2,
        "title": "Workshop: Polish / Advanced How-To",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Polish / Advanced How-To\n\nUse `unit_01_polish_guide.pdf` to model the moves that turn a correct workbook into an **investor-ready** one:\n\n- hierarchy and spacing\n- chart labels and readability\n- audience note and explanatory caption\n- a concise 60-second script tied to the workbook evidence\n\nThe polish guide is for advanced quality, not rescue work. If the Lesson 8 workbook still has foundational errors, fix them immediately and then return to the advanced moves."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000900000300",
        "phaseNumber": 3,
        "title": "Checkpoint: Script and Workbook Review",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Checkpoint: Script and Workbook Review\n\nCheckpoint the two artifacts together:\n\n- the polished workbook\n- the **60-second script** that explains the numbers\n\nThe script should answer one question clearly: *Is this business healthy, and how do we know?* Use the reflection journal below to draft the headline, supporting evidence, and closing signal."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-000900001001",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-000900000400",
        "phaseNumber": 4,
        "title": "Reflection: Prepare for Lesson 10 Presentation",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Reflection: Prepare for Lesson 10 Presentation\n\nBefore you leave, identify the one revision that still matters most for the **formal class presentation in Lesson 10**.\n\nUse this quick checklist:\n- the workbook is accurate and polished\n- the script references the workbook evidence directly\n- every speaker knows how to answer an audience follow-up question\n\nTomorrow is not another work day. It is the public presentation lesson."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-000900001001",
        "componentKey": "reflection-journal",
        "displayName": "Investor-Ready Script Check",
        "description": "Draft your group's 60-second script for the investor-ready workbook.",
        "props": {
          "unitTitle": "Investor-Ready Snapshot",
          "description": "Write your group's three-part script. Cover the headline, the supporting evidence from the workbook, and the business-health signal.",
          "prompts": [
            {
              "id": "p1",
              "category": "courage",
              "prompt": "Headline: What is the clearest one-sentence claim about this business?",
              "placeholder": "Our workbook shows..."
            },
            {
              "id": "p2",
              "category": "adaptability",
              "prompt": "Evidence: Which workbook details prove that claim?",
              "placeholder": "The strongest evidence is..."
            },
            {
              "id": "p3",
              "category": "persistence",
              "prompt": "Signal: What should the audience conclude from the workbook?",
              "placeholder": "This means the business is..."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": false,
          "passingScore": 0,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000010",
      "slug": "unit-1-lesson-10",
      "title": "Class Presentation: Balance by Design",
      "unitNumber": 1,
      "orderIndex": 10,
      "description": "Present the finished Balance Snapshot workbook to the class, explain the business story, and respond to questions using the workbook as evidence.",
      "learningObjectives": [
        "Prepare a balance snapshot from the assigned ledger.",
        "Explain and verify a change to the model.",
        "Defend the results with a chart and a balance check."
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-001000000002",
      "title": "Class Presentation: Balance by Design",
      "description": "Class presentation of the finished Unit 1 workbook with evidence-based explanation.",
      "status": "published"
    },
    "standards": [],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-001000000100",
        "phaseNumber": 1,
        "title": "Brief: Presentation Setup",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Presentation Setup\n\nLesson 10 is the **public presentation** lesson. Review the expectations in `unit_01_presentation_rubric.pdf` before anyone speaks.\n\nTeams should confirm:\n- who will speak first\n- who will control the workbook on screen\n- how the chart will be used as evidence instead of decoration\n- who will handle the first audience question\n\nThe goal is not only to show the file. The goal is to explain the business story clearly."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-001000000200",
        "phaseNumber": 2,
        "title": "Workshop: Final Preparation",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Final Preparation\n\nTake a short final prep window to open the workbook, review the script, and check that the presentation-ready file is visible and readable.\n\nBefore the class presentation begins, make sure:\n- the workbook is open to the final Balance Snapshot\n- the chart labels can be read from the audience\n- the script references specific workbook details\n- the team can answer at least one audience or teacher question"
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-001000000300",
        "phaseNumber": 3,
        "title": "Checkpoint: Class Presentation",
        "estimatedMinutes": 15,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Class Presentation\n\nEach group now gives its **public presentation**. Show the finished workbook, explain what the business owns, owes, and retains, and use the chart and totals as evidence.\n\nEvery group must answer at least one **audience or teacher question** using the workbook as evidence. Complete the required presentation reflection below immediately after speaking so the team captures what landed and what still needs work."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-001000001001",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-001000000400",
        "phaseNumber": 4,
        "title": "Reflection: Audience Feedback + Reflection",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Audience Feedback + Reflection\n\nAfter every presentation, the audience records one strength and one question. Presenters then note:\n\n- which evidence was strongest\n- which question was hardest to answer\n- what they would improve if they presented again\n\nThis reflection closes the project sequence and prepares students to articulate the same ideas independently in Lesson 11."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-001000001001",
        "componentKey": "reflection-journal",
        "displayName": "Presentation Debrief",
        "description": "Capture audience feedback and the team reflection after the class presentation.",
        "props": {
          "unitTitle": "Class Presentation Debrief",
          "description": "Record what the audience understood, what they questioned, and what the team would improve next time.",
          "prompts": [
            {
              "id": "p1",
              "category": "courage",
              "prompt": "Which part of the public presentation landed best with the audience?",
              "placeholder": "The clearest part of our presentation was..."
            },
            {
              "id": "p2",
              "category": "adaptability",
              "prompt": "What question or challenge exposed the biggest gap in the presentation?",
              "placeholder": "The toughest audience question was..."
            },
            {
              "id": "p3",
              "category": "persistence",
              "prompt": "What would you change before presenting this workbook again?",
              "placeholder": "Before presenting again, we would..."
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": false,
          "passingScore": 0,
          "partialCredit": false
        }
      }
    ]
  },
  {
    "lesson": {
      "id": "d6b57545-65f6-4c39-80d5-000000000011",
      "slug": "unit-1-lesson-11",
      "title": "Unit 1 Mastery Check",
      "unitNumber": 1,
      "orderIndex": 11,
      "description": "Demonstrate Unit 1 mastery through explicit knowledge, understanding, and application assessment tiers.",
      "learningObjectives": [
        "Demonstrate knowledge of Unit 1 standards ACC-1.1 through ACC-1.7",
        "Apply concepts in scenario-based understanding questions",
        "Solve procedural application problems using algorithmic data"
      ]
    },
    "version": {
      "id": "d6b57545-65f6-4c39-80d5-001100000002",
      "title": "Unit 1 Mastery Check",
      "description": "Three-tier summative assessment with knowledge, understanding, and application tasks.",
      "status": "published"
    },
    "standards": [
      {
        "code": "ACC-1.1",
        "isPrimary": true
      },
      {
        "code": "ACC-1.2",
        "isPrimary": false
      },
      {
        "code": "ACC-1.3",
        "isPrimary": false
      },
      {
        "code": "ACC-1.4",
        "isPrimary": false
      },
      {
        "code": "ACC-1.5",
        "isPrimary": false
      },
      {
        "code": "ACC-1.6",
        "isPrimary": false
      },
      {
        "code": "ACC-1.7",
        "isPrimary": false
      }
    ],
    "phases": [
      {
        "id": "d6b57545-65f6-4c39-80d5-001100000100",
        "phaseNumber": 1,
        "title": "Instructions: Unit 1 Summative Assessment",
        "estimatedMinutes": 10,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Unit 1 Summative Instructions\n\nThis assessment has three tiers:\n\n1. **Knowledge** (7 questions)\n2. **Understanding** (7 questions)\n3. **Application** (7 questions + 7 problems)\n\nYou have up to **2 attempts**. The system regenerates numbers using algorithmic templates so each attempt is meaningful practice.\n\nPassing target: **70%**."
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Standard Coverage Map\n\n- ACC-1.1: Accounting equation\n- ACC-1.2: Account classification\n- ACC-1.3: Balance Sheet structure\n- ACC-1.4: Transaction effects\n- ACC-1.5: Error detection\n- ACC-1.6: Data validation\n- ACC-1.7: Visual communication\n\nComplete all tiers in order and submit each tier when finished."
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-001100000200",
        "phaseNumber": 2,
        "title": "Assessment: Knowledge, Understanding, and Application",
        "estimatedMinutes": 35,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Assessment Sequence\n\nWork through the three tiers in order. Each activity builds on the previous one, so do not skip ahead.\n\n### Tier 1 — Knowledge\n\nOne recall-focused question per standard. Use precise accounting language."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-001100001001",
              "required": true
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Tier 2 — Understanding\n\nOne conceptual scenario question per standard. Show that you understand why the rule works, not just the answer."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-001100001002",
              "required": true
            }
          },
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Tier 3 — Application\n\nSolve procedural questions and complete one applied problem per standard. This is the part of the assessment that proves you can use the Unit 1 toolkit independently."
            }
          },
          {
            "sectionType": "activity",
            "content": {
              "activityId": "d6b57545-65f6-4c39-80d5-001100001003",
              "required": true
            }
          }
        ]
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-001100000300",
        "phaseNumber": 3,
        "title": "Review: Reflect on Unit 1 Readiness",
        "estimatedMinutes": 5,
        "sections": [
          {
            "sectionType": "text",
            "content": {
              "markdown": "## Review Your Readiness\n\nBefore you leave the assessment, double-check these ideas:\n\n- Can you explain why **Assets = Liabilities + Equity** always has to stay in balance?\n- Can you classify common TechStart accounts without hesitation?\n- Can you explain how ledger quality, validation, and presentation all support a trustworthy Balance Snapshot?\n\nIf you still feel shaky on one standard, note it now and use it to guide your review before Unit 2. Unit 1 is complete when you can explain both the math and the business meaning behind the numbers."
            }
          }
        ]
      }
    ],
    "activities": [
      {
        "id": "d6b57545-65f6-4c39-80d5-001100001001",
        "componentKey": "tiered-assessment",
        "displayName": "Knowledge Check (ACC-1.1 to ACC-1.7)",
        "description": "Recall-focused questions, one per Unit 1 standard.",
        "props": {
          "tier": "knowledge",
          "title": "Knowledge Check",
          "description": "Answer 7 recall questions. Passing threshold: 70%.",
          "showExplanations": true,
          "allowRetry": true,
          "maxAttempts": 2,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 18000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 11000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, determine equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "k-acc-1-1",
              "standardCode": "ACC-1.1",
              "type": "true-false",
              "text": "The accounting equation is Assets = Liabilities + Equity.",
              "options": [
                "True",
                "False"
              ],
              "correctAnswer": "True"
            },
            {
              "id": "k-acc-1-2",
              "standardCode": "ACC-1.2",
              "type": "matching",
              "text": "Classify Accounts Payable. Select A for assets, L for liabilities or E for equity.",
              "options": ["A", "L", "E"],
              "correctAnswer": "L"
            },
            {
              "id": "k-acc-1-3",
              "standardCode": "ACC-1.3",
              "type": "fill-in-the-blank",
              "text": "Balance Sheet major sections include Assets, Liabilities, and ___.",
              "options": ["Equity", "Revenue", "Expenses"],
              "correctAnswer": "Equity"
            },
            {
              "id": "k-acc-1-4",
              "standardCode": "ACC-1.4",
              "type": "true-false",
              "text": "Every transaction must affect at least two accounts to keep the equation balanced.",
              "options": [
                "True",
                "False"
              ],
              "correctAnswer": "True"
            },
            {
              "id": "k-acc-1-5",
              "standardCode": "ACC-1.5",
              "type": "matching",
              "text": "A clerk records a cash purchase of equipment. The clerk records the decrease in cash only. Which error did the clerk make?",
              "options": ["missing entry", "duplicate entry", "incorrect sign"],
              "correctAnswer": "missing entry"
            },
            {
              "id": "k-acc-1-6",
              "standardCode": "ACC-1.6",
              "type": "true-false",
              "text": "A data validation rule can reject an invalid entry. For example, the category list rejects codes other than A, L and E.",
              "options": [
                "True",
                "False"
              ],
              "correctAnswer": "True"
            },
            {
              "id": "k-acc-1-7",
              "standardCode": "ACC-1.7",
              "type": "fill-in-the-blank",
              "text": "In a bar chart comparing Assets and Liabilities, the difference represents ___.",
              "options": ["Equity", "Cash", "Revenue"],
              "correctAnswer": "Equity"
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 70,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-001100001002",
        "componentKey": "tiered-assessment",
        "displayName": "Understanding Check (ACC-1.1 to ACC-1.7)",
        "description": "Scenario-based conceptual questions, one per Unit 1 standard.",
        "props": {
          "tier": "understanding",
          "title": "Understanding Check",
          "description": "Answer 7 scenario questions. Passing threshold: 70%.",
          "showExplanations": true,
          "allowRetry": true,
          "maxAttempts": 2,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 18000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 11000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, determine equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "u-acc-1-1",
              "standardCode": "ACC-1.1",
              "type": "numeric-entry",
              "text": "Assets are $12,400 and liabilities are $7,100. Compute equity.",
              "correctAnswer": 5300
            },
            {
              "id": "u-acc-1-2",
              "standardCode": "ACC-1.2",
              "type": "categorization",
              "text": "Classify deferred revenue. Select A for assets, L for liabilities or E for equity.",
              "options": ["A", "L", "E"],
              "correctAnswer": "L"
            },
            {
              "id": "u-acc-1-3",
              "standardCode": "ACC-1.3",
              "type": "categorization",
              "text": "The business must repay a bank loan in full in three years. Where does the loan belong on the balance sheet?",
              "options": ["Current Liabilities", "Non-Current Liabilities"],
              "correctAnswer": "Non-Current Liabilities"
            },
            {
              "id": "u-acc-1-4",
              "standardCode": "ACC-1.4",
              "type": "numeric-entry",
              "text": "Cash decreases by $500 and liabilities decrease by $500. New equation-check amount?",
              "correctAnswer": 0
            },
            {
              "id": "u-acc-1-5",
              "standardCode": "ACC-1.5",
              "type": "fill-in-the-blank",
              "text": "The equation check is not zero. Check whether each recorded change has an ___ entry that keeps the equation in balance.",
              "options": ["offsetting", "identical", "unrelated"],
              "correctAnswer": "offsetting"
            },
            {
              "id": "u-acc-1-6",
              "standardCode": "ACC-1.6",
              "type": "fill-in-the-blank",
              "text": "Which list contains the three category codes for assets, liabilities and equity?",
              "options": ["A, L, E", "A, L, R", "A, C, E"],
              "correctAnswer": "A, L, E"
            },
            {
              "id": "u-acc-1-7",
              "standardCode": "ACC-1.7",
              "type": "numeric-entry",
              "text": "Assets bar is 14,800 and liabilities bar is 8,300. Equity equals?",
              "correctAnswer": 6500
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 70,
          "partialCredit": false
        }
      },
      {
        "id": "d6b57545-65f6-4c39-80d5-001100001003",
        "componentKey": "tiered-assessment",
        "displayName": "Application Check (ACC-1.1 to ACC-1.7)",
        "description": "Procedural and applied problems with algorithmic generation.",
        "props": {
          "tier": "application",
          "title": "Application Check",
          "description": "Answer 7 procedural questions and 7 application problems. Passing threshold: 70%.",
          "showExplanations": true,
          "allowRetry": true,
          "maxAttempts": 2,
          "problemTemplate": {
            "parameters": {
              "assets": {
                "min": 9000,
                "max": 18000,
                "step": 100
              },
              "liabilities": {
                "min": 2000,
                "max": 11000,
                "step": 100
              }
            },
            "answerFormula": "assets - liabilities",
            "questionTemplate": "Given assets {{assets}} and liabilities {{liabilities}}, determine equity.",
            "tolerance": 1
          },
          "questions": [
            {
              "id": "a-acc-1-1",
              "standardCode": "ACC-1.1",
              "type": "numeric-entry",
              "text": "Assets are $15,200 and equity is $6,900. Find liabilities.",
              "correctAnswer": 8300
            },
            {
              "id": "a-acc-1-2",
              "standardCode": "ACC-1.2",
              "type": "categorization",
              "text": "Classify prepaid insurance. Select A for assets, L for liabilities or E for equity.",
              "options": ["A", "L", "E"],
              "correctAnswer": "A"
            },
            {
              "id": "a-acc-1-3",
              "standardCode": "ACC-1.3",
              "type": "numeric-entry",
              "text": "Current Assets are 7,200 and Non-Current Assets are 4,100. Total Assets?",
              "correctAnswer": 11300
            },
            {
              "id": "a-acc-1-4",
              "standardCode": "ACC-1.4",
              "type": "equation-solver",
              "text": "A transaction increases liabilities by 1,200 and decreases equity by 1,200. Net change to assets?",
              "correctAnswer": 0
            },
            {
              "id": "a-acc-1-5",
              "standardCode": "ACC-1.5",
              "type": "numeric-entry",
              "text": "Equation-check is +450. After adding missing liability 450, new equation-check?",
              "correctAnswer": 0
            },
            {
              "id": "a-acc-1-6",
              "standardCode": "ACC-1.6",
              "type": "categorization",
              "text": "A clerk enters \"asset\" in a cell that accepts only A, L or E. Is the entry valid?",
              "options": ["Valid", "Invalid"],
              "correctAnswer": "Invalid"
            },
            {
              "id": "a-acc-1-7",
              "standardCode": "ACC-1.7",
              "type": "numeric-entry",
              "text": "Assets 16,000, liabilities 9,400. Compute equity from chart values.",
              "correctAnswer": 6600
            }
          ],
          "applicationProblems": [
            {
              "id": "ap-acc-1-1",
              "standardCode": "ACC-1.1",
              "prompt": "Solve for the missing equation component using generated values.",
              "problemTemplate": {
                "parameters": {
                  "assets": {
                    "min": 10000,
                    "max": 20000,
                    "step": 100
                  },
                  "liabilities": {
                    "min": 3000,
                    "max": 12000,
                    "step": 100
                  }
                },
                "answerFormula": "assets - liabilities",
                "questionTemplate": "Assets are {{assets}} and liabilities are {{liabilities}}. What is equity?",
                "tolerance": 1
              }
            },
            {
              "id": "ap-acc-1-2",
              "standardCode": "ACC-1.2",
              "prompt": "Categorize generated account balances into A/L/E classes.",
              "problemTemplate": {
                "parameters": {
                  "cash": {
                    "min": 1000,
                    "max": 5000,
                    "step": 100
                  },
                  "payable": {
                    "min": 500,
                    "max": 4000,
                    "step": 100
                  }
                },
                "answerFormula": "cash - payable",
                "questionTemplate": "Cash {{cash}}, payable {{payable}}. Determine resulting equity and classify each account.",
                "tolerance": 1
              }
            },
            {
              "id": "ap-acc-1-3",
              "standardCode": "ACC-1.3",
              "prompt": "Compute section subtotals and verify Balance Sheet equation using cell checks.",
              "problemTemplate": {
                "parameters": {
                  "assets": {
                    "min": 11000,
                    "max": 22000,
                    "step": 100
                  },
                  "liabilities": {
                    "min": 4000,
                    "max": 12000,
                    "step": 100
                  }
                },
                "answerFormula": "assets - liabilities",
                "questionTemplate": "Build subtotals with assets {{assets}} and liabilities {{liabilities}}.",
                "cellExpectations": [
                  {
                    "cellRef": "B2",
                    "expectedFormula": "assets",
                    "tolerance": 1
                  },
                  {
                    "cellRef": "B3",
                    "expectedFormula": "liabilities",
                    "tolerance": 1
                  },
                  {
                    "cellRef": "B4",
                    "expectedFormula": "assets - liabilities",
                    "tolerance": 1
                  }
                ],
                "tolerance": 1
              }
            },
            {
              "id": "ap-acc-1-4",
              "standardCode": "ACC-1.4",
              "prompt": "Trace multi-event transactions and compute final equation state.",
              "problemTemplate": {
                "parameters": {
                  "startAssets": {
                    "min": 9000,
                    "max": 17000,
                    "step": 100
                  },
                  "change": {
                    "min": 200,
                    "max": 1200,
                    "step": 100
                  }
                },
                "answerFormula": "startAssets + change - change",
                "questionTemplate": "Start assets {{startAssets}}; apply +{{change}} and -{{change}} effects. Final assets?",
                "tolerance": 1
              }
            },
            {
              "id": "ap-acc-1-5",
              "standardCode": "ACC-1.5",
              "prompt": "Identify and correct generated ledger errors then recompute totals.",
              "problemTemplate": {
                "parameters": {
                  "assets": {
                    "min": 12000,
                    "max": 20000,
                    "step": 100
                  },
                  "liabilities": {
                    "min": 3000,
                    "max": 12000,
                    "step": 100
                  }
                },
                "answerFormula": "assets - liabilities",
                "questionTemplate": "After correcting errors, recompute equity from assets {{assets}} and liabilities {{liabilities}}.",
                "tolerance": 1
              }
            },
            {
              "id": "ap-acc-1-6",
              "standardCode": "ACC-1.6",
              "prompt": "Evaluate whether generated entries pass configured validation rules.",
              "problemTemplate": {
                "parameters": {
                  "total": {
                    "min": 10,
                    "max": 30,
                    "step": 1
                  },
                  "invalid": {
                    "min": 0,
                    "max": 5,
                    "step": 1
                  }
                },
                "answerFormula": "total - invalid",
                "questionTemplate": "{{invalid}} entries fail validation out of {{total}} total. How many pass?",
                "tolerance": 1
              }
            },
            {
              "id": "ap-acc-1-7",
              "standardCode": "ACC-1.7",
              "prompt": "Interpret generated chart totals and compute equity for decision summary.",
              "problemTemplate": {
                "parameters": {
                  "assets": {
                    "min": 10000,
                    "max": 21000,
                    "step": 100
                  },
                  "liabilities": {
                    "min": 3000,
                    "max": 12000,
                    "step": 100
                  }
                },
                "answerFormula": "assets - liabilities",
                "questionTemplate": "Chart shows assets {{assets}} and liabilities {{liabilities}}. Compute equity.",
                "tolerance": 1
              }
            }
          ]
        },
        "gradingConfig": {
          "autoGrade": true,
          "passingScore": 70,
          "partialCredit": false
        }
      }
    ]
  }
] as const;
