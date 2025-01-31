const MS_PER_DAY = 24 * 60 * 60 * 1000;

const pluralize = (count: number, unit: string): string =>
  `${count} ${unit}${count === 1 ? "" : "s"} ago`;

/**
 * "Today", "3 days ago", "2 months ago", "1 year ago".
 * Dates in the future are treated as "Today" instead of producing negative values.
 */
export function formatRelativeDate(date: Date, now: Date = new Date()): string {
  const days = Math.max(Math.floor((now.getTime() - date.getTime()) / MS_PER_DAY), 0);

  if (days < 1) return "Today";
  if (days < 30) return pluralize(days, "day");
  if (days < 365) return pluralize(Math.floor(days / 30), "month");
  return pluralize(Math.floor(days / 365), "year");
}
