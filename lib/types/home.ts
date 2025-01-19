/**
 * Shape of a property card as passed to HomeCard and the home carousels.
 * Shared so the carousels and their data sources agree on the same fields.
 */
export interface HomeSummary {
  id: string;
  images: string[];
  title: string;
  country: string;
  city: string;
  price: string | number;
  rating?: number;
  amenities?: string[];
}

/** A listing that is still being built, with optional progress information. */
export interface UnderConstructionHome extends HomeSummary {
  /** Free-form estimated completion, e.g. "Dec 2025" */
  completionDate?: string;
  /** Construction progress from 0 to 100 */
  progress?: number;
}
