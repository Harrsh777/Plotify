import ChatAssistant from "@/components/base/ChatAssistant";
import Footer from "@/components/base/Footer";
import Homebar from "@/components/base/Homebar";
import BenefitsSection from "@/components/BenefitsSection";
import ClientSection from "@/components/ClientSection";
import ContactSection from "@/components/ContactDetails";
import FAQSection from "@/components/FAQSection";
import FloatingBookAVisit from "@/components/FloatingBookAVisit";
import ImageCarousel from "@/components/ImageCarousel";
import PropertyTypesSection from "@/components/PropertyTypesSection";
import TrendingProperties from "@/components/TrendingProperties";
import PostPropertySteps from "@/components/ui/PostPropertySteps";
import UnderConstructionProjects from "@/components/Underconstruction";
import WhatsAppButton from "@/components/WhatsAppButton";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import {  FaStar, FaShare, FaHeart, FaChartLine } from "react-icons/fa";
import { FaMapMarkerAlt } from 'react-icons/fa';


import { MdVerified } from "react-icons/md";
import { IoIosArrowForward } from "react-icons/io";
import UpgradeButton from "@/components/UpgradeButton";

export default async function ShowHome({ params }: { params: { id: string } }) {
  const supabase = createServerComponentClient({ cookies });

  // Fetch Home Details
  const { data, error: homeError } = await supabase
    .from("homes")
    .select("*, images, users (metadata->name)")
    .eq("id", params?.id);
  
  const home = data?.[0];

  // Fetch Under Construction Homes
  const underConstructionQuery = supabase
    .from("homes")
    .select("id, images, title, country, city, price")
    .contains("categories", ["Under-Construction"]);

  const { data: underConstructionHomes, error: underConstructionError } = await underConstructionQuery;

  // Fetch Trending Homes
  const trendingQuery = supabase
    .from("homes")
    .select("id, images, title, country, city, price, users (metadata->name)")
    .contains("categories", ["Trending"]);

  const { data: trendingHomes, error: trendingError } = await trendingQuery;

  if (homeError || underConstructionError || trendingError) {
    console.error('Error fetching data:', homeError || underConstructionError || trendingError);
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Property</h1>
          <p className="text-gray-600 mb-6">We couldn't load the property details. Please try again later.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-brand hover:bg-brand-dark text-white font-medium py-2 px-6 rounded-full transition duration-300"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50">
      <Homebar />
      
      {/* Property Header Section */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{home?.title}</h1>
                <MdVerified className="text-blue-500 text-xl" />
              </div>
              <div className="flex items-center text-gray-600">
                <FaMapMarkerAlt  className="mr-2" />
                <span>{home?.city}, {home?.state}, {home?.country}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition">
                <FaShare className="text-gray-600" />
              </button>
              <button className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition">
                <FaHeart className="text-gray-600" />
              </button>
            </div>
          </div>
          
          {/* Price and Stats */}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="bg-brand/10 px-4 py-2 rounded-full">
              <span className="text-brand font-bold text-lg">${home?.price?.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1 text-yellow-500">
              <FaStar />
              <span className="text-gray-700 font-medium">4.8 (24 reviews)</span>
            </div>
            <div className="flex items-center gap-1 text-gray-700">
              <FaChartLine />
              <span>Trending in {home?.city}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Image Carousel */}
        <div className="mb-10 rounded-xl overflow-hidden shadow-lg">
          {home?.images && <ImageCarousel images={home.images} />}
        </div>

        {/* Property Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {/* Main Description */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-2xl font-bold mb-4 text-gray-900">Property Description</h2>
              <div 
                className="prose max-w-none text-gray-700"
                dangerouslySetInnerHTML={{ __html: home?.description }}
              ></div>
            </div>
          </div>

          {/* Key Features */}
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Key Features</h2>
            <div className="space-y-3">
              {[
                { icon: "🏠", label: "Property Type", value: "Villa" },
                { icon: "📏", label: "Area", value: "2,500 sq.ft" },
                { icon: "🛏️", label: "Bedrooms", value: "4" },
                { icon: "🚿", label: "Bathrooms", value: "3" },
                { icon: "🅿️", label: "Parking", value: "2 cars" },
                { icon: "🏗️", label: "Year Built", value: "2022" },
              ].map((feature, index) => (
                <div key={index} className="flex justify-between py-2 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-xl">{feature.icon}</span>
                    <span>{feature.label}</span>
                  </div>
                  <span className="font-medium">{feature.value}</span>
                </div>
              ))}
            </div>
            
            <UpgradeButton />
          </div>
        </div>

        {/* Amenities Section */}
        <div className="mb-16 bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Amenities</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              "Swimming Pool", "Gym", "Park", "Security", 
              "Playground", "Clubhouse", "WiFi", "Parking",
              "Garden", "Elevator", "Pet Friendly", "Air Conditioning"
            ].map((amenity, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center">
                  <FaStar className="text-brand text-sm" />
                </div>
                <span>{amenity}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Location Map Placeholder */}
        <div className="mb-16 bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Location</h2>
          <div className="h-80 bg-gray-200 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <FaMapMarkerAlt className="text-red-500 text-4xl mx-auto mb-2 mr-2" />
              <p className="text-gray-600">Map of {home?.city}, {home?.state}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Property Sections */}
      <div className="bg-gray-100 py-16">
        <div className="container mx-auto px-4">
          {/* Trending Properties Section */}
          <div className="mb-16">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">
                Trending Properties
                <span className="ml-2 text-brand">🔥</span>
              </h2>
              <button className="text-brand font-medium flex items-center gap-1 hover:underline">
                View all <IoIosArrowForward />
              </button>
            </div>
            
            {trendingHomes && trendingHomes.length > 0 ? (
              <TrendingProperties trendingHomes={trendingHomes} />
            ) : (
              <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                <div className="text-5xl mb-4">🏡</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No Trending Properties Found</h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  Currently there are no trending properties available. Check back later for updates.
                </p>
              </div>
            )}
          </div>

          {/* Under-Construction Projects Section */}
          <div className="mb-16">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">
                Under Construction Projects
                <span className="ml-2 text-brand">🏗️</span>
              </h2>
              <button className="text-brand font-medium flex items-center gap-1 hover:underline">
                View all <IoIosArrowForward />
              </button>
            </div>
            
            {underConstructionHomes && underConstructionHomes.length > 0 ? (
              <UnderConstructionProjects underConstructionHomes={underConstructionHomes} />
            ) : (
              <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                <div className="text-5xl mb-4">🚧</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No Under-Construction Properties</h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  We don't have any under-construction projects at the moment. Please check our completed properties.
                </p>
              </div>
            )}
          </div>

          {/* Property Types Section */}
          <PropertyTypesSection />

          {/* Post Property Steps */}
          <PostPropertySteps />

          {/* Client Testimonials */}
          <ClientSection />

          {/* Benefits Section */}
          <BenefitsSection />

          {/* FAQ Section */}
          <FAQSection />

          {/* Contact Section */}
          <ContactSection />
        </div>
      </div>

      {/* Footer */}
      <Footer />

      {/* Floating Elements */}
      <ChatAssistant />
      <FloatingBookAVisit />
      <WhatsAppButton />
    </div>
  );
}