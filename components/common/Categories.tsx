"use client";

import { categories } from "@/config/categories";
import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import FullSearchBar from "../SearchBar";

export default function Categories() {
  const router = useRouter();
  const params = useSearchParams();
  const [cat, setCat] = useState<string>(params?.get("category") || "");

  const handleClick = (category: string) => {
    const newParams = new URLSearchParams(params?.toString() || "");
    newParams.set("category", category);
    router.push(`?${newParams.toString()}`, { scroll: false });
    setCat(category);
  };

  return (
    <div className="w-full flex justify-center">
      {/* Main container - 9cm wide on mobile */}
      <div className="w-[12cm] md:w-[120%] bg-white md:-mx-10 
        rounded-t-[30px] md:rounded-t-[40px] rounded-b-none 
        shadow-none border-t border-x border-gray-200 
        z-10 mb-6 md:mb-10 mt-0 md:mt-[-80px] 
        relative -top-[350px] md:-top-0 mx-auto md:mx-0">    
        
        {/* Search Bar container - 8cm wide on mobile */}
        <div className="flex justify-center px-2 pt-3 pb-3 md:px-6 md:pt-8 md:pb-6">
          <div className="w-[10cm] md:w-full">  {/* 8cm width on mobile, full width on desktop */}
            <FullSearchBar handleClick={handleClick} selectedCategory={cat} />
          </div>
        </div>

        {/* Text Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between px-4 md:px-14 py-4 md:py-10 gap-4 md:gap-6">
          {/* Heading */}
          <div className="flex-1 text-left">
            <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Handpicked
              </span>{" "}
              <span className="hidden sm:inline"> </span>
              <br className="hidden sm:block" />
              Properties
            </h2>
          </div>

          {/* Description */}
          <div className="flex-1 text-left md:text-right max-w-md md:max-w-lg">
            <p className="text-gray-600 text-sm md:text-lg leading-relaxed">
              Browse our exclusive selection of top-rated properties. From modern apartments 
              to spacious family homes, we have something to suit every lifestyle and budget.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}