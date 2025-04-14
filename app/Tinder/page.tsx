"use client";

import { useState, useRef, useEffect } from 'react';
import { motion, PanInfo, useAnimation } from 'framer-motion';
import { FaHeart, FaTimes, FaBed, FaBath, FaRulerCombined } from 'react-icons/fa';
import { MdVerified } from 'react-icons/md';
import { FaMapMarkerAlt } from "react-icons/fa";

interface Property {
  id: number;
  title: string;
  price: number;
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  image: string;
  isPerfectMatch?: boolean;
  description: string;
}

const properties: Property[] = [
  {
    id: 1,
    title: "Luxury Downtown Loft",
    price: 1250000,
    address: "123 Tech Blvd, San Francisco, CA",
    beds: 2,
    baths: 2,
    sqft: 1800,
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    isPerfectMatch: true,
    description: "Stunning loft with panoramic city views and smart home features."
  },
  {
    id: 2,
    title: "Modern Beachfront Villa",
    price: 3200000,
    address: "456 Ocean Dr, Malibu, CA",
    beds: 4,
    baths: 3.5,
    sqft: 3200,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    description: "Direct beach access with infinity pool and smart glass walls."
  },
  // Add 13 more properties following the same structure
  {
    id: 3,
    title: "Historic Brownstone",
    price: 2850000,
    address: "789 Heritage Ln, Brooklyn, NY",
    beds: 5,
    baths: 3,
    sqft: 4200,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    isPerfectMatch: true,
    description: "Exquisitely restored with original details and modern amenities."
  },
  {
    id: 4,
    title: "Mountain Retreat",
    price: 875000,
    address: "101 Alpine Way, Aspen, CO",
    beds: 3,
    baths: 2,
    sqft: 2200,
    image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    description: "Year-round luxury with ski-in/ski-out access and hot tub."
  },
  {
    id: 5,
    title: "Urban Penthouse",
    price: 4200000,
    address: "202 Skyline Ave, Chicago, IL",
    beds: 4,
    baths: 4.5,
    sqft: 3800,
    image: "https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1474&q=80",
    description: "360-degree views with rooftop terrace and smart home system."
  },
  {
    id: 6,
    title: "Desert Oasis",
    price: 1950000,
    address: "303 Mirage Rd, Scottsdale, AZ",
    beds: 3,
    baths: 2,
    sqft: 2800,
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    isPerfectMatch: true,
    description: "Private resort-style living with cactus garden and pool."
  },
  {
    id: 7,
    title: "Lakefront Cottage",
    price: 650000,
    address: "404 Waterside Ln, Lake Tahoe, CA",
    beds: 2,
    baths: 1,
    sqft: 1200,
    image: "https://images.unsplash.com/photo-1600585152220-90363fe7e115?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    description: "Charming A-frame with private dock and mountain views."
  },
  {
    id: 8,
    title: "Tech Executive Compound",
    price: 8500000,
    address: "505 Silicon Way, Palo Alto, CA",
    beds: 6,
    baths: 7,
    sqft: 9800,
    image: "https://images.unsplash.com/photo-1605146769289-440113cc3d00?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    description: "Secure estate with smart everything and private vineyard."
  },
  {
    id: 9,
    title: "Artist's Loft",
    price: 1250000,
    address: "606 Creative St, Portland, OR",
    beds: 2,
    baths: 1.5,
    sqft: 2400,
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    isPerfectMatch: true,
    description: "Industrial-chic space with 20ft ceilings and north light."
  },
  {
    id: 10,
    title: "Golf Course Villa",
    price: 3200000,
    address: "707 Fairway Dr, Palm Springs, CA",
    beds: 4,
    baths: 3,
    sqft: 3500,
    image: "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    description: "Mid-century modern with private putting green and pool."
  },
  {
    id: 11,
    title: "Historic Townhouse",
    price: 2750000,
    address: "808 Colonial Ave, Boston, MA",
    beds: 3,
    baths: 2.5,
    sqft: 2800,
    image: "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1468&q=80",
    description: "Fully renovated with original woodwork and modern kitchen."
  },
  {
    id: 12,
    title: "Waterfront Condo",
    price: 1850000,
    address: "909 Marina Way, Miami, FL",
    beds: 2,
    baths: 2,
    sqft: 1900,
    image: "https://images.unsplash.com/photo-1554469384-e58fac16e23a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1374&q=80",
    isPerfectMatch: true,
    description: "Direct ocean views with balcony and resort amenities."
  },
  {
    id: 13,
    title: "Wine Country Estate",
    price: 4950000,
    address: "1010 Vineyard Rd, Napa, CA",
    beds: 5,
    baths: 4.5,
    sqft: 6200,
    image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    description: "10-acre property with guest house and wine cellar."
  },
  {
    id: 14,
    title: "Ski Chalet",
    price: 2250000,
    address: "1111 Powder St, Park City, UT",
    beds: 4,
    baths: 3,
    sqft: 3100,
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    description: "Slope-side luxury with hot tub and mountain views."
  },
  {
    id: 15,
    title: "Urban Treehouse",
    price: 1750000,
    address: "1212 Canopy Ln, Seattle, WA",
    beds: 3,
    baths: 2,
    sqft: 2100,
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
    isPerfectMatch: true,
    description: "Architectural masterpiece nestled in the treetops."
  }
];

export default function PropertyMatchmaking() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedProperties, setLikedProperties] = useState<Property[]>([]);
  const [showMatches, setShowMatches] = useState(false);
  const controls = useAnimation();
  const constraintsRef = useRef(null);

  const currentProperty = properties[currentIndex];

  const handleSwipe = async (info: PanInfo) => {
    const threshold = 100;
    const velocity = info.velocity.x;

    if (velocity > threshold) {
      // Swiped right (like)
      await controls.start({ x: 500, opacity: 0, transition: { duration: 0.5 } });
      handleLike();
    } else if (velocity < -threshold) {
      // Swiped left (dislike)
      await controls.start({ x: -500, opacity: 0, transition: { duration: 0.5 } });
      handleDislike();
    }
  };

  const handleLike = () => {
    setLikedProperties([...likedProperties, currentProperty]);
    goToNextProperty();
  };

  const handleDislike = () => {
    goToNextProperty();
  };

  const goToNextProperty = () => {
    controls.start({ x: 0, opacity: 1 });
    if (currentIndex < properties.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setShowMatches(true);
    }
  };

  const resetSwiping = () => {
    setCurrentIndex(0);
    setLikedProperties([]);
    setShowMatches(false);
  };

  if (showMatches) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Your Property Matches</h1>
            <p className="text-xl text-gray-600">
              {likedProperties.length} {likedProperties.length === 1 ? 'property' : 'properties'} matched your preferences
            </p>
            <button
              onClick={resetSwiping}
              className="mt-6 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors"
            >
              Swipe Again
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {likedProperties.map((property) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className="relative">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="w-full h-64 object-cover"
                  />
                  {property.isPerfectMatch && (
                    <div className="absolute top-4 right-4 bg-gradient-to-r from-pink-500 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center">
                      Perfect Match 🔥
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                    <h3 className="text-white text-xl font-bold">{property.title}</h3>
                    <p className="text-white/90">${property.price.toLocaleString()}</p>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center text-gray-600 mb-2">
                    <FaMapMarkerAlt className="mr-2" />
                    <span>{property.address}</span>
                  </div>
                  <div className="flex gap-4 text-gray-700 mb-4">
                    <span className="flex items-center">
                      <FaBed className="mr-1" /> {property.beds} beds
                    </span>
                    <span className="flex items-center">
                      <FaBath className="mr-1" /> {property.baths} baths
                    </span>
                    <span className="flex items-center">
                      <FaRulerCombined className="mr-1" /> {property.sqft.toLocaleString()} sqft
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4">{property.description}</p>
                  <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors">
                    View Details
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">AI-Powered Property Matchmaking</h1>
            <p className="text-gray-600">Swipe right to save properties you love</p>
            <div className="mt-4 flex justify-center gap-2">
              <span className="text-sm text-gray-500">
                {currentIndex + 1} of {properties.length}
              </span>
            </div>
          </div>

          <div ref={constraintsRef} className="relative h-[500px]">
            <motion.div
              key={currentProperty.id}
              drag="x"
              dragConstraints={constraintsRef}
              onDragEnd={(_, info) => handleSwipe(info)}
              animate={controls}
              initial={{ x: 0, opacity: 1 }}
              className="absolute w-full h-full bg-white rounded-2xl shadow-xl overflow-hidden cursor-grab active:cursor-grabbing"
            >
              <div className="relative h-full">
                <img
                  src={currentProperty.image}
                  alt={currentProperty.title}
                  className="w-full h-full object-cover"
                />
                {currentProperty.isPerfectMatch && (
                  <div className="absolute top-6 right-6 bg-gradient-to-r from-pink-500 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center shadow-lg">
                    Perfect Match 🔥
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                  <div className="flex items-center mb-2">
                    <h2 className="text-2xl font-bold mr-2">{currentProperty.title}</h2>
                    <MdVerified className="text-blue-400" />
                  </div>
                  <p className="text-xl font-semibold mb-2">${currentProperty.price.toLocaleString()}</p>
                  <div className="flex items-center gap-4 text-white/90 mb-3">
                    <span className="flex items-center">
                      <FaBed className="mr-1" /> {currentProperty.beds}
                    </span>
                    <span className="flex items-center">
                      <FaBath className="mr-1" /> {currentProperty.baths}
                    </span>
                    <span className="flex items-center">
                      <FaRulerCombined className="mr-1" /> {currentProperty.sqft.toLocaleString()} sqft
                    </span>
                  </div>
                  <p className="mb-2">{currentProperty.address}</p>
                  <p className="text-sm opacity-90">{currentProperty.description}</p>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="flex justify-center gap-8 mt-8">
            <button
              onClick={handleDislike}
              className="w-16 h-16 rounded-full bg-white shadow-lg flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
            >
              <FaTimes className="text-2xl" />
            </button>
            <button
              onClick={handleLike}
              className="w-16 h-16 rounded-full bg-white shadow-lg flex items-center justify-center text-green-500 hover:bg-green-50 transition-colors"
            >
              <FaHeart className="text-2xl" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}