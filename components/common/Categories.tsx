"use client";

import { categories } from "@/config/categories";
import Image from "next/image";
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
      {/* Removed all top spacing/margins and adjusted for mobile */}
      <div className="w-full md:w-[120%] md:-mx-10 bg-white rounded-t-none md:rounded-t-[30px] shadow-none border-t border-x border-gray-200 z-10 mb-10 -mt-2 md:mt-0">
        
        {/* Removed top padding completely on mobile */}
        <div className="px-4 pb-4 md:px-6 md:pt-8 md:pb-6">
          <FullSearchBar handleClick={handleClick} selectedCategory={cat} />
        </div>

        {/* Content section with adjusted spacing */}
        <div className="flex flex-col md:flex-row items-center justify-between px-4 md:px-14 py-6 md:py-10 gap-6">
          {/* Left - Heading */}
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Handpicked
              </span>{" "}
              <br />
              Properties
            </h2>
          </div>

          {/* Right - Paragraph */}
          <div className="flex-1 text-align-left md:text-right max-w-lg">
            <p className="text-gray-600 text-sm md:text-lg leading-relaxed">
              Browse our exclusive selection of top-rated properties. From modern apartments 
              to spacious family homes, we have something to suit every lifestyle and budget.
            </p>
          </div>
        </div>

        {/* Categories */}
      </div>
    </div>
  );
}