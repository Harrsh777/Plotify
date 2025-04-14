"use client";
import React, { useState, useRef, useEffect } from 'react';
import { FiSearch, FiHome, FiMapPin, FiLayers, FiDollarSign, FiZoomIn, FiCheck, FiX, FiChevronDown, FiPlus, FiMinus } from 'react-icons/fi';
import { MdApartment, MdOutlineVilla, MdOutlineConstruction, MdOutlineDesignServices } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';

type Property = {
  id: string;
  title: string;
  type: string;
  price: number;
  location: string;
  size: number;
  image: string;
};

type HomeDesign = {
  floors: number;
  hasBalcony: boolean;
  hasGarden: boolean;
  layout: 'modern' | 'classic' | 'minimalist';
  estimatedCost: number;
};

const PropertySearchPage = () => {
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'search' | 'build'>('search');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  
  // Home builder state
  const [homeDesign, setHomeDesign] = useState<HomeDesign>({
    floors: 1,
    hasBalcony: false,
    hasGarden: false,
    layout: 'modern',
    estimatedCost: 250000
  });
  const [show3DPreview, setShow3DPreview] = useState(false);

  // Sample properties data
  const properties: Property[] = [
    {
      id: '1',
      title: 'Lakeside Plot',
      type: 'Land',
      price: 150000,
      location: 'Austin, TX',
      size: 0.5,
      image: '/plot1.jpg'
    },
    {
      id: '2',
      title: 'Downtown Plot',
      type: 'Urban Land',
      price: 350000,
      location: 'Chicago, IL',
      size: 0.25,
      image: '/plot2.jpg'
    },
    {
      id: '3',
      title: 'Hillside Plot',
      type: 'Scenic Land',
      price: 275000,
      location: 'Denver, CO',
      size: 1.2,
      image: '/plot3.jpg'
    }
  ];

  // Filter properties based on search
  const filteredProperties = properties.filter(property =>
    property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Update estimated cost when design changes
  useEffect(() => {
    let cost = 250000; // Base cost
    cost += homeDesign.floors * 50000;
    if (homeDesign.hasBalcony) cost += 20000;
    if (homeDesign.hasGarden) cost += 15000;
    if (homeDesign.layout === 'classic') cost += 30000;
    if (homeDesign.layout === 'minimalist') cost -= 20000;
    
    setHomeDesign(prev => ({ ...prev, estimatedCost: cost }));
  }, [homeDesign.floors, homeDesign.hasBalcony, homeDesign.hasGarden, homeDesign.layout]);

  // 3D House Model Component
  const HouseModel = () => {
    const groupRef = useRef<THREE.Group>(null);
    
    useFrame(() => {
      if (groupRef.current) {
        groupRef.current.rotation.y += 0.005;
      }
    });

    return (
      <group ref={groupRef}>
        {/* Base */}
        <mesh position={[0, -0.5, 0]}>
          <boxGeometry args={[3, 1, 3]} />
          <meshStandardMaterial color="#6b7280" />
        </mesh>
        
        {/* Main structure */}
        <mesh position={[0, homeDesign.floors * 0.5, 0]}>
          <boxGeometry args={[2.5, homeDesign.floors, 2.5]} />
          <meshStandardMaterial color="#e5e7eb" />
        </mesh>
        
        {/* Roof */}
        <mesh position={[0, homeDesign.floors + 0.3, 0]}>
          <coneGeometry args={[2, 0.8, 4]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>
        
        {/* Balcony */}
        {homeDesign.hasBalcony && (
          <mesh position={[0, homeDesign.floors * 0.7, 1.5]}>
            <boxGeometry args={[2, 0.2, 0.5]} />
            <meshStandardMaterial color="#d1d5db" />
          </mesh>
        )}
        
        {/* Garden */}
        {homeDesign.hasGarden && (
          <>
            <mesh position={[2, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2, 3]} />
              <meshStandardMaterial color="#4d7c0f" />
            </mesh>
            <mesh position={[2.5, 0, 0]}>
              <coneGeometry args={[0.3, 0.8, 8]} />
              <meshStandardMaterial color="#15803d" />
            </mesh>
          </>
        )}
      </group>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            <FiHome className="mr-2" />
            DreamHome Finder
          </h1>
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab('search')}
              className={`px-4 py-2 rounded-full flex items-center ${activeTab === 'search' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`}
            >
              <FiSearch className="mr-2" />
              Find Properties
            </button>
            <button
              onClick={() => setActiveTab('build')}
              className={`px-4 py-2 rounded-full flex items-center ${activeTab === 'build' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`}
            >
              <MdOutlineDesignServices className="mr-2" />
              Build Your Home
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'search' ? (
          <div className="space-y-8">
            {/* Search Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center border-b-2 border-gray-100 pb-4 mb-6">
                <FiSearch className="text-gray-400 mr-3 text-xl" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for plots by location or features..."
                  className="flex-grow text-lg outline-none placeholder-gray-400"
                />
              </div>

              {/* Property Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProperties.map((property) => (
                  <motion.div
                    key={property.id}
                    whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)" }}
                    className="bg-white rounded-xl overflow-hidden shadow-md border border-gray-100 cursor-pointer"
                    onClick={() => setSelectedProperty(property)}
                  >
                    <div className="h-48 bg-gray-200 relative overflow-hidden">
                      <img 
                        src={property.image} 
                        alt={property.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                        <h3 className="text-white font-semibold text-lg">{property.title}</h3>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-500">{property.type}</span>
                        <span className="font-bold text-gray-800">${property.price.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <FiMapPin className="mr-1" />
                        <span>{property.location}</span>
                      </div>
                      <div className="mt-3 flex justify-between items-center">
                        <span className="text-sm text-gray-500">{property.size} acres</span>
                        <button className="text-sm bg-gray-800 text-white px-3 py-1 rounded-full">
                          View Details
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Selected Property Modal */}
            <AnimatePresence>
              {selectedProperty && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                  onClick={() => setSelectedProperty(null)}
                >
                  <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="relative">
                      <div className="h-64 bg-gray-200 w-full">
                        <img 
                          src={selectedProperty.image} 
                          alt={selectedProperty.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button 
                        className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-md"
                        onClick={() => setSelectedProperty(null)}
                      >
                        <FiX />
                      </button>
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-800">{selectedProperty.title}</h2>
                          <div className="flex items-center text-gray-600 mt-1">
                            <FiMapPin className="mr-1" />
                            <span>{selectedProperty.location}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-800">${selectedProperty.price.toLocaleString()}</div>
                          <div className="text-gray-500">{selectedProperty.type}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                          <h3 className="font-semibold text-gray-800 mb-3">Features</h3>
                          <ul className="space-y-2">
                            <li className="flex items-center">
                              <FiLayers className="mr-2 text-gray-500" />
                              <span>Size: {selectedProperty.size} acres</span>
                            </li>
                            <li className="flex items-center">
                              <FiMapPin className="mr-2 text-gray-500" />
                              <span>Zoning: Residential</span>
                            </li>
                            <li className="flex items-center">
                              <FiDollarSign className="mr-2 text-gray-500" />
                              <span>Price per acre: ${(selectedProperty.price / selectedProperty.size).toLocaleString()}</span>
                            </li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="font-semibold text-gray-800 mb-3">Build Potential</h3>
                          <p className="text-gray-600 mb-4">
                            This plot is perfect for building your dream home with stunning views and convenient location.
                          </p>
                          <button 
                            className="bg-gray-800 text-white px-4 py-2 rounded-full flex items-center"
                            onClick={() => {
                              setActiveTab('build');
                              setSelectedProperty(null);
                            }}
                          >
                            <MdOutlineDesignServices className="mr-2" />
                            Start Building on This Plot
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Home Design Controls */}
              <div className="p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Design Your Dream Home</h2>
                
                <div className="space-y-6">
                  {/* Layout Selection */}
                  <div>
                    <h3 className="font-medium text-gray-700 mb-3">Home Layout</h3>
                    <div className="grid grid-cols-3 gap-3">
                      {['modern', 'classic', 'minimalist'].map((layout) => (
                        <motion.button
                          key={layout}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setHomeDesign({ ...homeDesign, layout: layout as any })}
                          className={`p-4 rounded-lg border-2 ${homeDesign.layout === layout ? 'border-gray-800 bg-gray-100' : 'border-gray-200'}`}
                        >
                          <div className="h-20 mb-2 bg-gray-200 rounded"></div>
                          <span className="capitalize">{layout}</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Floors */}
                  <div>
                    <h3 className="font-medium text-gray-700 mb-3">Floors</h3>
                    <div className="flex items-center">
                      <button 
                        onClick={() => setHomeDesign({ ...homeDesign, floors: Math.max(1, homeDesign.floors - 1) })}
                        className="p-2 bg-gray-100 rounded-l-lg"
                      >
                        <FiMinus />
                      </button>
                      <div className="px-4 py-2 bg-gray-100">
                        {homeDesign.floors} {homeDesign.floors === 1 ? 'Floor' : 'Floors'}
                      </div>
                      <button 
                        onClick={() => setHomeDesign({ ...homeDesign, floors: homeDesign.floors + 1 })}
                        className="p-2 bg-gray-100 rounded-r-lg"
                      >
                        <FiPlus />
                      </button>
                    </div>
                  </div>

                  {/* Features */}
                  <div>
                    <h3 className="font-medium text-gray-700 mb-3">Features</h3>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={homeDesign.hasBalcony}
                          onChange={() => setHomeDesign({ ...homeDesign, hasBalcony: !homeDesign.hasBalcony })}
                          className="h-5 w-5 rounded border-gray-300 text-gray-800 focus:ring-gray-800"
                        />
                        <span>Balcony (+$20k)</span>
                      </label>
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={homeDesign.hasGarden}
                          onChange={() => setHomeDesign({ ...homeDesign, hasGarden: !homeDesign.hasGarden })}
                          className="h-5 w-5 rounded border-gray-300 text-gray-800 focus:ring-gray-800"
                        />
                        <span>Garden (+$15k)</span>
                      </label>
                    </div>
                  </div>

                  {/* Cost Estimate */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-700 mb-2">Estimated Cost</h3>
                    <div className="text-3xl font-bold text-gray-800">
                      ${homeDesign.estimatedCost.toLocaleString()}
                    </div>
                    <p className="text-gray-600 mt-1">This is an approximate cost based on your selections</p>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShow3DPreview(!show3DPreview)}
                      className="flex-1 bg-gray-800 text-white px-4 py-3 rounded-lg flex items-center justify-center"
                    >
                      <FiZoomIn className="mr-2" />
                      {show3DPreview ? 'Hide' : 'Show'} 3D Preview
                    </button>
                    <button className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg flex items-center justify-center">
                      <FiCheck className="mr-2" />
                      Save Design
                    </button>
                  </div>
                </div>
              </div>

              {/* 3D Preview */}
              <div className={`bg-gray-100 ${show3DPreview ? 'block' : 'hidden lg:block'} min-h-[500px]`}>
                <Canvas camera={{ position: [5, 5, 5], fov: 50 }}>
                  <ambientLight intensity={0.5} />
                  <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
                  <pointLight position={[-10, -10, -10]} />
                  <HouseModel />
                  <OrbitControls />
                  <Environment preset="city" />
                </Canvas>
                <div className="p-4 bg-white border-t border-gray-200">
                  <p className="text-gray-600 text-center">
                    Rotate and zoom to explore your home design from all angles
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PropertySearchPage;