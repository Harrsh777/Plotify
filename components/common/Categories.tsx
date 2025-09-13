"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import EnhancedSearchBar from "../EnhancedSearchBar";

export default function Categories() {
  const router = useRouter();
  const params = useSearchParams();
  const [cat, setCat] = useState<string>(params?.get("category") || "");

  const handleClick = (category: string) => {
    try {
      if (!category || typeof category !== 'string') {
        console.error('Invalid category:', category);
        return;
      }
      
      const newParams = new URLSearchParams(params?.toString() || "");
      newParams.set("category", category);
      router.push(`?${newParams.toString()}`, { scroll: false });
      setCat(category);
    } catch (error) {
      console.error('Error handling category click:', error);
    }
  };

  return (
    <div className="w-full">
      {/* Full width main container with no horizontal margin */}
      <div className="w-full bg-white 
  rounded-t-[20px] sm:rounded-t-[30px] md:rounded-t-[40px] rounded-b-none 
  shadow-none md:shadow-none border-t border-x border-gray-200 
  z-10 mb-4 sm:mb-6 md:mb-10 
  relative">

        {/* Centered Search Bar */}
        <div className="flex justify-center px-2 pt-3 pb-3 md:px-6 md:pt-8 md:pb-6">
          <div className="w-full max-w-7xl px-4">
            <EnhancedSearchBar selectedCategory={cat} />
          </div>
        </div>

        {/* Text Section - Visible on all devices */}
        <div className="w-full max-w-6xl px-4 mx-auto flex flex-col md:flex-row items-start md:items-center justify-between py-6 md:py-8 gap-4 md:gap-6">
          <div className="flex-1 text-left">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Handpicked
              </span>
              <br className="hidden sm:block" />
              Properties
            </h2>
          </div>

          <div className="flex-1 text-left md:text-right max-w-md md:max-w-lg">
            <p className="text-gray-600 text-sm md:text-base leading-relaxed">
              Browse our exclusive selection of top-rated properties. From modern apartments 
              to spacious family homes, we have something to suit every lifestyle and budget.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
