"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import EnhancedSearchBar from "../EnhancedSearchBar";

interface CategoriesProps {
  variant?: "default" | "hero";
}

export default function Categories({ variant = "default" }: CategoriesProps) {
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

  const isHero = variant === "hero";

  return (
    <div className="w-full">
      <div
        className={
          isHero
            ? "w-full z-10"
            : "w-full z-10 mb-8 -mt-[75.6px] md:mt-0 md:absolute md:top-[575px] left-0 right-0"
        }
      >
        <div className={`flex justify-center ${isHero ? "px-0" : "px-4 pt-4 pb-4"}`}>
          <div className={isHero ? "w-full max-w-4xl" : "w-full max-w-6xl"}>
            <EnhancedSearchBar selectedCategory={cat} variant={isHero ? "hero" : "default"} />
          </div>
        </div>
      </div>
    </div>
  );
}
