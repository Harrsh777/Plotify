"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { FiChevronDown, FiSearch, FiX, FiFilter, FiMapPin, FiHome, FiDollarSign, FiGrid, FiChevronUp } from 'react-icons/fi';
import HomeCard from './common/HomeCard';
import { motion, AnimatePresence } from "framer-motion";
import { getCurrentUser } from '@/lib/auth';
import { categories } from '@/config/categories';

interface EnhancedSearchBarProps {
  selectedCategory?: string;
}

const EnhancedSearchBar: React.FC<EnhancedSearchBarProps> = ({ selectedCategory }) => {

  const [searchInputs, setSearchInputs] = useState({
    lookingFor: "",
    price: "",
    location: "",
    rooms: "",
    sqft: ""
  });
  const [selectedFilters, setSelectedFilters] = useState<string[]>([categories?.[0]?.name || "Buy"]);
  const [filteredHomes, setFilteredHomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [noResults, setNoResults] = useState(false);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showRoomsDropdown, setShowRoomsDropdown] = useState(false);
  const [showLookingForDropdown, setShowLookingForDropdown] = useState(false);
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

  // Set mounted state
  useEffect(() => {
    setMounted(true);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    if (!mounted) return;
    
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setShowPriceDropdown(false);
        setShowLocationDropdown(false);
        setShowRoomsDropdown(false);
        setShowLookingForDropdown(false);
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
      console.log('Selected filters:', selectedFilters);

      let query = supabase.from('homes').select('*');

      // If no search criteria provided, show all properties (or filtered by category)
      const hasSearchCriteria = searchInputs.location || searchInputs.lookingFor || searchInputs.price || searchInputs.rooms || searchInputs.sqft;
      
      if (!hasSearchCriteria && selectedFilters.length === 0) {
        console.log('No search criteria, showing all properties');
        // Just get all properties
      } else if (!hasSearchCriteria && selectedFilters.length > 0) {
        console.log('Only category filter applied');
        // Only filter by category
      }

      // First, filter by selected categories if any
      if (selectedFilters.length > 0) {
        console.log('Filtering by categories:', selectedFilters);
        query = query.overlaps('categories', selectedFilters);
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

      // Search by property type in title
      if (searchInputs.lookingFor && searchInputs.lookingFor.trim()) {
        const lookingFor = searchInputs.lookingFor.trim();
        console.log('Searching property type:', lookingFor);
        searchConditions.push(`title.ilike.%${lookingFor}%`);
        searchConditions.push(`description.ilike.%${lookingFor}%`);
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

      // Search by bedrooms in title
      if (searchInputs.rooms && searchInputs.rooms.trim()) {
        const roomCount = searchInputs.rooms.match(/\d+/)?.[0];
        if (roomCount) {
          console.log('Searching bedrooms:', roomCount);
          searchConditions.push(`title.ilike.%${roomCount} BHK%`);
          searchConditions.push(`title.ilike.%${roomCount} Bed%`);
          searchConditions.push(`title.ilike.%${roomCount}BR%`);
          searchConditions.push(`title.ilike.%${roomCount} bedroom%`);
        }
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
      } else if (hasSearchCriteria) {
        // If user provided search criteria but no conditions were built, show error
        setError("Please provide valid search criteria.");
        setLoading(false);
        return;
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
      lookingFor: "",
      price: "",
      location: "",
      rooms: "",
      sqft: ""
    });
    setSelectedFilters([categories[0]?.name || "Buy"]);
    setFilteredHomes([]);
    setResultsVisible(false);
    setError('');
    setShowPriceDropdown(false);
    setShowLocationDropdown(false);
    setShowRoomsDropdown(false);
    setShowLookingForDropdown(false);
    setShowSqftDropdown(false);
  };

  const toggleFilter = (filter: string) => {
    if (!mounted) return; // Don't execute if component isn't mounted
    
    try {
      setSelectedFilters(prev => {
        if (!prev || !Array.isArray(prev)) {
          return [filter];
        }
        if (prev.includes(filter)) {
          return prev.filter(f => f !== filter);
        } else {
          return [...prev, filter];
        }
      });
    } catch (error) {
      console.error('Error toggling filter:', error);
      setSelectedFilters([filter]);
    }
  };

  const filterOptions = categories?.map(cat => cat.name) || [];
  
  // Dropdown options
  const priceRanges = [
    { label: "₹25L - ₹45L", value: "2500000-4500000" },
    { label: "₹45L - ₹65L", value: "4500000-6500000" },
    { label: "₹65L - ₹85L", value: "6500000-8500000" },
    { label: "₹85L - ₹1.05Cr", value: "8500000-10500000" },
    { label: "₹1.05Cr - ₹1.25Cr", value: "10500000-12500000" },
    { label: "₹1.25Cr - ₹1.45Cr", value: "12500000-14500000" },
    { label: "₹1.45Cr - ₹1.65Cr", value: "14500000-16500000" },
    { label: "₹1.65Cr+", value: "16500000+" }
  ];

  const roomOptions = [
    { label: "1 Bedroom", value: "1" },
    { label: "2 Bedrooms", value: "2" },
    { label: "3 Bedrooms", value: "3" },
    { label: "4 Bedrooms", value: "4" },
    { label: "5+ Bedrooms", value: "5" }
  ];

  const sqftOptions = [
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
    <div className="w-full flex justify-center pb-8">
      <div className="w-full max-w-6xl mx-4">
        {/* Main Search Container - Purple Header + White Body */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Purple Header with Categories */}
          <div className="bg-gradient-to-r from-purple-800 to-purple-900 px-6 py-4">
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 lg:gap-8">
              {filterOptions.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedFilters([category]);
                  }}
                  className={`text-white font-semibold text-sm sm:text-base lg:text-lg transition-all duration-200 hover:scale-105 ${
                    selectedFilters.includes(category)
                      ? 'border-b-2 border-white pb-1'
                      : 'hover:opacity-80'
                  }`}
                >
                  {category.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* White Body with Search Inputs */}
          <div className="p-6">
            {/* Quick Search Bar */}
            <div className="flex flex-col sm:flex-row gap-4 items-center mb-6">
              <div className="flex-1 relative w-full">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder={error || "Search by location, property type, or price..."}
                  className={`w-full pl-12 pr-12 py-4 text-gray-700 placeholder-gray-500 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm sm:text-base ${error ? 'border-red-300 placeholder-red-300' : ''}`}
                  value={searchInputs.location}
                  onChange={(e) => {
                    setSearchInputs(prev => ({ ...prev, location: e.target.value }));
                    if (error) setError('');
                  }}
                  onKeyPress={handleKeyPress}
                />
                {searchInputs.location && (
                  <button 
                    onClick={() => setSearchInputs(prev => ({ ...prev, location: '' }))}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <FiX className="text-gray-400 hover:text-gray-600 h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                onClick={handleSearch}
                disabled={loading}
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2 text-sm sm:text-base whitespace-nowrap disabled:opacity-70"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <FiSearch className="h-4 w-4" />
                    Search
                  </>
                )}
              </button>
            </div>

            {/* Expand/Collapse Button */}
            <div className="flex justify-center mb-4">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg"
              >
                <span className="text-sm font-medium">
                  {isExpanded ? 'Collapse' : 'Expand'} Advanced Search
                </span>
                {isExpanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
              </button>
            </div>

            {/* Advanced Search - Collapsible */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="border-t pt-6">
                    {/* Search Inputs Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
                      {/* Looking For */}
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-2">Property Type</label>
                        <div className="relative dropdown-container">
                          <input
                            type="text"
                            placeholder="Select Property Type"
                            className="w-full border border-gray-300 rounded-lg py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all cursor-pointer text-sm"
                            value={searchInputs.lookingFor}
                            readOnly
                            onClick={() => setShowLookingForDropdown(!showLookingForDropdown)}
                          />
                          <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                          
                          {showLookingForDropdown && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
                              {categories.map((category) => (
                                <button 
                                  key={category.name}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, lookingFor: category.name }));
                                    setShowLookingForDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm"
                                >
                                  {category.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Price */}
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-2">Price Range</label>
                        <div className="relative dropdown-container">
                          <input
                            type="text"
                            placeholder="Select Price Range"
                            className="w-full border border-gray-300 rounded-lg py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all cursor-pointer text-sm"
                            value={searchInputs.price ? priceRanges.find(p => p.value === searchInputs.price)?.label || searchInputs.price : ""}
                            readOnly
                            onClick={() => setShowPriceDropdown(!showPriceDropdown)}
                          />
                          <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                          
                          {showPriceDropdown && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
                              {priceRanges.map((range) => (
                                <button 
                                  key={range.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, price: range.value }));
                                    setShowPriceDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm"
                                >
                                  {range.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Location */}
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-2">Location</label>
                        <div className="relative dropdown-container">
                          <input
                            type="text"
                            placeholder="Select Location"
                            className="w-full border border-gray-300 rounded-lg py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all cursor-pointer text-sm"
                            value={searchInputs.location}
                            readOnly
                            onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                          />
                          <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                          
                          {showLocationDropdown && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
                              {locationOptions.map((location) => (
                                <button
                                  key={location}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, location }));
                                    setShowLocationDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm"
                                >
                                  {location}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bedrooms */}
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
                        <div className="relative dropdown-container">
                          <input
                            type="text"
                            placeholder="Select Bedrooms"
                            className="w-full border border-gray-300 rounded-lg py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all cursor-pointer text-sm"
                            value={searchInputs.rooms ? roomOptions.find(r => r.value === searchInputs.rooms)?.label || searchInputs.rooms : ""}
                            readOnly
                            onClick={() => setShowRoomsDropdown(!showRoomsDropdown)}
                          />
                          <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                          
                          {showRoomsDropdown && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
                              {roomOptions.map((room) => (
                                <button
                                  key={room.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, rooms: room.value }));
                                    setShowRoomsDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm"
                                >
                                  {room.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Area */}
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-2">Area (sqft)</label>
                        <div className="relative dropdown-container">
                          <input
                            type="text"
                            placeholder="Select Area"
                            className="w-full border border-gray-300 rounded-lg py-3 px-4 pr-10 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all cursor-pointer text-sm"
                            value={searchInputs.sqft ? sqftOptions.find(s => s.value === searchInputs.sqft)?.label || searchInputs.sqft : ""}
                            readOnly
                            onClick={() => setShowSqftDropdown(!showSqftDropdown)}
                          />
                          <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                          
                          {showSqftDropdown && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
                              {sqftOptions.map((sqft) => (
                                <button
                                  key={sqft.value}
                                  onClick={() => {
                                    setSearchInputs(prev => ({ ...prev, sqft: sqft.value }));
                                    setShowSqftDropdown(false);
                                  }}
                                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg text-sm"
                                >
                                  {sqft.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div className="flex flex-wrap gap-2">
                        {filterOptions.map((filter) => (
                          <motion.button
                            key={filter}
                            onClick={() => toggleFilter(filter)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                              selectedFilters.includes(filter)
                                ? 'bg-purple-600 text-white shadow-lg'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {filter}
                          </motion.button>
                        ))}
                      </div>

                      <div className="flex gap-3">
                        <motion.button
                          onClick={handleSearch}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="bg-black text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-all duration-200 shadow-lg hover:shadow-xl"
                        >
                          Search Properties
                        </motion.button>
                        
                        <motion.button
                          onClick={async () => {
                            setLoading(true);
                            try {
                              const { data, error } = await supabase.from('homes').select('*').limit(10);
                              if (error) throw error;
                              setFilteredHomes(data || []);
                              setResultsVisible(true);
                              setNoResults(data?.length === 0);
                            } catch (err) {
                              setError('Failed to load properties');
                            } finally {
                              setLoading(false);
                            }
                          }}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                        >
                          Show All
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Search Results Section */}
        <AnimatePresence>
          {resultsVisible && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="mt-8"
            >
              {/* Results Header */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  {filteredHomes.length} {filteredHomes.length === 1 ? 'Result' : 'Results'} Found
                </h3>
                <button 
                  onClick={clearSearch}
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors"
                >
                  <FiX size={16} />
                  Clear search
                </button>
              </div>

              {/* Status Indicators */}
              {loading && (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
                </div>
              )}
              
              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-lg">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              )}
              
              {noResults && (
                <div className="text-center py-12 bg-gray-50 rounded-xl">
                  <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="mt-4 text-xl font-medium text-gray-900">No properties found</h3>
                  <p className="mt-2 text-gray-500">Try adjusting your search criteria or broaden your filters</p>
                  <button 
                    onClick={clearSearch}
                    className="mt-6 inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-xl shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none transition-colors"
                  >
                    Clear search
                  </button>
                </div>
              )}

              {/* Results Grid */}
              {filteredHomes.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredHomes.map((home) => (
                    <motion.div
                      key={home.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      layout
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
