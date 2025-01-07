export interface EmiBreakdown {
  /** Monthly instalment, unrounded */
  emi: number;
  totalInterest: number;
  totalAmount: number;
  /** Share of the total repayment that is principal, 0-100 */
  principalShare: number;
}

/**
 * Standard reducing-balance EMI:
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * where r is the monthly rate and n the number of monthly instalments.
 *
 * A 0% rate has no interest, so the formula (which divides by zero) is bypassed
 * and the principal is simply split evenly across the months.
 */
export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  tenureYears: number
): EmiBreakdown {
  const months = Math.max(Math.round(tenureYears * 12), 1);
  const monthlyRate = annualRatePercent / 12 / 100;

  let emi: number;
  if (monthlyRate === 0) {
    emi = principal / months;
  } else {
    const growth = Math.pow(1 + monthlyRate, months);
    emi = (principal * monthlyRate * growth) / (growth - 1);
  }

  const totalAmount = emi * months;
  const totalInterest = totalAmount - principal;

  return {
    emi,
    totalInterest,
    totalAmount,
    principalShare: totalAmount > 0 ? (principal / totalAmount) * 100 : 100,
  };
}
