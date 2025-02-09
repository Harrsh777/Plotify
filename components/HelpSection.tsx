"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FiTrendingUp,
  FiMapPin,
  FiBarChart,
  FiArrowRight,
  FiStar,
  FiUsers,
  FiClock,
  FiCheckCircle,
  FiZap,
  FiTarget,
  FiAward
} from "react-icons/fi";
import { FaCalculator } from "react-icons/fa";
import Modal from "./Modal";
import Modal1 from "./Modal1";
import InvestmentHotspotModal from "./InvestmentHotspotModal";
import ResearchInsightsModal from "./Modal2";

type ToolId = "rates" | "emi" | "hotspot" | "research";

// Static content lives outside the component so it isn't rebuilt on every render
const TOOL_CARDS = [
  {
    id: "rates" as ToolId,
    title: "Rates & Trends",
    description: "Know all about Property Rates & Trends in your city",
    icon: FiTrendingUp,
    gradient: "from-blue-500 to-cyan-500",
    bgGradient: "from-blue-50 to-cyan-50",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    stats: "15+ Cities",
    time: "Real-time",
    features: ["Market Analysis", "Price Trends", "Growth Projections"],
    popularity: 95
  },
  {
    id: "emi" as ToolId,
    title: "EMI Calculator",
    description: "Know how much you'll have to pay every month on your loan",
    icon: FaCalculator,
    gradient: "from-purple-500 to-pink-500",
    bgGradient: "from-purple-50 to-pink-50",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    stats: "1M+ Users",
    time: "Instant",
    features: ["Loan Calculator", "Interest Rates", "Payment Schedule"],
    popularity: 98
  },
  {
    id: "hotspot" as ToolId,
    title: "Investment Hotspot",
    description: "Discover the top localities in your city for investment",
    icon: FiMapPin,
    gradient: "from-green-500 to-emerald-500",
    bgGradient: "from-green-50 to-emerald-50",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    stats: "500+ Areas",
    time: "Updated Daily",
    features: ["ROI Analysis", "Growth Potential", "Market Insights"],
    popularity: 92
  },
  {
    id: "research" as ToolId,
    title: "Research Insights",
    description: "Get experts insights and research reports on real estate",
    icon: FiBarChart,
    gradient: "from-orange-500 to-red-500",
    bgGradient: "from-orange-50 to-red-50",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    stats: "Expert Reports",
    time: "Weekly",
    features: ["Market Reports", "Expert Analysis", "Future Predictions"],
    popularity: 88
  }
];

const HEADLINE_STATS = [
  { icon: FiUsers, label: "1M+ Users", value: "Trusted" },
  { icon: FiTarget, label: "500+ Areas", value: "Covered" },
  { icon: FiAward, label: "98% Accuracy", value: "Guaranteed" },
  { icon: FiClock, label: "Real-time", value: "Updates" }
];

const HelpSection: React.FC = () => {
  const [activeModal, setActiveModal] = useState<ToolId | null>(null);

  const openModal = (id: ToolId) => setActiveModal(id);
  const closeModal = () => setActiveModal(null);

  return (
    <section
      className="py-16 w-full bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative overflow-hidden"
      aria-labelledby="help-section-heading"
    >
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-green-100 rounded-full opacity-10 blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full text-sm font-medium mb-6"
          >
            <FiZap className="w-4 h-4" aria-hidden="true" />
            <span>Smart Tools & Insights</span>
          </motion.div>

          <h2
            id="help-section-heading"
            className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-6"
          >
            Your Real Estate Command Center
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Unlock the power of data-driven insights with our comprehensive suite of tools designed to make your real estate journey smarter, faster, and more profitable.
          </p>

          {/* Stats Bar */}
          <motion.ul
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-8 mt-12"
          >
            {HEADLINE_STATS.map((stat, index) => (
              <motion.li
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                viewport={{ once: true }}
                className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg border border-white/20"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div className="text-left">
                  <div className="font-bold text-gray-900">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {TOOL_CARDS.map((card, index) => (
            <motion.article
              key={card.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="relative group"
            >
              {/* Card Container */}
              <div className="relative h-full">
                {/* Background Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${card.bgGradient} rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-500`}></div>

                {/* Main Card */}
                <div className="relative bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 h-full flex flex-col transition-all duration-500 group-hover:shadow-2xl group-hover:border-transparent">

                  {/* Header with Icon and Stats */}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-16 h-16 ${card.iconBg} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                      <card.icon className={`w-8 h-8 ${card.iconColor} group-hover:scale-110 transition-transform duration-300`} aria-hidden="true" />
                    </div>

                    {/* Popularity Badge */}
                    <div
                      className="flex items-center gap-1 bg-gray-100 rounded-full px-3 py-1"
                      title={`Popularity: ${card.popularity}%`}
                    >
                      <FiStar className="w-3 h-3 text-yellow-500 fill-current" aria-hidden="true" />
                      <span className="text-xs font-semibold text-gray-700">{card.popularity}%</span>
                    </div>
                  </div>

                  {/* Title and Description */}
                  <h3 className="font-bold text-xl text-gray-900 mb-3 group-hover:text-gray-800 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-gray-600 mb-6 flex-grow leading-relaxed">
                    {card.description}
                  </p>

                  {/* Features List */}
                  <ul className="mb-6 space-y-2">
                    {card.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                        <FiCheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Stats Row */}
                  <div className="flex items-center justify-between mb-6 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <FiUsers className="w-4 h-4" aria-hidden="true" />
                      <span>{card.stats}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <FiClock className="w-4 h-4" aria-hidden="true" />
                      <span>{card.time}</span>
                    </div>
                  </div>

                  {/* Action Button: the arrow nudge is pure CSS, so no hover state lives in React */}
                  <motion.button
                    type="button"
                    onClick={() => openModal(card.id)}
                    aria-haspopup="dialog"
                    aria-label={`Explore ${card.title}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`group/btn w-full bg-gradient-to-r ${card.gradient} text-white py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 group-hover:shadow-lg transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2`}
                  >
                    <span>Explore Tool</span>
                    <FiArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </motion.button>
                </div>

                {/* Hover Glow Effect */}
                <div className={`absolute inset-0 bg-gradient-to-r ${card.gradient} rounded-2xl opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500 -z-10`} aria-hidden="true"></div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Modals: each one renders null while closed, so no AnimatePresence wrapper is needed */}
        <Modal isOpen={activeModal === "emi"} onClose={closeModal} />
        <Modal1 isOpen={activeModal === "rates"} onClose={closeModal} />
        <InvestmentHotspotModal isOpen={activeModal === "hotspot"} onClose={closeModal} />
        <ResearchInsightsModal isOpen={activeModal === "research"} onClose={closeModal} />
      </div>
    </section>
  );
};

export default HelpSection;
