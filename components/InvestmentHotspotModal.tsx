// InvestmentHotspotModal.tsx
"use client";
import React, { useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

// Props interface to control modal open state and close function
interface InvestmentHotspotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Data for the chart based on your provided image
const data = [
  { name: "Gautam Budh Nagar", GDP: 91317.25 },
  { name: "Lucknow", GDP: 44264.01 },
  { name: "Allahabad", GDP: 43077.70 },
  { name: "Agra", GDP: 42184.16 },
  { name: "Kanpur Nagar", GDP: 39682.32 },
  { name: "Meerut", GDP: 39464.07 },
  { name: "Bareilly", GDP: 37337.05 },
  { name: "Chhatrapati Shahu Ji Maharaj Nagar", GDP: 37246.39 },
  { name: "Bulandshahr", GDP: 29168.49 },
  { name: "Saharanpur", GDP: 24208.97 },
];

const HIGHLIGHT_COLOR = "#3f51b5";
const BAR_COLOR = "#00bcd4";

// Long district names would overflow the Y axis, so shorten them for the tick labels
const shortenLabel = (value: string, maxLength = 18): string =>
  value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value;

// Axis values like 91317.25 -> "91.3k" to keep the X axis readable
const formatCompact = (value: number): string =>
  value >= 1000 ? `${(value / 1000).toFixed(0)}k` : String(value);

const topDistrict = data[0];

const InvestmentHotspotModal: React.FC<InvestmentHotspotModalProps> = ({ isOpen, onClose }) => {
  // Close on Escape while the modal is open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="investment-hotspot-title"
        className="bg-white p-6 rounded-lg shadow-lg w-11/12 md:w-3/4 lg:w-1/2 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-2 right-2 text-gray-600 hover:text-gray-900"
        >
          &#x2715;
        </button>
        <h2 id="investment-hotspot-title" className="text-2xl font-bold mb-1">
          Investment Hotspot
        </h2>
        <p className="mb-4 text-sm text-gray-500">
          {topDistrict.name} leads with a GDP of {topDistrict.GDP.toLocaleString("en-IN")}.
        </p>
        <div className="flex justify-center">
          <ResponsiveContainer width="100%" height={400}>
            {/* @ts-expect-error Recharts type incompatibility with React 18+ */}
            <BarChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <XAxis type="number" tickFormatter={formatCompact} />
              <YAxis dataKey="name" type="category" width={150} tickFormatter={shortenLabel} />
              <Tooltip formatter={(value) => Number(value).toLocaleString("en-IN")} />
              <Bar dataKey="GDP" fill={BAR_COLOR}>
                {data.map((entry, index) => (
                  <Cell key={entry.name} fill={index === 0 ? HIGHLIGHT_COLOR : BAR_COLOR} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default InvestmentHotspotModal;
