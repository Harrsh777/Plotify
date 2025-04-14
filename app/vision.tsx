import Image from "next/image";

export default function VisionPage() {
  return (
    <div className="p-8 md:p-16 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Vision Heading */}
        <h2 className="text-5xl font-bold mb-4">
          <span className="text-gray-500"></span>Our <br /> Vision
        </h2>
        <p className="text-gray-600 text-lg max-w-2xl mb-12">
          Our vision is to create innovative, sustainable communities that enhance lifestyles,
          prioritize comfort, and deliver lasting value through exceptional real estate
          solutions and developments.
        </p>

        {/* Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image */}
          <div className="w-full h-96 relative rounded-xl overflow-hidden shadow-lg">
            <Image
              src="https://img.freepik.com/free-photo/modern-architecture-reflects-illuminated-swimming-pool-dusk-generated-by-artificial-intelligence_188544-150826.jpg?semt=ais_hybrid&w=740"
              alt="A-frame house"
              fill
              className="object-cover"
            />
          </div>

          {/* Grid Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1 */}
            <div className="border p-4 rounded-xl hover:shadow-md transition">
              <h3 className="font-semibold text-xl mb-2">Innovative Living Spaces</h3>
              <p className="text-gray-600 mb-4">
                Blending technology with modern design to create exceptional, forward-thinking homes.
              </p>
              <button className="text-sm font-medium text-black flex items-center gap-1">
                <span className="w-2 h-2 bg-black rounded-full" /> Learn more
              </button>
            </div>

            {/* Card 2 */}
            <div className="border p-4 rounded-xl hover:shadow-md transition">
              <h3 className="font-semibold text-xl mb-2">Sustainable Communities</h3>
              <p className="text-gray-600 mb-4">
                Building eco-friendly neighborhoods that enhance quality of life and environmental responsibility.
              </p>
              <button className="text-sm font-medium text-black flex items-center gap-1">
                <span className="w-2 h-2 bg-black rounded-full" /> Learn more
              </button>
            </div>

            {/* Card 3 */}
            <div className="border p-4 rounded-xl hover:shadow-md transition">
              <h3 className="font-semibold text-xl mb-2">Exceptional Real Estate</h3>
              <p className="text-gray-600 mb-4">
                Delivering top-tier properties and unmatched service for a superior real estate experience.
              </p>
              <button className="text-sm font-medium text-black flex items-center gap-1">
                <span className="w-2 h-2 bg-black rounded-full" /> Learn more
              </button>
            </div>

            {/* Card 4 */}
            <div className="border p-4 rounded-xl hover:shadow-md transition">
              <h3 className="font-semibold text-xl mb-2">Quality Craftsmanship</h3>
              <p className="text-gray-600 mb-4">
                Ensuring meticulous attention to detail and superior construction for lasting value.
              </p>
              <button className="text-sm font-medium text-black flex items-center gap-1">
                <span className="w-2 h-2 bg-black rounded-full" /> Learn more
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
