import React from "react";

const FEATURES = [
  {
    icon: "/images/experience.png",
    title: "Proven Expertise",
    description:
      "Our seasoned team excels in real estate with years of successful market navigation, offering informed decisions and optimal results.",
  },
  {
    icon: "/images/stationery-tool.png",
    title: "Customized Solutions",
    description:
      "We pride ourselves on crafting personalized strategies to match your unique goals, ensuring a seamless real estate journey.",
  },
  {
    icon: "/images/research.png",
    title: "Transparent Partnerships",
    description:
      "Transparency is key in our client relationships. We prioritize clear communication and ethical practices, fostering trust and reliability throughout.",
  },
];

export default function WhyChooseUsSection() {
  return (
    <section className="bg-gray-100 py-16 px-6 md:px-10" aria-labelledby="why-choose-us-heading">
      <div className="max-w-7xl mx-auto text-center">
        {/* Title Section */}
        <p className="text-red-500 text-xl font-semibold mb-4 uppercase tracking-wide">Our Benefit</p>
        <h2 id="why-choose-us-heading" className="text-4xl font-bold mb-10">
          Why Choose Plotify
        </h2>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="flex flex-col items-center rounded-2xl p-6 transition-shadow duration-300 hover:bg-white hover:shadow-md"
            >
              {/* Decorative icon: the heading below already names the feature */}
              <div className="w-16 h-16 bg-gray-200 mb-6 rounded-full flex items-center justify-center">
                <img
                  src={feature.icon}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="h-8 w-8 object-contain"
                />
              </div>
              <h3 className="text-xl font-semibold mb-4">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
