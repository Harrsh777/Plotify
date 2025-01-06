/**
 * Shared number formatters so every component shows figures the same way.
 */

// 1234567.8 -> "₹12,34,568" (Indian digit grouping, rounded to whole rupees)
export const formatINR = (value: number): string =>
  `₹${Math.round(value).toLocaleString("en-IN")}`;

// 91317.25 -> "91k"; values under 1,000 are returned as they are
export const formatCompactNumber = (value: number): string =>
  value >= 1000 ? `${(value / 1000).toFixed(0)}k` : String(value);

// Up to `maxFractionDigits` decimals without trailing zeros, with Indian digit grouping
export const formatDecimal = (value: number, maxFractionDigits: number = 4): string =>
  value.toLocaleString("en-IN", { maximumFractionDigits: maxFractionDigits });
