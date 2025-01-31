export interface RatingSummary {
  /** Mean rating, 0 when there are no ratings */
  average: number;
  /** counts[0] is the number of 1-star ratings ... counts[4] the number of 5-star ratings */
  counts: number[];
  total: number;
}

/** Builds the average and per-star distribution shown above the reviews list. */
export function summarizeRatings(ratings: number[]): RatingSummary {
  const counts = [0, 0, 0, 0, 0];
  let sum = 0;
  let total = 0;

  for (const rating of ratings) {
    // Ignore anything outside 1-5 instead of corrupting the distribution
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) continue;
    counts[rating - 1] += 1;
    sum += rating;
    total += 1;
  }

  return { average: total ? sum / total : 0, counts, total };
}
