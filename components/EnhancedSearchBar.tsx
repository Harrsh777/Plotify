"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { FiChevronDown, FiSearch, FiX, FiMapPin, FiHome, FiDollarSign, FiGrid, FiFilter } from 'react-icons/fi';
import HomeCard from './common/HomeCard';
import { motion, AnimatePresence } from "framer-motion";
import { getCurrentUser } from '@/lib/auth';
import { categories } from '@/config/categories';

interface EnhancedSearchBarProps {
  selectedCategory?: string;
  variant?: "default" | "hero";
}

const EnhancedSearchBar: React.FC<EnhancedSearchBarProps> = ({ selectedCategory, variant = "default" }) => {
  const isHero = variant === "hero";
  const [searchInputs, setSearchInputs] = useState({
    location: "",
    price: "",
    rooms: "",
    sqft: ""
  });
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("Buy");
  const [filteredHomes, setFilteredHomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [noResults, setNoResults] = useState(false);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showRoomsDropdown, setShowRoomsDropdown] = useState(false);
  const [showSqftDropdown, setShowSqftDropdown] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [mounted, setMounted] = useState(false);

  const router = useRouter();
  const supabase = createClientComponentClient();

  // Check if user is signed in
  useEffect(() => {
    const checkUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        setUser(null);
      }
    };
    checkUser();
  }, []);

  // Set mounted state and handle selectedCategory prop
  useEffect(() => {
    setMounted(true);
    if (selectedCategory) {
      setSelectedCategoryFilter(selectedCategory);
    }
  }, [selectedCategory]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    if (!mounted) return;
    
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setShowPriceDropdown(false);
        setShowLocationDropdown(false);
        setShowRoomsDropdown(false);
        setShowSqftDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mounted]);

  const handleSearch = async () => {
    setLoading(true);
    setError('');
    setNoResults(false);
    setResultsVisible(false);

    try {
      console.log('Starting search with inputs:', searchInputs);
      console.log('Selected category filter:', selectedCategoryFilter);

      let query = supabase.from('homes').select('*');

      // Filter by category first
      if (selectedCategoryFilter) {
        console.log('Filtering by category:', selectedCategoryFilter);
        query = query.contains('categories', [selectedCategoryFilter]);
      }

      // Build search conditions
      const searchConditions = [];

      // Search by location (city, state, country)
      if (searchInputs.location && searchInputs.location.trim()) {
        const location = searchInputs.location.trim();
        console.log('Searching location:', location);
        searchConditions.push(`city.ilike.%${location}%`);
        searchConditions.push(`state.ilike.%${location}%`);
        searchConditions.push(`country.ilike.%${location}%`);
      }

      // Search by price
      if (searchInputs.price) {
        console.log('Searching price:', searchInputs.price);
        const [minPrice, maxPrice] = searchInputs.price.split('-').map(p => p.replace(/[^0-9]/g, ''));
        if (minPrice && maxPrice) {
          const min = parseInt(minPrice);
          const max = parseInt(maxPrice);
          searchConditions.push(`price.ilike.%${min}%`);
          searchConditions.push(`price.ilike.%${max}%`);
          
          // Also search for common price patterns
          const minLakhs = Math.floor(min / 100000);
          const maxLakhs = Math.floor(max / 100000);
          
          for (let i = minLakhs; i <= maxLakhs; i++) {
            if (i > 0 && i < 100) {
              searchConditions.push(`price.ilike.%${i}L%`);
              searchConditions.push(`price.ilike.%₹${i}L%`);
            }
          }
        }
      }

      // Search by bedrooms in title (skip for commercial properties)
      if (searchInputs.rooms && searchInputs.rooms.trim() && selectedCategoryFilter !== 'Commercial') {
        const roomCount = searchInputs.rooms.match(/\d+/)?.[0];
        if (roomCount) {
          console.log('Searching bedrooms:', roomCount);
          searchConditions.push(`title.ilike.%${roomCount} BHK%`);
          searchConditions.push(`title.ilike.%${roomCount} Bed%`);
          searchConditions.push(`title.ilike.%${roomCount}BR%`);
          searchConditions.push(`title.ilike.%${roomCount} bedroom%`);
        }
      }

      // Search by commercial property type
      if (searchInputs.rooms && searchInputs.rooms.trim() && selectedCategoryFilter === 'Commercial') {
        const roomType = searchInputs.rooms;
        console.log('Searching commercial type:', roomType);
        searchConditions.push(`title.ilike.%${roomType}%`);
        searchConditions.push(`description.ilike.%${roomType}%`);
      }

      // Search for commercial property types
      if (selectedCategoryFilter === 'Commercial') {
        console.log('Searching commercial properties');
        searchConditions.push(`title.ilike.%office%`);
        searchConditions.push(`title.ilike.%shop%`);
        searchConditions.push(`title.ilike.%retail%`);
        searchConditions.push(`title.ilike.%warehouse%`);
        searchConditions.push(`title.ilike.%commercial%`);
        searchConditions.push(`title.ilike.%showroom%`);
        searchConditions.push(`title.ilike.%mall%`);
        searchConditions.push(`title.ilike.%plaza%`);
        searchConditions.push(`description.ilike.%commercial%`);
        searchConditions.push(`description.ilike.%office space%`);
        searchConditions.push(`description.ilike.%retail space%`);
      }

      // Search by sqft
      if (searchInputs.sqft && searchInputs.sqft.trim()) {
        const sqft = searchInputs.sqft.trim();
        console.log('Searching sqft:', sqft);
        searchConditions.push(`sqft.ilike.%${sqft}%`);
        searchConditions.push(`title.ilike.%${sqft} sqft%`);
        searchConditions.push(`description.ilike.%${sqft}%`);
      }

      // Apply search conditions if any exist
      if (searchConditions.length > 0) {
        console.log('Applying search conditions:', searchConditions);
        query = query.or(searchConditions.join(','));
      }

      console.log('Executing query...');
      const { data, error } = await query;

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      console.log('Query results:', data);

      if (!data || data.length === 0) {
        setNoResults(true);
        console.log('No results found');
      } else {
        setFilteredHomes(data);
        console.log('Found', data.length, 'properties');
      }
      setResultsVisible(true);
    } catch (error: any) {
      console.error('Search error:', error);
      setError(error.message || 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const clearSearch = () => {
    setSearchInputs({
      location: "",
      price: "",
      rooms: "",
      sqft: ""
    });
    setSelectedCategoryFilter("Buy");
    setFilteredHomes([]);
    setNoResults(false);
    setError('');
    setShowPriceDropdown(false);
    setShowLocationDropdown(false);
    setShowRoomsDropdown(false);
    setShowSqftDropdown(false);
    
    // Ensure results section collapses
    setTimeout(() => {
      setResultsVisible(false);
    }, 100);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategoryFilter(category);
    // Auto-search when category changes
    setTimeout(() => {
      handleSearch();
    }, 100);
  };
  
  // Dropdown options
  const priceRanges = selectedCategoryFilter === 'Commercial' ? [
    { label: "₹50L - ₹1Cr", value: "5000000-10000000" },
    { label: "₹1Cr - ₹2Cr", value: "10000000-20000000" },
    { label: "₹2Cr - ₹5Cr", value: "20000000-50000000" },
    { label: "₹5Cr - ₹10Cr", value: "50000000-100000000" },
    { label: "₹10Cr - ₹25Cr", value: "100000000-250000000" },
    { label: "₹25Cr+", value: "250000000+" }
  ] : [
    { label: "₹25L - ₹45L", value: "2500000-4500000" },
    { label: "₹45L - ₹65L", value: "4500000-6500000" },
    { label: "₹65L - ₹85L", value: "6500000-8500000" },
    { label: "₹85L - ₹1.05Cr", value: "8500000-10500000" },
    { label: "₹1.05Cr - ₹1.25Cr", value: "10500000-12500000" },
    { label: "₹1.25Cr - ₹1.45Cr", value: "12500000-14500000" },
    { label: "₹1.45Cr - ₹1.65Cr", value: "14500000-16500000" },
    { label: "₹1.65Cr+", value: "16500000+" }
  ];

  const roomOptions = selectedCategoryFilter === 'Commercial' ? [
    { label: "Office Space", value: "office" },
    { label: "Retail Shop", value: "retail" },
    { label: "Warehouse", value: "warehouse" },
    { label: "Showroom", value: "showroom" },
    { label: "Mall Space", value: "mall" }
  ] : [
    { label: "1 Bedroom", value: "1" },
    { label: "2 Bedrooms", value: "2" },
    { label: "3 Bedrooms", value: "3" },
    { label: "4 Bedrooms", value: "4" },
    { label: "5+ Bedrooms", value: "5" }
  ];

  const sqftOptions = selectedCategoryFilter === 'Commercial' ? [
    { label: "500-1000 sqft", value: "500-1000" },
    { label: "1000-2000 sqft", value: "1000-2000" },
    { label: "2000-5000 sqft", value: "2000-5000" },
    { label: "5000-10000 sqft", value: "5000-10000" },
    { label: "10000-25000 sqft", value: "10000-25000" },
    { label: "25000+ sqft", value: "25000+" }
  ] : [
    { label: "500-800 sqft", value: "500-800" },
    { label: "800-1200 sqft", value: "800-1200" },
    { label: "1200-1500 sqft", value: "1200-1500" },
    { label: "1500-2000 sqft", value: "1500-2000" },
    { label: "2000-2500 sqft", value: "2000-2500" },
    { label: "2500+ sqft", value: "2500+" }
  ];

  const locationOptions = [
    "Kanpur", "Delhi", "Mumbai", "Bangalore", "Chennai", "Hyderabad", 
    "Pune", "Kolkata", "Ahmedabad", "Jaipur", "Lucknow", "Bhopal",
    "Indore", "Nagpur", "Vadodara", "Surat", "Rajkot", "Nashik"
  ];

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null;
  }

  return (
    <div className="w-full flex justify-center">
      <div className={`w-full ${isHero ? "max-w-4xl" : "max-w-4xl sm:max-w-5xl lg:max-w-6xl"}`}>
        {/* Clean Search Container - Floating Card (hero: extra rounded, soft shadow) */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className={
            isHero
              ? "bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
              : "bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
          }
        >
          {/* Category Tabs - Clean Style (hero: slightly thinner) */}
          <div className={isHero ? "bg-gray-50/80 px-4 py-2.5 border-b border-gray-100" : "bg-gray-50 px-4 py-3 border-b border-gray-200"}>
            {/* Mobile: Horizontal scrollable categories */}
            <div className="block sm:hidden">
              <div className="flex overflow-x-auto scrollbar-hide gap-2">
                {categories.map((category) => (
                  <button
                    key={category.name}
                    onClick={() => handleCategoryChange(category.name)}
                    className={`relative flex-shrink-0 px-4 py-1.5 text-sm font-medium transition-all duration-200 rounded-full whitespace-nowrap ${
                      selectedCategoryFilter === category.name
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Desktop: Clean layout */}
            <div className="hidden sm:block">
              <div className="flex flex-wrap justify-center gap-2">
                {categories.map((category) => (
                  <button
                    key={category.name}
                    onClick={() => handleCategoryChange(category.name)}
                    className={`relative px-4 py-1.5 text-sm font-medium transition-all duration-200 rounded-full ${
                      selectedCategoryFilter === category.name
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Search Body - Clean Style */}
          <div className={isHero ? "p-2 sm:p-2.5" : "p-2.5 sm:p-3"}>
            {/* Mobile: Stacked Layout */}
            <div className="block sm:hidden space-y-3">
              {/* Location Search */}
              <div className="flex flex-col">
                <div className="relative bg-white border border-gray-200 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-gray-900">
                  <input
                    type="text"
                    placeholder={error || "Search by location..."}
                    className={`w-full pl-3 pr-9 py-2 text-gray-900 placeholder-gray-400 bg-transparent focus:outline-none text-sm ${error ? 'placeholder-red-300' : ''}`}
                    value={searchInputs.location}
                    onChange={(e) => {
                      setSearchInputs(prev => ({ ...prev, location: e.target.value }));
                      if (error) setError('');
                    }}
                    onKeyPress={handleKeyPress}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {searchInputs.location && (
                      <button 
                        onClick={() => setSearchInputs(prev => ({ ...prev, location: '' }))}
                        className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <FiX className="text-gray-400 hover:text-gray-600 h-4 w-4" />
                      </button>
                    )}
                    <FiMapPin className="text-gray-400 h-4 w-4" />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleSearch}
                  disabled={loading}
                  className="flex-1 bg-black hover:bg-gray-900 text-white px-3 py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <FiSearch className="h-4 w-4" />
                      <span>{isHero ? "Find Property" : "Find Properties"}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="px-3 py-2 text-gray-700 hover:text-gray-900 transition-colors bg-white hover:bg-gray-50 border border-gray-200 rounded-md text-sm font-medium flex items-center gap-2"
                >
                  <FiFilter className="h-4 w-4" />
                  <span>Filters</span>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <FiChevronDown className="h-4 w-4" />
                  </motion.div>
                </button>
              </div>
            </div>

            {/* Desktop: Horizontal Layout */}
            <div className="hidden sm:flex gap-3 items-end">
              {/* Location Search */}
              <div className="flex-1 flex flex-col">
                <div className="relative bg-white border border-gray-200 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-gray-900">
                  <input
                    type="text"
                    placeholder={error || "Search by location..."}
                    className={`w-full pl-3 pr-10 py-2.5 text-gray-900 placeholder-gray-400 bg-transparent focus:outline-none text-sm ${error ? 'placeholder-red-300' : ''}`}
                    value={searchInputs.location}
                    onChange={(e) => {
                      setSearchInputs(prev => ({ ...prev, location: e.target.value }));
                      if (error) setError('');
                    }}
                    onKeyPress={handleKeyPress}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {searchInputs.location && (
                      <button 
                        onClick={() => setSearchInputs(prev => ({ ...prev, location: '' }))}
                        className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <FiX className="text-gray-400 hover:text-gray-600 h-4 w-4" />
                      </button>
                    )}
                    <FiMapPin className="text-gray-400 h-4 w-4" />
                  </div>
                </div>
              </div>

              {/* Search Button */}
              <button
                onClick={handleSearch}
                disabled={loading}
                className="bg-black hover:bg-gray-900 text-white px-5 py-2.5 rounded-md font-medium transition-colors flex items-center justify-center gap-2 text-sm whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed h-[40px]"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <FiSearch className="h-4 w-4" />
                    <span>{isHero ? "Find Property" : "Find Properties"}</span>
                  </>
                )}
              </button>

              {/* Advanced Filters Toggle */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-2 px-4 py-2.5 text-gray-700 hover:text-gray-900 transition-colors bg-white hover:bg-gray-50 border border-gray-200 rounded-md text-sm font-medium h-[40px]"
              >
                <FiFilter className="h-4 w-4" />
                <span>Advanced</span>
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <FiChevronDown className="h-4 w-4" />
                </motion.div>
              </button>
            </div>

            {/* Advanced Filters - Expandable Section */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="bg-gray-50 rounded-lg p-4 sm:p-6 border-t border-gray-200 mt-4 space-y-4">
                    {/* Advanced Search Inputs Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Price Range */}
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-2">Price Range</label>
                        <div className="relative dropdown-container">
                          <div className="relative bg-white border border-gray-200 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-gray-900">
                            <input
                              type="text"
                              placeholder="Select Price Range"
                              className="w-full py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer text-sm"
                              value={searchInputs.price ? priceRanges.find(p => p.value === searchInputs.price)?.label || searchInputs.price : ""}
                              readOnly
                              onClick={() => setShowPriceDropdown(!showPriceDropdown)}
                            />
                            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                          </div>
                          
                          {showPriceDropdown && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto"
                            >
                              {priceRanges.map((range) => (
                                <button 
                                  key={range.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, price: range.value }));
                                    setShowPriceDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm text-gray-700 hover:text-gray-900"
                                >
                                  {range.label}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      </div>

                      {/* Location */}
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-2">Location</label>
                        <div className="relative dropdown-container">
                          <div className="relative bg-white border border-gray-200 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-gray-900">
                            <input
                              type="text"
                              placeholder="Select Location"
                              className="w-full py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer text-sm"
                              value={searchInputs.location}
                              readOnly
                              onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                            />
                            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                          </div>
                          
                          {showLocationDropdown && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto"
                            >
                              {locationOptions.map((location) => (
                                <button
                                  key={location}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, location }));
                                    setShowLocationDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm text-gray-700 hover:text-gray-900"
                                >
                                  {location}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      </div>

                      {/* Bedrooms / Property Type */}
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-2">{selectedCategoryFilter === 'Commercial' ? 'Property Type' : 'Bedrooms'}</label>
                        <div className="relative dropdown-container">
                          <div className="relative bg-white border border-gray-200 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-gray-900">
                            <input
                              type="text"
                              placeholder={selectedCategoryFilter === 'Commercial' ? "Select Property Type" : "Select Bedrooms"}
                              className="w-full py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer text-sm"
                              value={searchInputs.rooms ? roomOptions.find(r => r.value === searchInputs.rooms)?.label || searchInputs.rooms : ""}
                              readOnly
                              onClick={() => setShowRoomsDropdown(!showRoomsDropdown)}
                            />
                            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                          </div>
                          
                          {showRoomsDropdown && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto"
                            >
                              {roomOptions.map((room) => (
                                <button
                                  key={room.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, rooms: room.value }));
                                    setShowRoomsDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm text-gray-700 hover:text-gray-900"
                                >
                                  {room.label}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      </div>

                      {/* Area with Clear Button */}
                      <div className="flex flex-col">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium text-gray-700">Area (sqft)</label>
                          <button
                            onClick={clearSearch}
                            className="flex items-center gap-1 px-2 py-1 text-gray-500 hover:text-gray-700 text-xs font-medium transition-colors hover:bg-gray-100 rounded-md"
                          >
                            <FiX className="h-3 w-3" />
                            <span className="hidden sm:inline">Clear</span>
                          </button>
                        </div>
                        <div className="relative dropdown-container">
                          <div className="relative bg-white border border-gray-200 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-gray-900">
                            <input
                              type="text"
                              placeholder="Select Area"
                              className="w-full py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer text-sm"
                              value={searchInputs.sqft ? sqftOptions.find(s => s.value === searchInputs.sqft)?.label || searchInputs.sqft : ""}
                              readOnly
                              onClick={() => setShowSqftDropdown(!showSqftDropdown)}
                            />
                            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                          </div>
                          
                          {showSqftDropdown && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto"
                            >
                              {sqftOptions.map((sqft) => (
                                <button
                                  key={sqft.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, sqft: sqft.value }));
                                    setShowSqftDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm text-gray-700 hover:text-gray-900"
                                >
                                  {sqft.label}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Compact Search Results Section */}
        <AnimatePresence>
          {resultsVisible && (filteredHomes.length > 0 || noResults || error || loading) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="mt-6"
            >
              {/* Results Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    {filteredHomes.length} {filteredHomes.length === 1 ? 'Property' : 'Properties'} Found
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">Matching your search criteria</p>
                </div>
                <button 
                  onClick={clearSearch}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors font-medium text-sm"
                >
                  <FiX size={14} />
                  Clear search
                </button>
              </div>

              {/* Loading Indicator */}
              {loading && (
                <div className="flex justify-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-gray-900"></div>
                    <p className="text-gray-600 font-medium text-sm">Searching properties...</p>
                  </div>
                </div>
              )}
              
              {error && (
                <div className="bg-red-50 border border-red-200 p-4 mb-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="h-4 w-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-red-800 font-semibold mb-0.5 text-sm">Search Error</h4>
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              )}
              
              {noResults && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="mx-auto w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                    <svg className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">No properties found</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">We couldn't find any properties matching your criteria. Try adjusting your search filters or browse our available properties.</p>
                  <button 
                    onClick={clearSearch}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    <FiX className="h-4 w-4" />
                    Clear search & try again
                  </button>
                </div>
              )}

              {/* Compact Results Grid */}
              {filteredHomes.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                  {filteredHomes.map((home, index) => (
                    <motion.div
                      key={home.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      layout
                      whileHover={{ y: -3 }}
                      className="transform transition-all duration-300"
                    >
                      <HomeCard home={home} />
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EnhancedSearchBar;
