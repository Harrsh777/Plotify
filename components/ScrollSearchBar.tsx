'use client';
import React, { useState, useEffect } from "react";
import { FaHeadset, FaArrowUp, FaHome, FaBuilding, FaChartLine, FaPhone, FaBars } from 'react-icons/fa';
import { useRouter } from "next/navigation";
import { FaMapMarkerAlt } from 'react-icons/fa';

const ScrollSearchBar = ({ session }: { session: object | null }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [prevScrollY, setPrevScrollY] = useState(0);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  // Property types dropdown items
  const propertyTypes = [
    { icon: <FaHome className="mr-2" />, label: "Residential", options: ["Apartments", "Villas", "Plots", "Builder Floors"] },
    { icon: <FaBuilding className="mr-2" />, label: "Commercial", options: ["Office Spaces", "Shops", "Showrooms", "Warehouses"] },
    { icon: <FaMapMarkerAlt className="mr-2" />, label: "Plots", options: ["Residential Plots", "Commercial Plots", "Agricultural Land", "Industrial Land"] },
    { icon: <FaChartLine className="mr-2" />, label: "Investment", options: ["New Projects", "REITs", "Fractional Ownership", "NRI Investments"] }
  ];

  // Scroll handler
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 100) {
        if (currentScrollY > prevScrollY) {
          setIsScrolled(true);
        } else {
          setIsScrolled(false);
        }
      } else {
        setIsScrolled(false);
      }
      setPrevScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [prevScrollY]);

  const toggleDropdown = (menu: string) => {
    setActiveDropdown(activeDropdown === menu ? null : menu);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <style jsx>{`
        .fixed-header {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 50;
          background-color: white;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          height: 70px;
        }
        @media (max-width: 768px) {
          .fixed-header {
            height: 60px;
          }
        }
      `}</style>
      
      <div
        className={`fixed-header transition-all duration-300 ease-in-out ${isScrolled ? 'translate-y-0' : '-translate-y-full'}`}
      >
        <div className="flex items-center justify-between h-full px-4">
          {/* Left side - Logo */}
          <div 
            className="text-xl md:text-2xl font-bold text-blue-600 cursor-pointer"
            onClick={() => router.push('/')}
          >
            The Plotify
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Property Type Dropdowns */}
            <div className="flex space-x-4">
              {propertyTypes.map((type) => (
                <div key={type.label} className="relative">
                  <button
                    className="flex items-center px-3 py-2 text-gray-700 hover:text-blue-600 transition-colors text-sm"
                    onClick={() => toggleDropdown(type.label)}
                  >
                    {type.icon}
                    <span>{type.label}</span>
                  </button>
                  
                  {activeDropdown === type.label && (
                    <div className="absolute left-0 mt-2 w-56 bg-white rounded-md shadow-lg z-50 border border-gray-200">
                      <div className="py-1">
                        {type.options.map((option) => (
                          <a
                            key={option}
                            href="#"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                          >
                            {option}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right side - Buttons */}
          <div className="flex items-center space-x-2 md:space-x-4">
            <button
              className="hidden md:flex bg-blue-500 hover:bg-blue-700 text-white px-3 py-1 md:px-4 md:py-2 rounded-md transition-colors items-center text-sm"
              onClick={() => router.push('/addhome')}
            >
              Post Property <span className="ml-2 bg-white text-blue-500 px-1 md:px-2 rounded-md text-xs">FREE</span>
            </button>

            <a href="contact" className="hidden md:flex items-center bg-blue-600 text-white px-3 py-1 md:px-5 md:py-2 rounded-full hover:bg-blue-700 transition duration-300 font-medium shadow text-sm">
              <FaPhone className="mr-1 md:mr-2" />
              <span className="hidden md:inline">Contact Us</span>
            </a>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-gray-700 p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <FaBars size={20} />
            </button>

            {/* Scroll to Top Button */}
            <button
              onClick={scrollToTop}
              className="p-2 bg-blue-600 rounded-full shadow-md hover:bg-blue-700 transition-colors"
              aria-label="Scroll to top"
            >
              <FaArrowUp size={14} className="text-white" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white absolute top-full left-0 right-0 shadow-lg border-t border-gray-200 z-50">
            <div className="px-4 py-3">
              {/* Property Type Dropdowns */}
              {propertyTypes.map((type) => (
                <div key={type.label} className="mb-3">
                  <button
                    className="flex items-center w-full text-left px-3 py-2 text-gray-700 hover:text-blue-600 transition-colors"
                    onClick={() => toggleDropdown(type.label)}
                  >
                    {type.icon}
                    <span className="ml-2">{type.label}</span>
                  </button>
                  
                  {activeDropdown === type.label && (
                    <div className="pl-8 mt-1 space-y-1">
                      {type.options.map((option) => (
                        <a
                          key={option}
                          href="#"
                          className="block px-3 py-1 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded"
                        >
                          {option}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="mt-4 space-y-2">
                <button
                  className="w-full bg-blue-500 hover:bg-blue-700 text-white px-3 py-2 rounded-md transition-colors flex items-center justify-center"
                  onClick={() => {
                    router.push('/addhome');
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Post Property <span className="ml-2 bg-white text-blue-500 px-2 rounded-md text-xs">FREE</span>
                </button>

                <a 
                  href="contact" 
                  className="flex items-center justify-center w-full bg-blue-600 text-white px-3 py-2 rounded-full hover:bg-blue-700 transition duration-300 font-medium shadow"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <FaPhone className="mr-2" />
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ScrollSearchBar;