/** Percentage change from `from` to `to`, e.g. percentChange(100, 150) === 50. */
export const percentChange = (from: number, to: number): number =>
  from === 0 ? 0 : ((to - from) / from) * 100;

/**
 * Compound annual growth rate, as a percentage.
 * `periods` is the number of compounding steps between the first and last value.
 */
export const cagr = (first: number, last: number, periods: number): number =>
  first <= 0 || periods <= 0 ? 0 : (Math.pow(last / first, 1 / periods) - 1) * 100;
