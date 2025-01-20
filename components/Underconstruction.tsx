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
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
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

  return (
    <section className="relative py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center mb-4">
            <FaHardHat className="text-yellow-500 text-3xl mr-3" aria-hidden="true" />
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

        {totalHomes === 0 ? (
          <p className="text-center text-gray-500">
            No projects are under construction right now. Check back soon.
          </p>
        ) : (
        <div
          className="relative focus:outline-none"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Under construction projects"
          onKeyDown={handleKeyDown}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Arrows are always visible on touch screens and fade in on hover for desktop */}
          {maxIndex > 0 && (
            <>
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 transition-all duration-300 transform ${isHovered ? '' : 'md:opacity-0'} ${currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                aria-label="Previous projects"
              >
                <FiChevronLeft className="w-6 h-6 text-gray-700" />
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex >= maxIndex}
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 transition-all duration-300 transform ${isHovered ? '' : 'md:opacity-0'} ${currentIndex >= maxIndex ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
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
                        {/* typeof check: a plain `home.progress &&` would render a stray "0" for 0% */}
                        {typeof home.progress === "number" && (
                          <div
                            className="mt-2 w-full bg-gray-300 rounded-full h-2"
                            role="progressbar"
                            aria-label={`${home.title} construction progress`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.min(Math.max(home.progress, 0), 100)}
                          >
                            <div
                              className="bg-yellow-500 h-2 rounded-full"
                              style={{ width: `${Math.min(Math.max(home.progress, 0), 100)}%` }}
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
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => goTo(index * visibleHomes)}
                className={`h-3 rounded-full transition-all duration-300 ${index === activePage ? 'bg-yellow-500 w-6' : 'bg-gray-300 w-3'}`}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === activePage}
              />
            ))}
          </div>
        </div>
        )}

        <div className="text-center mt-12">
          <button className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-medium rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:from-yellow-600 hover:to-yellow-700 flex items-center mx-auto">
            <FaHardHat className="mr-2" aria-hidden="true" />
            Get Early Access
          </button>
        </div>
      </div>
    </section>
  );
}
