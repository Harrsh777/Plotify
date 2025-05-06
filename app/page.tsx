import React from "react";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import InteractiveBanner from "@/components/InteractiveBanner";
import Navbar from "@/components/base/Navbar";
import Toast from "@/components/base/Toast";
import Categories from "@/components/common/Categories";
import ScrollSearchBar from "@/components/ScrollSearchBar";
import FloatingBookAVisit from "@/components/FloatingBookAVisit";
import ChatAssistant from "@/components/base/ChatAssistant";
import PropertyTypesSection from "@/components/PropertyTypesSection";
import WhatsAppButton from "@/components/WhatsAppButton";
import CommercialSpacesSection from "@/components/CommercialSpacesSection";
import TrendingProperties from "@/components/TrendingProperties";
import PropertySection from "@/components/PostPropertySection";
import RealEstateSection from "@/components/RealEstateSection";
import ClientSection from "@/components/ClientSection";
import UnderConstructionProjects from "@/components/Underconstruction";
import WhyChooseUsSection from "@/components/WhyChooseUsSection";
import AreaConverter from "@/components/AreaConverter";
import PostPropertySection from "@/components/ui/PostPropertySteps";
import PricePrediction from "@/components/PricePrediction";
import BenefitsSection from "@/components/BenefitsSection";
import FAQSection from "@/components/FAQSection";
import ContactSection from "@/components/ContactDetails";
import HelpSection from "@/components/HelpSection";
import ReviewSection from "@/components/ReviewSection";
import Footer from "@/components/base/Footer";
import HomeCardList from "@/components/HomeCardList";
import AgentSection from "@/components/AgentSection";
import Homebar from "@/components/base/Homebar";
import NeighborhoodVibeScore from "@/components/NeighbourhoodVibeScore";
import FullSearchBar from "@/components/SearchBar";
import Naavbar from "./navbar";
import SmartBudgetTracker from "./SmartBudgetTracker";
import Example from "@/components/carouseldemo";
import { TracingBeamDemo } from "./Tracingbeam";
import VisionPage from "./vision";
import AITextAssistant from "@/components/base/ChatAssistant";
import PropertyMatchmaking from "./Tinder/page";
import Head from "next/head";
import HomeClientWrapper from "@/components/ClientWrapper";

export default async function Home({ searchParams }: { searchParams?: { [key: string]: string | undefined } }) {
  const supabase = createServerComponentClient({ cookies });

  const query = supabase
    .from("homes")
    .select("id, images, title, country, city, price, users (metadata->name)");

  if (searchParams?.country) {
    query.ilike("country", `%${searchParams?.country}%`);
  }
  if (searchParams?.category) {
    query.contains("categories", [searchParams?.category]);
  }

  const { data: homes } = await query;

  const trendingQuery = supabase
    .from("homes")
    .select("id, images, title, country, city, price, users (metadata->name)")
    .contains("categories", ["Trending"]);

  const { data: trendingHomes } = await trendingQuery;

  const trendingHomesWithImage = trendingHomes?.map((home) => ({
    ...home,
    image: home.images?.[0] || null,
  }));

  const underConstructionQuery = supabase
    .from("homes")
    .select("id, images, title, country, city, price")
    .contains("categories", ["Under-Construction"]);

  const { data: underConstructionHomes } = await underConstructionQuery;

  const underConstructionWithImage = underConstructionHomes?.map((home) => ({
    ...home,
    image: home.images?.[0] || null,
  }));
  

  return (
    <HomeClientWrapper> {/* Wrap your page inside this */}
      <div>
        <Naavbar />
        <InteractiveBanner />
        <Homebar />
        <FloatingBookAVisit />
        <AITextAssistant />
        <Toast />
        <Head>
  <title>THE PLOTIFY™ Official Site | Buy/Sell/Rent Properties</title>
  <meta
    name="description"
    content="Leading real estate platform in Kanpur offering a wide range of residential and commercial properties. Whether you're buying, renting, or investing, explore property listings, market trends, and price predictions. Trusted by Kanpur home buyers, real estate investors, and those seeking flats, plots, or commercial spaces."
  />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="keywords" content="buy plots in Kanpur, sell property, rent house Kanpur, commercial real estate, residential land, flat for sale Kanpur, Plotify real estate" />
  <meta name="robots" content="index, follow" />
  <meta name="author" content="Plotify Team" />

  {/* Open Graph (Facebook & LinkedIn) */}
  <meta property="og:title" content="Plotify™ – Buy, Sell, or Rent Plots in Kanpur" />
  <meta property="og:description" content="Find plots, houses, and commercial spaces in Kanpur. Explore trending properties and price predictions." />
  <meta property="og:image" content="/og-banner.jpg" />
  <meta property="og:url" content="https://plotify.in" />
  <meta property="og:type" content="website" />

  {/* Twitter Meta */}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Plotify™ – Real Estate Platform in Kanpur" />
  <meta name="twitter:description" content="Discover and invest in top properties in Kanpur. Affordable and luxury listings available." />
  <meta name="twitter:image" content="/og-banner.jpg" />

  <link rel="canonical" href="https://plotify.in" />
  <link rel="icon" href="/favicon.ico" />
</Head>

        <div className="px-10 mt-[-150px] width-full">
          <Categories />
        </div>

        <HomeCardList homes={homes} />

        <ScrollSearchBar session={null} />

        <PropertyTypesSection />
        <PostPropertySection />

        {trendingHomesWithImage && trendingHomesWithImage.length > 0 ? (
          <TrendingProperties trendingHomes={trendingHomesWithImage} />
        ) : (
          <div className="text-center mt-4">
            <h1 className="text-brand font-bold text-2xl">
              No Trending Properties found!
            </h1>
          </div>
        )}

        <RealEstateSection />
        <Example />
        <VisionPage />

        {underConstructionWithImage && underConstructionWithImage.length > 0 && (
          <UnderConstructionProjects underConstructionHomes={underConstructionWithImage} />
        )}
        <BenefitsSection />
        <PropertyMatchmaking />
        <TracingBeamDemo />
        <ContactSection />
        <PricePrediction />
        <FAQSection />

        <div className="container mx-auto mt-10 mb-10">
          <AreaConverter />
        </div>
        <HelpSection />
        <NeighborhoodVibeScore />

        <ReviewSection />
        <Footer />
      </div>
    </HomeClientWrapper>
  );
}