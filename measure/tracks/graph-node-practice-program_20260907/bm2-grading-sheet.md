# Unit 1 · Score three workbooks

Score each workbook independently. The three students received the same task.

## Student task

Complete the missing codes. Use A for assets, L for liabilities and E for equity. Use formulas in B15:B18. Subtract liabilities and equity from assets. Link B19 and B20 to the totals for the chart. In B21, explain what happens to each bar when a customer pays $100 on account. In B22, show the equation after a $500 owner investment and a $200 cash equipment purchase. Identify both accounts in each event. In B23, give one valid and one invalid category. Explain how to detect a duplicate cash entry.

## Entries in all three workbooks

Column A lists accounts. Column B shows dollars. Column C shows categories. Students entered the codes in **C5**, **C10** and **C14**.

| Row | Account | Dollars | Code | Row | Account | Dollars | Code |
| --- | --- | ---: | :---: | --- | --- | ---: | :---: |
| 2 | Cash | 3,800 | A | 9 | Accrued Wages | 680 | L |
| 3 | Accounts Receivable | 1,500 | A | 10 | Deferred Revenue | 900 | **L** |
| 4 | Office Supplies | 200 | A | 11 | Bank Loan | 2,000 | L |
| 5 | Prepaid Rent | 450 | **A** | 12 | Owner's Capital | 2,600 | E |
| 6 | Office Equipment | 3,200 | A | 13 | Retained Earnings | 1,200 | E |
| 7 | Accumulated Depreciation | −350 | A | 14 | Net Income | 1,000 | **E** |
| 8 | Accounts Payable | 420 | L | | | | |

| Row | Total | Formula in B | Code in C | Cell | Entry |
| --- | --- | --- | :---: | --- | --- |
| 15 | Assets | `=SUMIF(C2:C14,C15,B2:B14)` | A | B18 Difference | `=B15-B16-B17` |
| 16 | Liabilities | `=SUMIF(C2:C14,C16,B2:B14)` | L | B19 Chart assets | `=B15` |
| 17 | Equity | `=SUMIF(C2:C14,C17,B2:B14)` | E | B20 Chart liabilities | `=B16` |

**B21** · Cash rises by $100 and receivables fall by $100. The assets bar stays at $8,800. Liabilities stay at $4,000.

## Individual entries

| Workbook | B22 · Investment and purchase | B23 · Check a ledger entry |
| --- | --- | --- |
| 1 | The investment adds $500 to Cash and Owner's Capital. Assets of $9,300 equal liabilities of $4,000 plus equity of $5,300. Buying equipment adds $200 to Equipment and subtracts $200 from Cash. The totals stay the same. | Accept A for Cash. Reject X. Compare source references and dates with amounts to find the same cash receipt twice. |
| 2 | The investment reduces Cash and Capital by $500. The equipment purchase reduces Equipment by $200 and increases Cash by $200. Assets of $8,300 equal liabilities of $4,000 plus equity of $4,300. | Accept X for Cash and reject A. Different row numbers prove that the same cash receipt was entered only once. |
| 3 | *Blank* | *Blank* |

## Your scores

| Criterion | Max | Workbook 1 | Workbook 2 | Workbook 3 |
| --- | ---: | --- | --- | --- |
| **a · C5, C10, C14** · Check the account classifications and any source corrections. | 3 | 1a □ | 2a □ | 3a □ |
| **b · B15:B18** · Calculate all three signed category totals and verify the difference. | 4 | 1b □ | 2b □ | 3b □ |
| **c · B19:B21** · Link both chart values to the totals. Describe the effect on each bar of collecting an existing receivable. | 3 | 1c □ | 2c □ | 3c □ |
| **d · B22:B23** · Apply an owner investment and an asset exchange. Explain one accepted and one rejected category and how to detect a duplicate. | 4 | 1d □ | 2d □ | 3d □ |

Reply in chat with the 12 codes and your scores. Use `1a __, 1b __, 1c __, 1d __` and continue through `3d`. Add `M` after the points if evidence is missing for that criterion.
