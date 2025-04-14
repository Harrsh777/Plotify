"use client";
import React, { useState, useEffect } from "react";
import { FaExchangeAlt, FaInfoCircle, FaCalculator } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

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

const measurementUnits: Record<MeasurementUnit, number> = {
  "Square Feet": 1,
  Guntha: 0.001,
  Hectare: 0.000247105,
  Ground: 0.00247105,
  Bigha: 0.005,
  "Square Meter": 10.7639,
  Gaj: 9,
};

const unitDescriptions: Record<MeasurementUnit, string> = {
  "Square Feet": "Commonly used in real estate, 1 sq ft = 0.0929 sq m",
  "Guntha": "Traditional unit used in Maharashtra and Karnataka, 1 Guntha ≈ 1,089 sq ft",
  "Hectare": "Metric unit, 1 Hectare = 107,639 sq ft",
  "Ground": "Used in Tamil Nadu, 1 Ground = 2,400 sq ft",
  "Bigha": "Used in North India, varies by region (typically 27,000 sq ft)",
  "Square Meter": "Standard metric unit, 1 sq m = 10.764 sq ft",
  "Gaj": "Used in parts of North India, 1 Gaj = 9 sq ft"
};

const AreaConverter = () => {
  const [selectedState, setSelectedState] = useState(states[0]);
  const [inputValue, setInputValue] = useState(1);
  const [fromUnit, setFromUnit] = useState<MeasurementUnit>("Square Feet");
  const [toUnit, setToUnit] = useState<MeasurementUnit>("Square Meter");
  const [convertedValue, setConvertedValue] = useState<number | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showFromTooltip, setShowFromTooltip] = useState(false);
  const [showToTooltip, setShowToTooltip] = useState(false);

  useEffect(() => {
    if (inputValue > 0) {
      handleConversion();
    }
  }, [inputValue, fromUnit, toUnit, selectedState]);

  const handleConversion = () => {
    const baseValue = inputValue * measurementUnits[fromUnit];
    const result = baseValue / measurementUnits[toUnit];
    setConvertedValue(result);
  };

  const swapUnits = () => {
    setIsFlipped(!isFlipped);
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-2xl overflow-hidden w-full max-w-3xl"
      >
        <div className="bg-gradient-to-r from-blue-300 to-blue-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold flex items-center">
                <FaCalculator className="mr-2" />
                Area Converter
              </h1>
              <p className="text-white mt-1">
                Convert between different area measurement units
              </p>
            </div>
            <div className="bg-white/20 rounded-lg px-3 py-1 text-sm">
              {selectedState}
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              Select State (for regional units)
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            >
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              Enter Value
            </label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(Number(e.target.value))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-700 transition text-lg font-semibold"
              min="0"
            />
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex-1 w-full">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-gray-700 font-medium">From</label>
                <div 
                  className="relative"
                  onMouseEnter={() => setShowFromTooltip(true)}
                  onMouseLeave={() => setShowFromTooltip(false)}
                >
                  <FaInfoCircle className="text-blue-500 cursor-pointer" />
                  {showFromTooltip && (
                    <div className="absolute z-10 left-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-lg border border-gray-200">
                      <p className="text-sm text-gray-700">{unitDescriptions[fromUnit]}</p>
                    </div>
                  )}
                </div>
              </div>
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value as MeasurementUnit)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              >
                {Object.keys(measurementUnits).map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <motion.button
              onClick={swapUnits}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-3 bg-blue-100 rounded-full text-blue-600 hover:bg-blue-200 transition"
              aria-label="Swap units"
            >
              <FaExchangeAlt className="text-xl" />
            </motion.button>

            <div className="flex-1 w-full">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-gray-700 font-medium">To</label>
                <div 
                  className="relative"
                  onMouseEnter={() => setShowToTooltip(true)}
                  onMouseLeave={() => setShowToTooltip(false)}
                >
                  <FaInfoCircle className="text-blue-500 cursor-pointer" />
                  {showToTooltip && (
                    <div className="absolute z-10 right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-lg border border-gray-200">
                      <p className="text-sm text-gray-700">{unitDescriptions[toUnit]}</p>
                    </div>
                  )}
                </div>
              </div>
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value as MeasurementUnit)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              >
                {Object.keys(measurementUnits).map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <AnimatePresence>
            {convertedValue !== null && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-blue-50 rounded-xl p-6 border border-blue-100"
              >
                <div className="text-center">
                  <p className="text-gray-600 mb-2">Conversion Result</p>
                  <h3 className="text-3xl font-bold text-blue-600 mb-2">
                    {convertedValue.toFixed(4)} <span className="text-gray-700">{toUnit}</span>
                  </h3>
                  <p className="text-gray-600">
                    {inputValue} {fromUnit} = {convertedValue.toFixed(4)} {toUnit}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6 text-center text-gray-500 text-sm">
            <p>Note: Conversion rates may vary slightly by region</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AreaConverter;