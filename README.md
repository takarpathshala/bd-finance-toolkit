# bd-finance-toolkit 🇧🇩

Bangladesh money calculations for developers — DPS, loan EMI,
Sanchayapatra (জাতীয় সঞ্চয়পত্র) profit and income-tax estimates,
in plain JavaScript with **zero dependencies**.

বাংলাদেশের টাকার হিসাবের তৈরি কোড — নিজের অ্যাপ বা ওয়েবসাইটে বসিয়ে নিন।

## Install / ব্যবহার

```bash
# not on npm yet: download this repo and import from src/index.js
```

```js
import { dpsMaturity, emi, sanchayapatraMonthlyProfit, incomeTax, formatBDT }
  from "./src/index.js";

dpsMaturity(5000, 6, 10);
// { months: 120, totalDeposited: 600000, maturity: 819397, profit: 219397, ... }

emi(500000, 12, 5);
// { months: 60, monthlyInstalment: 11122, totalPayable: 667333, ... }

sanchayapatraMonthlyProfit("family", 100000);
// { annualRatePercent: 11.93, monthlyProfitBeforeTax: 994, ... }

incomeTax({ totalIncome: 1000000 });
// { taxYear: "2026-27", taxPayable: 75000, breakdown: [...], ... }

formatBDT(819397, { symbol: true }); // "৳8,19,397"
```

Run the example: `npm run example` · Run tests: `npm test`

## Functions

| Function | What it does |
|---|---|
| `dpsMaturity(monthly, rate%, years)` | DPS maturity value, monthly compounding |
| `dpsMonthlyForGoal(goal, rate%, years)` | Monthly deposit needed for a goal |
| `emi(principal, rate%, years)` | Loan monthly instalment, total payable |
| `sanchayapatraMonthlyProfit(type, amount)` | Monthly profit estimate (Jul–Dec 2026 rates) |
| `SANCHAYAPATRA_RATES_2026_H2` | Rate table with period + authority |
| `incomeTax({ totalIncome, category, salaryIncome, firstTimeFiler })` | Tax estimate, tax year 2026-27 |
| `zakat(wealth, nisab)` | 2.5% zakat above nisab |
| `formatBDT(amount)` | Bangladeshi digit grouping (8,19,397) |

Sanchayapatra types: `family`, `pensioner`, `quarterly`, `bangladesh5`.
Income-tax categories: `general`, `womenOrSenior`, `disabled`, `warWounded`.

## Accuracy notes / সতর্কতা

- Sanchayapatra rates are the government rates effective **July–December 2026**
  (first slab up to ৳7.5 lakh: Family 11.93%, Pensioner 11.98%,
  Quarterly 11.82%, Bangladesh 5-year 11.83%), authority **জাতীয় সঞ্চয় অধিদপ্তর**.
  কেনার আগে বর্তমান হার যাচাই করুন। Source tax is deducted from profit;
  check the latest rules.
- Sanchayapatra rates are reviewed every six months. **From 1 January 2027
  they may differ** from the ones in this library.
- Income tax does not include the extra ৳50,000 threshold for a parent or
  guardian of a child with a disability.
- Bank DPS/loan rates vary by bank — the rate is an input, never hard-coded.
- Income tax is an **estimate** (no investment rebate etc.), not tax advice.
  Verify with NBR or a tax adviser.

## License

MIT — free to use in your own projects.
