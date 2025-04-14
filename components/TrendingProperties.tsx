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

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, totalHomes - visibleHomes));
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  // Calculate the maximum possible index
  const maxIndex = Math.max(totalHomes - visibleHomes, 0);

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
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Navigation Arrows */}
          {isHovered && (
            <>
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 transition-all duration-300 transform ${currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                aria-label="Previous properties"
              >
                <FiChevronLeft className="w-6 h-6 text-gray-700" />
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex >= maxIndex}
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 transition-all duration-300 transform ${currentIndex >= maxIndex ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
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
          <div className="flex justify-center mt-8 space-x-2">
            {Array.from({ length: Math.ceil(totalHomes / visibleHomes) }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index * visibleHomes)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${currentIndex >= index * visibleHomes && currentIndex < (index + 1) * visibleHomes ? 'bg-blue-600 w-6' : 'bg-gray-300'}`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}