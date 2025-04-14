"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { FiChevronDown, FiSearch, FiX, FiFilter } from 'react-icons/fi';
import HomeCard from './common/HomeCard';
import { motion, AnimatePresence } from "framer-motion";

interface FullSearchBarProps {
  handleClick: (category: string) => void;
  selectedCategory?: string;
}

const FullSearchBar: React.FC<FullSearchBarProps> = ({ handleClick, selectedCategory }) => {
  const [category, setCategory] = useState<string>(selectedCategory || "");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filteredHomes, setFilteredHomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [noResults, setNoResults] = useState(false);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const router = useRouter();
  const supabase = createClientComponentClient();

  const handleSearch = async () => {
    setLoading(true);
    setError('');
    setNoResults(false);
    setResultsVisible(false);

    try {
      const { data, error } = await supabase
        .from('homes')
        .select('*')
        .ilike('title', `%${searchQuery}%`);

      if (error) throw error;

      if (data.length === 0) {
        setNoResults(true);
      } else {
        setFilteredHomes(data);
      }
      setResultsVisible(true);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setFilteredHomes([]);
    setResultsVisible(false);
  };

  return (
    <div className="flex flex-col items-center w-full px-4 md:px-8">
      {/* Main Search Container */}
      <div className="w-full max-w-7xl">
        {/* Compact Search Bar */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className={`bg-white rounded-xl p-4 shadow-md ${isFocused ? 'ring-2 ring-blue-500' : ''}`}
        >
          <div className="flex items-center gap-2">
            {/* Location Search - Primary Field */}
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by location, property, or keyword"
                className="w-full border-0 py-3 pl-10 pr-4 text-gray-900 placeholder-gray-400 focus:ring-0 focus:outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              {searchQuery && (
                <button 
                  onClick={clearSearch}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <FiX size={18} />
                </button>
              )}
            </div>

            {/* Search Button */}
            <motion.button
              onClick={handleSearch}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <FiSearch className="text-lg" />
              <span className="font-medium hidden sm:inline">Search</span>
            </motion.button>

            {/* Filters Toggle */}
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <FiFilter className="text-gray-600" />
              <span className="hidden sm:inline text-gray-700">Filters</span>
            </button>
          </div>

          {/* Advanced Filters - Collapsible */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-4 pt-4 border-t border-gray-100"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Building Type */}
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Property Type</label>
                    <div className="relative">
                      <select
                        className="w-full border border-gray-300 rounded-lg py-2 px-4 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                        value={category}
                        onChange={(e) => { setCategory(e.target.value); handleClick(e.target.value); }}
                      >
                        <option value="">All Types</option>
                        <option value="Apartments">Apartment</option>
                        <option value="Houses">House</option>
                        <option value="Commercial">Commercial</option>
                        <option value="Lands">Land</option>
                        <option value="Under-Construction">Under Construction</option>
                      </select>
                      <FiChevronDown className="absolute right-3 top-3 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  {/* Category */}
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Category</label>
                    <div className="relative">
                      <select
                        className="w-full border border-gray-300 rounded-lg py-2 px-4 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                        onChange={(e) => handleClick(e.target.value)}
                      >
                        <option value="Buy">Buy</option>
                        <option value="Rent">Rent</option>
                        <option value="Trending">Trending</option>
                      </select>
                      <FiChevronDown className="absolute right-3 top-3 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  {/* Price Range */}
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Price Range</label>
                    <div className="relative">
                      <select
                        className="w-full border border-gray-300 rounded-lg py-2 px-4 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                      >
                        <option value="">Any Price</option>
                        <option value="0-100000">$0 - $100K</option>
                        <option value="100000-500000">$100K - $500K</option>
                        <option value="500000-1000000">$500K - $1M</option>
                        <option value="1000000+">$1M+</option>
                      </select>
                      <FiChevronDown className="absolute right-3 top-3 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  {/* Bedrooms */}
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                    <div className="relative">
                      <select
                        className="w-full border border-gray-300 rounded-lg py-2 px-4 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                      >
                        <option value="">Any</option>
                        <option value="1">1+</option>
                        <option value="2">2+</option>
                        <option value="3">3+</option>
                        <option value="4">4+</option>
                        <option value="5">5+</option>
                      </select>
                      <FiChevronDown className="absolute right-3 top-3 text-gray-500 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Search Results Section */}
        <AnimatePresence>
          {resultsVisible && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="mt-6"
            >
              {/* Results Header */}
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {filteredHomes.length} {filteredHomes.length === 1 ? 'Result' : 'Results'} Found
                </h3>
                <button 
                  onClick={clearSearch}
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
                >
                  <FiX size={16} />
                  Clear search
                </button>
              </div>

              {/* Status Indicators */}
              {loading && (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
                </div>
              )}
              
              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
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
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="mt-2 text-lg font-medium text-gray-900">No properties found</h3>
                  <p className="mt-1 text-gray-500">Try adjusting your search criteria or broaden your filters</p>
                  <button 
                    onClick={clearSearch}
                    className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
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

export default FullSearchBar;