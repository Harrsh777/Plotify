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
      {/* Floating Search Bar Container */}
      <div className="w-full z-10 mb-8 -mt-[75.6px] md:mt-0 md:absolute md:top-[575px] left-0 right-0">
        {/* Centered Search Bar - Floating Card Style */}
        <div className="flex justify-center px-4 pt-4 pb-4">
          <div className="w-full max-w-6xl">
            <EnhancedSearchBar selectedCategory={cat} />
          </div>
        </div>
      </div>
    </div>
  );
}
