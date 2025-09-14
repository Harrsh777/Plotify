"use client";

import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { FaStar, FaShare, FaHeart, FaChartLine, FaChevronLeft, FaChevronRight, FaBed, FaBath, FaRulerCombined, FaUser, FaPhone, FaEnvelope } from "react-icons/fa";
import { FaMapMarkerAlt } from 'react-icons/fa';
import { MdVerified } from "react-icons/md";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import { useState, useEffect } from "react";
import FavoriteButton from "@/components/FavoriteButton";

export default function ShowHome({ params }: { params: { id: string } }) {
  const supabase = createClientComponentClient();
  const [home, setHome] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [underConstructionHomes, setUnderConstructionHomes] = useState<any[]>([]);
  const [trendingHomes, setTrendingHomes] = useState<any[]>([]);
  const [propertyOwner, setPropertyOwner] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch Home Details
        const { data: homeData, error: homeError } = await supabase
          .from("homes")
          .select("*")
          .eq("id", params?.id);
        
        if (homeError) throw homeError;
        
        const homeDataItem = homeData?.[0];
        if (homeDataItem) {
          // Filter and process images for the home
          const validImages = homeDataItem.images?.filter((img: string) => {
            if (!img || typeof img !== 'string' || img.trim() === '') return false;
            if (img.length < 3) return false;
            return true;
          }) || [];

          setHome({
            ...homeDataItem,
            images: validImages
          });

          // Fetch Property Owner Information
          if (homeDataItem.user_id) {
            try {
              const { data: userData, error: userError } = await supabase
                .from("users")
                .select("id, name, email, phone, avatar_url, is_verified")
                .eq("id", homeDataItem.user_id)
                .single();

              if (!userError && userData) {
                setPropertyOwner(userData);
                console.log('Property owner found:', userData);
              } else {
                console.log('No property owner found for user_id:', homeDataItem.user_id);
              }
            } catch (userErr) {
              console.log('Error fetching property owner:', userErr);
            }
          }
        }

        // Fetch Under Construction Homes
        const { data: underConstructionData } = await supabase
          .from("homes")
          .select("id, images, title, country, city, price")
          .contains("categories", ["Under-Construction"]);
        
        setUnderConstructionHomes(underConstructionData || []);

        // Fetch Trending Homes
        const { data: trendingData } = await supabase
          .from("homes")
          .select("id, images, title, country, city, price, user_id")
          .contains("categories", ["Trending"]);
        
        setTrendingHomes(trendingData || []);
        
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params?.id, supabase]);

  // Carousel functions
  const nextImage = () => {
    if (home?.images && home.images.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % home.images.length);
    }
  };

  const prevImage = () => {
    if (home?.images && home.images.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + home.images.length) % home.images.length);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!home) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Property Not Found</h1>
          <p className="text-gray-600 mb-6">The property you're looking for doesn't exist or has been removed.</p>
          <a 
            href="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-full transition duration-300"
          >
            Go Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 py-4 sm:py-6 lg:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{home.title || 'Premium Property Listing'}</h1>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">Discover your perfect home with our curated selection</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 lg:py-8">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3">
            {/* Left Side - Property Image */}
            <div className="lg:col-span-2 relative">
              {home.images && home.images.length > 0 ? (
                <div className="relative h-[300px] sm:h-[400px] lg:h-[600px]">
                  <Image
                    src={getImageUrl(home.images[currentImageIndex])}
                    alt={home.title}
                    fill
                    className="object-cover"
                    priority
                    unoptimized
                  />
                  
                  {/* Navigation Arrows */}
                  {home.images.length > 1 && (
                    <>
                      <button 
                        onClick={prevImage}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-3 shadow-lg transition-all"
                      >
                        <FaChevronLeft className="text-gray-700 text-lg" />
                      </button>
                      <button 
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-3 shadow-lg transition-all"
                      >
                        <FaChevronRight className="text-gray-700 text-lg" />
                      </button>
                    </>
                  )}
                  
                  {/* Image Counter */}
                  {home.images.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                      {currentImageIndex + 1} / {home.images.length}
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-[500px] lg:h-[600px] flex items-center justify-center bg-gray-200">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🏡</div>
                    <p className="text-gray-600 text-lg">No images available</p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Side - Property Details */}
            <div className="p-4 sm:p-6 lg:p-8">
              {/* Address and Save Button */}
              <div className="flex flex-col sm:flex-row justify-between items-start mb-4 sm:mb-6 gap-4">
                <div className="flex-1">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-1">
                    {home.title || `${home.city}, ${home.state}, ${home.country}`}
                  </h2>
                  <p className="text-gray-600 flex items-center text-sm sm:text-base">
                    <FaMapMarkerAlt className="mr-2 text-sm" />
                    {home.city}, {home.state}, {home.country}
                  </p>
                </div>
                <FavoriteButton 
                  propertyId={parseInt(params.id)} 
                  size="lg"
                  className="shadow-lg"
                />
              </div>

              {/* Property Stats */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6">
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-gray-900">4</div>
                  <div className="text-xs sm:text-sm text-gray-600 flex items-center justify-center">
                    <FaBed className="mr-1 h-3 w-3 sm:h-4 sm:w-4" />
                    beds
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-gray-900">3</div>
                  <div className="text-xs sm:text-sm text-gray-600 flex items-center justify-center">
                    <FaBath className="mr-1 h-3 w-3 sm:h-4 sm:w-4" />
                    baths
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-gray-900">{home.sqft || '1,868'}</div>
                  <div className="text-xs sm:text-sm text-gray-600 flex items-center justify-center">
                    <FaRulerCombined className="mr-1 h-3 w-3 sm:h-4 sm:w-4" />
                    sqft
                  </div>
                </div>
              </div>

              {/* Price */}
              <div className="mb-4 sm:mb-6">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{home.price}</div>
                <button className="text-blue-600 hover:text-blue-800 font-medium text-sm sm:text-base">
                  Split options &gt;
                </button>
              </div>

              {/* Property Owner Information */}
              <div className="border-t border-gray-200 pt-6 mb-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mr-4">
                    {propertyOwner?.avatar_url ? (
                      <img 
                        src={propertyOwner.avatar_url} 
                        alt={propertyOwner.name || 'Property Owner'} 
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <FaUser className="text-gray-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 flex items-center">
                      {propertyOwner?.name || 'Property Owner'}
                      {propertyOwner?.is_verified && (
                        <MdVerified className="ml-2 text-green-500" size={16} />
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      {propertyOwner?.email ? (
                        <div className="flex items-center">
                          <FaEnvelope className="mr-1" size={12} />
                          {propertyOwner.email}
                        </div>
                      ) : (
                        'Contact directly'
                      )}
                    </div>
                    {propertyOwner?.phone && (
                      <div className="text-sm text-gray-600 flex items-center mt-1">
                        <FaPhone className="mr-1" size={12} />
                        {propertyOwner.phone}
                      </div>
                    )}
                  </div>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    Contact
                  </button>
                </div>
              </div>

              {/* Contact Buttons */}
              <div className="space-y-3">
                <button className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-4 px-6 rounded-xl transition-colors">
                  Request a tour
                </button>
                <div className="text-center text-sm text-gray-600">
                  Earliest at 11:00 tomorrow
                </div>
                
                {/* Additional Contact Options */}
                <div className="flex gap-2 mt-4">
                  {propertyOwner?.phone ? (
                    <a 
                      href={`tel:${propertyOwner.phone}`}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <FaPhone className="mr-2" />
                      Call {propertyOwner.name || 'Owner'}
                    </a>
                  ) : (
                    <button className="flex-1 bg-gray-400 text-white font-medium py-3 px-4 rounded-lg cursor-not-allowed flex items-center justify-center">
                      <FaPhone className="mr-2" />
                      No Phone Available
                    </button>
                  )}
                  
                  {propertyOwner?.email ? (
                    <a 
                      href={`mailto:${propertyOwner.email}`}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <FaEnvelope className="mr-2" />
                      Email {propertyOwner.name || 'Owner'}
                    </a>
                  ) : (
                    <button className="flex-1 bg-gray-400 text-white font-medium py-3 px-4 rounded-lg cursor-not-allowed flex items-center justify-center">
                      <FaEnvelope className="mr-2" />
                      No Email Available
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Property Description - Interactive & Professional */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
            <h3 className="text-2xl font-bold text-white mb-2">Property Description</h3>
            <p className="text-blue-100">Comprehensive details about this exceptional property</p>
          </div>
          
          <div className="p-8">
            {/* Property Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border-l-4 border-blue-500">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                    <FaRulerCombined className="text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Carpet Area</h4>
                </div>
                <p className="text-2xl font-bold text-blue-600">{home.sqft || '1,650'} sq. ft.</p>
                <p className="text-sm text-gray-600 mt-1">Spacious living space</p>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border-l-4 border-green-500">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center mr-3">
                    <FaBed className="text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Layout</h4>
                </div>
                <p className="text-2xl font-bold text-green-600">3BHK</p>
                <p className="text-sm text-gray-600 mt-1">With basement parking</p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border-l-4 border-purple-500">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center mr-3">
                    <FaChartLine className="text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Price</h4>
                </div>
                <p className="text-2xl font-bold text-purple-600">₹{home.price}</p>
                <p className="text-sm text-gray-600 mt-1">Competitive pricing</p>
              </div>
            </div>

            {/* Property Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div>
                <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <FaMapMarkerAlt className="text-blue-600" />
                  </div>
                  Property Details
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">Facing</span>
                    <span className="font-semibold text-gray-900">North-East</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">Floor</span>
                    <span className="font-semibold text-gray-900">4th Floor</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">Furnished</span>
                    <span className="font-semibold text-gray-900">Yes</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">Road Width</span>
                    <span className="font-semibold text-gray-900">24 ft</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <FaStar className="text-green-600" />
                  </div>
                  Additional Features
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Lift access',
                    '24/7 CCTV surveillance',
                    'Ample water supply',
                    'Gym facilities',
                    'Covered parking',
                    'Modular kitchen',
                    'Freehold property',
                    'All taxes cleared'
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center py-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      <span className="text-gray-700 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Location Section */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6">
              <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
                  <FaMapMarkerAlt className="text-indigo-600" />
                </div>
                Location
              </h4>
              <p className="text-gray-700 text-lg leading-relaxed">
                Near Lalitpur Towers. Opposite Swaroop Nagar. {home.city}, {home.state} - {home.country}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  Prime Location
                </span>
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                  Well Connected
                </span>
                <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                  Near Amenities
                </span>
              </div>
            </div>

            {/* Call to Action */}
            <div className="mt-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-center">
              <h4 className="text-xl font-bold text-white mb-2">Interested in this Property?</h4>
              <p className="text-blue-100 mb-4">Contact us for more information or to schedule a viewing</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="bg-white text-blue-600 font-semibold py-3 px-8 rounded-lg hover:bg-gray-100 transition-colors">
                  Schedule Viewing
                </button>
                <button className="border-2 border-white text-white font-semibold py-3 px-8 rounded-lg hover:bg-white hover:text-blue-600 transition-colors">
                  Get More Details
                </button>
              </div>
            </div>

            
          </div>
          
        </div>
        
      </div>
    </div>
  );
}