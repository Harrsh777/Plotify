'use client';
import React, { useState, useEffect } from "react";
import { FaHeadset, FaArrowUp, FaHome, FaBuilding, FaChartLine } from 'react-icons/fa';
import { useRouter } from "next/navigation";
import NavMenu from "./base/NavMenu";
import { SessionProvider } from "next-auth/react";
import { FaMapMarkerAlt } from 'react-icons/fa';


const ScrollSearchBar = ({ session }: { session: object | null }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [prevScrollY, setPrevScrollY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const router = useRouter();

  // Property types dropdown items
  const propertyTypes = [
    { icon: <FaHome className="mr-2" />, label: "Residential", options: ["Apartments", "Villas", "Plots", "Builder Floors"] },
    { icon: <FaBuilding className="mr-2" />, label: "Commercial", options: ["Office Spaces", "Shops", "Showrooms", "Warehouses"] },
    { icon: <FaMapMarkerAlt  className="mr-2"  />, label: "Plots", options: ["Residential Plots", "Commercial Plots", "Agricultural Land", "Industrial Land"] },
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
        .dropdown-enter {
          opacity: 0;
          transform: translateY(-10px);
        }
        .dropdown-enter-active {
          opacity: 1;
          transform: translateY(0);
          transition: all 0.2s ease;
        }
        .dropdown-exit {
          opacity: 1;
          transform: translateY(0);
        }
        .dropdown-exit-active {
          opacity: 0;
          transform: translateY(-10px);
          transition: all 0.2s ease;
        }
      `}</style>
      
      <div
        className={`fixed-header transition-all duration-300 ease-in-out ${isScrolled ? 'translate-y-0' : '-translate-y-full'}`}
      >
        <div className="flex items-center h-full px-4">
          {/* Left side - Logo and Dropdown Menus */}
          <div className="flex items-center space-x-6">
            <div 
              className="text-2xl font-bold text-blue-600 cursor-pointer"
              onClick={() => router.push('/')}
            >
              Plotify
            </div>
            
            {/* Property Type Dropdowns */}
            <div className="flex space-x-4">
              {propertyTypes.map((type) => (
                <div key={type.label} className="relative">
                  <button
                    className="flex items-center px-3 py-2 text-gray-700 hover:text-blue-600 transition-colors"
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

          {/* Right side - Buttons and NavMenu */}
          <div className="ml-auto flex items-center space-x-4">
            <button
              className="bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors flex items-center"
              onClick={() => router.push('/subscription')}
            >
              Post Property <span className="ml-2 bg-white text-blue-500 px-2 rounded-md text-sm">FREE</span>
            </button>

            {/* Support Button with Dropdown */}
            <div className="relative">
              <button
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                <FaHeadset size={20} className="text-gray-600" />
              </button>
              
              {isHovered && (
                <div
                  className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg p-4 z-50"
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                >
                  <h3 className="font-semibold text-lg mb-2">CONTACT US</h3>
                  <p className="text-sm text-gray-600">Toll Free | 9:30 AM to 6:30 PM</p>
                  <p className="text-lg font-bold">+91 8004959778</p>
                  <p className="text-sm text-gray-600 mt-2">For International Users</p>
                  <p className="text-lg font-bold">+91 8004959778</p>
                  <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white w-full py-2 rounded-lg transition-colors">
                    Request a Call Back
                  </button>
                  <p className="mt-2 text-sm">
                    To check all the FAQ <a href="#" className="text-blue-500 hover:underline">click here</a>
                  </p>
                </div>
              )}
            </div>

            {/* NavMenu */}
            <div className="ml-2">
            <SessionProvider>
          <NavMenu/>
        </SessionProvider>
            </div>

            {/* Scroll to Top Button */}
            <button
              onClick={scrollToTop}
              className="p-2 right-1/2 bg-blue-600 rounded-full shadow-md hover:bg-blue-700 transition-colors"
              aria-label="Scroll to top"
            >
              <FaArrowUp size={14} className="text-white" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ScrollSearchBar;