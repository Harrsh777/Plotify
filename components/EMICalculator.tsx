"use client";
import React, { useMemo, useState } from "react";

const formatINR = (value: number): string =>
  `₹${Math.round(value).toLocaleString("en-IN")}`;

interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}) => {
  const progress = ((value - min) / (max - min)) * 100;

  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2">
        <label htmlFor={id} className="text-sm font-medium text-gray-600">
          {label}
        </label>
        <span className="px-3 py-1 text-sm font-semibold text-emerald-700 bg-emerald-50 rounded-full">
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-emerald-600"
        style={{
          background: `linear-gradient(to right, #059669 ${progress}%, #e5e7eb ${progress}%)`,
        }}
      />
      <div className="flex justify-between mt-1 text-xs text-gray-400">
        <span>{min.toLocaleString("en-IN")}</span>
        <span>{max.toLocaleString("en-IN")}</span>
      </div>
    </div>
  );
};

const EMICalculator: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState<number>(1000000);
  const [interestRate, setInterestRate] = useState<number>(6.5);
  const [loanTenure, setLoanTenure] = useState<number>(5);

  const { emi, totalInterest, totalAmount, principalShare } = useMemo(() => {
    const monthlyRate = interestRate / 12 / 100;
    const tenureMonths = loanTenure * 12;
    const growth = Math.pow(1 + monthlyRate, tenureMonths);
    const monthlyPayment = (loanAmount * monthlyRate * growth) / (growth - 1);
    const interest = monthlyPayment * tenureMonths - loanAmount;

    return {
      emi: monthlyPayment,
      totalInterest: interest,
      totalAmount: loanAmount + interest,
      principalShare: (loanAmount / (loanAmount + interest)) * 100,
    };
  }, [loanAmount, interestRate, loanTenure]);

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg w-full max-w-lg mx-auto">
      <h2 className="text-2xl font-bold text-gray-900">Home Loan EMI Calculator</h2>
      <p className="mt-1 mb-6 text-sm text-gray-500">
        Adjust the sliders to estimate your monthly repayment.
      </p>

      <SliderField
        id="loan-amount"
        label="Loan amount"
        value={loanAmount}
        min={100000}
        max={10000000}
        step={10000}
        display={formatINR(loanAmount)}
        onChange={setLoanAmount}
      />
      <SliderField
        id="interest-rate"
        label="Rate of interest (p.a)"
        value={interestRate}
        min={1}
        max={15}
        step={0.1}
        display={`${interestRate.toFixed(1)}%`}
        onChange={setInterestRate}
      />
      <SliderField
        id="loan-tenure"
        label="Loan tenure"
        value={loanTenure}
        min={1}
        max={30}
        step={1}
        display={`${loanTenure} ${loanTenure === 1 ? "Yr" : "Yrs"}`}
        onChange={setLoanTenure}
      />

      {/* Highlighted EMI result */}
      <div className="p-4 mb-5 text-center rounded-xl bg-emerald-600 text-white">
        <p className="text-sm opacity-90">Monthly EMI</p>
        <p className="text-3xl font-bold">{formatINR(emi)}</p>
      </div>

      {/* Principal vs interest breakdown */}
      <div className="mb-3">
        <div
          className="flex h-3 overflow-hidden rounded-full bg-amber-400"
          role="img"
          aria-label={`Principal ${principalShare.toFixed(0)}%, interest ${(100 - principalShare).toFixed(0)}%`}
        >
          <div
            className="bg-emerald-600 transition-all duration-300"
            style={{ width: `${principalShare}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600" /> Principal
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> Interest
          </span>
        </div>
      </div>

      <dl className="divide-y divide-gray-100 text-sm">
        <div className="flex justify-between py-2">
          <dt className="text-gray-500">Principal amount</dt>
          <dd className="font-semibold text-gray-900">{formatINR(loanAmount)}</dd>
        </div>
        <div className="flex justify-between py-2">
          <dt className="text-gray-500">Total interest</dt>
          <dd className="font-semibold text-gray-900">{formatINR(totalInterest)}</dd>
        </div>
        <div className="flex justify-between py-2">
          <dt className="text-gray-500">Total amount payable</dt>
          <dd className="font-semibold text-gray-900">{formatINR(totalAmount)}</dd>
        </div>
      </dl>
    </div>
  );
};

export default EMICalculator;
