"use client"

import React, { useState } from 'react';
import { FaDownload, FaHome, FaPlusCircle, FaTools, FaPhone, FaChevronDown, FaBars, FaTimes } from 'react-icons/fa';

const Page: React.FC = () => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const toggleDropdown = (item: string) => {
    setActiveDropdown(activeDropdown === item ? null : item);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Background Image */}
      <div className="relative w-full overflow-hidden" style={{ height: '21cm' }}>
        <img 
          src="https://mrwallpaper.com/images/hd/real-estate-housing-project-3f8n0ifp11a6squw.jpg"
          alt="Houses" 
          className="w-full h-auto object-cover transform translate-y-0"
        />

        {/* Enhanced Navbar */}
        <nav className="absolute top-0 left-0 w-full z-50 bg-opacity-90 shadow-sm">
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            {/* Logo */}
            <div className="text-3xl font-bold text-black font-serif">PLOTIFY</div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <div className="relative group">
                <a href="#" className="flex items-center text-black hover:text-white transition-colors font-medium">
                  <FaDownload className="mr-2" />
                  Download App
                  <FaChevronDown className="ml-1 text-xs" />
                </a>
                <div className="absolute hidden group-hover:block bg-white shadow-lg rounded-md mt-2 py-2 w-48">
                  <a href="#" className="block px-4 py-2 text-black hover:bg-gray-100">iOS Version</a>
                  <a href="#" className="block px-4 py-2 text-black hover:bg-gray-100">Android Version</a>
                </div>
              </div>
              
              <div className="relative group">
                <a href="#" className="flex items-center text-black hover:text-white transition-colors font-medium">
                  <FaHome className="mr-2" />
                  Properties
                  <FaChevronDown className="ml-1 text-xs" />
                </a>
                <div className="absolute hidden group-hover:block bg-white shadow-lg rounded-md mt-2 py-2 w-48">
                  <a href="#" className="block px-4 py-2 text-black-700 hover:bg-gray-100">Residential</a>
                  <a href="#" className="block px-4 py-2 text-black-700 hover:bg-gray-100">Commercial</a>
                  <a href="#" className="block px-4 py-2 text-black-700 hover:bg-gray-100">Vacation Homes</a>
                </div>
              </div>
              
              <a href="#" className="flex items-center text-black-700 hover:text-white-600 transition-colors font-medium">
                <FaPlusCircle className="mr-2" />
                Post Your Property
              </a>
              
              <div className="relative group">
                <a href="#" className="flex items-center text-black-700 hover:text-white transition-colors font-medium">
                  <FaTools className="mr-2" />
                  Services
                  <FaChevronDown className="ml-1 text-xs" />
                </a>
                <div className="absolute hidden group-hover:block bg-white shadow-lg rounded-md mt-2 py-2 w-48">
                  <a href="#" className="block px-4 py-2 text-black-700 hover:bg-gray-100">Valuation</a>
                  <a href="#" className="block px-4 py-2 text-black-700 hover:bg-gray-100">Legal Assistance</a>
                  <a href="#" className="block px-4 py-2 text-black-700 hover:bg-gray-100">Financing</a>
                </div>
              </div>
            </div>
            
            {/* Contact Button */}
            <div className="hidden md:block">
              <a href="#" className="flex items-center bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition duration-300 font-medium">
                <FaPhone className="mr-2" />
                Contact us
              </a>
            </div>
            
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-black-700 focus:outline-none"
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
          
          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden bg-white py-2 px-4 shadow-lg">
              <div className="flex flex-col space-y-3">
                <div>
                  <div 
                    className="flex items-center justify-between text-black-700 py-2 font-medium"
                    onClick={() => toggleDropdown('download')}
                  >
                    <span className="flex items-center">
                      <FaDownload className="mr-2" />
                      Download App
                    </span>
                    <FaChevronDown className={`transition-transform ${activeDropdown === 'download' ? 'transform rotate-180' : ''}`} />
                  </div>
                  {activeDropdown === 'download' && (
                    <div className="pl-8 py-2 space-y-2">
                      <a href="#" className="block text-black-600">iOS Version</a>
                      <a href="#" className="block text-black-600">Android Version</a>
                    </div>
                  )}
                </div>
                
                <div>
                  <div 
                    className="flex items-center justify-between text-black-700 py-2 font-medium"
                    onClick={() => toggleDropdown('properties')}
                  >
                    <span className="flex items-center">
                      <FaHome className="mr-2" />
                      Properties
                    </span>
                    <FaChevronDown className={`transition-transform ${activeDropdown === 'properties' ? 'transform rotate-180' : ''}`} />
                  </div>
                  {activeDropdown === 'properties' && (
                    <div className="pl-8 py-2 space-y-2">
                      <a href="#" className="block text-black-600">Residential</a>
                      <a href="#" className="block text-black-600">Commercial</a>
                      <a href="#" className="block text-black-600">Vacation Homes</a>
                    </div>
                  )}
                </div>
                
                <a href="#" className="flex items-center text-black-700 hover:text-white py-2 font-medium">
                  <FaPlusCircle className="mr-2 hover:text-white " />
                  Post Your Property
                </a>
                
                <div>
                  <div 
                    className="flex items-center justify-between text-black-700 py-2 font-medium"
                    onClick={() => toggleDropdown('services')}
                  >
                    <span className="flex items-center">
                      <FaTools className="mr-2" />
                      Services
                    </span>
                    <FaChevronDown className={`transition-transform ${activeDropdown === 'services' ? 'transform rotate-180' : ''}`} />
                  </div>
                  {activeDropdown === 'services' && (
                    <div className="pl-8 py-2 space-y-2">
                      <a href="#" className="block text-black-600">Valuation</a>
                      <a href="#" className="block text-black-600">Legal Assistance</a>
                      <a href="#" className="block text-black-600">Financing</a>
                    </div>
                  )}
                </div>
                
                <a href="#" className="flex items-center justify-center bg-black text-white px-6 py-2 rounded-full hover:bg-blue-700 transition duration-300 font-medium my-2">
                  <FaPhone className="mr-2" />
                  Contact us
                </a>
              </div>
            </div>
          )}
        </nav>
        {/* Text Content */}
      </div>
    </div>
  );
}

export default Page;