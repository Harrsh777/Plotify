"use client";
import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function BrandLogo() {
  const router = useRouter();

  const handleLogoClick = () => {
    router.push('/'); // Navigate to the home page without refreshing
  };

  return (
    // Pinned to the top-left of the page and kept above other elements
    <button
      type="button"
      onClick={handleLogoClick}
      aria-label="Go to the Plotify home page"
      className="absolute top-0 left-0 z-50 m-0 cursor-pointer border-none bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      {/* Larger logo for large screens */}
      <Image
        src="/images/Flatpur.png"
        width={500}
        height={400}
        alt="Plotify logo"
        priority
        className="hidden lg:block object-contain"
        style={{ margin: -80, padding: 10 }} // Adjust margins as needed
      />

      {/* Text fallback so smaller screens still get a visible, clickable brand */}
      <span className="block px-4 py-3 text-xl font-bold tracking-tight text-gray-900 lg:hidden">
        Plotify
      </span>
    </button>
  );
}
