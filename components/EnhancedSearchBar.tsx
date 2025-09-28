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
}

const EnhancedSearchBar: React.FC<EnhancedSearchBarProps> = ({ selectedCategory }) => {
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
    <div className="w-full flex justify-center pb-6">
      <div className="w-full max-w-6xl mx-4">
        {/* Compact Search Container */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden"
        >
          {/* Mobile-Optimized Category Tabs */}
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-2 sm:px-4 py-2 sm:py-2">
            {/* Mobile: Horizontal scrollable categories */}
            <div className="block sm:hidden">
              <div className="flex overflow-x-auto scrollbar-hide gap-1.5 pb-0.5">
                {categories.map((category) => (
                  <motion.button
                    key={category.name}
                    onClick={() => handleCategoryChange(category.name)}
                    whileTap={{ scale: 0.95 }}
                    className={`relative flex-shrink-0 px-3 py-1.5 text-white font-medium text-xs transition-all duration-300 rounded-full whitespace-nowrap ${
                      selectedCategoryFilter === category.name
                        ? 'bg-white/25 shadow-lg backdrop-blur-sm border border-white/30'
                        : 'bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    {category.name}
                    {selectedCategoryFilter === category.name && (
                      <motion.div
                        layoutId="activeCategory"
                        className="absolute inset-0 bg-white/25 rounded-full"
                        initial={false}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
            
            {/* Desktop: Grid layout */}
            <div className="hidden sm:block">
              <div className="flex flex-wrap justify-center gap-1.5 lg:gap-5">
                {categories.map((category) => (
                  <motion.button
                    key={category.name}
                    onClick={() => handleCategoryChange(category.name)}
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    className={`relative px-3 py-1.5 text-white font-medium text-xs transition-all duration-300 rounded-full ${
                      selectedCategoryFilter === category.name
                        ? 'bg-white/25 shadow-lg backdrop-blur-sm border border-white/30'
                        : 'hover:bg-white/15 hover:shadow-md'
                    }`}
                  >
                    {category.name}
                    {selectedCategoryFilter === category.name && (
                      <motion.div
                        layoutId="activeCategory"
                        className="absolute inset-0 bg-white/25 rounded-full"
                        initial={false}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Search Body */}
          <div className="p-2 sm:p-4">
            {/* Mobile: Stacked Layout */}
            <div className="block sm:hidden space-y-2">
              {/* Location Search - Full Width */}
              <div className="relative group">
                <div className="relative bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-lg overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300">
                  <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
                  <input
                    type="text"
                    placeholder={error || "Search by location..."}
                    className={`w-full pl-9 pr-9 py-2.5 text-gray-700 placeholder-gray-500 bg-transparent focus:outline-none transition-all text-xs font-medium ${error ? 'placeholder-red-300' : ''}`}
                    value={searchInputs.location}
                    onChange={(e) => {
                      setSearchInputs(prev => ({ ...prev, location: e.target.value }));
                      if (error) setError('');
                    }}
                    onKeyPress={handleKeyPress}
                  />
                  {searchInputs.location && (
                    <motion.button 
                      onClick={() => setSearchInputs(prev => ({ ...prev, location: '' }))}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-100/80 transition-colors"
                    >
                      <FiX className="text-gray-400 hover:text-gray-600 h-3 w-3" />
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex gap-2">
                {/* Search Button */}
                <motion.button
                  onClick={handleSearch}
                  disabled={loading}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-4 py-2.5 rounded-lg font-medium transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-1.5 text-xs disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <FiSearch className="h-3.5 w-3.5" />
                      <span>Search</span>
                    </>
                  )}
                </motion.button>

                {/* Advanced Filters Toggle */}
                <motion.button
                  onClick={() => setIsExpanded(!isExpanded)}
                  whileTap={{ scale: 0.95 }}
                  className="px-3 py-2.5 text-gray-600 hover:text-indigo-600 transition-all duration-300 bg-gray-50/80 hover:bg-indigo-50/80 backdrop-blur-sm border border-gray-200/50 hover:border-indigo-200/50 rounded-lg shadow-sm hover:shadow-md text-xs font-medium flex items-center gap-1.5"
                >
                  <FiFilter className="h-3.5 w-3.5" />
                  <span>Filters</span>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <FiChevronDown className="h-3.5 w-3.5" />
                  </motion.div>
                </motion.button>
              </div>
            </div>

            {/* Desktop: Horizontal Layout */}
            <div className="hidden sm:block">
              <div className="flex gap-3 items-center mb-4">
                {/* Location Search */}
                <div className="flex-1 relative group">
                  <div className="relative bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300">
                    <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      placeholder={error || "Search by location..."}
                      className={`w-full pl-10 pr-10 py-3 text-gray-700 placeholder-gray-500 bg-transparent focus:outline-none transition-all text-sm font-medium ${error ? 'placeholder-red-300' : ''}`}
                      value={searchInputs.location}
                      onChange={(e) => {
                        setSearchInputs(prev => ({ ...prev, location: e.target.value }));
                        if (error) setError('');
                      }}
                      onKeyPress={handleKeyPress}
                    />
                    {searchInputs.location && (
                      <motion.button 
                        onClick={() => setSearchInputs(prev => ({ ...prev, location: '' }))}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-100/80 transition-colors"
                      >
                        <FiX className="text-gray-400 hover:text-gray-600 h-3 w-3" />
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Search Button */}
                <motion.button
                  onClick={handleSearch}
                  disabled={loading}
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <FiSearch className="h-4 w-4" />
                      <span>Search</span>
                    </>
                  )}
                </motion.button>

                {/* Advanced Filters Toggle */}
                <motion.button
                  onClick={() => setIsExpanded(!isExpanded)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-4 py-3 text-gray-600 hover:text-indigo-600 transition-all duration-300 bg-gray-50/80 hover:bg-indigo-50/80 backdrop-blur-sm border border-gray-200/50 hover:border-indigo-200/50 rounded-xl shadow-sm hover:shadow-md text-sm font-medium"
                >
                  <FiFilter className="h-4 w-4" />
                  <span>Advanced</span>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <FiChevronDown className="h-4 w-4" />
                  </motion.div>
                </motion.button>
              </div>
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
                  <div className="bg-gradient-to-br from-gray-50/50 to-indigo-50/30 backdrop-blur-sm rounded-lg sm:rounded-xl p-2 sm:p-6 border border-gray-200/30">
                    {/* Advanced Search Inputs Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-4 mb-3 sm:mb-6">
                      {/* Price Range */}
                      <div className="flex flex-col group">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-2 flex items-center gap-1 sm:gap-2">
                          <FiDollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
                          Price Range
                        </label>
                        <div className="relative dropdown-container">
                          <div className="relative bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-lg overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300">
                            <input
                              type="text"
                              placeholder="Select Price Range"
                              className="w-full py-1.5 sm:py-3 px-2 sm:px-4 pr-6 sm:pr-10 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer text-xs sm:text-sm font-medium"
                              value={searchInputs.price ? priceRanges.find(p => p.value === searchInputs.price)?.label || searchInputs.price : ""}
                              readOnly
                              onClick={() => setShowPriceDropdown(!showPriceDropdown)}
                            />
                            <FiChevronDown className="absolute right-1.5 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-colors group-hover:text-green-500 h-3 w-3 sm:h-4 sm:w-4" />
                          </div>
                          
                          {showPriceDropdown && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto"
                            >
                              {priceRanges.map((range) => (
                                <button 
                                  key={range.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, price: range.value }));
                                    setShowPriceDropdown(false);
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-green-50/80 transition-colors first:rounded-t-lg last:rounded-b-lg text-xs font-medium text-gray-700 hover:text-green-600"
                                >
                                  {range.label}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      </div>

                      {/* Location */}
                      <div className="flex flex-col group">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-2 flex items-center gap-1 sm:gap-2">
                          <FiMapPin className="h-3 w-3 sm:h-4 sm:w-4 text-blue-500" />
                          Location
                        </label>
                        <div className="relative dropdown-container">
                          <div className="relative bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-lg overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300">
                            <input
                              type="text"
                              placeholder="Select Location"
                              className="w-full py-1.5 sm:py-3 px-2 sm:px-4 pr-6 sm:pr-10 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer text-xs sm:text-sm font-medium"
                              value={searchInputs.location}
                              readOnly
                              onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                            />
                            <FiChevronDown className="absolute right-1.5 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-colors group-hover:text-blue-500 h-3 w-3 sm:h-4 sm:w-4" />
                          </div>
                          
                          {showLocationDropdown && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto"
                            >
                              {locationOptions.map((location) => (
                                <button
                                  key={location}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, location }));
                                    setShowLocationDropdown(false);
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-blue-50/80 transition-colors first:rounded-t-lg last:rounded-b-lg text-xs font-medium text-gray-700 hover:text-blue-600"
                                >
                                  {location}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      </div>

                      {/* Bedrooms / Property Type */}
                      <div className="flex flex-col group">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-2 flex items-center gap-1 sm:gap-2">
                          <FiGrid className="h-3 w-3 sm:h-4 sm:w-4 text-purple-500" />
                          {selectedCategoryFilter === 'Commercial' ? 'Property Type' : 'Bedrooms'}
                        </label>
                        <div className="relative dropdown-container">
                          <div className="relative bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-lg overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300">
                            <input
                              type="text"
                              placeholder={selectedCategoryFilter === 'Commercial' ? "Select Property Type" : "Select Bedrooms"}
                              className="w-full py-1.5 sm:py-3 px-2 sm:px-4 pr-6 sm:pr-10 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer text-xs sm:text-sm font-medium"
                              value={searchInputs.rooms ? roomOptions.find(r => r.value === searchInputs.rooms)?.label || searchInputs.rooms : ""}
                              readOnly
                              onClick={() => setShowRoomsDropdown(!showRoomsDropdown)}
                            />
                            <FiChevronDown className="absolute right-1.5 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-colors group-hover:text-purple-500 h-3 w-3 sm:h-4 sm:w-4" />
                          </div>
                          
                          {showRoomsDropdown && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto"
                            >
                              {roomOptions.map((room) => (
                                <button
                                  key={room.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, rooms: room.value }));
                                    setShowRoomsDropdown(false);
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-purple-50/80 transition-colors first:rounded-t-lg last:rounded-b-lg text-xs font-medium text-gray-700 hover:text-purple-600"
                                >
                                  {room.label}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      </div>

                      {/* Area with Clear Button */}
                      <div className="flex flex-col group">
                        <div className="flex items-center justify-between mb-1 sm:mb-2">
                          <label className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-1 sm:gap-2">
                            <FiGrid className="h-3 w-3 sm:h-4 sm:w-4 text-orange-500" />
                            Area (sqft)
                          </label>
                          <motion.button
                            onClick={clearSearch}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-1 px-2 py-1 text-gray-500 hover:text-gray-700 text-xs font-medium transition-all duration-300 hover:bg-gray-100/50 rounded-md"
                          >
                            <FiX className="h-3 w-3" />
                            <span className="hidden sm:inline">Clear</span>
                          </motion.button>
                        </div>
                        <div className="relative dropdown-container">
                          <div className="relative bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-lg overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300">
                            <input
                              type="text"
                              placeholder="Select Area"
                              className="w-full py-1.5 sm:py-3 px-2 sm:px-4 pr-6 sm:pr-10 text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent cursor-pointer text-xs sm:text-sm font-medium"
                              value={searchInputs.sqft ? sqftOptions.find(s => s.value === searchInputs.sqft)?.label || searchInputs.sqft : ""}
                              readOnly
                              onClick={() => setShowSqftDropdown(!showSqftDropdown)}
                            />
                            <FiChevronDown className="absolute right-1.5 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-colors group-hover:text-orange-500 h-3 w-3 sm:h-4 sm:w-4" />
                          </div>
                          
                          {showSqftDropdown && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto"
                            >
                              {sqftOptions.map((sqft) => (
                                <button
                                  key={sqft.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, sqft: sqft.value }));
                                    setShowSqftDropdown(false);
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-orange-50/80 transition-colors first:rounded-t-lg last:rounded-b-lg text-xs font-medium text-gray-700 hover:text-orange-600"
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
              {/* Compact Results Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 backdrop-blur-sm rounded-lg p-2 border border-indigo-200/30">
                  <h3 className="text-sm sm:text-xl font-bold text-gray-900">
                    {filteredHomes.length} {filteredHomes.length === 1 ? 'Property' : 'Properties'} Found
                  </h3>
                  <p className="text-xs text-gray-600 mt-0.5">Matching your search criteria</p>
                </div>
                <motion.button 
                  onClick={clearSearch}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-gray-600 hover:text-gray-800 bg-white/80 hover:bg-white backdrop-blur-sm border border-gray-200/50 hover:border-gray-300/50 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 font-medium text-xs"
                >
                  <FiX size={12} />
                  Clear search
                </motion.button>
              </div>

              {/* Compact Loading Indicator */}
              {loading && (
                <div className="flex justify-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative">
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-200"></div>
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-transparent border-t-indigo-600 absolute top-0 left-0"></div>
                    </div>
                    <p className="text-gray-600 font-medium text-xs">Searching properties...</p>
                  </div>
                </div>
              )}
              
              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50/80 backdrop-blur-sm border border-red-200/50 p-3 mb-4 rounded-lg shadow-lg"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                        <svg className="h-4 w-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-red-800 font-semibold mb-0.5 text-xs">Search Error</h4>
                      <p className="text-xs text-red-700">{error}</p>
                    </div>
                  </div>
                </motion.div>
              )}
              
              {noResults && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-8 bg-gradient-to-br from-gray-50/80 to-indigo-50/30 backdrop-blur-sm rounded-lg border border-gray-200/30"
                >
                  <div className="mx-auto w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-3">
                    <svg className="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">No properties found</h3>
                  <p className="text-gray-600 mb-4 max-w-md mx-auto text-xs">We couldn't find any properties matching your criteria. Try adjusting your search filters or browse our available properties.</p>
                  <motion.button 
                    onClick={clearSearch}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <FiX className="h-3 w-3" />
                    Clear search & try again
                  </motion.button>
                </motion.div>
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
