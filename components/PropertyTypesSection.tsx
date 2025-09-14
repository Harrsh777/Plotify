"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FaBuilding, FaHome, FaStore, FaTree, FaHardHat, FaSearch, FaChartLine, FaShieldAlt } from "react-icons/fa";

const PropertyTypesSection: React.FC = () => {
  const router = useRouter();

  const propertyTypes = [
    { 
      name: "Smart Apartments", 
      image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", 
      category: "Apartments",
      icon: <FaBuilding className="text-2xl text-white" />,
      color: "bg-blue-500",
      description: "AI-curated apartments with smart home technology"
    },
    { 
      name: "Plotted Lands", 
      image: "https://images.unsplash.com/photo-1605152276897-4f618f831968?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", 
      category: "Lands",
      icon: <FaTree className="text-2xl text-white" />,
      color: "bg-green-500",
      description: "Strategic land parcels for future development"
    },
    { 
      name: "Future Projects", 
      image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", 
      category: "Under-Construction",
      icon: <FaHardHat className="text-2xl text-white" />,
      color: "bg-orange-500",
      description: "Pre-launch opportunities with great potential"
    },
    { 
      name: "PGs & Hostels", 
      image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", 
      category: "PGs and Hostels",
      icon: <FaHome className="text-2xl text-white" />,
      color: "bg-purple-500",
      description: "Comfortable accommodation for students and professionals"
    },
    { 
      name: "Trending Properties", 
      image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80", 
      category: "Trending",
      icon: <FaChartLine className="text-2xl text-white" />,
      color: "bg-pink-500",
      description: "Most popular and trending properties"
    },
  ];

  const features = [
    { icon: <FaSearch className="text-2xl" />, title: "AI Matching", description: "Find properties tailored to your preferences" },
    { icon: <FaChartLine className="text-2xl" />, title: "Market Insights", description: "Real-time data and analytics" },
    { icon: <FaShieldAlt className="text-2xl" />, title: "Secure Transactions", description: "Blockchain-powered contracts" },
  ];

  const handleClick = (category: string) => {
    // Update the URL without refreshing the page
    router.push(`/?category=${category}`, { scroll: false });
  
    // Then scroll up to the search bar
    window.scrollBy({ top: -2000, behavior: 'smooth' });
  };

  return (
    <section className="py-16 bg-gradient-to-b from-blue-100 to-white">
      <div className="container mx-auto px-4">
        {/* Header with animated decoration */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.span 
            className="inline-block px-4 py-2 text-sm font-semibold text-brand bg-brand/10 rounded-full mb-4"
            whileHover={{ scale: 1.05 }}
          >
            The Future of Real Estate
          </motion.span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Discover <span className="text-brand">The Plotify</span> Properties
          </h2>
          <div className="max-w-3xl mx-auto">
            <p className="text-lg text-gray-600 mb-8">
              Plotify revolutionizes property discovery with AI-powered matching, 
              virtual property tours, and blockchain-secured transactions.
            </p>
            
            {/* Features grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.3 }}
                  viewport={{ once: true }}
                  className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="text-brand mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Property Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {propertyTypes.map((property, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className="group"
            >
              <button
                onClick={() => handleClick(property.category)}
                className="w-full h-full text-left bg-white rounded-2xl shadow-sm overflow-hidden transition-all duration-300 group-hover:shadow-lg"
              >
                {/* Image with overlay */}
                <div className="relative h-56 overflow-hidden">
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-all duration-700 group-hover:scale-110"
                    style={{ backgroundImage: `url(${property.image})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  
                  {/* Icon badge */}
                  <div className={`absolute top-4 right-4 w-12 h-12 ${property.color} rounded-full flex items-center justify-center shadow-lg`}>
                    {property.icon}
                  </div>
                </div>
                
                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{property.name}</h3>
                  <p className="text-gray-500 font-medium mb-3">{property.description}</p>
                  
                  {/* Hover indicator */}
                  <div className="mt-4 flex items-center text-brand font-medium group-hover:text-brand-dark">
                    <span>Explore Now</span>
                    <svg 
                      className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-2" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24" 
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                    </svg>
                  </div>
                </div>
              </button>
            </motion.div>
          ))}
        </div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <motion.button
            onClick={() => handleClick("")}
            className="inline-flex items-center px-8 py-4 bg-blue-500 text-white font-medium rounded-full transition-all hover:shadow-xl hover:scale-105"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Explore All Plotify Properties
            <svg 
              className="w-5 h-5 ml-2 -mr-1" 
              fill="currentColor" 
              viewBox="0 0 20 20" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd"></path>
            </svg>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

export default PropertyTypesSection;