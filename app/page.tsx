import React from "react";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import Toast from "@/components/base/Toast";
import Categories from "@/components/common/Categories";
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
import HeroSection from "@/components/HeroSection";

export default async function Home({ searchParams }: { searchParams?: { [key: string]: string | undefined } }) {
  const supabase = createServerComponentClient({ cookies });

  const query = supabase
    .from("homes")
    .select("id, images, title, country, city, price, user_id, created_at, description, display_order")
    .order("created_at", { ascending: false });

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
  }).sort((a: any, b: any) => {
    const orderA = Number(a?.display_order);
    const orderB = Number(b?.display_order);
    const hasOrderA = Number.isFinite(orderA);
    const hasOrderB = Number.isFinite(orderB);

    if (hasOrderA && hasOrderB && orderA !== orderB) return orderA - orderB;
    if (hasOrderA && !hasOrderB) return -1;
    if (!hasOrderA && hasOrderB) return 1;

    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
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
      <HomeClientWrapper>
        <div className="relative">
          <Naavbar />
          {/* Hero: full-bleed background, Playfair headline, search at bottom */}
          <HeroSection>
            <Categories variant="hero" />
          </HeroSection>
          <Homebar />
          <FloatingBookAVisit />
          <AITextAssistant />
          <Toast />

        <div className="relative z-10 mt-6 sm:mt-8 md:mt-10 lg:mt-12 xl:mt-16 px-4 sm:px-6 lg:px-8">
          <HomeCardList homes={filteredHomes ?? []} />
        </div>


        <PropertyTypesSection />
        <PostPropertySteps />

        {underConstructionWithImage && underConstructionWithImage.length > 0 && (
          <UnderConstructionProjects underConstructionHomes={underConstructionWithImage} />
        )}
     
       
       
        <ContactSection />
        <PricePrediction />
        <FAQSection />

        <div className="container mx-auto mt-6 sm:mt-10 mb-6 sm:mb-10 px-4 sm:px-6">
          <AreaConverter />
        </div>
        <HelpSection />

        <ReviewSection />
        
        {/* Crafted By Section - Centered */}
       
        
        <Footer />
        </div>
      </HomeClientWrapper>
    </HomePageWrapper>
  );
}