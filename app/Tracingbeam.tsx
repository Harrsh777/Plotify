"use client";
import React from "react";
import { Inter } from "next/font/google";

import Image from "next/image";
import { twMerge } from "tailwind-merge";
import { TracingBeam } from "@/components/ui/tracing-beam";

const inter = Inter({ subsets: ["latin"] });

export function TracingBeamDemo() {
  return (
    <TracingBeam className="px-6">
      <div className="max-w-2xl mx-auto antialiased pt-4 relative">
        {dummyContent.map((item, index) => (
          <div key={`content-${index}`} className="mb-10">
            <h2 className="bg-black text-white rounded-full text-sm w-fit px-4 py-1 mb-4">
              {item.badge}
            </h2>

            <p className={twMerge(inter.className, "text-xl mb-4")}>
              {item.title}
            </p>

            <div className="text-sm prose prose-sm dark:prose-invert">
              {item?.image && (
                <Image
                  src={item.image}
                  alt="real estate thumbnail"
                  height="1000"
                  width="1500"
                  className="rounded-lg mb-10 object-cover"
                />
              )}
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </TracingBeam>
  );
}

const dummyContent = [
  {
    title: "Find Your Dream Home",
    badge: "Trending",
    description: (
      <>
        <p>
          Discover a curated selection of modern homes in prime locations.
          Our platform connects buyers with properties that match their lifestyle,
          featuring luxurious interiors, smart home integrations, and breathtaking views.
        </p>
      </>
    ),
    image:
      "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?auto=format&fit=crop&q=80&w=1500",
  },
  {
    title: "Invest in Future Living",
    badge: "Investment",
    description: (
      <>
        <p>
          Explore high-potential real estate investments with exceptional ROI.
          From upscale apartments to exclusive villas, we offer opportunities
          in rapidly growing markets tailored to your investment goals.
        </p>
      </>
    ),
    image:
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=1500",
  },
  {
    title: "Modern Designs, Timeless Comfort",
    badge: "Design",
    description: (
      <>
        <p>
          Browse properties designed by top architects and interior designers.
          Our listings feature open floor plans, eco-friendly materials, and spaces
          that balance elegance with functionality, ensuring you feel at home from day one.
        </p>
      </>
    ),
    image:
      "https://images.unsplash.com/photo-1599423300746-b62533397364?auto=format&fit=crop&q=80&w=1500",
  },
  {
    title: "Effortless Buying Experience",
    badge: "Services",
    description: (
      <>
        <p>
          We make the home buying process seamless with virtual tours, expert advice,
          and tailored property recommendations. Your journey to owning a modern home
          has never been easier or more exciting.
        </p>
      </>
    ),
    image:
      "https://images.unsplash.com/photo-1615874959474-d609969a134c?auto=format&fit=crop&q=80&w=1500",
  },
];
