"use client";

import React, { useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import HomeCard from "@/components/common/HomeCard";
import { motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { categories } from "@/config/categories";

export default function HomeCardList({ homes }: { homes: any[] | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentCategory = searchParams?.get("category") || "";
  const pillsRef = useRef<HTMLDivElement>(null);
  const [visibleHomes, setVisibleHomes] = useState(6);
  const [isLoading, setIsLoading] = useState(false);

  const scrollPills = (dir: "left" | "right") => {
    if (!pillsRef.current) return;
    const step = 200;
    pillsRef.current.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  };

  const setCategory = (category: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (!category || category === "All") {
      params.delete("category");
    } else {
      params.set("category", category);
    }
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleLoadMore = () => {
    setIsLoading(true);
    setTimeout(() => {
      setVisibleHomes((prev) => prev + 6);
      setIsLoading(false);
    }, 500);
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0 },
  };

  const list = homes ?? [];
  const displayList = list.slice(0, visibleHomes);
  const hasMore = list.length > visibleHomes;

  return (
    <div className="pb-12 mt-4 sm:mt-6 md:mt-8 lg:mt-10 xl:mt-12">
      {/* Section title: Discover Handpicked Homes That Define Elegance */}
      <div className="text-center mb-8 sm:mb-10 px-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
          Discover Handpicked Homes That{" "}
          <span className="font-playfair italic font-semibold text-blue-600">
            Define Elegance
          </span>
        </h2>
        <p className="mt-2 text-gray-500 text-sm sm:text-base max-w-xl mx-auto">
          Curated properties that match your lifestyle
        </p>
      </div>

      {/* Category pills with scroll arrows */}
      <div className="flex items-center justify-center gap-2 px-4 mb-6 sm:mb-8">
        <button
          type="button"
          onClick={() => scrollPills("left")}
          aria-label="Scroll categories left"
          className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <FiChevronLeft className="w-5 h-5" />
        </button>
        <div
          ref={pillsRef}
          className="flex overflow-x-auto scrollbar-hide gap-2 py-1 px-1 max-w-full sm:max-w-3xl md:max-w-4xl"
        >
          <button
            type="button"
            onClick={() => setCategory("All")}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !currentCategory
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setCategory(cat.name)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                currentCategory === cat.name
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => scrollPills("right")}
          aria-label="Scroll categories right"
          className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <FiChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Property grid */}
      {list.length > 0 ? (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 px-4 sm:px-6 lg:px-8 xl:px-12 mx-auto"
          style={{ maxWidth: "1400px" }}
        >
          {displayList.map((home) => (
            <motion.div key={home.id} variants={item}>
              <HomeCard home={home} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16 px-4"
        >
          <p className="text-gray-500">No properties match your selection.</p>
          <button
            type="button"
            onClick={() => setCategory("All")}
            className="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            View all properties
          </button>
        </motion.div>
      )}

      {/* Load more */}
      {hasMore && (
        <div className="text-center mt-10">
          <motion.button
            onClick={handleLoadMore}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isLoading}
            className="bg-gray-900 text-white py-3 px-8 rounded-full font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-70"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Loading...
              </span>
            ) : (
              "Load More Properties"
            )}
          </motion.button>
          <p className="mt-2 text-sm text-gray-500">
            Showing {displayList.length} of {list.length} properties
          </p>
        </div>
      )}
    </div>
  );
}
