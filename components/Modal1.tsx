"use client";
// File: components/RatesTrendsModal.tsx

import React, { useEffect } from "react";
import { FaTimes } from "react-icons/fa";
import { Line } from "react-chartjs-2";
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

interface RatesTrendsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LABELS = ["Q1 FY11", "Q1 FY12", "Q1 FY13", "Q1 FY14", "Q1 FY15", "Q1 FY16", "Q1 FY17", "Q1 FY18", "Q1 FY19", "Q1 FY20", "Q1 FY21"];
const HPI_VALUES = [94.2, 116, 142.6, 162.3, 188, 215.3, 231.1, 251.2, 264.6, 273.7, 281.4];

// Compound annual growth rate across the whole series
const first = HPI_VALUES[0];
const last = HPI_VALUES[HPI_VALUES.length - 1];
const CAGR = (Math.pow(last / first, 1 / (HPI_VALUES.length - 1)) - 1) * 100;

// Chart config is static, so it lives at module level instead of being rebuilt on every render
const data = {
  labels: LABELS,
  datasets: [
    {
      label: "Growth of all-India HPI",
      data: HPI_VALUES,
      fill: false,
      backgroundColor: "rgba(75,192,192,0.4)",
      borderColor: "rgba(75,192,192,1)",
      tension: 0.1,
      pointHoverBackgroundColor: 'red',
      pointHoverRadius: 8,
    },
  ],
};

const options = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      title: { display: true, text: "House Price Index" },
    },
  },
  plugins: {
    tooltip: {
      enabled: true,
      callbacks: {
        label: function (context: any) {
          return `Index: ${context.raw}`;
        },
      },
    },
  },
};

const RatesTrendsModal: React.FC<RatesTrendsModalProps> = ({ isOpen, onClose }) => {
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
      className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rates-trends-title"
        className="bg-white rounded-lg shadow-lg w-full max-w-4xl p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
          onClick={onClose}
          aria-label="Close"
        >
          <FaTimes size={24} />
        </button>
        <h2 id="rates-trends-title" className="text-2xl font-bold mb-2 text-center">
          Growth of all-India HPI
        </h2>
        <p className="mb-6 text-center text-sm text-gray-500">
          House prices grew about {CAGR.toFixed(1)}% per year between {LABELS[0]} and {LABELS[LABELS.length - 1]}.
        </p>
        <div className="relative h-[350px] w-full">
          <Line data={data} options={options} />
        </div>
      </div>
    </div>
  );
};

export default RatesTrendsModal;
