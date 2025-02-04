"use client"; // Mark this as a Client Component

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils"; // Ensure you import getImageUrl
import { useSwipe } from "@/lib/hooks/useSwipe";

interface ImageCarouselProps {
  images: string[]; // Ensure this is an array of strings
  alt?: string; // Base alt text, e.g. the property title
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({ images, alt = "Property image" }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Filter out invalid images first
  const validImages = images.filter(img => {
    if (!img || typeof img !== 'string' || img.trim() === '') return false;
    // Skip malformed image IDs (just numbers and underscores)
    if (/^[\d_]+$/.test(img)) return false;
    return true;
  });

  // Convert valid images to URLs using the getImageUrl utility
  const imageUrls = validImages.map((image) => {
    try {
      return getImageUrl(image);
    } catch (error) {
      console.error('Error generating image URL:', error);
      return null;
    }
  }).filter((url): url is string => url !== null);

  const total = imageUrls.length;

  const handleNextImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % total);
  };

  const handlePreviousImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + total) % total);
  };

  // Swipe left for the next image, right for the previous one
  const swipeHandlers = useSwipe({
    onSwipeLeft: handleNextImage,
    onSwipeRight: handlePreviousImage,
  });

  // If the image list shrinks (e.g. different property), keep the index in range
  useEffect(() => {
    if (currentImageIndex >= total && total > 0) setCurrentImageIndex(0);
  }, [currentImageIndex, total]);

  // Arrow-key navigation while the carousel is focused
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (total < 2) return;
    if (e.key === "ArrowRight") handleNextImage();
    if (e.key === "ArrowLeft") handlePreviousImage();
  };

  // Only render if there are valid images
  if (total === 0) {
    return null;
  }

  const currentImageUrl = imageUrls[currentImageIndex] ?? imageUrls[0];
  const arrowClasses =
    "absolute top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-md rounded-full w-10 h-10 flex items-center justify-center text-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

  return (
    <div
      className="relative"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${alt} gallery`}
      onKeyDown={handleKeyDown}
      {...swipeHandlers}
    >
      <div className="image-container relative w-full h-[500px] overflow-hidden my-5">
        <Image
          src={currentImageUrl}
          alt={`${alt} ${currentImageIndex + 1} of ${total}`}
          fill
          className="rounded-lg object-contain"
          unoptimized
        />
      </div>

      {total > 1 && (
        <>
          <button
            onClick={handlePreviousImage}
            className={`${arrowClasses} left-2`}
            aria-label="Previous image"
          >
            &lt;
          </button>
          <button
            onClick={handleNextImage}
            className={`${arrowClasses} right-2`}
            aria-label="Next image"
          >
            &gt;
          </button>

          {/* Position counter */}
          <span
            className="absolute bottom-8 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white"
            aria-live="polite"
          >
            {currentImageIndex + 1} / {total}
          </span>

          {/* Thumbnail dots */}
          <div className="flex justify-center gap-2 pb-2">
            {imageUrls.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === currentImageIndex}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentImageIndex ? "w-6 bg-gray-800" : "w-2 bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ImageCarousel;
