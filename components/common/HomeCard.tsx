"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import Link from "next/link";
import { FiMapPin, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import FavoriteButton from "../FavoriteButton";

interface HomeCardProps {
  home: {
    id: string;
    title: string;
    city?: string;
    country?: string;
    price: string | number;
    image?: string;
    images?: string[];
    description?: string;
  };
  showDetails?: boolean;
  buttonHeight?: string;
}

export default function HomeCard({
  home,
  showDetails = true,
  buttonHeight = "40px",
}: HomeCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const formatPrice = (amount: number | string | null | undefined) => {
    if (!amount || amount === "NaN" || amount === null || amount === undefined) {
      return "Price on request";
    }
    if (typeof amount === "string") {
      if (
        amount.includes("₹") ||
        amount.includes("L") ||
        amount.includes("Cr") ||
        amount.includes("Lakh") ||
        amount.includes("Crore")
      ) {
        return amount;
      }
      const numericAmount = parseFloat(amount);
      if (!isNaN(numericAmount) && numericAmount > 0) {
        if (numericAmount >= 10000000) {
          const crores = numericAmount / 10000000;
          return `₹${crores.toFixed(1)} Cr`;
        } else if (numericAmount >= 100000) {
          const lakhs = numericAmount / 100000;
          return `₹${lakhs.toFixed(1)} L`;
        } else {
          const thousands = numericAmount / 1000;
          return `₹${thousands.toFixed(0)} K`;
        }
      }
    }
    if (typeof amount === "number" && amount > 0) {
      if (amount >= 10000000) {
        const crores = amount / 10000000;
        return `₹${crores.toFixed(1)} Cr`;
      } else if (amount >= 100000) {
        const lakhs = amount / 100000;
        return `₹${lakhs.toFixed(1)} L`;
      } else {
        const thousands = amount / 1000;
        return `₹${thousands.toFixed(0)} K`;
      }
    }
    return "Price on request";
  };

  const images = home.images?.length
    ? home.images
    : home.image
    ? [home.image]
    : [];

  const validImages = images.filter((img) => {
    if (!img || typeof img !== "string" || img.trim() === "") return false;
    if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/")) return true;
    if (img.length < 3) return false;
    return true;
  });

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((i) => (i === validImages.length - 1 ? 0 : i + 1));
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((i) => (i === 0 ? validImages.length - 1 : i - 1));
  };

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [home.id]);

  const displayImage = validImages[currentImageIndex];
  const imageUrl = displayImage
    ? (() => {
        try {
          return getImageUrl(displayImage);
        } catch {
          return null;
        }
      })()
    : null;

  const location = [home.city, home.country].filter(Boolean).join(", ") || "—";
  const description =
    (home as { description?: string }).description?.replace(/<[^>]*>/g, "").slice(0, 80) ||
    "Premium property with modern amenities.";

  return (
    <div className="w-full group">
      <Link href={`/home/${home.id}`} passHref className="block">
        <div
          className="bg-white rounded-xl sm:rounded-2xl shadow-md hover:shadow-xl overflow-hidden transition-all duration-300 hover:scale-[1.01] border border-gray-100"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Image block with prev/next */}
          <div className="relative aspect-[4/2.75] overflow-hidden bg-gray-100">
            {imageUrl ? (
              <Image
                src={imageUrl}
                fill
                alt={home.title}
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                unoptimized
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                No image
              </div>
            )}

            {/* Gradient overlay (subtle) */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

            {/* Favorite */}
            <div className="absolute top-3 right-3 z-10">
              <FavoriteButton
                propertyId={typeof home.id === "string" ? parseInt(home.id, 10) : home.id}
                size="md"
                className="shadow-lg bg-white/90 hover:bg-white rounded-full"
              />
            </div>

            {/* Prev / Next - always visible for clear UX */}
            {validImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white shadow-lg flex items-center justify-center text-gray-700 hover:text-gray-900 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <FiChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white shadow-lg flex items-center justify-center text-gray-700 hover:text-gray-900 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <FiChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Image counter */}
            {validImages.length > 1 && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex gap-1">
                {validImages.map((_, i) => (
                  <span
                    key={i}
                    className={`block h-1 rounded-full transition-all ${
                      i === currentImageIndex ? "w-4 bg-white" : "w-1 bg-white/60"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Content below image - always visible */}
          {showDetails && (
            <div className="p-4 sm:p-5">
              <h3 className="font-semibold text-gray-900 text-base sm:text-lg line-clamp-2 leading-snug">
                {home.title}
              </h3>
              <p className="mt-1.5 flex items-center gap-1.5 text-gray-500 text-sm">
                <FiMapPin className="flex-shrink-0 w-4 h-4 text-gray-400" />
                <span className="line-clamp-1">{location}</span>
              </p>
              <p className="mt-1 text-gray-500 text-sm line-clamp-2 leading-relaxed">
                {description}
              </p>
              <p className="mt-2 font-bold text-gray-900 text-sm sm:text-base">
                {formatPrice(home.price)}
              </p>
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
