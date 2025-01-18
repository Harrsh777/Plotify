"use client";

import React from "react";
import { useRouter } from "next/navigation"; // Import useRouter for navigation

interface CommercialCard {
  eyebrow: string;
  heading: string;
  image: string;
  cta: string;
  href: string;
}

const DESCRIPTION =
  "Explore from Office Spaces, Co-working spaces, Retail Shops, Land, Factories, and more";

const CARDS: CommercialCard[] = [
  {
    eyebrow: "BUY FOR COMMERCIAL USE",
    heading: "Buy a Commercial property",
    image: "/images/Commercial.png",
    cta: "Explore Buying Commercial",
    // Navigate to the Lands category
    href: "/?category=Lands",
  },
  {
    eyebrow: "LEASE FOR COMMERCIAL USE",
    heading: "Lease a Commercial property",
    image: "/images/Commercial2.png",
    cta: "Explore Leasing Commercial",
    // Navigate to the Under-Construction category
    href: "/?category=Under-Constructions",
  },
];

const CommercialSpacesSection: React.FC = () => {
  const router = useRouter(); // Initialize the router for navigation

  return (
    <section className="bg-white px-5 py-12 text-center" aria-labelledby="commercial-heading">
      <h2 className="mb-2.5 text-sm font-semibold uppercase tracking-[1.2px] text-gray-600">
        Commercial Spaces
      </h2>
      <h3 id="commercial-heading" className="mb-10 text-[28px] font-bold text-gray-900">
        Choose from a wide variety of commercial properties
      </h3>

      {/* Cards wrap onto separate rows on small screens instead of overflowing */}
      <div className="mt-5 flex flex-wrap justify-center gap-5">
        {CARDS.map((card) => (
          <article
            key={card.heading}
            className="relative h-[350px] w-full max-w-[400px] overflow-hidden rounded-lg bg-gray-100 bg-cover bg-center text-left shadow-[0_4px_16px_rgba(0,0,0,0.1)] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
            style={{ backgroundImage: `url("${card.image}")` }}
          >
            <div className="absolute inset-x-0 bottom-0 bg-white/85 px-5 py-[30px]">
              <p className="mb-[5px] text-xs font-medium text-gray-500">{card.eyebrow}</p>
              <h4 className="mb-[15px] text-[22px] font-bold text-gray-900">{card.heading}</h4>
              <p className="mb-5 text-sm text-gray-600">{DESCRIPTION}</p>
              {/* A single real button: the old <a onClick> wrapping a <button> was invalid markup */}
              <button
                type="button"
                onClick={() => router.push(card.href)}
                className="rounded bg-[#0070f3] px-[25px] py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
              >
                {card.cta}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default CommercialSpacesSection;
