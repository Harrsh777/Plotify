"use client";
import React, { useId, useMemo, useState } from "react";
import { FaExchangeAlt, FaInfoCircle, FaCalculator } from "react-icons/fa";
import { motion } from "framer-motion";

type MeasurementUnit =
  | "Square Feet"
  | "Guntha"
  | "Hectare"
  | "Ground"
  | "Bigha"
  | "Square Meter"
  | "Gaj";

const states = [
  "Madhya Pradesh",
  "Maharashtra",
  "Tamil Nadu",
  "Karnataka",
  "Uttar Pradesh",
  "Gujarat",
  "Rajasthan",
  "West Bengal",
  "Andhra Pradesh",
  "Odisha",
  "Punjab",
  "Haryana",
];

// Size of one unit expressed in square feet. These now match the descriptions below;
// the previous factors for Guntha, Hectare, Ground and Bigha were inverted or off by orders of magnitude.
const SQ_FT_PER_UNIT: Record<MeasurementUnit, number> = {
  "Square Feet": 1,
  Guntha: 1089,
  Hectare: 107639,
  Ground: 2400,
  Bigha: 27000,
  "Square Meter": 10.7639,
  Gaj: 9,
};

const UNITS = Object.keys(SQ_FT_PER_UNIT) as MeasurementUnit[];

const unitDescriptions: Record<MeasurementUnit, string> = {
  "Square Feet": "Commonly used in real estate, 1 sq ft = 0.0929 sq m",
  "Guntha": "Traditional unit used in Maharashtra and Karnataka, 1 Guntha ≈ 1,089 sq ft",
  "Hectare": "Metric unit, 1 Hectare = 107,639 sq ft",
  "Ground": "Used in Tamil Nadu, 1 Ground = 2,400 sq ft",
  "Bigha": "Used in North India, varies by region (typically 27,000 sq ft)",
  "Square Meter": "Standard metric unit, 1 sq m = 10.764 sq ft",
  "Gaj": "Used in parts of North India, 1 Gaj = 9 sq ft"
};

// Up to 4 decimals, without trailing zeros, with thousands separators
const formatNumber = (value: number): string =>
  value.toLocaleString("en-IN", { maximumFractionDigits: 4 });

const SELECT_CLASSES =
  "w-full p-2 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm md:text-base";

interface UnitInfoProps {
  description: string;
  align: "left" | "right";
}

// Info icon that works with hover, tap and keyboard (it was a click-only div before)
const UnitInfo: React.FC<UnitInfoProps> = ({ description, align }) => {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setOpen(false)}
        aria-label="About this unit"
        aria-describedby={open ? tooltipId : undefined}
        className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <FaInfoCircle className="text-blue-500 cursor-pointer text-sm md:text-base" />
      </button>
      {open && (
        <div
          id={tooltipId}
          role="tooltip"
          className={`absolute z-10 ${align === "left" ? "left-0" : "right-0"} mt-2 w-48 md:w-64 p-2 md:p-3 bg-white shadow-lg rounded-lg border border-gray-200 text-xs md:text-sm`}
        >
          {description}
        </div>
      )}
    </div>
  );
};

const AreaConverter = () => {
  const [selectedState, setSelectedState] = useState(states[0]);
  // Kept as a string so the field can be empty while typing
  const [inputValue, setInputValue] = useState("1");
  const [fromUnit, setFromUnit] = useState<MeasurementUnit>("Square Feet");
  const [toUnit, setToUnit] = useState<MeasurementUnit>("Square Meter");

  const ids = { state: useId(), value: useId(), from: useId(), to: useId() };

  const numericValue = Number(inputValue);
  const isValid = inputValue.trim() !== "" && Number.isFinite(numericValue) && numericValue >= 0;

  // Derived during render, so there is no effect-plus-state round trip
  const convertedValue = useMemo(() => {
    if (!isValid) return null;
    return (numericValue * SQ_FT_PER_UNIT[fromUnit]) / SQ_FT_PER_UNIT[toUnit];
  }, [isValid, numericValue, fromUnit, toUnit]);

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-2xl overflow-hidden w-full max-w-3xl"
      >
        {/* Header - Adjusted for mobile */}
        <div className="bg-gradient-to-r from-blue-300 to-blue-600 p-4 md:p-6 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <h1 className="text-xl md:text-2xl font-bold flex items-center">
                <FaCalculator className="mr-2" aria-hidden="true" />
                Area Converter
              </h1>
              <p className="text-white text-sm md:text-base mt-1">
                Convert between different area measurement units
              </p>
            </div>
            <div className="bg-white/20 rounded-lg px-3 py-1 text-xs md:text-sm self-start md:self-auto">
              {selectedState}
            </div>
          </div>
        </div>

        <div className="p-4 md:p-6">
          {/* State Selector - Full width on mobile */}
          <div className="mb-4 md:mb-6">
            <label htmlFor={ids.state} className="block text-gray-700 text-sm md:text-base font-medium mb-1 md:mb-2">
              Select State (for regional units)
            </label>
            <select
              id={ids.state}
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className={SELECT_CLASSES}
            >
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          {/* Input Value - Adjusted spacing */}
          <div className="mb-4 md:mb-6">
            <label htmlFor={ids.value} className="block text-gray-700 text-sm md:text-base font-medium mb-1 md:mb-2">
              Enter Value
            </label>
            <input
              id={ids.value}
              type="number"
              inputMode="decimal"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              aria-invalid={!isValid}
              aria-describedby={!isValid ? `${ids.value}-error` : undefined}
              className="w-full p-2 md:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-700 transition text-base md:text-lg font-semibold"
              min="0"
            />
            {!isValid && (
              <p id={`${ids.value}-error`} className="mt-1 text-sm text-red-600">
                Enter a number that is 0 or greater.
              </p>
            )}
          </div>

          {/* Conversion Units - Stacked on mobile */}
          <div className="flex flex-col items-center gap-4 mb-6 md:flex-row md:justify-between md:gap-6 md:mb-8">
            <div className="w-full">
              <div className="flex items-center justify-between mb-1 md:mb-2">
                <label htmlFor={ids.from} className="block text-gray-700 text-sm md:text-base font-medium">From</label>
                <UnitInfo description={unitDescriptions[fromUnit]} align="left" />
              </div>
              <select
                id={ids.from}
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value as MeasurementUnit)}
                className={SELECT_CLASSES}
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <motion.button
              type="button"
              onClick={swapUnits}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 md:p-3 bg-blue-100 rounded-full text-blue-600 hover:bg-blue-200 transition transform rotate-90 md:rotate-0"
              aria-label="Swap units"
            >
              <FaExchangeAlt className="text-lg md:text-xl" />
            </motion.button>

            <div className="w-full">
              <div className="flex items-center justify-between mb-1 md:mb-2">
                <label htmlFor={ids.to} className="block text-gray-700 text-sm md:text-base font-medium">To</label>
                <UnitInfo description={unitDescriptions[toUnit]} align="right" />
              </div>
              <select
                id={ids.to}
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value as MeasurementUnit)}
                className={SELECT_CLASSES}
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Result - announced to screen readers when it changes */}
          <div role="status" aria-live="polite">
            {convertedValue !== null && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-blue-50 rounded-xl p-4 md:p-6 border border-blue-100"
              >
                <div className="text-center">
                  <p className="text-gray-600 text-sm md:text-base mb-1 md:mb-2">Conversion Result</p>
                  <h3 className="text-2xl md:text-3xl font-bold text-blue-600 mb-1 md:mb-2">
                    {formatNumber(convertedValue)} <span className="text-gray-700">{toUnit}</span>
                  </h3>
                  <p className="text-gray-600 text-sm md:text-base">
                    {formatNumber(numericValue)} {fromUnit} = {formatNumber(convertedValue)} {toUnit}
                  </p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Footer note */}
          <div className="mt-4 md:mt-6 text-center text-gray-500 text-xs md:text-sm">
            <p>Note: Conversion rates may vary slightly by region</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AreaConverter;
