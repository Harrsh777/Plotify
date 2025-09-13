import React from "react";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import InteractiveBanner from "@/components/InteractiveBanner";
import Toast from "@/components/base/Toast";
import Categories from "@/components/common/Categories";
import EnhancedSearchBar from "@/components/EnhancedSearchBar";
import FloatingBookAVisit from "@/components/FloatingBookAVisit";
import PropertyTypesSection from "@/components/PropertyTypesSection";
import TrendingProperties from "@/components/TrendingProperties";
import RealEstateSection from "@/components/RealEstateSection";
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
import NeighborhoodVibeScore from "@/components/NeighbourhoodVibeScore";
import Naavbar from "./navbar";
import Example from "@/components/carouseldemo";
import { TracingBeamDemo } from "./Tracingbeam";
import VisionPage from "./vision";
import AITextAssistant from "@/components/base/ChatAssistant";
import PropertyMatchmaking from "./Tinder/page";
import HomeClientWrapper from "@/components/ClientWrapper";
import SignedInIndicator from "@/components/SignedInIndicator";
import HomePageWrapper from "@/components/HomePageWrapper";

export default async function Home({ searchParams }: { searchParams?: { [key: string]: string | undefined } }) {
  const supabase = createServerComponentClient({ cookies });

  const query = supabase
    .from("homes")
    .select("id, images, title, country, city, price, user_id");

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

  const trendingQuery = supabase
    .from("homes")
    .select("id, images, title, country, city, price, user_id")
    .contains("categories", ["Trending"]);

  const { data: trendingHomes } = await trendingQuery;

  const trendingHomesWithImage = trendingHomes?.map((home) => {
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

  const underConstructionQuery = supabase
    .from("homes")
    .select("id, images, title, country, city, price, user_id")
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
        <div>
          <SignedInIndicator />
          <Naavbar />
        <InteractiveBanner />
        <Homebar />
        <FloatingBookAVisit />
        <AITextAssistant />
        <Toast />

    

        <div className="px-2 sm:px-4 lg:px-10 width-full -mt-20 sm:-mt-24 md:-mt-28">
          <Categories />
        </div>

        <div className="relative z-10 mt-6 sm:mt-8 md:mt-10 lg:mt-12 xl:mt-16">
          <HomeCardList homes={filteredHomes ?? []} />
        </div>


        <PropertyTypesSection />
        <PostPropertySteps />

        {trendingHomesWithImage && trendingHomesWithImage.length > 0 ? (
          <TrendingProperties trendingHomes={trendingHomesWithImage} />
        ) : (
          <div className="text-center mt-4">
            <h1 className="text-brand font-bold text-2xl">
              No Trending Properties found!
            </h1>
          </div>
        )}

        
       

        <VisionPage />

        {underConstructionWithImage && underConstructionWithImage.length > 0 && (
          <UnderConstructionProjects underConstructionHomes={underConstructionWithImage} />
        )}
        <BenefitsSection />
       
        <TracingBeamDemo />
        <ContactSection />
        <PricePrediction />
        <FAQSection />

        <div className="container mx-auto mt-6 sm:mt-10 mb-6 sm:mb-10 px-4 sm:px-6">
          <AreaConverter />
        </div>
        <HelpSection />
        <NeighborhoodVibeScore />

        <ReviewSection />
        
        
        <Footer />
        </div>
      </HomeClientWrapper>
    </HomePageWrapper>
  );
}