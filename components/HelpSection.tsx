"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "./Modal";
import Modal1 from "./Modal1";
import InvestmentHotspotModal from "./InvestmentHotspotModal";
import ResearchInsightsModal from "./Modal2";

const HelpSection: React.FC = () => {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const toggleModal = (modalName: string | null) => {
    setActiveModal(activeModal === modalName ? null : modalName);
  };

  const toolCards = [
    {
      id: "rates",
      title: "Rates & Trends",
      description: "Know all about Property Rates & Trends in your city",
      icon: "/images/interest-rate.png",
      modal: "rates",
      color: "bg-blue-50",
      iconColor: "text-blue-600"
    },
    {
      id: "emi",
      title: "EMI Calculator",
      description: "Know how much you'll have to pay every month on your loan",
      icon: "/images/calculator.png",
      modal: "emi",
      color: "bg-purple-50",
      iconColor: "text-purple-600"
    },
    {
      id: "hotspot",
      title: "Investment Hotspot",
      description: "Discover the top localities in your city for investment",
      icon: "/images/investment.png",
      modal: "hotspot",
      color: "bg-green-50",
      iconColor: "text-green-600"
    },
    {
      id: "research",
      title: "Research Insights",
      description: "Get experts insights and research reports on real estate",
      icon: "/images/research.png",
      modal: "research",
      color: "bg-orange-50",
      iconColor: "text-orange-600"
    }
  ];

  return (
    <section className="py-12 w-full bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Advice & Tools</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Powerful resources to help you make informed real estate decisions
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {toolCards.map((card) => (
            <motion.div
              key={card.id}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              className="relative group"
            >
              <div className={`absolute inset-0 ${card.color} rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
              <div className="relative border border-gray-200 rounded-xl p-6 flex flex-col items-start bg-white h-full transition-all duration-300 group-hover:shadow-lg">
                <div className={`w-14 h-14 ${card.color} rounded-lg flex items-center justify-center mb-4`}>
                  <img 
                    src={card.icon} 
                    alt={card.title} 
                    className={`w-8 h-8 ${card.iconColor}`}
                  />
                </div>
                <h3 className="font-bold mb-3 text-xl text-gray-900">{card.title}</h3>
                <p className="text-gray-600 mb-6 flex-grow">{card.description}</p>
                <button
                  onClick={() => toggleModal(card.modal)}
                  className="mt-auto flex items-center font-semibold text-gray-800 hover:text-blue-600 transition-colors"
                >
                  View now
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Modals */}
        <Modal isOpen={activeModal === "emi"} onClose={() => toggleModal(null)} />
        <Modal1 isOpen={activeModal === "rates"} onClose={() => toggleModal(null)} />
        <InvestmentHotspotModal isOpen={activeModal === "hotspot"} onClose={() => toggleModal(null)} />
        <ResearchInsightsModal isOpen={activeModal === "research"} onClose={() => toggleModal(null)} />
      </div>
    </section>
  );
};

export default HelpSection;