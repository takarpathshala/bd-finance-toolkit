/**
 * bd-finance-toolkit
 * Bangladesh money calculations for developers: DPS, loan EMI,
 * Sanchayapatra (জাতীয় সঞ্চয়পত্র) and income tax estimates.
 *
 * All amounts are in Bangladeshi Taka (BDT). Results are estimates
 * for education/planning — always verify current rates and rules
 * with the bank / জাতীয় সঞ্চয় অধিদপ্তর / NBR before deciding.
 */

function checkNonNegative(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${name} must be a non-negative finite number`);
  }
}
function checkPositive(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new TypeError(`${name} must be a positive finite number`);
  }
}

/** Format a number with Bangladeshi/Indian digit grouping: 819397 -> "8,19,397" */
export function formatBDT(amount, { decimals = 0, symbol = false } = {}) {
  checkNonNegative("amount", amount);
  const fixed = amount.toFixed(decimals);
  const [int, frac] = fixed.split(".");
  let grouped;
  if (int.length <= 3) grouped = int;
  else {
    const last3 = int.slice(-3);
    const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    grouped = `${rest},${last3}`;
  }
  const out = frac ? `${grouped}.${frac}` : grouped;
  return symbol ? `৳${out}` : out;
}

/**
 * DPS (Deposit Pension Scheme) maturity value.
 * Monthly deposit at end of each month, monthly compounding.
 * Example: dpsMaturity(5000, 6, 10) -> deposits 600000, maturity ≈ 819397
 */
export function dpsMaturity(monthlyDeposit, annualRatePercent, years) {
  checkPositive("monthlyDeposit", monthlyDeposit);
  checkNonNegative("annualRatePercent", annualRatePercent);
  checkPositive("years", years);
  const months = Math.round(years * 12);
  const r = annualRatePercent / 100 / 12;
  const maturity = r === 0
    ? monthlyDeposit * months
    : monthlyDeposit * ((Math.pow(1 + r, months) - 1) / r);
  const totalDeposited = monthlyDeposit * months;
  return {
    months,
    totalDeposited,
    maturity: Math.round(maturity),
    profit: Math.round(maturity - totalDeposited),
    note: "Estimate before tax and bank charges. Bank DPS rates vary — verify with your bank.",
  };
}

/** Monthly DPS deposit needed to reach a goal. Example: goal 500000, 6%, 10y -> ≈ 3051 */
export function dpsMonthlyForGoal(goalAmount, annualRatePercent, years) {
  checkPositive("goalAmount", goalAmount);
  checkNonNegative("annualRatePercent", annualRatePercent);
  checkPositive("years", years);
  const months = Math.round(years * 12);
  const r = annualRatePercent / 100 / 12;
  const monthly = r === 0
    ? goalAmount / months
    : (goalAmount * r) / (Math.pow(1 + r, months) - 1);
  return { months, monthlyDeposit: Math.ceil(monthly) };
}

/**
 * Loan EMI (equated monthly instalment), reducing balance.
 * Example: emi(500000, 12, 5) -> monthly ≈ 11122, total ≈ 667333
 */
export function emi(principal, annualRatePercent, years) {
  checkPositive("principal", principal);
  checkNonNegative("annualRatePercent", annualRatePercent);
  checkPositive("years", years);
  const months = Math.round(years * 12);
  const r = annualRatePercent / 100 / 12;
  const monthly = r === 0
    ? principal / months
    : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayable = monthly * months;
  return {
    months,
    monthlyInstalment: Math.round(monthly),
    totalPayable: Math.round(totalPayable),
    totalInterest: Math.round(totalPayable - principal),
    note: "Estimate. Fees, insurance and bank terms are not included.",
  };
}

/**
 * Sanchayapatra profit rates, effective July–December 2026
 * (অর্থ মন্ত্রণালয়ের প্রজ্ঞাপন; authority: জাতীয় সঞ্চয় অধিদপ্তর).
 * First slab = total investment up to ৳7.5 lakh.
 * Source tax is deducted from profit — check the latest rules;
 * no single definitive tax rate is stated here because sources conflict.
 * কেনার আগে বর্তমান হার যাচাই করুন।
 */
export const SANCHAYAPATRA_RATES_2026_H2 = Object.freeze({
  period: "July–December 2026",
  authority: "জাতীয় সঞ্চয় অধিদপ্তর",
  firstSlabLimit: 750000,
  rates: Object.freeze({
    family:      { label: "পরিবার সঞ্চয়পত্র (Family)",        firstSlab: 11.93, secondSlab: 11.80 },
    pensioner:   { label: "পেনশনার সঞ্চয়পত্র (Pensioner)",    firstSlab: 11.98, secondSlab: 11.80 },
    quarterly:   { label: "ত্রৈমাসিক মুনাফাভিত্তিক (Quarterly)", firstSlab: 11.82, secondSlab: 11.77 },
    bangladesh5: { label: "বাংলাদেশ সঞ্চয়পত্র ৫ বছর",          firstSlab: 11.83, secondSlab: 11.80 },
  }),
  note: "Rates change by government notification. Early encashment reduces profit. Family/Pensioner schemes are not open to everyone. Verify current rate before buying.",
});

/**
 * Estimated monthly profit from a Sanchayapatra investment (before source tax).
 * Slab is chosen by total investment amount.
 */
export function sanchayapatraMonthlyProfit(type, amount) {
  const entry = SANCHAYAPATRA_RATES_2026_H2.rates[type];
  if (!entry) {
    throw new TypeError(`type must be one of: ${Object.keys(SANCHAYAPATRA_RATES_2026_H2.rates).join(", ")}`);
  }
  checkPositive("amount", amount);
  const slab = amount <= SANCHAYAPATRA_RATES_2026_H2.firstSlabLimit ? "firstSlab" : "secondSlab";
  const rate = entry[slab];
  return {
    type,
    label: entry.label,
    slab,
    annualRatePercent: rate,
    monthlyProfitBeforeTax: Math.round((amount * rate) / 100 / 12),
    note: "Before source tax deduction. " + SANCHAYAPATRA_RATES_2026_H2.note,
  };
}

/**
 * Bangladesh individual income tax estimate, tax year 2026-27.
 * Tax-free thresholds: general ৳4,00,000; women / age 65+ ৳4,50,000;
 * disabled / third gender ৳5,25,000; war-wounded freedom fighter ৳5,50,000.
 * Slabs above threshold: next ৳3 lakh 10%, ৳4 lakh 15%, ৳5 lakh 20%,
 * ৳20 lakh 25%, remainder 30%. Minimum tax ৳5,000 (first-time filer ৳1,000)
 * when tax is payable. Salary income: one-third or ৳5,00,000 exemption,
 * whichever is lower — pass salaryIncome to apply it.
 * Estimate only, not tax advice. Verify with NBR / a tax adviser.
 */
export function incomeTax({ totalIncome, category = "general", salaryIncome = 0, firstTimeFiler = false } = {}) {
  checkNonNegative("totalIncome", totalIncome);
  checkNonNegative("salaryIncome", salaryIncome);
  if (salaryIncome > totalIncome) {
    throw new TypeError("salaryIncome cannot be greater than totalIncome");
  }
  const thresholds = { general: 400000, womenOrSenior: 450000, disabled: 525000, warWounded: 550000 };
  if (!(category in thresholds)) {
    throw new TypeError(`category must be one of: ${Object.keys(thresholds).join(", ")}`);
  }
  const salaryExemption = salaryIncome > 0 ? Math.min(salaryIncome / 3, 500000) : 0;
  const taxableIncome = Math.max(0, totalIncome - salaryExemption);
  const threshold = thresholds[category];
  let remaining = Math.max(0, taxableIncome - threshold);
  const slabs = [
    [300000, 0.10], [400000, 0.15], [500000, 0.20], [2000000, 0.25], [Infinity, 0.30],
  ];
  let tax = 0;
  const breakdown = [];
  for (const [width, rate] of slabs) {
    if (remaining <= 0) break;
    const inSlab = Math.min(remaining, width);
    const slabTax = inSlab * rate;
    breakdown.push({ amount: Math.round(inSlab), ratePercent: rate * 100, tax: Math.round(slabTax) });
    tax += slabTax;
    remaining -= inSlab;
  }
  const minimumTax = firstTimeFiler ? 1000 : 5000;
  if (tax > 0 && tax < minimumTax) tax = minimumTax;
  return {
    taxYear: "2026-27",
    category,
    taxFreeThreshold: threshold,
    salaryExemption: Math.round(salaryExemption),
    taxableIncome: Math.round(taxableIncome),
    taxPayable: Math.round(tax),
    breakdown,
    note: "Estimate only, not tax advice. Investment rebate and other adjustments are not included. Verify with NBR.",
  };
}

/** Zakat: 2.5% of zakatable wealth above nisab (nisab value changes — pass it in). */
export function zakat(zakatableWealth, nisab) {
  checkNonNegative("zakatableWealth", zakatableWealth);
  checkNonNegative("nisab", nisab);
  const due = zakatableWealth >= nisab ? zakatableWealth * 0.025 : 0;
  return { zakatableWealth, nisab, zakatDue: Math.round(due), ratePercent: 2.5 };
}

export default {
  formatBDT, dpsMaturity, dpsMonthlyForGoal, emi,
  SANCHAYAPATRA_RATES_2026_H2, sanchayapatraMonthlyProfit, incomeTax, zakat,
};
