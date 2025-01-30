export type MeasurementUnit =
  | "Square Feet"
  | "Guntha"
  | "Hectare"
  | "Ground"
  | "Bigha"
  | "Square Meter"
  | "Gaj";

// Size of one unit expressed in square feet
export const SQ_FT_PER_UNIT: Record<MeasurementUnit, number> = {
  "Square Feet": 1,
  Guntha: 1089,
  Hectare: 107639,
  Ground: 2400,
  Bigha: 27000,
  "Square Meter": 10.7639,
  Gaj: 9,
};

export const AREA_UNITS = Object.keys(SQ_FT_PER_UNIT) as MeasurementUnit[];

export const UNIT_DESCRIPTIONS: Record<MeasurementUnit, string> = {
  "Square Feet": "Commonly used in real estate, 1 sq ft = 0.0929 sq m",
  Guntha: "Traditional unit used in Maharashtra and Karnataka, 1 Guntha ≈ 1,089 sq ft",
  Hectare: "Metric unit, 1 Hectare = 107,639 sq ft",
  Ground: "Used in Tamil Nadu, 1 Ground = 2,400 sq ft",
  Bigha: "Used in North India, varies by region (typically 27,000 sq ft)",
  "Square Meter": "Standard metric unit, 1 sq m = 10.764 sq ft",
  Gaj: "Used in parts of North India, 1 Gaj = 9 sq ft",
};

/** Converts between any two units by going through square feet. */
export function convertArea(value: number, from: MeasurementUnit, to: MeasurementUnit): number {
  return (value * SQ_FT_PER_UNIT[from]) / SQ_FT_PER_UNIT[to];
}
