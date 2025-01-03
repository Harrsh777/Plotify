"use client";
import { useState, useEffect } from "react";
import HomeCard from "@/components/common/HomeCard";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

type Home = {
  id: string;
  images: string[];
  title: string;
  country: string;
  city: string;
  price: string;
  rating?: number;
  amenities?: string[];
};

interface TrendingPropertiesProps {
  trendingHomes: Home[];
}

export default function TrendingProperties({ trendingHomes }: TrendingPropertiesProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleHomes, setVisibleHomes] = useState(4);
  const [isHovered, setIsHovered] = useState(false);
  const totalHomes = trendingHomes.length;

  useEffect(() => {
    const updateVisibleHomes = () => {
      if (window.innerWidth < 640) {
        setVisibleHomes(1);
      } else if (window.innerWidth < 768) {
        setVisibleHomes(2);
      } else if (window.innerWidth < 1024) {
        setVisibleHomes(3);
      } else {
        setVisibleHomes(4);
      }
    };

    updateVisibleHomes();
    window.addEventListener("resize", updateVisibleHomes);

    return () => window.removeEventListener("resize", updateVisibleHomes);
  }, []);

  // Calculate the maximum possible index
  const maxIndex = Math.max(totalHomes - visibleHomes, 0);
  const totalPages = Math.max(Math.ceil(totalHomes / visibleHomes), 1);
  const activePage = Math.min(Math.floor(currentIndex / visibleHomes), totalPages - 1);

  // Keep the index valid when the viewport (and visibleHomes) changes
  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const goTo = (index: number) => {
    setCurrentIndex(Math.min(Math.max(index, 0), maxIndex));
  };

  const handleNext = () => goTo(currentIndex + 1);
  const handlePrev = () => goTo(currentIndex - 1);

  // Touch swipe support
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 50) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
    setTouchStartX(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") handleNext();
    if (e.key === "ArrowLeft") handlePrev();
  };

  if (totalHomes === 0) {
    return (
      <section className="py-12 px-4 text-center text-gray-500">
        No recommended properties available right now. Please check back soon.
      </section>
    );
  }

  return (
    <section className="relative py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Recommended Properties
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover our curated selection of premium properties tailored to your preferences
          </p>
        </div>

        <div 
          className="relative focus:outline-none"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Recommended properties"
          onKeyDown={handleKeyDown}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Navigation Arrows: always visible on touch screens, fade in on hover for desktop */}
          {maxIndex > 0 && (
            <>
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 transition-all duration-300 transform ${isHovered ? '' : 'md:opacity-0'} ${currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                aria-label="Previous properties"
              >
                <FiChevronLeft className="w-6 h-6 text-gray-700" />
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex >= maxIndex}
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 transition-all duration-300 transform ${isHovered ? '' : 'md:opacity-0'} ${currentIndex >= maxIndex ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                aria-label="Next properties"
              >
                <FiChevronRight className="w-6 h-6 text-gray-700" />
              </button>
            </>
          )}

          {/* Property Cards */}
          <div className="overflow-hidden px-2">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * (100 / visibleHomes)}%)`,
                width: `${(totalHomes * 100) / visibleHomes}%`,
              }}
            >
              {trendingHomes.map((home) => (
                <div
                  key={home.id}
                  className={`p-2 transition-all duration-300 ${isHovered ? 'hover:scale-[1.02]' : ''}`}
                  style={{ flex: `0 0 ${100 / visibleHomes}%` }}
                >
                  <HomeCard 
                    home={home} 
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Progress Indicators */}
          <div className="flex flex-col items-center mt-8 gap-3">
            <div className="flex justify-center space-x-2">
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => goTo(index * visibleHomes)}
                  className={`h-3 rounded-full transition-all duration-300 ${index === activePage ? 'bg-blue-600 w-6' : 'bg-gray-300 w-3'}`}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === activePage}
                />
              ))}
            </div>
            <p className="text-sm text-gray-500" aria-live="polite">
              Showing {currentIndex + 1}-{Math.min(currentIndex + visibleHomes, totalHomes)} of {totalHomes}
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}