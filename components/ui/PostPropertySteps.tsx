"use client";
import ContactButton from "@/app/contact/ContactButton";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaClipboardList, FaImages, FaTags, FaArrowRight } from "react-icons/fa";

const PostPropertySteps = () => {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const steps = [
    {
      icon: <FaClipboardList className="text-3xl text-blue-600" />,
      title: "01. Add Property Details",
      description: "Tell us basic details about your property including type, location, and room configuration.",
      color: "bg-blue-50"
    },
    {
      icon: <FaImages className="text-3xl text-purple-600" />,
      title: "02. Upload Media",
      description: "Showcase your property with high-quality photos and videos from any device.",
      color: "bg-purple-50"
    },
    {
      icon: <FaTags className="text-3xl text-green-600" />,
      title: "03. Set Pricing & Ownership",
      description: "Complete your listing with ownership details and your desired price point.",
      color: "bg-green-50"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            Post Your Property in <span className="text-blue-600">3 Simple Steps</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get your property listed quickly and reach potential buyers in minutes
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
              onMouseEnter={() => setHoveredStep(index)}
              onMouseLeave={() => setHoveredStep(null)}
              className={`p-8 rounded-2xl shadow-sm transition-all duration-300 ${step.color} ${
                hoveredStep === index ? "shadow-lg ring-1 ring-blue-200" : ""
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 ${
                  hoveredStep === index ? "bg-white shadow-md" : "bg-white shadow-sm"
                }`}>
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-4">{step.title}</h3>
                <p className="text-gray-600 mb-6">{step.description}</p>
                <div className="flex items-center text-blue-600 font-medium group">
                  <span>Learn more</span>
                  <FaArrowRight className="ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <div className="inline-block">
            <ContactButton />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PostPropertySteps;