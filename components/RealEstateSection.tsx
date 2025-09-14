'use client'
import React, { useState, useRef } from "react";
import { FaCheckCircle, FaHome, FaKey, FaDollarSign, FaArrowRight } from "react-icons/fa";
import { motion } from "framer-motion";
import ContactUsModal from './ContactUsModal';

export default function RealEstateSection() {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  
  const buySectionRef = useRef<HTMLDivElement>(null);
  const rentSectionRef = useRef<HTMLDivElement>(null);

  const openContactModal = () => setIsContactModalOpen(true);
  const closeContactModal = () => setIsContactModalOpen(false);

  const scrollToSection = (sectionRef: React.RefObject<HTMLDivElement | null>) => {
    sectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const features = [
    { icon: <FaCheckCircle className="text-green-500 text-xl mr-3" />, text: "Transparent Partnership" },
    { icon: <FaCheckCircle className="text-green-500 text-xl mr-3" />, text: "Proven Expertise" },
    { icon: <FaCheckCircle className="text-green-500 text-xl mr-3" />, text: "Customized Solutions" },
    { icon: <FaCheckCircle className="text-green-500 text-xl mr-3" />, text: "Local Area Knowledge" }
  ];

  const cards = [
    { 
      title: "Buy A New Home", 
      description: "Explore diverse properties and expert guidance for a seamless buying experience.", 
      icon: <FaHome className="text-blue-600 text-2xl" />,
      color: "bg-blue-50",
      action: () => scrollToSection(buySectionRef)
    },
    { 
      title: "Rent A Home", 
      description: "Experience a wide variety of listings tailored precisely to your rental preferences.", 
      icon: <FaKey className="text-purple-600 text-2xl" />,
      color: "bg-purple-50",
      action: () => scrollToSection(rentSectionRef)
    },
    { 
      title: "Sell A Home", 
      description: "Maximize your property's value before it hits the market.", 
      icon: <FaDollarSign className="text-green-600 text-2xl" />,
      color: "bg-green-50",
      action: () => window.location.href = "/addhome"
    }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          {/* Left Content */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:w-1/2"
          >
            <div className="mb-2">
              <span className="inline-block bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-semibold tracking-wide">
                WHAT DRIVES US
              </span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-6">
              Discover What Sets Our <span className="text-blue-600">Real Estate</span> Expertise Apart
            </h2>
            
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              At RealEstate, our unwavering commitment lies in crafting a personalized
              real estate strategy that addresses your needs. From extensive market knowledge,
              risk mitigation, and through every phase of your property endeavor, our experts 
              ensure nothing short of unparalleled excellence.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  className="flex items-center bg-white p-3 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                >
                  {feature.icon}
                  <span className="text-gray-700 font-medium">{feature.text}</span>
                </motion.div>
              ))}
            </div>
            
            <motion.button
              onClick={openContactModal}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center text-blue-600 font-semibold text-lg group"
            >
              Contact Us
              <FaArrowRight className="ml-2 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>
          </motion.div>

          {/* Right Cards */}
          <div className="lg:w-1/2 space-y-6">
            {cards.map((card, index) => (
              <motion.div
                key={index}
                ref={index === 0 ? buySectionRef : index === 1 ? rentSectionRef : null}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={card.action}
                className={`p-6 rounded-xl shadow-sm cursor-pointer transition-all duration-300 ${card.color} ${
                  hoveredCard === index ? 'shadow-lg ring-2 ring-blue-200' : ''
                }`}
              >
                <div className="flex items-start">
                  <div className={`p-3 rounded-lg ${hoveredCard === index ? 'bg-white shadow-md' : 'bg-white shadow-sm'}`}>
                    {card.icon}
                  </div>
                  <div className="ml-5">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{card.title}</h3>
                    <p className="text-gray-600 mb-4">{card.description}</p>
                    <div className="flex items-center text-blue-600 font-medium group">
                      <span>Learn more</span>
                      <FaArrowRight className="ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      <ContactUsModal isOpen={isContactModalOpen} onClose={closeContactModal} />
    </div>
  );
}