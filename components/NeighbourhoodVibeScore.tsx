"use client";
import React, { useState } from 'react';
import { FiSearch, FiWifi, FiShield, FiVolume2, FiCoffee, FiBook } from 'react-icons/fi';
import { FaDumbbell } from 'react-icons/fa';
import { IoIosArrowDown } from 'react-icons/io';

type Amenities = {
  gyms: number;
  cafes: number;
  schools: number;
};

type Neighborhood = {
  name: string;
  safety: number;
  internet: number;
  noise: number;
  amenities: Amenities;
  vibe: string;
};

const NeighborhoodVibeScore = () => {
  const [searchInput, setSearchInput] = useState('');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<Neighborhood | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const jaunpurNeighborhoods: Neighborhood[] = [
        {
          name: "Shahganj",
          safety: 4.2,
          internet: 3.8,
          noise: 2.5,
          amenities: { gyms: 7, cafes: 12, schools: 9 },
          vibe: "Vibrant commercial hub with great food scene"
        },
        {
          name: "Sadar",
          safety: 4.5,
          internet: 4.1,
          noise: 3.0,
          amenities: { gyms: 5, cafes: 8, schools: 10 },
          vibe: "Central district with access to everything"
        },
        {
          name: "Jalalpur",
          safety: 3.9,
          internet: 3.6,
          noise: 2.0,
          amenities: { gyms: 4, cafes: 6, schools: 8 },
          vibe: "Peaceful suburb with local charm"
        },
        {
          name: "Madiyahun",
          safety: 4.3,
          internet: 4.0,
          noise: 2.2,
          amenities: { gyms: 6, cafes: 9, schools: 11 },
          vibe: "Well-balanced residential area with great connectivity"
        },
        {
          name: "Kheta Sarai",
          safety: 3.6,
          internet: 3.2,
          noise: 3.4,
          amenities: { gyms: 3, cafes: 4, schools: 6 },
          vibe: "Developing area with growing infrastructure"
        },
        {
          name: "Mariahu",
          safety: 4.0,
          internet: 3.7,
          noise: 2.7,
          amenities: { gyms: 4, cafes: 5, schools: 7 },
          vibe: "Quiet township perfect for families"
        },
        {
          name: "Baksha",
          safety: 3.8,
          internet: 3.5,
          noise: 2.9,
          amenities: { gyms: 3, cafes: 4, schools: 6 },
          vibe: "Traditional neighborhood with a close-knit community"
        },
        {
          name: "Machhlishahr",
          safety: 4.1,
          internet: 4.2,
          noise: 2.3,
          amenities: { gyms: 5, cafes: 7, schools: 9 },
          vibe: "Fast-developing hub with a mix of modern and rural vibes"
        },
        {
          name: "Badlapur",
          safety: 4.0,
          internet: 3.9,
          noise: 3.2,
          amenities: { gyms: 6, cafes: 7, schools: 10 },
          vibe: "Upcoming area known for good educational institutes"
        },
        {
          name: "Kerakat",
          safety: 3.7,
          internet: 3.4,
          noise: 2.8,
          amenities: { gyms: 2, cafes: 3, schools: 5 },
          vibe: "Semi-rural town with cultural depth"
        },
        {
          name: "Muftiganj",
          safety: 3.9,
          internet: 3.8,
          noise: 2.6,
          amenities: { gyms: 3, cafes: 4, schools: 6 },
          vibe: "Small town vibe with steady development"
        },
        {
          name: "Barsathi",
          safety: 4.1,
          internet: 4.0,
          noise: 2.1,
          amenities: { gyms: 4, cafes: 5, schools: 8 },
          vibe: "Known for peaceful living and decent amenities"
        },
        {
          name: "Rani Ki Sarai",
          safety: 4.2,
          internet: 3.9,
          noise: 2.4,
          amenities: { gyms: 5, cafes: 6, schools: 7 },
          vibe: "Blend of heritage and modernization"
        },
        {
          name: "Jaunpur Cantt",
          safety: 4.6,
          internet: 4.3,
          noise: 1.9,
          amenities: { gyms: 6, cafes: 10, schools: 11 },
          vibe: "Top-tier area with military discipline and greenery"
        },
        {
          name: "Umarpur",
          safety: 3.8,
          internet: 3.5,
          noise: 2.7,
          amenities: { gyms: 3, cafes: 3, schools: 4 },
          vibe: "Modest and growing neighborhood with friendly locals"
        },      
    {
      name: "Line Bazar",
      safety: 4.5,
      internet: 4.1,
      noise: 3.8,
      amenities: { gyms: 5, cafes: 8, schools: 6 },
      vibe: "Lively market area with excellent connectivity"
    },
  ];

  const filteredNeighborhoods = jaunpurNeighborhoods
    .filter(neighborhood => 
      neighborhood.name.toLowerCase().includes(searchInput.toLowerCase()))
    .slice(0, 5);

  const calculateOverallScore = (neighborhood: Neighborhood) => {
    return ((neighborhood.safety * 0.4) + 
            (neighborhood.internet * 0.3) + 
            ((5 - neighborhood.noise) * 0.2) + 
            ((neighborhood.amenities.gyms + neighborhood.amenities.cafes + neighborhood.amenities.schools) / 30 * 0.1) * 10).toFixed(1);
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-md">
      <div className="bg-black rounded-xl p-8 shadow-inner">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div className="flex items-center mb-4 md:mb-0">
            <div className="w-3 h-8 bg-black rounded-full mr-3"></div>
            <h2 className="text-2xl font-bold text-white">Jaunpur Neighborhood Vibe Score</h2>
          </div>
          
          {/* Search */}
          <div className="relative w-full md:w-64">
            <div className="flex items-center bg-white rounded-lg px-4 py-3">
              <FiSearch className="text-gray-400 mr-2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search neighborhoods..."
                className="bg-transparent text-white placeholder-gray-400 w-full focus:outline-none"
              />
              <IoIosArrowDown 
                className={`text-gray-400 ml-2 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
                onClick={() => setShowDropdown(!showDropdown)}
              />
            </div>
            
            {showDropdown && (
              <div className="absolute z-10 mt-2 w-full bg-gray-800 rounded-lg shadow-xl max-h-60 overflow-auto">
                {filteredNeighborhoods.length > 0 ? (
                  filteredNeighborhoods.map((neighborhood, index) => (
                    <div
                      key={index}
                      className="px-4 py-3 hover:bg-gray-700 cursor-pointer border-b border-gray-700 last:border-b-0 flex justify-between items-center"
                      onClick={() => {
                        setSelectedNeighborhood(neighborhood);
                        setShowDropdown(false);
                      }}
                    >
                      <span className="text-white">{neighborhood.name}</span>
                      <span className="text-gray-400 text-sm font-medium">
                        {calculateOverallScore(neighborhood)}/5
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-3 text-gray-400">No neighborhoods found</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {selectedNeighborhood ? (
          <div className="space-y-6">
            {/* Overview Card */}
            <div className="bg-gray-800 rounded-xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-white">{selectedNeighborhood.name}</h3>
                  <p className="text-gray-300 mt-1">{selectedNeighborhood.vibe}</p>
                </div>
                <div className="mt-4 md:mt-0 flex items-center">
                  <span className="text-3xl font-bold text-white mr-2">
                    {calculateOverallScore(selectedNeighborhood)}
                  </span>
                  <span className="text-gray-400">/5</span>
                </div>
              </div>
              
              <div className="mt-6 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
                  style={{ width: `${(parseFloat(calculateOverallScore(selectedNeighborhood)) / 5) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Safety */}
              <div className="bg-gray-800 rounded-lg p-5">
                <div className="flex items-center mb-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg mr-3">
                    <FiShield className="text-blue-400" size={18} />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Safety</h4>
                    <div className="flex items-end">
                      <span className="text-xl font-semibold text-white mr-1">
                        {selectedNeighborhood.safety}
                      </span>
                      <span className="text-gray-400 text-sm">/5</span>
                    </div>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-500 rounded-full"
                    style={{ width: `${(selectedNeighborhood.safety / 5) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Internet */}
              <div className="bg-gray-800 rounded-lg p-5">
                <div className="flex items-center mb-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg mr-3">
                    <FiWifi className="text-blue-400" size={18} />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Internet Speed</h4>
                    <div className="flex items-end">
                      <span className="text-xl font-semibold text-white mr-1">
                        {selectedNeighborhood.internet}
                      </span>
                      <span className="text-gray-400 text-sm">/5</span>
                    </div>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 rounded-full"
                    style={{ width: `${(selectedNeighborhood.internet / 5) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Noise Level */}
              <div className="bg-gray-800 rounded-lg p-5">
                <div className="flex items-center mb-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg mr-3">
                    <FiVolume2 className="text-blue-400" size={18} />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Quietness</h4>
                    <div className="flex items-end">
                      <span className="text-xl font-semibold text-white mr-1">
                        {(5 - selectedNeighborhood.noise).toFixed(1)}
                      </span>
                      <span className="text-gray-400 text-sm">/5</span>
                    </div>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-yellow-500 rounded-full"
                    style={{ width: `${((5 - selectedNeighborhood.noise) / 5) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Amenities */}
              <div className="bg-gray-800 rounded-lg p-5">
                <div className="flex items-center mb-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg mr-3">
                    <div className="flex space-x-1">
                      <FiCoffee className="text-blue-400" size={14} />
                      <FaDumbbell className="text-blue-400" size={14} />
                      <FiBook className="text-blue-400" size={14} />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Amenities</h4>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div className="text-center">
                    <div className="text-white font-bold text-lg">
                      {selectedNeighborhood.amenities.cafes}
                    </div>
                    <div className="text-gray-400 text-xs uppercase tracking-wider">Cafés</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white font-bold text-lg">
                      {selectedNeighborhood.amenities.gyms}
                    </div>
                    <div className="text-gray-400 text-xs uppercase tracking-wider">Gyms</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white font-bold text-lg">
                      {selectedNeighborhood.amenities.schools}
                    </div>
                    <div className="text-gray-400 text-xs uppercase tracking-wider">Schools</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2 text-lg">Search for a Jaunpur neighborhood</div>
            <div className="text-gray-500">Try searching for: Line Bazar, Shahganj, Kotwali, Sadar</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NeighborhoodVibeScore;