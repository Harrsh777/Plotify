"use client";
import React, { useState } from "react";
import { FaUserTie, FaHeadset, FaDollarSign, FaBuilding } from "react-icons/fa"; // Example icons

const FEATURES = [
  {
    icon: <FaUserTie size={32} color="black" />,
    title: "Expert Advisor",
    description:
      "Experienced property consultants guide you in finding the perfect home or investment.",
  },
  {
    icon: <FaHeadset size={32} color="black" />,
    title: "Effective Support",
    description: "Prompt assistance for all your real estate queries and concerns.",
  },
  {
    icon: <FaDollarSign size={32} color="black" />,
    title: "Low Fees",
    description: "Competitive service fees to ensure maximum value for your investment",
  },
  {
    icon: <FaBuilding size={32} color="black" />,
    title: "Loan Facility",
    description: "Access flexible home loan options tailored to your financial needs",
  },
];

const ClientSection: React.FC = () => {
  const [callbackRequested, setCallbackRequested] = useState(false);

  return (
    <section className="flex flex-col items-center gap-10 bg-[#f9f9f9] px-6 py-16 md:px-12 lg:flex-row lg:items-start lg:px-[2cm] lg:py-[3cm]">
      {/* Left Side */}
      <div className="w-full lg:w-2/5 lg:pr-10">
        <h2 className="mb-2.5 text-3xl font-bold leading-tight md:text-5xl">
          15k+ clients base & growing.
        </h2>
        <p className="mb-8 text-lg text-gray-500 md:text-xl">
          Your success is our mission. As business advisors, we offer expert
          guidance, unlocking your potential for growth and profitability.
        </p>

        {/* Request a Callback Button */}
        <button
          type="button"
          disabled={callbackRequested}
          onClick={() => setCallbackRequested(true)} // Simulating a working button
          className="rounded-md bg-green-600 px-8 py-3 text-lg text-white transition-colors hover:bg-green-700 disabled:cursor-default disabled:bg-green-800"
        >
          {callbackRequested ? "Request received ✓" : "Request a Callback →"}
        </button>
        {callbackRequested && (
          <p role="status" className="mt-3 text-sm text-green-700">
            Callback request sent! We will contact you soon.
          </p>
        )}
      </div>

      {/* Right Side (Features) */}
      <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:w-3/5">
        {FEATURES.map((feature) => (
          <FeatureBox key={feature.title} {...feature} />
        ))}
      </div>
    </section>
  );
};

interface FeatureBoxProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureBox: React.FC<FeatureBoxProps> = ({ icon, title, description }) => {
  return (
    <div>
      <div className="mb-2.5">{icon}</div> {/* Icon above the title */}
      <h3 className="mb-2.5 text-[22px] font-bold">{title}</h3>
      <p className="text-lg text-gray-500">{description}</p>
    </div>
  );
};

export default ClientSection;
