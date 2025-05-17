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
    <div className="w-full">
      {/* Full width main container with no horizontal margin */}
      <div className="w-full bg-white 
  rounded-t-[30px] md:rounded-t-[40px] rounded-b-none 
  shadow-none md:shadow-none border-t border-x border-gray-200 
  z-10 mb-6 md:mb-10 mt-[-250px] md:mt-[-80px] 
  relative">

        {/* Centered Search Bar */}
        <div className="flex justify-center px-2 pt-3 pb-3 md:px-6 md:pt-8 md:pb-6">
          <div className="w-full max-w-7xl px-4">
            <FullSearchBar handleClick={handleClick} selectedCategory={cat} />
          </div>
        </div>

        {/* Text Section */}
        <div className="w-full max-w-7xl px-4 mx-auto flex flex-col md:flex-row items-start md:items-center justify-between py-4 md:py-10 gap-4 md:gap-6">
          <div className="flex-1 text-left">
            <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Handpicked
              </span>
              <br className="hidden sm:block" />
              Properties
            </h2>
          </div>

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
