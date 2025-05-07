"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import Link from "next/link";

interface HomeCardProps {
  home: {
    id: string;
    title: string;
    city: string;
    country: string;
    price: string | number;
    image?: string;
    images?: string[];
  };
  showDetails?: boolean;
  buttonHeight?: string;
}

export default function HomeCard({
  home,
  showDetails = true,
  buttonHeight = "36px",
}: HomeCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const images = home.images && home.images.length > 0 ? home.images : [home.image || ""];

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [images]);

  return (
    <div className="mx-auto w-[9cm] h-[10cm] sm:w-[10cm] sm:h-[12cm] sm:ml-[1cm]">
      <Link href={`/home/${home.id}`} passHref>
        <div
          className="relative text-start bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] group w-full h-full"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Image Container */}
          <div className="relative w-full h-full overflow-hidden">
            <Image
              src={getImageUrl(images[currentImageIndex])}
              fill
              alt={home.title}
              className="object-cover object-center transition-all duration-500 group-hover:scale-105"
              unoptimized
              priority
              sizes="(max-width: 640px) 4cm, 10cm"
            />

            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

            {/* Details Section - Only visible on hover */}
            {showDetails && (
              <div
                className={`absolute bottom-0 left-0 w-full bg-black/70 text-white p-2 sm:p-4 transition-all duration-500 ${
                  isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
                }`}
                style={{
                  borderBottomLeftRadius: "1rem",
                  borderBottomRightRadius: "1rem",
                }}
              >
                <h3 className="text-sm sm:text-lg font-semibold">{home.title}</h3>
                <p className="text-xs sm:text-sm mt-1">
                  {home.city}, {home.country}
                </p>
                <p className="text-xs sm:text-sm mt-1">
                  {typeof home.price === "number"
                    ? `$${home.price.toLocaleString()}`
                    : home.price}
                </p>
                <button
                  className="mt-1 sm:mt-3 w-full py-1 sm:py-2 rounded-full bg-blue-600 hover:bg-blue-700 transition-all duration-300 text-xs sm:text-sm font-semibold"
                >
                  Details
                </button>
              </div>
            )}

            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={handleNextImage}
                  className={`absolute top-1/2 right-1 sm:right-3 transform -translate-y-1/2 flex items-center justify-center rounded-full transition-all duration-200 ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    height: `calc(${buttonHeight} * 0.7)`,
                    width: `calc(${buttonHeight} * 0.7)`,
                    backgroundColor: "rgba(255,255,255,0.9)",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3 sm:h-5 sm:w-5 text-gray-800"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                <button
                  onClick={handlePrevImage}
                  className={`absolute top-1/2 left-1 sm:left-3 transform -translate-y-1/2 flex items-center justify-center rounded-full transition-all duration-200 ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    height: `calc(${buttonHeight} * 0.7)`,
                    width: `calc(${buttonHeight} * 0.7)`,
                    backgroundColor: "rgba(255,255,255,0.9)",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3 sm:h-5 sm:w-5 text-gray-800"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}