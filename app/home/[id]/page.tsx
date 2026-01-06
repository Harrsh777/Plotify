"use client";

import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { FaStar, FaShare, FaHeart, FaChartLine, FaChevronLeft, FaChevronRight, FaBed, FaBath, FaRulerCombined, FaUser, FaPhone, FaEnvelope, FaArrowLeft, FaEye } from "react-icons/fa";
import { FaMapMarkerAlt } from 'react-icons/fa';
import { MdVerified } from "react-icons/md";
import Image from "next/image";
import Link from "next/link";
import { getImageUrl } from "@/lib/utils";
import { useState, useEffect } from "react";
import FavoriteButton from "@/components/FavoriteButton";
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ShowHome({ params }: { params: { id: string } }) {
  const supabase = createClientComponentClient();
  const [home, setHome] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [underConstructionHomes, setUnderConstructionHomes] = useState<any[]>([]);
  const [trendingHomes, setTrendingHomes] = useState<any[]>([]);
  const [propertyOwner, setPropertyOwner] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [message, setMessage] = useState("Hi Carolina, I would like to know more about this listing.");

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

  // Handle image thumbnail click
  const handleThumbnailClick = (index: number) => {
    setCurrentImageIndex(index);
  };

  // Handle share button
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: home?.title || 'Property Listing',
          text: `Check out this property: ${home?.title}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  // Handle hide button
  const handleHide = () => {
    toast.info('Property hidden from your view');
    // You can implement actual hide functionality here
  };

  // Handle send message
  const handleSendMessage = () => {
    if (!propertyOwner?.email) {
      toast.error('Agent email not available');
      return;
    }
    const subject = encodeURIComponent(`Inquiry about ${home?.title || 'Property'}`);
    const body = encodeURIComponent(message);
    window.location.href = `mailto:${propertyOwner.email}?subject=${subject}&body=${body}`;
    toast.success('Opening email client...');
  };

  // Get thumbnail images (next 4 images, excluding current)
  const getThumbnailImages = () => {
    if (!home?.images || home.images.length <= 1) return [];
    const thumbnails = [];
    const totalImages = home.images.length;
    
    // Get next 4 images (or all remaining if less than 4)
    let count = 0;
    let offset = 1;
    while (count < 4 && offset < totalImages) {
      const index = (currentImageIndex + offset) % totalImages;
      if (index !== currentImageIndex) {
        thumbnails.push({ index, image: home.images[index] });
        count++;
      }
      offset++;
    }
    
    // If we still need more thumbnails, fill from the beginning
    if (count < 4) {
      for (let i = 0; i < totalImages && count < 4; i++) {
        if (i !== currentImageIndex && !thumbnails.find(t => t.index === i)) {
          thumbnails.push({ index: i, image: home.images[i] });
          count++;
        }
      }
    }
    
    return thumbnails.slice(0, 4);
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

  const thumbnailImages = getThumbnailImages();
  const beds = home?.beds || home?.bedrooms || 4;
  const baths = home?.baths || home?.bathrooms || 4;
  const sqft = home?.sqft || '1,759';

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Top Navigation Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-6 py-4 gap-4">
            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-1 sm:gap-6">
              {['Overview', 'Highlights', 'Home details', 'Map', 'Neighborhood'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-1 py-3 text-sm font-medium transition-all duration-200 relative ${
                    activeTab === tab
                      ? 'text-gray-900'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab}
                  {activeTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></span>
                  )}
                </button>
              ))}
            </div>
            
            {/* Action Icons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="p-2.5 hover:bg-gray-100 rounded-full transition-all duration-200 hover:scale-105"
                title="Share"
                aria-label="Share property"
              >
                <FaShare className="text-gray-600 text-base" />
              </button>
              <button
                onClick={handleHide}
                className="p-2.5 hover:bg-gray-100 rounded-full transition-all duration-200 hover:scale-105"
                title="Hide"
                aria-label="Hide property"
              >
                <FaEye className="text-gray-600 text-base" />
              </button>
              <div onClick={(e) => e.stopPropagation()}>
                <FavoriteButton 
                  propertyId={parseInt(params.id)} 
                  size="md"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Image Gallery Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-0">
            {/* Left Side - Main Image */}
            <div className="relative">
              {home.images && home.images.length > 0 ? (
                <div className="relative h-[400px] sm:h-[500px] lg:h-[650px]">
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
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white rounded-full p-3 shadow-lg transition-all duration-200 z-10 hover:scale-110"
                        aria-label="Previous image"
                      >
                        <FaChevronLeft className="text-gray-800 text-lg" />
                      </button>
                      <button 
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white rounded-full p-3 shadow-lg transition-all duration-200 z-10 hover:scale-110"
                        aria-label="Next image"
                      >
                        <FaChevronRight className="text-gray-800 text-lg" />
                      </button>
                    </>
                  )}
                  
                  {/* Overlay Buttons */}
                  <div className="absolute bottom-5 left-5 flex flex-wrap gap-2 z-10">
                    <button className="bg-white/95 hover:bg-white text-gray-900 px-4 py-2.5 rounded-lg text-sm font-medium shadow-md transition-all duration-200 hover:shadow-lg">
                      3D Tour
                    </button>
                    <button className="bg-white/95 hover:bg-white text-gray-900 px-4 py-2.5 rounded-lg text-sm font-medium shadow-md transition-all duration-200 hover:shadow-lg">
                      Videos
                    </button>
                    <button className="bg-white/95 hover:bg-white text-gray-900 px-4 py-2.5 rounded-lg text-sm font-medium shadow-md transition-all duration-200 hover:shadow-lg">
                      Street View
                    </button>
                  </div>
                  
                  {/* Image Counter */}
                  {home.images.length > 1 && (
                    <div className="absolute bottom-5 right-5 bg-black/60 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-sm font-medium z-10">
                      {currentImageIndex + 1} / {home.images.length}
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-[400px] sm:h-[500px] lg:h-[650px] flex items-center justify-center bg-gray-100">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🏡</div>
                    <p className="text-gray-500 text-lg">No images available</p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Side - Thumbnail Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 p-2 lg:p-3 bg-gray-50">
              {thumbnailImages.length > 0 ? (
                thumbnailImages.map((thumb, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleThumbnailClick(thumb.index)}
                    className="relative h-[150px] sm:h-[180px] lg:h-[155px] rounded-lg overflow-hidden group cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-blue-500"
                  >
                    <Image
                      src={getImageUrl(thumb.image)}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                      unoptimized
                    />
                    {idx === thumbnailImages.length - 1 && home.images.length > 5 && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          +{home.images.length - 5} photos
                        </span>
                      </div>
                    )}
                  </button>
                ))
              ) : home.images && home.images.length > 0 ? (
                Array.from({ length: Math.min(4, home.images.length - 1) }).map((_, idx) => (
                  <div key={idx} className="relative h-[150px] sm:h-[180px] lg:h-[155px] rounded-lg overflow-hidden bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">Image {idx + 2}</span>
                  </div>
                ))
              ) : (
                <div className="col-span-2 lg:col-span-1 h-full flex items-center justify-center text-gray-400">
                  <p className="text-sm">No additional images</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Property Details Section */}
        <div className="mb-8">
          {/* Price */}
          <div className="mb-3">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
              {home.price ? (home.price.toString().startsWith('$') ? home.price : `$${home.price}`) : '$629,000'}
            </h1>
          </div>

          {/* Address */}
          <div className="mb-6">
            <p className="text-gray-600 text-lg sm:text-xl flex items-start gap-2">
              <FaMapMarkerAlt className="mt-1 text-gray-400 flex-shrink-0" />
              <span>{home.address || (home.street_address ? `${home.street_address} ${home.city}, ${home.state} ${home.zip_code || ''}`.trim() : `${home.city}, ${home.state}, ${home.country}`)}</span>
            </p>
          </div>

          {/* Property Stats */}
          <div className="flex flex-wrap gap-6 sm:gap-8 mb-6 pb-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <FaBed className="text-gray-600 text-lg" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{beds}</div>
                <div className="text-sm text-gray-600">Beds</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <FaBath className="text-gray-600 text-lg" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{baths}</div>
                <div className="text-sm text-gray-600">Baths</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <FaRulerCombined className="text-gray-600 text-lg" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{sqft}</div>
                <div className="text-sm text-gray-600">Sqft</div>
              </div>
            </div>
          </div>

          {/* Property Tags/Badges */}
          <div className="flex flex-wrap gap-2.5">
            <span className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium">
              Single Family Residence
            </span>
            {home.year_built && (
              <span className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium">
                Built in {home.year_built}
              </span>
            )}
            {home.lot_size && (
              <span className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium">
                {home.lot_size} Acres Lot
              </span>
            )}
            <span className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium">
              ${Math.round(parseInt(home.price?.replace(/[^0-9]/g, '') || '629000') / parseInt(sqft.replace(/[^0-9]/g, '') || '1759'))}/sqft
            </span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.8fr_1fr] gap-8">
          {/* Left Side - About This Home */}
          <div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">About This Home</h2>
              </div>
              <div className="px-8 py-6">
                <div 
                  className="text-gray-700 leading-7 text-base [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 [&_h2]:mt-6 [&_h2]:mb-4 [&_h2]:first:mt-0 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-900 [&_h3]:mt-4 [&_h3]:mb-3 [&_strong]:font-semibold [&_strong]:text-gray-900 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ul]:my-4 [&_li]:mb-2 [&_p]:mb-4 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ 
                    __html: home.description || `Welcome to this beautifully upgraded single-story home in the heart of ${home.city || 'the neighborhood'}! This ${beds}-bedroom, ${baths}-bathroom gem features an open floor plan that's perfect for entertaining. The spacious kitchen boasts an oversized island, stainless steel appliances, and plenty of cabinet space—ideal for any home chef. Enjoy cozy evenings by the fireplace in the inviting family room. You'll love the upgraded flooring throughout, as well as the modern finishes in both bathrooms. The large backyard is a private oasis with stylish pavers and room to create your perfect outdoor living space.`
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Side - Listing Agent */}
          <div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden sticky top-6">
              <div className="px-6 py-5 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900">Listing Agent</h3>
              </div>
              <div className="p-6">
                {/* Agent Info */}
                <div className="mb-6">
                  <div className="flex items-start gap-4 mb-5">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {propertyOwner?.avatar_url ? (
                        <img 
                          src={propertyOwner.avatar_url} 
                          alt={propertyOwner.name || 'Listing Agent'} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FaUser className="text-gray-500 text-2xl" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 flex items-center gap-2 mb-2">
                        <span className="truncate">{propertyOwner?.name || 'Carolina Vassalo Coimbra'}</span>
                        {propertyOwner?.is_verified && (
                          <MdVerified className="text-green-500 flex-shrink-0" size={18} />
                        )}
                      </div>
                      {propertyOwner?.phone && (
                        <div className="text-sm text-gray-600 flex items-center gap-2 mb-1.5">
                          <FaPhone className="text-gray-400 flex-shrink-0" size={12} />
                          <a href={`tel:${propertyOwner.phone}`} className="hover:text-blue-600 transition-colors truncate">
                            {propertyOwner.phone}
                          </a>
                        </div>
                      )}
                      {propertyOwner?.email && (
                        <div className="text-sm text-gray-600 flex items-center gap-2">
                          <FaEnvelope className="text-gray-400 flex-shrink-0" size={12} />
                          <a href={`mailto:${propertyOwner.email}`} className="hover:text-blue-600 transition-colors truncate">
                            {propertyOwner.email}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Message Box */}
                <div className="mb-4">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3.5 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                    rows={4}
                    placeholder="Hi Carolina, I would like to know more about this listing."
                  />
                </div>

                {/* Send Message Button */}
                <button
                  onClick={handleSendMessage}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3.5 px-6 rounded-lg transition-all duration-200 mb-3 shadow-sm hover:shadow-md"
                >
                  Send Message
                </button>

                {/* Note */}
                <p className="text-xs text-gray-500 text-center leading-relaxed">
                  Only Homes.com connects you to the Listing Agent.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}