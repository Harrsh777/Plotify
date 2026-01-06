"use client";

import React, { useState } from "react";
import HomeCard from "@/components/common/HomeCard";
import { motion } from "framer-motion";

export default function HomeCardList({ homes }: { homes: any[] | null }) {
  const [visibleHomes, setVisibleHomes] = useState(6);
  const [isLoading, setIsLoading] = useState(false);

  const handleLoadMore = () => {
    setIsLoading(true);
    // Simulate network delay for better UX
    setTimeout(() => {
      setVisibleHomes((prev) => prev + 6);
      setIsLoading(false);
    }, 500);
  };

  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="pb-12 mt-4 sm:mt-6 md:mt-8 lg:mt-10 xl:mt-12">
      {/* Section Title */}
      <div className="mb-8 sm:mb-10 md:mb-12 px-4 sm:px-6 lg:px-8">
        <div className="ml-0 sm:ml-[75.6px]">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-purple-600 mb-2">
            Handcrafted Properties
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl">
            Discover our carefully curated selection of premium properties
          </p>
        </div>
      </div>

      {/* General Homes Section */}
      {homes && homes.length > 0 ? (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-6 md:gap-8 lg:gap-[1.5cm] px-2 sm:px-4 md:px-6 lg:px-12 xl:px-16 mx-auto"
          style={{ maxWidth: '1400px' }}
        >
          {homes.slice(0, visibleHomes).map((item) => (
            <motion.div key={item.id} variants={item}>
              <HomeCard home={item} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
         
        </motion.div>
      )}

      {/* Load More button */}
      {homes && visibleHomes < homes.length && (
        <div className="text-center mt-8">
          <motion.button
            onClick={handleLoadMore}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isLoading}
            className="relative bg-gradient-to-r from-brand to-blue-700 text-white py-3 px-8 rounded-full font-medium shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="inline-block h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"
                />
                Loading...
              </span>
            ) : (
              <span>Load More Properties</span>
            )}
            <motion.span
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: isLoading ? 400 : -100, opacity: isLoading ? 0.3 : 0 }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute top-0 left-0 h-full w-20 bg-white/30 skew-x-[-20deg]"
            />
          </motion.button>
          <p className="mt-2 text-sm text-gray-500">
            Showing {visibleHomes} of {homes.length} properties
          </p>
        </div>
      )}
    </div>
  );
}