"use client";
import { useEffect, useState, useRef, JSX } from "react";
import { motion, PanInfo, useMotionValue, useTransform } from "framer-motion";
import { FiHome, FiMapPin, FiDollarSign, FiStar, FiHeart } from "react-icons/fi";

export interface CarouselItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  image: string;
  featured?: boolean;
}

export interface CarouselProps {
  items?: CarouselItem[];
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
}

const DEFAULT_ITEMS: CarouselItem[] = [
  {
    id: 1,
    title: "Luxury Waterfront Villa",
    description: "Stunning modern villa with panoramic ocean views and private beach access.",
    price: "$2,450,000",
    location: "Malibu, CA",
    bedrooms: 5,
    bathrooms: 4.5,
    sqft: 4500,
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    featured: true
  },
  {
    id: 2,
    title: "Downtown Penthouse",
    description: "Sleek urban living with floor-to-ceiling windows and rooftop terrace.",
    price: "$1,850,000",
    location: "New York, NY",
    bedrooms: 3,
    bathrooms: 3,
    sqft: 3200,
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
  },
  {
    id: 3,
    title: "Mountain Retreat",
    description: "Rustic yet modern cabin with breathtaking mountain views and private hot tub.",
    price: "$950,000",
    location: "Aspen, CO",
    bedrooms: 4,
    bathrooms: 3,
    sqft: 2800,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
  },
  {
    id: 4,
    title: "Historic Townhouse",
    description: "Beautifully restored 19th century townhouse with modern amenities.",
    price: "$1,250,000",
    location: "Boston, MA",
    bedrooms: 4,
    bathrooms: 3.5,
    sqft: 3800,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
  },
  {
    id: 5,
    title: "Desert Oasis",
    description: "Minimalist desert home with stunning architecture and private pool.",
    price: "$1,750,000",
    location: "Palm Springs, CA",
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 2600,
    image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
  }
];


const DRAG_BUFFER = 50;
const VELOCITY_THRESHOLD = 500;
const GAP = 24;
const SPRING_OPTIONS = { type: "spring", stiffness: 300, damping: 30 };
const ITEM_WIDTH = 400;

export default function RealEstateCarousel({
  items = DEFAULT_ITEMS,
  autoplay = true,
  autoplayDelay = 5000,
  pauseOnHover = true,
}: CarouselProps): JSX.Element {
  const [currentIndex, setCurrentIndex] = useState(0);
  const x = useMotionValue(0);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // We'll only show 3 items at a time
  const visibleItems = 3;
  const totalItems = items.length;

  useEffect(() => {
    if (pauseOnHover && containerRef.current) {
      const container = containerRef.current;
      container.addEventListener("mouseenter", () => setIsHovered(true));
      container.addEventListener("mouseleave", () => setIsHovered(false));
      return () => {
        container.removeEventListener("mouseenter", () => setIsHovered(true));
        container.removeEventListener("mouseleave", () => setIsHovered(false));
      };
    }
  }, [pauseOnHover]);

  useEffect(() => {
    if (autoplay && (!pauseOnHover || !isHovered)) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % totalItems);
      }, autoplayDelay);
      return () => clearInterval(timer);
    }
  }, [autoplay, autoplayDelay, isHovered, pauseOnHover, totalItems]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    
    if (offset < -DRAG_BUFFER || velocity < -VELOCITY_THRESHOLD) {
      setCurrentIndex((prev) => (prev + 1) % totalItems);
    } else if (offset > DRAG_BUFFER || velocity > VELOCITY_THRESHOLD) {
      setCurrentIndex((prev) => (prev - 1 + totalItems) % totalItems);
    }
  };

  // Calculate which items to display (current, previous, next)
  const displayIndices = [
    (currentIndex - 1 + totalItems) % totalItems,
    currentIndex,
    (currentIndex + 1) % totalItems,
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Featured Properties</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setCurrentIndex((prev) => (prev - 1 + totalItems) % totalItems)}
            className="p-2 rounded-full bg-white shadow-md hover:bg-gray-100 transition"
            aria-label="Previous property"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>
          <button 
            onClick={() => setCurrentIndex((prev) => (prev + 1) % totalItems)}
            className="p-2 rounded-full bg-white shadow-md hover:bg-gray-100 transition"
            aria-label="Next property"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      <div 
        ref={containerRef}
        className="relative w-full h-[500px] overflow-hidden"
      >
        <motion.div
          className="flex items-center justify-center h-full"
          drag="x"
          onDragEnd={handleDragEnd}
        >
          {displayIndices.map((itemIndex, displayIndex) => {
            const item = items[itemIndex];
            const isCenter = displayIndex === 1;
            
            return (
              <motion.div
                key={`${item.id}-${displayIndex}`}
                className={`relative flex flex-col bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 ${
                  isCenter ? "z-10 mx-4" : "z-0 mx-2"
                }`}
                style={{
                  width: `${ITEM_WIDTH}px`,
                  height: isCenter ? "100%" : "90%",
                  filter: isCenter ? "none" : "blur(4px)",
                  opacity: isCenter ? 1 : 0.8,
                  scale: isCenter ? 1 : 0.9,
                  cursor: isCenter ? "default" : "pointer",
                }}
                onClick={() => {
                  if (!isCenter) {
                    setCurrentIndex(itemIndex);
                  }
                }}
                animate={{
                  x: (displayIndex - 1) * (ITEM_WIDTH + GAP * 2),
                }}
                transition={SPRING_OPTIONS}
              >
                <div className="relative h-60 overflow-hidden">
                  <img 
                    src={item.image} 
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  {item.featured && (
                    <div className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold flex items-center">
                      <FiStar className="mr-1" /> Featured
                    </div>
                  )}
                  <button className="absolute top-4 right-4 bg-white/80 p-2 rounded-full hover:bg-white transition">
                    <FiHeart className="text-red-500" />
                  </button>
                </div>
                
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                    <span className="text-lg font-bold text-blue-600">{item.price}</span>
                  </div>
                  
                  <div className="flex items-center text-gray-600 mb-4">
                    <FiMapPin className="mr-1" />
                    <span className="text-sm">{item.location}</span>
                  </div>
                  
                  <p className="text-gray-600 mb-6 text-sm">{item.description}</p>
                  
                  <div className="mt-auto grid grid-cols-3 gap-2 text-center text-sm">
                    <div className="bg-gray-100 p-2 rounded-lg">
                      <div className="font-semibold text-gray-900">{item.bedrooms}</div>
                      <div className="text-gray-500">Beds</div>
                    </div>
                    <div className="bg-gray-100 p-2 rounded-lg">
                      <div className="font-semibold text-gray-900">{item.bathrooms}</div>
                      <div className="text-gray-500">Baths</div>
                    </div>
                    <div className="bg-gray-100 p-2 rounded-lg">
                      <div className="font-semibold text-gray-900">{item.sqft.toLocaleString()}</div>
                      <div className="text-gray-500">Sqft</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <div className="flex justify-center mt-8">
        <div className="flex gap-2">
          {items.map((_, index) => (
            <button
              key={index}
              className={`h-2 w-8 rounded-full transition-all duration-300 ${
                currentIndex === index 
                  ? "bg-blue-600" 
                  : "bg-gray-300"
              }`}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}