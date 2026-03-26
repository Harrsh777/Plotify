"use client";

import React from "react";
import Image from "next/image";

// City skyline + light blue sky (Unsplash)
const HERO_BG =
  "https://images.unsplash.com/photo-1741423680865-f3f97d7f73c5?q=80&w=1229&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

interface HeroSectionProps {
  children?: React.ReactNode;
}

export default function HeroSection({ children }: HeroSectionProps) {
  return (
<section
  className="relative w-full"
  style={{ minHeight: "19cm" }}
>
  {/* Background */}
  <div className="absolute inset-0 z-0">
    <Image
      src={HERO_BG}
      alt="City skyline and blue sky"
      fill
      priority
      className="object-cover object-center"
      sizes="100vw"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />
  </div>

  {/* Hero Text - 1cm from top */}
  <div
    className="absolute z-10 w-full text-center px-4"
    style={{ top: "3.5cm" }}
  >
    <p
      className="font-playfair text-white/95 italic text-lg sm:text-xl md:text-2xl tracking-wide mb-1 drop-shadow-sm"
      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}
    >
      Buy. Sell. Rent.
    </p>

    <h1
      className="font-playfair font-bold text-white text-4xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight tracking-tight max-w-4xl mx-auto drop-shadow-md"
      style={{ textShadow: "0 2px 8px rgba(0,0,0,0.25)" }}
    >
      Real Estate Done Right
    </h1>
  </div>

  {/* Search Bar - 16cm from top */}
  <div
    className="absolute z-20 w-full flex justify-center px-4"
    style={{ top: "16cm" }}
  >
    {children}
  </div>
</section>
  );
}
