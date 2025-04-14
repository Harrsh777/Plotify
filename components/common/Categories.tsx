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
    // Update the URL without refreshing the page
    const newParams = new URLSearchParams(params?.toString() || "");
    newParams.set("category", category);
    
    // Use router.push with scroll: false to prevent page refresh
    router.push(`?${newParams.toString()}`, { scroll: false });
    
    // Update the local state
    setCat(category);
  };

  return (
    <div className="w-full flex justify-center">
      <div className="w-[120%] -mx-10 bg-white rounded-t-[30px] rounded-b-none shadow-none border-t border-x border-gray-200 z-10 mb-10">
        
        {/* Full Search Bar */}
        <div className="px-6 pt-8 pb-6">
          <FullSearchBar handleClick={handleClick} selectedCategory={cat} />
        </div>

        {/* NEW: Heading + Paragraph Section */}
        <div className="flex flex-col md:flex-row items-center justify-between px-8 md:px-14 py-10 gap-6">
          {/* Left - Heading */}
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Handpicked
              </span>{" "}
              <br />
              Properties
            </h2>
          </div>

          {/* Right - Paragraph */}
          <div className="flex-1 text-align-left md:text-right max-w-lg">
            <p className="text-gray-600 text-base md:text-lg leading-relaxed">
              Browse our exclusive selection of top-rated properties. From modern apartments 
              to spacious family homes, we have something to suit every lifestyle and budget.
            </p>
          </div>
        </div>

        {/* Categories */}
        <div className="hidden">
          <div className="flex justify-center items-center space-x-8 px-10 my-3 overflow-x-auto whitespace-nowrap scroll-smooth pb-4">
            {categories.map((item) => (
              <div
                key={item.name}
                className="flex justify-center flex-col items-center cursor-pointer"
                onClick={() => handleClick(item.name)}
              >
                <Image src={item.icon} width={25} height={25} alt={item.name} />
                <span
                  className={`text-sm font-medium mt-1 ${
                    cat === item.name ? "text-black" : "text-gray-500"
                  }`}
                >
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}