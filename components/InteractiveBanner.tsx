"use client"

import Link from 'next/link';
import React, { useState } from 'react';
import { FaDownload, FaHome, FaPlusCircle, FaTools, FaPhone, FaChevronDown, FaBars, FaTimes, FaHeadset } from 'react-icons/fa';
import { Building2 } from 'lucide-react'; // Changed from RiBuilding2Line to Building2 for modern icon
import LoginModal from './auth/LoginModal'; // Assuming LoginModal is in the same directory structure

const Page: React.FC = () => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isContactHovered, setContactHovered] = useState(false);

  const toggleDropdown = (item: string) => {
    setActiveDropdown(activeDropdown === item ? null : item);
  };

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    window.location.href = path;
  };

  return (
    // Added font-inter to the root div for consistent typography
<div className="min-h-screen bg-transparent font-inter">
      {/* Background Image - Fixed overflow */}
      <div className="relative w-full h-[50vh] md:h-[22.5cm] overflow-hidden">
        <img
          src="https://mrwallpaper.com/images/hd/real-estate-housing-project-3f8n0ifp11a6squw.jpg"
          alt="Houses"
          className="w-full h-full object-cover object-center md:object-top transform md:-translate-y-0"
          style={{
            maxWidth: '100%',
            height: 'auto',
            objectPosition: 'center top'
          }}
        />

        {/* Enhanced Navbar */}
        <nav className="fixed top-0 left-0 w-full z-50 bg-transparent bg-opacity-90 shadow-sm md:bg-opacity-90 md:absolute">
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            {/* Logo - Integrated the enhanced Plotify logo */}
            <div className="flex items-center">
              {/* Icon with a subtle gradient and rounded background */}
              <div className="
                p-2 mr-2 // Adjusted padding and margin for navbar fit
                rounded-full bg-gradient-to-br from-blue-500 to-indigo-600
                shadow-md flex-shrink-0
                transform transition-transform duration-300 hover:rotate-6
              ">
                <Building2 className="text-white text-2xl md:text-3xl" /> {/* Adjusted icon size for navbar */}
              </div>

              {/* Text logo with improved typography */}
              <div className="
                text-2xl md:text-3xl // Adjusted text size for navbar
                font-extrabold text-gray-900
                tracking-tight leading-none
                font-serif
                transform transition-colors duration-300 hover:text-blue-700
              ">
                THE PLOTIFY
              </div>
            </div>

            {/* Desktop Navigation - hidden on mobile */}
            <div className="hidden md:flex items-center space-x-8">
              <div className="relative group">
                <a href="#" className="flex items-center text-black hover:text-blue-600 transition-colors duration-300 font-medium">
                  <FaDownload className="mr-2" />
                  Download App
                  <FaChevronDown className="ml-1 text-xs transition-transform duration-200 group-hover:rotate-180" />
                </a>
                <div className="absolute hidden group-hover:block bg-white shadow-lg rounded-md mt-2 py-2 w-48 transition-all duration-300 origin-top transform scale-y-0 group-hover:scale-y-100">
                  <a href="#ios" onClick={(e) => handleLinkClick(e, '#ios')} className="block px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">iOS Version</a>
                  <a href="#android" onClick={(e) => handleLinkClick(e, '#android')} className="block px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">Android Version</a>
                </div>
              </div>

              <a href="addhome" className="flex items-center text-black hover:text-blue-600 transition-colors duration-300 font-medium">
                <FaPlusCircle className="mr-2" />
                Post Your Property
              </a>

              <div className="relative group">
                <a href="#" className="flex items-center text-black hover:text-blue-600 transition-colors duration-300 font-medium">
                  <FaTools className="mr-2" />
                  Services
                  <FaChevronDown className="ml-1 text-xs transition-transform duration-200 group-hover:rotate-180" />
                </a>
                <div className="absolute hidden group-hover:block bg-white shadow-lg rounded-md mt-2 py-2 w-48 transition-all duration-300 origin-top transform scale-y-0 group-hover:scale-y-100">
                  <a href="#valuation" onClick={(e) => handleLinkClick(e, '#valuation')} className="block px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">Valuation</a>
                  <a href="#legal" onClick={(e) => handleLinkClick(e, '#legal')} className="block px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">Legal Assistance</a>
                  <a href="#financing" onClick={(e) => handleLinkClick(e, '#financing')} className="block px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">Financing</a>
                </div>
              </div>

              <Link href="/aboutus" className="flex items-center text-black hover:text-blue-600 transition-colors duration-300 font-medium">
                <FaPlusCircle className="mr-2" />
                About Us
              </Link>
            </div>

            {/* Contact and New Customer Buttons */}
            <div className="hidden md:flex space-x-3 items-center">
              {/* Contact Us Button */}
              <Link
                href="/contact"
                className="relative flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-all duration-300 hover:shadow-xl"
                onMouseEnter={() => setContactHovered(true)}
                onMouseLeave={() => setContactHovered(false)}
              >
                <FaHeadset className="text-xl" />
                {/* Animated tooltip */}
                {isContactHovered && (
                  <div className="absolute -right-2 top-full mt-2 px-3 py-1 bg-black text-white text-sm rounded whitespace-nowrap transform translate-x-0 opacity-0 animate-fadeIn">
                    Contact Us
                    <div className="absolute -top-1 left-1/2 w-2 h-2 bg-black transform -translate-x-1/2 rotate-45"></div>
                  </div>
                )}
                {/* Pulse animation when not hovered */}
                {!isContactHovered && (
                  <div className="absolute inset-0 rounded-full bg-blue-600 opacity-75 animate-ping"></div>
                )}
              </Link>

              <LoginModal />
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-black focus:outline-none transition-transform duration-300 hover:scale-110"
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden bg-white w-full py-3 px-4 shadow-lg">
              <div>
                <div
                  className="flex items-center justify-between text-black py-2 font-medium hover:text-blue-600 transition-colors duration-200 cursor-pointer"
                  onClick={() => toggleDropdown('download')}
                >
                  <span className="flex items-center">
                    <FaDownload className="mr-2" />
                    Download App
                  </span>
                  <FaChevronDown className={`transition-transform duration-200 ${activeDropdown === 'download' ? 'transform rotate-180' : ''}`} />
                </div>
                {activeDropdown === 'download' && (
                  <div className="pl-8 py-2 space-y-2 bg-gray-50 rounded-md">
                    <a href="#ios" onClick={(e) => handleLinkClick(e, '#ios')} className="block text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition-colors duration-200">iOS Version</a>
                    <a href="#android" onClick={(e) => handleLinkClick(e, '#android')} className="block text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition-colors duration-200">Android Version</a>
                  </div>
                )}
              </div>

              <div>
                <div
                  className="flex items-center justify-between text-black py-2 font-medium hover:text-blue-600 transition-colors duration-200 cursor-pointer"
                  onClick={() => toggleDropdown('properties')}
                >
                  <span className="flex items-center">
                    <FaHome className="mr-2" />
                    Properties
                  </span>
                  <FaChevronDown className={`transition-transform duration-200 ${activeDropdown === 'properties' ? 'transform rotate-180' : ''}`} />
                </div>
                {activeDropdown === 'properties' && (
                  <div className="pl-8 py-2 space-y-2 bg-gray-50 rounded-md">
                    <a href="#residential" onClick={(e) => handleLinkClick(e, '#residential')} className="block text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition-colors duration-200">Residential</a>
                    <a href="#commercial" onClick={(e) => handleLinkClick(e, '#commercial')} className="block text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition-colors duration-200">Commercial</a>
                    <a href="#vacation" onClick={(e) => handleLinkClick(e, '#vacation')} className="block text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition-colors duration-200">Vacation Homes</a>
                  </div>
                )}
              </div>

              <a href="addhome" className="flex items-center text-black hover:text-blue-600 py-2 font-medium transition-colors duration-200">
                <FaPlusCircle className="mr-2" />
                Post Your Property
              </a>

              <div>
                <div
                  className="flex items-center justify-between text-black py-2 font-medium hover:text-blue-600 transition-colors duration-200 cursor-pointer"
                  onClick={() => toggleDropdown('services')}
                >
                  <span className="flex items-center">
                    <FaTools className="mr-2" />
                    Services
                  </span>
                  <FaChevronDown className={`transition-transform duration-200 ${activeDropdown === 'services' ? 'transform rotate-180' : ''}`} />
                </div>
                {activeDropdown === 'services' && (
                  <div className="pl-8 py-2 space-y-2 bg-gray-50 rounded-md">
                    <a href="#valuation" onClick={(e) => handleLinkClick(e, '#valuation')} className="block text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition-colors duration-200">Valuation</a>
                    <a href="#legal" onClick={(e) => handleLinkClick(e, '#legal')} className="block text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition-colors duration-200">Legal Assistance</a>
                    <a href="#financing" onClick={(e) => handleLinkClick(e, '#financing')} className="block text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition-colors duration-200">Financing</a>
                  </div>
                )}
              </div>

              <LoginModal />

              <Link href="/contact" className="flex items-center justify-center bg-black text-white px-6 py-2 rounded-full hover:bg-blue-700 transition duration-300 font-medium my-2">
                <FaHeadset className="mr-2" />
                Contact us
              </Link>
            </div>
          )}
        </nav>
      </div>
    </div>
  );
}

export default Page;
