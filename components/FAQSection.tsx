"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: "How do I determine the right price to list my property?",
    answer: "Consult a professional appraisal and comparative market analysis to set a competitive price.",
  },
  {
    question: "What are the steps involved in buying a home?",
    answer: "Get pre-approved, search listings, make an offer, conduct inspections, finalize financing, and close.",
  },
  {
    question: "What are the benefits of investing in real estate?",
    answer: "Real estate offers appreciation, passive income, tax advantages, diversification, and leverage opportunities.",
  },
  {
    question: "How can I make my property more attractive to buyers?",
    answer: "Enhance curb appeal, declutter, make repairs, stage the home, and use professional photography.",
  },
  {
    question: "What should I consider when choosing a neighborhood to buy in?",
    answer: "Consider proximity to work, schools, amenities, safety, future development, and the community vibe.",
  }
];

const FAQSection: React.FC = () => {
  return (
    <div className="bg-gradient-to-b from-gray-50 to-white py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left Side - Header */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="lg:w-1/3"
          >
            <div className="sticky top-24">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-blue-600">
                  Questions
                </span>{" "}
                & Answers
              </h2>
              
              <p className="text-lg text-gray-600 mb-8">
                Can't find what you're looking for? Our team is ready to help you with any questions about real estate.
              </p>
              
              <div className="h-1 w-20 bg-gradient-to-r from-green-500 to-blue-500 mb-8 rounded-full"></div>
              
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-8 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={() => window.location.href = "mailto:support@example.com"}
              >
                <div className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                  Contact Our Team
                </div>
              </motion.button>
            </div>
          </motion.div>

          {/* Right Side - FAQ Items */}
          <div className="lg:w-2/3 space-y-4">
            {faqData.map((item, index) => (
              <FAQItem 
                key={index} 
                question={item.question} 
                answer={item.answer} 
                index={index}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const FAQItem: React.FC<FAQItem & { index: number }> = ({ question, answer, index }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true, margin: "-50px" }}
      className="overflow-hidden"
    >
      <motion.div
        className={`p-6 rounded-xl cursor-pointer transition-all duration-300 ${isOpen ? 'bg-white shadow-lg border border-gray-100' : 'bg-gray-50 hover:bg-gray-100'}`}
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.01 }}
      >
        <div className="flex justify-between items-center">
          <h3 className="text-lg md:text-xl font-semibold text-gray-800 pr-4">
            {question}
          </h3>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="flex-shrink-0"
          >
            <svg
              className={`w-6 h-6 ${isOpen ? 'text-blue-600' : 'text-gray-500'}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </motion.div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="pt-4 pb-2">
                <p className="text-gray-600">{answer}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default FAQSection;