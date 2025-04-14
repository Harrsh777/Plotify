"use client";
import React, { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from "chart.js";
import { motion } from "framer-motion";

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const PricePrediction = () => {
  const [locality, setLocality] = useState("");
  const [sqFeet, setSqFeet] = useState<number>(0);
  const [bedrooms, setBedrooms] = useState<number>(0);
  const [bathrooms, setBathrooms] = useState<number>(0);
  const [otherRooms, setOtherRooms] = useState<number>(0);
  const [buildingAge, setBuildingAge] = useState<number>(0);
  const [proximity, setProximity] = useState({
    schools: false,
    parks: false,
    transport: false,
    malls: false,
    markets: false,
    hospitals: false,
    corner: false,
  });
  const [buyOrRent, setBuyOrRent] = useState("buy");
  const [predictions, setPredictions] = useState<number[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  // Jaunpur neighborhoods with realistic price data
  const jaunpurAreas = [
    { name: "Shahganj, Jaunpur", pricePerSqFt: 2800, rank: 1, growthRate: 0.08, description: "Commercial hub with excellent connectivity" },
    { name: "Line Bazar, Jaunpur", pricePerSqFt: 3500, rank: 2, growthRate: 0.085, description: "Prime location with high demand" },
    { name: "Katra, Jaunpur", pricePerSqFt: 3200, rank: 3, growthRate: 0.075, description: "Historic area with cultural significance" },
    { name: "Civil Lines, Jaunpur", pricePerSqFt: 3800, rank: 4, growthRate: 0.09, description: "Premium residential area" },
    { name: "Sikrara, Jaunpur", pricePerSqFt: 2500, rank: 5, growthRate: 0.065, description: "Developing suburban area" },
    { name: "Mariahu, Jaunpur", pricePerSqFt: 2200, rank: 6, growthRate: 0.06, description: "Affordable residential options" },
    { name: "Kerakat, Jaunpur", pricePerSqFt: 2000, rank: 7, growthRate: 0.055, description: "Upcoming residential zone" },
    { name: "Badlapur, Jaunpur", pricePerSqFt: 2300, rank: 8, growthRate: 0.062, description: "Balanced urban-rural mix" },
    { name: "Machhlishahr, Jaunpur", pricePerSqFt: 2100, rank: 9, growthRate: 0.058, description: "Traditional market area" },
    { name: "Jalalpur, Jaunpur", pricePerSqFt: 2400, rank: 10, growthRate: 0.065, description: "Riverside properties available" },
    { name: "Shahganj Road, Jaunpur", pricePerSqFt: 3000, rank: 11, growthRate: 0.072, description: "Main arterial road with high traffic" },
    { name: "Varanasi Road, Jaunpur", pricePerSqFt: 2900, rank: 12, growthRate: 0.07, description: "Connectivity to Varanasi" },
    { name: "Railway Station Area, Jaunpur", pricePerSqFt: 3300, rank: 13, growthRate: 0.078, description: "Prime commercial location" },
    { name: "University Area, Jaunpur", pricePerSqFt: 2700, rank: 14, growthRate: 0.068, description: "Student-friendly neighborhood" },
    { name: "Medical College Area, Jaunpur", pricePerSqFt: 3100, rank: 15, growthRate: 0.075, description: "Healthcare hub" },
  ];

  const handlePrediction = () => {
    setIsCalculating(true);
    
    // Simulate calculation delay for better UX
    setTimeout(() => {
      const selectedArea = jaunpurAreas.find((area) => area.name === locality);
      if (selectedArea) {
        const { pricePerSqFt, growthRate } = selectedArea;
        let basePrice = pricePerSqFt * sqFeet;

        // Adjust room price effect
        const roomMultiplier = 1 + 0.15 * bedrooms + 0.12 * bathrooms + 0.08 * otherRooms;
        basePrice *= roomMultiplier;

        // Age depreciation (1% per year)
        const ageFactor = Math.max(0.7, 1 - buildingAge * 0.01);
        basePrice *= ageFactor;

        // Amenity bonuses
        let amenityBonus = 1;
        if (proximity.corner) amenityBonus += 0.12;
        if (proximity.schools) amenityBonus += 0.07;
        if (proximity.parks) amenityBonus += 0.06;
        if (proximity.transport) amenityBonus += 0.09;
        if (proximity.malls) amenityBonus += 0.06;
        if (proximity.markets) amenityBonus += 0.05;
        if (proximity.hospitals) amenityBonus += 0.08;

        basePrice *= amenityBonus;

        // Calculate future predictions
        const predictedPrices = [
          basePrice * Math.pow(1 + growthRate, 5),
          basePrice * Math.pow(1 + growthRate, 10),
          basePrice * Math.pow(1 + growthRate, 15),
        ];

        if (buyOrRent === "rent") {
          // Rent is 0.4% of buy price per month
          const rentCurrentPrice = basePrice * 0.004;
          setPredictions([rentCurrentPrice, ...predictedPrices.map((price) => price * 0.004)]);
        } else {
          setPredictions([basePrice, ...predictedPrices]);
        }
      }
      setIsCalculating(false);
    }, 1000);
  };

  // Chart configuration
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0
              }).format(context.parsed.y);
              if (buyOrRent === "rent") {
                label += "/month";
              }
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          callback: function(value: any) {
            return new Intl.NumberFormat('en-IN', {
              style: 'currency',
              currency: 'INR',
              maximumFractionDigits: 0
            }).format(value);
          }
        }
      }
    },
    elements: {
      line: {
        tension: 0.4,
        fill: true,
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderWidth: 3,
      },
      point: {
        radius: 6,
        hoverRadius: 8,
        backgroundColor: 'rgb(75, 192, 192)',
      }
    }
  };

  const chartData = {
    labels: ["Current", "5 Years", "10 Years", "15 Years"],
    datasets: [
      {
        label: buyOrRent === "buy" ? "Property Value" : "Monthly Rent",
        data: predictions.length > 0 ? predictions : [0, 0, 0, 0],
        borderColor: '#4bc0c0',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
      },
    ],
  };

  const filteredAreas = jaunpurAreas.filter((area) =>
    area.name.toLowerCase().includes(locality.toLowerCase())
  );

  const selectedArea = jaunpurAreas.find((area) => area.name === locality);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto"
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-3">Jaunpur Real Estate Predictor</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get accurate price predictions for properties across Jaunpur based on location, amenities, and market trends
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Input Form */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl shadow-xl p-8 h-fit"
          >
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Property Details</h2>
            
            {/* Buy/Rent Toggle */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Transaction Type</label>
              <div className="flex rounded-lg overflow-hidden border border-gray-200">
                <button
                  className={`flex-1 py-3 px-4 font-medium ${buyOrRent === "buy" ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                  onClick={() => setBuyOrRent("buy")}
                >
                  Buy
                </button>
                <button
                  className={`flex-1 py-3 px-4 font-medium ${buyOrRent === "rent" ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                  onClick={() => setBuyOrRent("rent")}
                >
                  Rent
                </button>
              </div>
            </div>

            {/* Locality Search */}
            <div className="mb-6 relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">Locality in Jaunpur</label>
              <div className="relative">
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => {
                    setLocality(e.target.value);
                    setShowDropdown(true);
                  }}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search Jaunpur localities..."
                />
                {locality && showDropdown && filteredAreas.length > 0 && (
                  <ul className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg max-h-60 overflow-auto border border-gray-200">
                    {filteredAreas.map((area) => (
                      <li
                        key={area.name}
                        className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        onClick={() => {
                          setLocality(area.name);
                          setShowDropdown(false);
                        }}
                      >
                        <div className="font-medium text-gray-800">{area.name}</div>
                        <div className="text-sm text-gray-500">{area.description}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Property Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Area (sq ft)</label>
                <input
                  type="number"
                  value={sqFeet}
                  onChange={(e) => setSqFeet(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. 1200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Building Age (years)</label>
                <input
                  type="number"
                  value={buildingAge}
                  onChange={(e) => setBuildingAge(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. 5"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
                <input
                  type="number"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. 2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bathrooms</label>
                <input
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. 2"
                />
              </div>
            </div>

            {/* Other Rooms */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Other Rooms (Study, Pooja, etc.)</label>
              <input
                type="number"
                value={otherRooms}
                onChange={(e) => setOtherRooms(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. 1"
              />
            </div>

            {/* Amenities */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-3">Nearby Amenities</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(proximity).map(([key, value]) => (
                  <label key={key} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={() => setProximity({ ...proximity, [key]: !value })}
                      className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-gray-700 capitalize">{key}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Predict Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePrediction}
              disabled={isCalculating || !locality || !sqFeet}
              className={`w-full py-4 px-6 rounded-xl font-medium text-white shadow-lg transition-all ${isCalculating || !locality || !sqFeet ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-teal-500 hover:shadow-xl'}`}
            >
              {isCalculating ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Calculating...
                </span>
              ) : (
                'Predict Property Value'
              )}
            </motion.button>
          </motion.div>

          {/* Results Section */}
          <div className="space-y-8">
            {/* Area Info Card */}
            {selectedArea && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-2xl shadow-xl p-6"
              >
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Location Insights</h3>
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <span className="text-blue-600 font-bold text-xl">#{selectedArea.rank}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{selectedArea.name}</h4>
                    <p className="text-gray-600 text-sm mt-1">{selectedArea.description}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-xs text-gray-500">Current Price</span>
                        <p className="font-medium">{selectedArea.pricePerSqFt.toLocaleString('en-IN')} ₹/sqft</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-500">Growth Rate</span>
                        <p className="font-medium">{(selectedArea.growthRate * 100).toFixed(1)}% annually</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Chart */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-2xl shadow-xl p-6"
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                {buyOrRent === "buy" ? "Property Value Projection" : "Rental Price Projection"}
              </h3>
              <div className="h-80">
                <Line data={chartData} options={chartOptions} />
              </div>
            </motion.div>

            {/* Results Summary */}
            {predictions.length > 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-2xl shadow-xl p-6"
              >
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Price Summary</h3>
                <div className="space-y-4">
                  {predictions.map((price, index) => (
                    <div key={index} className="flex justify-between items-center border-b border-gray-100 pb-3">
                      <span className="text-gray-600">
                        {index === 0 ? 'Current' : index === 1 ? '5 Years' : index === 2 ? '10 Years' : '15 Years'}
                      </span>
                      <span className="font-bold text-lg text-gray-800">
                        {new Intl.NumberFormat('en-IN', {
                          style: 'currency',
                          currency: 'INR',
                          maximumFractionDigits: 0
                        }).format(price)}
                        {buyOrRent === "rent" && "/month"}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PricePrediction;