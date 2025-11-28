"use client"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { FaDownload, FaHome, FaPlusCircle, FaTools, FaPhone, FaChevronDown, FaBars, FaTimes, FaHeadset } from 'react-icons/fa';

import AuthModal from "@/components/auth/LoginModal";
import { getCurrentUser } from "@/lib/auth";

const Naavbar = () => {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isContactHovered, setContactHovered] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Check user authentication status
  useEffect(() => {
    const checkUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        // console.log('Navbar - Current user:', currentUser);
        setUser(currentUser);
      } catch (error) {
        console.log('Navbar - No user found:', error);
        setUser(null);
      }
    };
    
    checkUser();
    
    // Listen for storage changes
    const handleStorageChange = () => {
      console.log('Storage changed, rechecking user...');
      checkUser();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Listen for custom login event
    const handleUserLogin = (event: any) => {
      console.log('User login event received:', event.detail);
      setUser(event.detail);
    };
    
    // Listen for custom logout event
    const handleUserLogout = () => {
      console.log('User logout event received');
      setUser(null);
    };
    
    window.addEventListener('userLogin', handleUserLogin);
    window.addEventListener('userLogout', handleUserLogout);
    
    const interval = setInterval(checkUser, 5000); // Check every 5 seconds instead of 1 second

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userLogin', handleUserLogin);
      window.removeEventListener('userLogout', handleUserLogout);
      clearInterval(interval);
    };
  }, []);

  const toggleDropdown = (item: string) => {
    setActiveDropdown(activeDropdown === item ? null : item);
  };

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    window.location.href = path;
  };

  // Don't render until mounted to prevent hydration mismatch
  if (!isMounted) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 bg-transparent py-4">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div className="w-32 h-8 bg-gray-200 rounded animate-pulse"></div>
            <div className="flex space-x-3 items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
              <div className="w-24 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? "bg-white/95 backdrop-blur-[2px] shadow-md py-2" 
          : "bg-white/85 backdrop-blur-[1px] py-4"
      }`}
    >
      <div className="container mx-auto px-2 sm:px-4 flex justify-between items-center">
        {/* Professional Logo */}
        <div className="flex items-center">
          {/* Logo Icon */}
          <div className="relative mr-2 sm:mr-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg sm:rounded-xl shadow-lg flex items-center justify-center">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg sm:rounded-xl blur-sm opacity-30"></div>
          </div>
          
          {/* Logo Text */}
          <div className="text-left">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
              THE PLOTIFY
            </h1>
            <div className="w-8 sm:w-12 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center space-x-4 xl:space-x-8">
          <div className="relative group">
            <a href="#" className="flex items-center text-black hover:text-blue-600 transition-colors duration-300 font-medium text-sm xl:text-base">
              <FaDownload className="mr-1 xl:mr-2 h-4 w-4" />
              <span className="hidden xl:inline">Download App</span>
              <span className="xl:hidden">App</span>
              <FaChevronDown className="ml-1 text-xs transition-transform duration-200 group-hover:rotate-180" />
            </a>
            <div className="absolute hidden group-hover:block bg-white shadow-lg rounded-md mt-2 py-2 w-40 xl:w-48 transition-all duration-300 origin-top transform scale-y-0 group-hover:scale-y-100">
              <a href="#ios" onClick={(e) => handleLinkClick(e, '#ios')} className="block px-3 xl:px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 text-sm">iOS Version</a>
              <a href="#android" onClick={(e) => handleLinkClick(e, '#android')} className="block px-3 xl:px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 text-sm">Android Version</a>
            </div>
          </div>

          <a href="addhome" className="flex items-center text-black hover:text-blue-600 transition-colors duration-300 font-medium text-sm xl:text-base">
            <FaPlusCircle className="mr-1 xl:mr-2 h-4 w-4" />
            <span className="hidden xl:inline">Post Your Property</span>
            <span className="xl:hidden">Post</span>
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

        {/* Contact and User Buttons */}
        <div className="hidden md:flex space-x-3 items-center">
          <Link
            href="/contact"
            className="relative flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-all duration-300 hover:shadow-xl"
            onMouseEnter={() => setContactHovered(true)}
            onMouseLeave={() => setContactHovered(false)}
          >
            <FaHeadset className="text-xl" />
            {isContactHovered && (
              <div className="absolute -right-2 top-full mt-2 px-3 py-1 bg-black text-white text-sm rounded whitespace-nowrap transform translate-x-0 opacity-0 animate-fadeIn">
                Contact Us
                <div className="absolute -top-1 left-1/2 w-2 h-2 bg-black transform -translate-x-1/2 rotate-45"></div>
              </div>
            )}
            {!isContactHovered && (
              <div className="absolute inset-0 rounded-full bg-blue-600 opacity-75 animate-ping"></div>
            )}
          </Link>

          {user ? (
            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  console.log('Dashboard button clicked, navigating to /dashboard');
                  console.log('Current user when clicking dashboard:', user);
                  router.push('/dashboard');
                }}
                className="px-6 py-3 rounded-xl font-semibold text-white shadow-lg transition-all duration-300 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 hover:shadow-xl"
              >
                Dashboard
              </button>
              
              {/* User Name - Smaller, on the right */}
              <div className="bg-green-500 text-white px-2 py-1 rounded-lg shadow-md flex items-center space-x-1">
                <div className="w-1 h-1 bg-green-300 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-medium">
                  {user.name || 'User'}
                </span>
              </div>
            </div>
          ) : (
            <AuthModal postLoginRedirect="/" />
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="lg:hidden text-black focus:outline-none transition-transform duration-300 hover:scale-110 p-2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <FaTimes size={20} className="sm:w-6 sm:h-6" /> : <FaBars size={20} className="sm:w-6 sm:h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white/95 backdrop-blur-[2px] w-full py-3 px-4 shadow-lg">
          {/* User Info - Mobile */}
          {user && (
            <div className="mb-4 pb-4 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="bg-green-500 text-white px-3 py-2 rounded-lg shadow-md flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">
                    {user.name || 'User'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    router.push('/dashboard');
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-4 py-2 rounded-lg font-medium text-white shadow-md transition-all duration-300 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-sm"
                >
                  Dashboard
                </button>
              </div>
            </div>
          )}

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

          {!user && (
            <div className="my-2">
              <AuthModal postLoginRedirect="/" />
            </div>
          )}

          <Link href="/contact" className="flex items-center justify-center bg-black text-white px-6 py-2 rounded-full hover:bg-blue-700 transition duration-300 font-medium my-2">
            <FaHeadset className="mr-2" />
            Contact us
          </Link>
        </div>
      )}
    </nav>
  );
};

// Reusable NavLink component
const NavLink = ({
  href,
  currentPath,
  children,
}: {
  href: string;
  currentPath: string;
  children: React.ReactNode;
}) => {
  const isActive = currentPath === href;

  return (
    <Link
      href={href}
      className={`font-medium transition-colors ${
        isActive
          ? "text-indigo-600"
          : "text-gray-600 hover:text-indigo-500"
      }`}
    >
      {children}
    </Link>
  );
};

export default Naavbar;