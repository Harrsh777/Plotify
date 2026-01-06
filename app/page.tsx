import React from "react";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import Link from "next/link";
import Image from "next/image";
import InteractiveBanner from "@/components/InteractiveBanner";
import Toast from "@/components/base/Toast";
import Categories from "@/components/common/Categories";
import EnhancedSearchBar from "@/components/EnhancedSearchBar";
import FloatingBookAVisit from "@/components/FloatingBookAVisit";
import PropertyTypesSection from "@/components/PropertyTypesSection";
import UnderConstructionProjects from "@/components/Underconstruction";
import AreaConverter from "@/components/AreaConverter";
import PostPropertySteps from "@/components/ui/PostPropertySteps";
import PricePrediction from "@/components/PricePrediction";
import BenefitsSection from "@/components/BenefitsSection";
import FAQSection from "@/components/FAQSection";
import ContactSection from "@/components/ContactDetails";
import HelpSection from "@/components/HelpSection";
import ReviewSection from "@/components/ReviewSection";
import Footer from "@/components/base/Footer";
import HomeCardList from "@/components/HomeCardList";
import Homebar from "@/components/base/Homebar";
import Naavbar from "./navbar";
import AITextAssistant from "@/components/base/ChatAssistant";
import HomeClientWrapper from "@/components/ClientWrapper";
import HomePageWrapper from "@/components/HomePageWrapper";

// Static hero images (same set as InteractiveBanner) for lightweight mobile layout
const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=4000&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=4000&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=4000&q=80",
];

export default async function Home({ searchParams }: { searchParams?: { [key: string]: string | undefined } }) {
  const supabase = createServerComponentClient({ cookies });

  const query = supabase
    .from("homes")
    .select("id, images, title, country, city, price, user_id, created_at");

  if (searchParams?.country) {
    query.ilike("country", `%${searchParams?.country}%`);
  }
  if (searchParams?.category) {
    query.contains("categories", [searchParams?.category]);
  }

  const { data: homes, error: homesError } = await query;

  // Filter out invalid images from main homes data
  const filteredHomes = homes?.map((home) => {
    // Filter out invalid images - be more permissive for Supabase storage IDs
    const validImages = home.images?.filter((img: string) => {
      if (!img || typeof img !== 'string' || img.trim() === '') return false;
      // Only filter out very short strings
      if (img.length < 3) {
        return false;
      }
      return true;
    }) || [];
    
    return {
      ...home,
      images: validImages,
    };
  });

  const underConstructionQuery = supabase
    .from("homes")
    .select("id, images, title, country, city, price, user_id, created_at")
    .contains("categories", ["Under-Construction"]);

  const { data: underConstructionHomes } = await underConstructionQuery;

  const underConstructionWithImage = underConstructionHomes?.map((home) => {
    // Filter out invalid images - be more permissive for Supabase storage IDs
    const validImages = home.images?.filter((img: string) => {
      if (!img || typeof img !== 'string' || img.trim() === '') return false;
      // Only filter out very short strings
      if (img.length < 3) return false;
      return true;
    }) || [];
    
    return {
      ...home,
      images: validImages,
      image: validImages[0] || null,
    };
  });
  

  return (
    <HomePageWrapper>
      <HomeClientWrapper> {/* Wrap your page inside this */}
        <div className="relative">
          <Naavbar />
          
          {/* Hero Section with Responsive Layout */}
          <div className="relative w-full">
            {/* Desktop Layout - Absolute positioning */}
            <div className="hidden md:block">
              {/* Written Content - Positioned 1cm from left and 3cm from top */}
              <div className="absolute left-[50px] top-[113.4px] z-20 max-w-[520px]">
                <h1 className="
                  font-sans
                  text-[54px]
                  leading-[62px]
                  font-semibold
                  tracking-[-0.02em]
                  text-gray-900
                ">
                  Discover Fresh <br />
                  Visions of Your Ideal <br />
                  Perfect Home
                </h1>

                <p className="
                  mt-4
                  text-[17px]
                  leading-[26px]
                  font-normal
                  text-gray-500
                  max-w-[480px]
                ">
                  Discover hand-picked properties, expert agents, and a seamless
                  journey to your perfect place.
                </p>
              </div>
            </div>

            {/* Mobile/Tablet Layout - Enhanced Interactive Gallery */}
            <div className="block md:hidden">
              <div className="flex flex-row gap-3 sm:gap-4 px-4 pt-[75.6px] pb-8 items-start">
                {/* Written Content - Starting 2cm from top, with animations */}
                <div className="flex-1 min-w-0">
                  <h1
                    className="
                      font-sans
                      text-[18px]
                      sm:text-[20px]
                      leading-[24px]
                      sm:leading-[26px]
                      font-semibold
                      tracking-[-0.02em]
                      text-gray-900
                      animate-fadeIn
                    "
                    style={{
                      animationDelay: '0.1s'
                    }}
                  >
                    Discover Fresh Visions
                    <br />
                    of Your Perfect Home
                  </h1>

                  <p
                    className="
                      mt-2
                      text-[12px]
                      sm:text-[13px]
                      leading-[18px]
                      sm:leading-[20px]
                      font-normal
                      text-gray-500
                      animate-fadeIn
                    "
                    style={{
                      animationDelay: '0.3s'
                    }}
                  >
                    Discover hand-picked properties,
                    <br />
                    expert agents, and a seamless
                    <br />
                    journey to your perfect place.
                  </p>
                </div>

                {/* Enhanced Interactive Image Gallery - Larger and more interactive */}
                <div className="w-[200px] sm:w-[240px] space-y-2.5 flex-shrink-0">
                  {/* Main image with hover effect */}
                  <div className="relative h-[140px] sm:h-[170px] rounded-2xl overflow-hidden shadow-xl group cursor-pointer transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl">
                    <Image
                      src={HERO_IMAGES[0]}
                      alt="Featured property"
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      sizes="(max-width: 640px) 200px, 240px"
                      priority
                    />
                    {/* Gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {/* Image counter badge */}
                    <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded-full text-[10px] font-medium">
                      1/4
                    </div>
                  </div>

                  {/* Thumbnails with hover effects */}
                  <div className="grid grid-cols-3 gap-2">
                    {HERO_IMAGES.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative h-[42px] sm:h-[50px] rounded-xl overflow-hidden border-2 border-gray-200 group/thumb cursor-pointer transform transition-all duration-300 hover:scale-105 hover:border-gray-400 hover:shadow-lg"
                      >
                        <Image
                          src={img}
                          alt={`Thumbnail ${idx + 1}`}
                          fill
                          className="object-cover transition-transform duration-300 group-hover/thumb:scale-110"
                          sizes="(max-width: 640px) 60px, 70px"
                        />
                        {/* Active indicator */}
                        {idx === 0 && (
                          <div className="absolute inset-0 bg-blue-600/20 border-2 border-blue-600 rounded-xl" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop interactive gallery */}
            <div className="hidden md:block">
              <InteractiveBanner featuredProperty={filteredHomes?.[0]} />
            </div>
          </div>
          <Homebar />
          <FloatingBookAVisit />
          <AITextAssistant />
          <Toast />

          <div className="px-4 sm:px-6 lg:px-8">
            <Categories />
          </div>

        <div className="relative z-10 mt-6 sm:mt-8 md:mt-10 lg:mt-12 xl:mt-16">
          <HomeCardList homes={filteredHomes ?? []} />
        </div>


        <PropertyTypesSection />
        <PostPropertySteps />

        {underConstructionWithImage && underConstructionWithImage.length > 0 && (
          <UnderConstructionProjects underConstructionHomes={underConstructionWithImage} />
        )}
        <BenefitsSection />
       
       
        <ContactSection />
        <PricePrediction />
        <FAQSection />

        <div className="container mx-auto mt-6 sm:mt-10 mb-6 sm:mb-10 px-4 sm:px-6">
          <AreaConverter />
        </div>
        <HelpSection />

        <ReviewSection />
        
        {/* Crafted By Section - Centered */}
        <div className="flex justify-center items-center py-8">
          <p className="text-gray-600 text-sm">
            Crafted by{' '}
            <Link 
              href="https://www.linkedin.com/in/Harrshh" 
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 font-medium underline transition-colors"
            >
              Harsh Srivastava
            </Link>
          </p>
        </div>
        
        <Footer />
        </div>
      </HomeClientWrapper>
    </HomePageWrapper>
  );
}