import {
  formatBDT, dpsMaturity, emi, sanchayapatraMonthlyProfit, incomeTax,
} from "../src/index.js";

const dps = dpsMaturity(5000, 6, 10);
console.log(`DPS: জমা ${formatBDT(dps.totalDeposited, { symbol: true })} -> মেয়াদে প্রায় ${formatBDT(dps.maturity, { symbol: true })}`);

const loan = emi(500000, 12, 5);
console.log(`Loan EMI: মাসে ${formatBDT(loan.monthlyInstalment, { symbol: true })}, মোট ${formatBDT(loan.totalPayable, { symbol: true })}`);

const sp = sanchayapatraMonthlyProfit("family", 100000);
console.log(`${sp.label}: ${sp.annualRatePercent}% হারে মাসে প্রায় ${formatBDT(sp.monthlyProfitBeforeTax, { symbol: true })} (কর কাটার আগে)`);

const tax = incomeTax({ totalIncome: 1000000 });
console.log(`Income tax estimate (10 lakh): ${formatBDT(tax.taxPayable, { symbol: true })}`);
