"use client";
import { useState, useEffect } from "react";
import HomeCard from "@/components/common/HomeCard";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { FaHardHat } from "react-icons/fa";

type Home = {
  id: string;
  images: string[];
  title: string;
  country: string;
  city: string;
  price: string | number;
  completionDate?: string;
  progress?: number;
};

interface UnderConstructionProjectsProps {
  underConstructionHomes: Home[];
}

export default function UnderConstructionProjects({ 
  underConstructionHomes 
}: UnderConstructionProjectsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleHomes, setVisibleHomes] = useState(4);
  const [isHovered, setIsHovered] = useState(false);
  const totalHomes = underConstructionHomes.length;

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

  const maxIndex = Math.max(totalHomes - visibleHomes, 0);

  return (
    <section className="relative py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center mb-4">
            <FaHardHat className="text-yellow-500 text-3xl mr-3" />
            <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-3 py-1 rounded-full">
              COMING SOON
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Under Construction Projects
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our premium developments currently in progress
          </p>
        </div>

        <div 
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {isHovered && (
            <>
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 transition-all duration-300 transform ${currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                aria-label="Previous projects"
              >
                <FiChevronLeft className="w-6 h-6 text-gray-700" />
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex >= maxIndex}
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 transition-all duration-300 transform ${currentIndex >= maxIndex ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                aria-label="Next projects"
              >
                <FiChevronRight className="w-6 h-6 text-gray-700" />
              </button>
            </>
          )}

          <div className="overflow-hidden px-2">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * (100 / visibleHomes)}%)`,
                width: `${(totalHomes * 100) / visibleHomes}%`,
              }}
            >
              {underConstructionHomes.map((home) => (
                <div
                  key={home.id}
                  className={`p-3 transition-all duration-300 ${isHovered ? 'hover:scale-[1.02]' : ''}`}
                  style={{ flex: `0 0 ${100 / visibleHomes}%` }}
                >
                  <div className="relative h-full">
                    <HomeCard 
                      home={home} 
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 rounded-b-lg">
                      <div className="text-white">
                        <h3 className="font-semibold text-lg">{home.title}</h3>
                        {home.completionDate && (
                          <p className="text-sm opacity-90">
                            Est. completion: {home.completionDate}
                          </p>
                        )}
                        {home.progress && (
                          <div className="mt-2 w-full bg-gray-300 rounded-full h-2">
                            <div 
                              className="bg-yellow-500 h-2 rounded-full" 
                              style={{ width: `${home.progress}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center mt-8 space-x-2">
            {Array.from({ length: Math.ceil(totalHomes / visibleHomes) }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index * visibleHomes)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${currentIndex >= index * visibleHomes && currentIndex < (index + 1) * visibleHomes ? 'bg-yellow-500 w-6' : 'bg-gray-300'}`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="text-center mt-12">
          <button className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-medium rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:from-yellow-600 hover:to-yellow-700 flex items-center mx-auto">
            <FaHardHat className="mr-2" />
            Get Early Access
          </button>
        </div>
      </div>
    </section>
  );
}