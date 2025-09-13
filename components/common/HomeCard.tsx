"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import Link from "next/link";
import FavoriteButton from "../FavoriteButton";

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

  // Format price for display
  const formatPrice = (amount: number | string | null | undefined) => {
    // Handle null, undefined, NaN, or invalid values
    if (!amount || amount === 'NaN' || amount === null || amount === undefined) {
      return 'Price not available';
    }
    
    // If it's already a formatted string (like "₹25L", "₹1.5Cr"), return as is
    if (typeof amount === 'string') {
      // Check if it contains currency symbols or Indian real estate patterns
      if (amount.includes('₹') || amount.includes('L') || amount.includes('Cr') || amount.includes('Lakh') || amount.includes('Crore')) {
        return amount;
      }
      
      // Try to parse as number
      const numericAmount = parseFloat(amount);
      if (!isNaN(numericAmount) && numericAmount > 0) {
        // Convert to Indian currency format
        if (numericAmount >= 10000000) {
          // Convert to Crores
          const crores = numericAmount / 10000000;
          return `₹${crores.toFixed(1)}Cr`;
        } else if (numericAmount >= 100000) {
          // Convert to Lakhs
          const lakhs = numericAmount / 100000;
          return `₹${lakhs.toFixed(1)}L`;
        } else {
          // For smaller amounts, show in thousands
          const thousands = numericAmount / 1000;
          return `₹${thousands.toFixed(0)}K`;
        }
      }
    }
    
    // If it's a number
    if (typeof amount === 'number' && amount > 0) {
      if (amount >= 10000000) {
        // Convert to Crores
        const crores = amount / 10000000;
        return `₹${crores.toFixed(1)}Cr`;
      } else if (amount >= 100000) {
        // Convert to Lakhs
        const lakhs = amount / 100000;
        return `₹${lakhs.toFixed(1)}L`;
      } else {
        // For smaller amounts, show in thousands
        const thousands = amount / 1000;
        return `₹${thousands.toFixed(0)}K`;
      }
    }
    
    return 'Price not available';
  };

  const images = home.images && home.images.length > 0 ? home.images : [home.image || ""];
  
  // Filter out invalid images - only keep valid image strings
  const validImages = images.filter(img => {
    if (!img || typeof img !== 'string' || img.trim() === '') return false;
    
    // Allow URLs
    if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('/')) {
      return true;
    }
    
    // For Supabase storage, be more permissive - allow most strings that aren't obviously malformed
    // Only filter out very short strings or obvious garbage
    if (img.length < 3) {
      return false;
    }
    
    // Allow most other strings as they might be valid Supabase storage IDs
    return true;
  });

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prevIndex) =>
      prevIndex === validImages.length - 1 ? 0 : prevIndex + 1
    );
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? validImages.length - 1 : prevIndex - 1
    );
  };

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [validImages]);

  return (
    <div className="w-full">
      <Link href={`/home/${home.id}`} passHref>
        <div
          className="relative text-start bg-white rounded-lg sm:rounded-xl md:rounded-2xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] group w-full h-[6cm] w-[6cm] sm:h-[8cm] sm:w-[8cm] md:h-[8cm] md:w-[8cm] lg:h-[10cm] lg:w-[10cm]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Image Container */}
          <div className="relative w-full h-full overflow-hidden">
            {validImages.length > 0 && (() => {
              try {
                const imageId = validImages[currentImageIndex];
                const imageUrl = getImageUrl(imageId);
                return (
                  <Image
                    src={imageUrl}
                    fill
                    alt={home.title}
                    className="object-cover object-center transition-all duration-500 group-hover:scale-105"
                    unoptimized
                    priority
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                );
              } catch (error) {
                console.error('Error generating image URL:', error);
                return null;
              }
            })()}

            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            
            {/* Favorite Button */}
            <div className="absolute top-3 right-3 z-10">
              <FavoriteButton 
                propertyId={typeof home.id === 'string' ? parseInt(home.id) : home.id} 
                size="md"
                className="shadow-lg"
              />
            </div>

            {/* Details Section - Only visible on hover */}
            {showDetails && (
              <div
                className={`absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/90 to-black/50 text-white p-2 sm:p-3 md:p-4 transition-all duration-500 ${
                  isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
                }`}
                style={{
                  borderBottomLeftRadius: "0.75rem",
                  borderBottomRightRadius: "0.75rem",
                }}
              >
                <h3 className="text-xs sm:text-sm md:text-base font-semibold line-clamp-2">{home.title}</h3>
                <p className="text-xs mt-1 text-gray-200">
                  {home.city}, {home.country}
                </p>
                <p className="text-xs sm:text-sm md:text-base mt-1 font-semibold text-green-400">
                  {formatPrice(home.price)}
                </p>
                <button
                  className="mt-1 sm:mt-2 md:mt-3 w-full py-1 sm:py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-all duration-300 text-xs font-semibold shadow-lg"
                >
                  View Details
                </button>
              </div>
            )}

            {/* Navigation Arrows */}
            {validImages.length > 1 && (
  <>
    <button
      onClick={handleNextImage}
      className="absolute top-1/2 right-1 sm:right-3 transform -translate-y-1/2 flex items-center justify-center rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200"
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
      className="absolute top-1/2 left-1 sm:left-3 transform -translate-y-1/2 flex items-center justify-center rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200"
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