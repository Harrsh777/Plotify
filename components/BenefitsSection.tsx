"use client"
import React from "react";
import { motion } from "framer-motion";
import { FaSmile, FaHandshake, FaHeadset, FaChartLine, FaThumbsUp, FaShieldAlt } from "react-icons/fa";

interface Benefit {
  icon: React.ReactNode;
  title: string;
  stats: string;
  description: string;
  badge: string;
  color: string;
}

// Static content lives outside the component so it isn't rebuilt on every render
const BENEFITS: Benefit[] = [
  {
    icon: <FaSmile className="text-4xl text-blue-600" aria-hidden="true" />,
    title: "50,000+ Happy Clients",
    stats: "95% customer satisfaction",
    description: "Over 80% of our clients recommend us to others",
    badge: "Trusted",
    color: "bg-blue-50"
  },
  {
    icon: <FaHandshake className="text-4xl text-purple-600" aria-hidden="true" />,
    title: "75,000+ Services Delivered",
    stats: "Comprehensive solutions",
    description: "From advertising to legal assistance, we handle everything",
    badge: "Reliable",
    color: "bg-purple-50"
  },
  {
    icon: <FaHeadset className="text-4xl text-green-600" aria-hidden="true" />,
    title: "Dedicated Relationship Manager",
    stats: "Personalized support",
    description: "End-to-end assistance for selling or renting your property",
    badge: "Premium",
    color: "bg-green-50"
  }
];

const HIGHLIGHTS = ["Guaranteed Visibility", "Maximum Buyer Attention", "Better Responses"];

const BenefitsSection: React.FC = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50" aria-labelledby="benefits-heading">
      <div className="container mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 id="benefits-heading" className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Benefits You <span className="text-blue-600">Can't Ignore</span>
          </h2>
          <ul className="flex flex-wrap justify-center gap-4 mt-6">
            {HIGHLIGHTS.map((item, index) => (
              <motion.li
                key={item}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 font-medium"
              >
                <FaThumbsUp className="mr-2" aria-hidden="true" /> {item}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* Benefits Cards: hover styling is pure CSS (group-hover), so no React state is needed */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {BENEFITS.map((benefit, index) => (
            <motion.article
              key={benefit.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className={`group p-8 rounded-2xl shadow-sm transition-all duration-300 hover:shadow-xl hover:ring-1 hover:ring-blue-200 hover:scale-105 ${benefit.color}`}
            >
              <div className="flex flex-col items-center text-center">
                {/* Badge */}
                <span className="self-end -mt-6 -mr-6 px-3 py-1 text-xs font-bold rounded-full bg-white shadow-sm">
                  {benefit.badge}
                </span>

                {/* Icon */}
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6 bg-white shadow-md transition-all group-hover:shadow-lg">
                  {benefit.icon}
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-gray-800 mb-3">{benefit.title}</h3>
                <div className="flex items-center justify-center text-blue-600 font-semibold mb-4">
                  <FaChartLine className="mr-2" aria-hidden="true" />
                  <span>{benefit.stats}</span>
                </div>
                <p className="text-gray-600 mb-6">{benefit.description}</p>

                {/* Security Badge */}
                <div className="flex items-center text-sm text-gray-500 mt-4">
                  <FaShieldAlt className="mr-2 text-green-500" aria-hidden="true" />
                  <span>Verified & Secured</span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
