"use client"

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

interface InteractiveBannerProps {
  featuredProperty?: any;
}

const InteractiveBanner: React.FC<InteractiveBannerProps> = ({ featuredProperty }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  
  // HD 4K images from Unsplash
  const hdPropertyImages = [
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=4000&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=4000&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=4000&q=80',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=4000&q=80',
  ];
  
  const thumbnailImages = hdPropertyImages.slice(0, 3);
  
  const nextImage = () => {
    if (hdPropertyImages.length > 0 && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentImageIndex((prev) => (prev + 1) % hdPropertyImages.length);
      setTimeout(() => setIsTransitioning(false), 300);
    }
  };

  const prevImage = () => {
    if (hdPropertyImages.length > 0 && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentImageIndex((prev) => (prev - 1 + hdPropertyImages.length) % hdPropertyImages.length);
      setTimeout(() => setIsTransitioning(false), 300);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'ArrowRight') nextImage();
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Touch swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    if (isLeftSwipe) nextImage();
    if (isRightSwipe) prevImage();
  };

  return (
    <div className="relative w-full min-h-[400px] sm:min-h-[500px] md:min-h-[600px] lg:min-h-[700px] bg-gray-50">
      {/* Subtle Background Image - De-emphasized */}
      <div className="absolute inset-0 opacity-20">
        
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 lg:pb-16">
        {/* Mobile Layout - Image on right side of content */}
        <div className="flex md:hidden justify-end mt-4">
          {/* Image Gallery - Mobile */}
          <div className="space-y-3 w-full max-w-[200px] sm:max-w-[250px]">
            {/* Main Image - Mobile */}
            <div 
              className="relative h-[150px] sm:h-[180px] rounded-xl overflow-hidden shadow-lg group cursor-pointer"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="relative w-full h-full">
                <Image
                  key={currentImageIndex}
                  src={hdPropertyImages[currentImageIndex]}
                  alt="Featured Property"
                  fill
                  className={`object-cover transition-all duration-500 ease-in-out ${
                    isTransitioning ? 'opacity-90' : 'opacity-100'
                  }`}
                  unoptimized
                  sizes="(max-width: 640px) 200px, 250px"
                  priority
                />
              </div>
              
              {/* Image Counter - Mobile */}
              {hdPropertyImages.length > 1 && (
                <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-full text-[10px] font-medium z-20">
                  {currentImageIndex + 1} / {hdPropertyImages.length}
                </div>
              )}
              
              {/* Navigation Arrows - Mobile */}
              {hdPropertyImages.length > 1 && (
                <>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      prevImage();
                    }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/95 backdrop-blur-sm rounded-full p-2 shadow-lg z-20 border border-gray-100"
                    aria-label="Previous image"
                  >
                    <FaChevronLeft className="text-gray-800 text-sm" />
                  </button>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      nextImage();
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/95 backdrop-blur-sm rounded-full p-2 shadow-lg z-20 border border-gray-100"
                    aria-label="Next image"
                  >
                    <FaChevronRight className="text-gray-800 text-sm" />
                  </button>
                </>
              )}

              {/* Image Indicators/Dots - Mobile */}
              {hdPropertyImages.length > 1 && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                  {hdPropertyImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (!isTransitioning) {
                          setIsTransitioning(true);
                          setCurrentImageIndex(idx);
                          setTimeout(() => setIsTransitioning(false), 300);
                        }
                      }}
                      className={`transition-all duration-300 rounded-full ${
                        currentImageIndex === idx
                          ? 'w-6 h-1.5 bg-white shadow-lg'
                          : 'w-1.5 h-1.5 bg-white/60'
                      }`}
                      aria-label={`Go to image ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Thumbnail Strip - Mobile */}
            {thumbnailImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {thumbnailImages.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (!isTransitioning) {
                        setIsTransitioning(true);
                        setCurrentImageIndex(idx);
                        setTimeout(() => setIsTransitioning(false), 300);
                      }
                    }}
                    className={`relative h-12 sm:h-14 rounded-lg overflow-hidden transition-all duration-300 cursor-pointer ${
                      currentImageIndex === idx 
                        ? 'ring-2 ring-blue-600 scale-105 shadow-md z-10' 
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      className="object-cover transition-transform duration-300"
                      unoptimized
                      sizes="(max-width: 640px) 60px, 70px"
                    />
                    {currentImageIndex === idx && (
                      <div className="absolute inset-0 bg-blue-600/20" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Layout - Image on right */}
        <div className="hidden md:flex justify-end">
          {/* Image Gallery */}
          <div className="space-y-4 mt-[113.4px] w-full max-w-[750px] mr-[10px]">
            {/* Main Image */}
            <div 
              className="relative h-[260px] lg:h-[330px] rounded-2xl overflow-hidden shadow-2xl group cursor-pointer"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {/* Image with smooth transition */}
              <div className="relative w-full h-full">
                <Image
                  key={currentImageIndex}
                  src={hdPropertyImages[currentImageIndex]}
                  alt="Featured Property"
                  fill
                  className={`object-cover transition-all duration-500 ease-in-out group-hover:scale-110 ${
                    isTransitioning ? 'opacity-90' : 'opacity-100'
                  }`}
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
                
                {/* Gradient Overlay for better contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              
              {/* Image Counter */}
              {hdPropertyImages.length > 1 && (
                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium z-20">
                  {currentImageIndex + 1} / {hdPropertyImages.length}
                </div>
              )}
              
              {/* Navigation Arrows - Enhanced */}
              {hdPropertyImages.length > 1 && (
                <>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      prevImage();
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white backdrop-blur-sm rounded-full p-3.5 shadow-xl transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 z-20 border border-gray-100"
                    aria-label="Previous image"
                  >
                    <FaChevronLeft className="text-gray-800 text-lg" />
                  </button>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      nextImage();
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white backdrop-blur-sm rounded-full p-3.5 shadow-xl transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 z-20 border border-gray-100"
                    aria-label="Next image"
                  >
                    <FaChevronRight className="text-gray-800 text-lg" />
                  </button>
                </>
              )}

              {/* Image Indicators/Dots */}
              {hdPropertyImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                  {hdPropertyImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (!isTransitioning) {
                          setIsTransitioning(true);
                          setCurrentImageIndex(idx);
                          setTimeout(() => setIsTransitioning(false), 300);
                        }
                      }}
                      className={`transition-all duration-300 rounded-full ${
                        currentImageIndex === idx
                          ? 'w-8 h-2 bg-white shadow-lg'
                          : 'w-2 h-2 bg-white/60 hover:bg-white/80'
                      }`}
                      aria-label={`Go to image ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Thumbnail Strip - Enhanced */}
            {thumbnailImages.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {thumbnailImages.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (!isTransitioning) {
                        setIsTransitioning(true);
                        setCurrentImageIndex(idx);
                        setTimeout(() => setIsTransitioning(false), 300);
                      }
                    }}
                    className={`relative h-20 lg:h-24 rounded-xl overflow-hidden transition-all duration-300 cursor-pointer group/thumb ${
                      currentImageIndex === idx 
                        ? 'ring-3 ring-blue-600 scale-105 shadow-xl z-10' 
                        : 'hover:scale-105 opacity-75 hover:opacity-100 hover:shadow-lg hover:ring-2 hover:ring-gray-300'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      className={`object-cover transition-transform duration-300 ${
                        currentImageIndex === idx 
                          ? 'scale-110' 
                          : 'group-hover/thumb:scale-110'
                      }`}
                      unoptimized
                      sizes="(max-width: 768px) 33vw, 16vw"
                    />
                    {/* Active indicator overlay */}
                    {currentImageIndex === idx && (
                      <div className="absolute inset-0 bg-blue-600/20" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveBanner;
