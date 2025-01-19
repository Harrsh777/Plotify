"use client";

import Image from "next/image";
import { useState } from "react";

const TAGS = ["Cleanliness", "Verified", "Trusted", "Luxury"];

const FAQS = [
  {
    q: "Can I list my property?",
    a: "Yes, we assist with pricing, exposure and verified buyers.",
  },
  {
    q: "Are listings verified?",
    a: "All listings go through identity and quality checks.",
  },
  {
    q: "Do you offer agent support?",
    a: "Dedicated agents assist end-to-end.",
  },
];

const FEATURED_PROPERTY = {
  name: "Sunny Meadows Estate",
  beds: 4,
  baths: 2,
  area: 2500,
  price: 10000,
};

export default function HomeHeroSection() {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  return (
    <main className="bg-[#f7f7f5] w-full">
      <section className="w-full px-6 md:px-16 lg:px-24 py-20">
        <div
          className="
            w-full
            bg-white
            rounded-[32px]
            shadow-sm
            grid grid-cols-1 lg:grid-cols-2
            gap-14
            p-8 md:p-12 lg:p-16
          "
        >
          {/* LEFT CONTENT — CAN EXPAND FREELY */}
          <div className="flex flex-col justify-between">
            <div>
              <h1 className="text-[40px] md:text-[52px] font-semibold leading-[1.1] tracking-[-0.02em] text-gray-900">
                Discover and book <br />
                beautiful 🌿 city homes
              </h1>

              {/* TAGS */}
              <ul className="flex flex-wrap gap-3 mt-6">
                {TAGS.map((tag) => (
                  <li
                    key={tag}
                    className="text-sm px-4 py-1.5 rounded-full bg-gray-100 text-gray-700"
                  >
                    {tag}
                  </li>
                ))}
              </ul>

              {/* INFO BAR */}
              <div className="bg-gray-50 rounded-xl px-5 py-4 mt-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-gray-600">
                    Some listings may include auto-translated details
                  </span>

                  <button
                    type="button"
                    onClick={() => setShowInfo(!showInfo)}
                    aria-expanded={showInfo}
                    aria-controls="translation-info"
                    className="flex shrink-0 items-center gap-2 text-sm font-medium text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 rounded"
                  >
                    {showInfo ? "Hide" : "Show more"}
                    <span
                      aria-hidden="true"
                      className={`w-6 h-6 flex items-center justify-center rounded-full bg-black text-white text-xs transition-transform duration-200 ${
                        showInfo ? "rotate-90" : ""
                      }`}
                    >
                      →
                    </span>
                  </button>
                </div>

                {showInfo && (
                  <p id="translation-info" className="text-sm text-gray-600 mt-4 leading-relaxed max-w-xl">
                    Translation is provided for convenience. Please verify
                    important details directly with the listing agent.
                  </p>
                )}
              </div>
            </div>

            {/* FAQ — DROPDOWN SAFE */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-14">
              {FAQS.map((item, i) => {
                const isOpen = openFAQ === i;
                return (
                  <div
                    key={item.q}
                    className={`border rounded-2xl p-5 transition-colors ${
                      isOpen ? "border-gray-400" : "border-gray-200"
                    }`}
                  >
                    <h3 className="text-sm font-semibold text-gray-900">
                      <button
                        type="button"
                        onClick={() => setOpenFAQ(isOpen ? null : i)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${i}`}
                        className="flex w-full items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 rounded"
                      >
                        {item.q}
                        <span aria-hidden="true" className="ml-2 text-lg text-gray-500">
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                    </h3>

                    {isOpen && (
                      <p id={`faq-panel-${i}`} className="text-sm text-gray-600 mt-3 leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT IMAGE — LAYOUT LOCKED */}
          <div className="relative">
            {/* FIXED HEIGHT CONTAINER */}
            <div
              className="
                relative
                h-[420px]
                lg:h-[520px]
                w-full
                rounded-3xl
                overflow-hidden
                shadow-sm
              "
            >
              <Image
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1800&auto=format&fit=crop"
                alt="Luxury modern home"
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* OVERLAY CARD — DOES NOT AFFECT IMAGE */}
            <div className="absolute bottom-6 left-6 right-6 bg-white rounded-2xl p-5 shadow-lg flex items-center justify-between gap-4">
              <div>
                <h4 className="font-semibold text-gray-900">
                  {FEATURED_PROPERTY.name}
                </h4>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-600 mt-2">
                  <span>🛏 {FEATURED_PROPERTY.beds} Beds</span>
                  <span>🛁 {FEATURED_PROPERTY.baths} Baths</span>
                  <span>📐 {FEATURED_PROPERTY.area.toLocaleString("en-US")} sqft</span>
                </div>
                <p className="font-semibold text-gray-900 mt-3 text-lg">
                  ${FEATURED_PROPERTY.price.toLocaleString("en-US")}
                </p>
              </div>

              <button
                type="button"
                className="flex shrink-0 items-center gap-2 px-5 py-2.5 rounded-full bg-gray-900 text-white text-sm hover:bg-black transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
              >
                Show more
                <span
                  aria-hidden="true"
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-white text-gray-900 text-xs"
                >
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
