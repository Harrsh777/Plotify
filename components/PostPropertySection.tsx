'use client'
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { FaCheckCircle, FaHome, FaKey, FaChartLine } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import ContactUsModal from './ContactUsModal';

const BENEFITS = [
  "Transparent Partnership",
  "Proven Expertise",
  "Customized Solutions",
  "Local Area Knowledge",
  "24/7 Support",
  "Market Analytics"
];

export default function RealEstateSection() {
  const router = useRouter();
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const buySectionRef = useRef<HTMLDivElement>(null);
  const rentSectionRef = useRef<HTMLDivElement>(null);

  const openContactModal = () => setIsContactModalOpen(true);
  const closeContactModal = () => setIsContactModalOpen(false);

  const scrollToSection = (sectionRef: React.RefObject<HTMLDivElement | null>) => {
    sectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const services = [
    {
      id: 1,
      title: "Buy A New Home",
      description: "Explore diverse properties and expert guidance for a seamless buying experience.",
      icon: <FaHome className="text-2xl text-white" aria-hidden="true" />,
      color: "from-blue-500 to-blue-700",
      // The refs were never attached before, so these scroll actions silently did nothing
      ref: buySectionRef,
      action: () => scrollToSection(buySectionRef)
    },
    {
      id: 2,
      title: "Rent A Home",
      description: "Experience a wide variety of listings tailored precisely to your rental preferences.",
      icon: <FaKey className="text-2xl text-white" aria-hidden="true" />,
      color: "from-emerald-500 to-emerald-700",
      ref: rentSectionRef,
      action: () => scrollToSection(rentSectionRef)
    },
    {
      id: 3,
      title: "Sell A Home",
      description: "Maximize your property's value before it hits the market.",
      icon: <FaChartLine className="text-2xl text-white" aria-hidden="true" />,
      color: "from-purple-500 to-purple-700",
      ref: null,
      action: () => router.push("/addhome")
    }
  ];

  return (
    <section className="relative bg-gradient-to-br from-gray-50 to-gray-100 py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-purple-500" aria-hidden="true"></div>
      <div className="absolute top-20 right-10 w-32 h-32 rounded-full bg-blue-100 opacity-20 blur-3xl" aria-hidden="true"></div>
      <div className="absolute bottom-10 left-10 w-40 h-40 rounded-full bg-purple-100 opacity-20 blur-3xl" aria-hidden="true"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-blue-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-blue-600 mr-2"></span>
              WHAT DRIVES US
            </div>

            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
              Elevate Your Real Estate <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-600">Experience</span>
            </h2>

            <p className="text-lg text-gray-600 leading-relaxed">
              At RealEstate, we blend market intelligence with personalized service to create
              exceptional outcomes. Our holistic approach ensures every client receives
              tailored solutions that align with their unique real estate goals.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BENEFITS.map((benefit) => (
                <motion.li
                  key={benefit}
                  whileHover={{ scale: 1.02 }}
                  className="flex items-start p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-all"
                >
                  <FaCheckCircle className="flex-shrink-0 text-emerald-500 mt-1 mr-3" aria-hidden="true" />
                  <span className="text-gray-700">{benefit}</span>
                </motion.li>
              ))}
            </ul>

            <motion.button
              type="button"
              onClick={openContactModal}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative px-8 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transition-all overflow-hidden group"
            >
              <span className="relative z-10 flex items-center">
                Connect With Us
                <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                </svg>
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-blue-700 to-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity"></span>
            </motion.button>
          </motion.div>

          {/* Right Cards: real buttons with CSS hover, so no hover state is needed in React */}
          <div className="space-y-6">
            {services.map((service) => (
              <motion.div
                key={service.id}
                ref={service.ref}
                whileHover={{ y: -5 }}
              >
                <button
                  type="button"
                  onClick={service.action}
                  className={`group relative block w-full p-0.5 rounded-xl bg-gradient-to-r ${service.color} text-left transition-all hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2`}
                >
                  <div className="bg-white p-6 rounded-lg h-full flex items-start">
                    <div className={`flex-shrink-0 w-14 h-14 rounded-lg flex items-center justify-center bg-gradient-to-r ${service.color} shadow-md`}>
                      {service.icon}
                    </div>
                    <div className="ml-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{service.title}</h3>
                      <p className="text-gray-600 mb-4">{service.description}</p>
                      <div className="flex items-center text-blue-600 font-medium">
                        <span>Learn more</span>
                        <svg
                          className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                        </svg>
                      </div>
                    </div>
                  </div>
                  {/* Soft glow behind the card on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-blue-100 to-emerald-100 opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-70"
                  />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      <AnimatePresence>
        {isContactModalOpen && (
          <ContactUsModal isOpen={isContactModalOpen} onClose={closeContactModal} />
        )}
      </AnimatePresence>
    </section>
  );
}
