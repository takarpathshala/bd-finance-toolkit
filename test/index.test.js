import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatBDT, dpsMaturity, dpsMonthlyForGoal, emi,
  sanchayapatraMonthlyProfit, incomeTax, zakat,
} from "../src/index.js";

test("formatBDT uses Bangladeshi grouping", () => {
  assert.equal(formatBDT(819397), "8,19,397");
  assert.equal(formatBDT(600000, { symbol: true }), "৳6,00,000");
  assert.equal(formatBDT(500), "500");
});

test("DPS: 5000/month, 6%, 10 years = 8,19,397", () => {
  const r = dpsMaturity(5000, 6, 10);
  assert.equal(r.totalDeposited, 600000);
  assert.equal(r.maturity, 819397);
  assert.equal(r.profit, 219397);
});

test("DPS goal: 5,00,000 in 10 years at 6% needs about 3,051/month", () => {
  // exact value 3051.03, rounded up so the goal is reached
  assert.equal(dpsMonthlyForGoal(500000, 6, 10).monthlyDeposit, 3052);
});

test("EMI: 5,00,000 at 12% for 5 years = 11,122/month", () => {
  const r = emi(500000, 12, 5);
  assert.equal(r.monthlyInstalment, 11122);
  assert.equal(r.totalPayable, 667333);
});

test("Sanchayapatra family first slab 11.93%", () => {
  const r = sanchayapatraMonthlyProfit("family", 100000);
  assert.equal(r.annualRatePercent, 11.93);
  assert.equal(r.monthlyProfitBeforeTax, 994);
  assert.equal(sanchayapatraMonthlyProfit("family", 1000000).slab, "secondSlab");
});

test("Income tax: below threshold pays 0; slabs apply above", () => {
  assert.equal(incomeTax({ totalIncome: 400000 }).taxPayable, 0);
  // 10,00,000 general: 6,00,000 above threshold -> 3L@10% + 3L@15% = 75,000
  assert.equal(incomeTax({ totalIncome: 1000000 }).taxPayable, 75000);
  // minimum tax
  assert.equal(incomeTax({ totalIncome: 410000 }).taxPayable, 5000);
  assert.equal(incomeTax({ totalIncome: 410000, firstTimeFiler: true }).taxPayable, 1000);
});

test("Zakat 2.5% above nisab only", () => {
  assert.equal(zakat(1000000, 500000).zakatDue, 25000);
  assert.equal(zakat(400000, 500000).zakatDue, 0);
});

test("invalid input throws", () => {
  assert.throws(() => dpsMaturity(-1, 6, 10), TypeError);
  assert.throws(() => incomeTax({ totalIncome: 100000, salaryIncome: 200000 }), TypeError);
  assert.throws(() => sanchayapatraMonthlyProfit("unknown", 1000), TypeError);
});
