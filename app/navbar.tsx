"use client"
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { FaDownload, FaHome, FaPlusCircle, FaTools, FaPhone, FaChevronDown, FaBars, FaTimes, FaHeadset, FaGlobe } from 'react-icons/fa';

import AuthModal from "@/components/auth/LoginModal";
import { getCurrentUser } from "@/lib/auth";

const Naavbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isContactHovered, setContactHovered] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Determine active nav item
  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname?.startsWith(path);
  };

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
        <div className="flex items-center justify-between w-full">
          <div className="ml-[37.8px] w-32 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="flex space-x-3 items-center mr-[37.8px]">
              <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
              <div className="w-24 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
          </div>
        </div>
      </nav>
    );
  }

  const isHeroStyle = pathname === "/" && !scrolled;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-transparent py-4">
      <div className="relative flex items-center w-full">
        {/* Brand Name - 0.5cm from left; hero: light text */}
        <div className="ml-[18.9px]">
          <Link href="/">
            <h1 className={`text-lg md:text-xl font-bold tracking-tight transition-colors ${
              isHeroStyle ? "text-white drop-shadow-md" : "text-black"
            }`}>
              THE PLOTIFY
            </h1>
          </Link>
        </div>

        {/* Floating Navigation Container - Centered; hero: light links on transparent */}
        <div className="hidden lg:flex items-center absolute left-1/2 -translate-x-1/2">
          <div className={
            isHeroStyle
              ? "rounded-lg px-3 py-2 flex items-center gap-1"
              : "bg-white rounded-lg px-3 py-2 flex items-center gap-1 shadow-sm border border-gray-200"
          }>
            <Link 
              href="/"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                isHeroStyle
                  ? (isActive('/') ? 'text-white font-semibold' : 'text-white/90 hover:text-white')
                  : (isActive('/') ? 'bg-black text-white' : 'text-black hover:bg-gray-200')
              }`}
            >
              Home
            </Link>
            <Link 
              href="addhome"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                isHeroStyle ? 'text-white/90 hover:text-white' : 'text-black hover:bg-black hover:text-white'
              }`}
            >
              Post your Property
            </Link>
            <Link 
              href="/aboutus"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                isHeroStyle
                  ? (isActive('/aboutus') ? 'text-white font-semibold' : 'text-white/90 hover:text-white')
                  : (isActive('/aboutus') ? 'bg-black text-white' : 'text-black hover:bg-gray-200')
              }`}
            >
              About Us
            </Link>
            <Link 
              href="/contact"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                isHeroStyle ? 'text-white/90 hover:text-white' : (isActive('/contact') ? 'bg-black text-white' : 'text-black hover:bg-black hover:text-white')
              }`}
            >
              Contact
            </Link>
          </div>
        </div>

        {/* Right Side Buttons - hero: white/light */}
        <div className="hidden lg:flex items-center gap-3 ml-auto mr-[37.8px]">
          <Link
            href="/contact"
            className={`flex items-center justify-center w-10 h-10 rounded-full border transition-all ${
              isHeroStyle ? "border-white/40 text-white hover:bg-white/10" : "bg-white border-gray-300 text-black hover:bg-gray-50"
            }`}
            onMouseEnter={() => setContactHovered(true)}
            onMouseLeave={() => setContactHovered(false)}
          >
            <FaHeadset className="text-base" />
          </Link>
          <button className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
            isHeroStyle ? "border-white/40 text-white hover:bg-white/10" : "border-gray-300 bg-white hover:bg-gray-50"
          }`}>
            <FaGlobe size={16} />
          </button>
          {!user ? (
            <button
              onClick={() => setShowAuthModal(true)}
              className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-colors flex items-center gap-2 ${
                isHeroStyle ? "bg-white text-gray-900 hover:bg-white/90" : "bg-black text-white hover:bg-gray-800"
              }`}
            >
              Sign In
              <span>→</span>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/dashboard')}
                className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                  isHeroStyle ? "bg-white text-gray-900 hover:bg-white/90" : "bg-black text-white hover:bg-gray-800"
                }`}
              >
                Dashboard
              </button>
              <div className={`px-3 py-1.5 rounded-full flex items-center gap-2 ${
                isHeroStyle ? "bg-white/20 text-white" : "bg-gray-100 text-black"
              }`}>
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs font-medium">{user.name || 'User'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu Button - hero: light */}
        <div className="lg:hidden ml-auto mr-[37.8px]">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-2 rounded-lg transition-colors ${
              isHeroStyle ? "text-white hover:bg-white/10" : "text-black hover:bg-gray-100"
            }`}
          >
            {isMobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white w-full py-4 px-4 shadow-lg border-t border-gray-200">
          {/* User Info - Mobile */}
          {user && (
            <div className="mb-4 pb-4 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="bg-gray-100 text-black px-3 py-2 rounded-full flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">
                    {user.name || 'User'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    router.push('/dashboard');
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-4 py-2 rounded-lg font-medium text-white bg-black hover:bg-gray-800 transition-colors text-sm"
                >
                  Dashboard
                </button>
              </div>
            </div>
          )}

          <Link 
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block py-2 font-medium text-sm ${
              isActive('/') ? 'text-black font-bold' : 'text-black'
            }`}
          >
            Home
          </Link>

          <Link 
            href="addhome"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 font-medium text-sm text-black"
          >
            Post your Property
          </Link>

          <Link 
            href="/aboutus"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block py-2 font-medium text-sm ${
              isActive('/aboutus') ? 'text-black font-bold' : 'text-black'
            }`}
          >
            About Us
          </Link>

          <Link 
            href="/contact"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block py-2 font-medium text-sm ${
              isActive('/contact') ? 'text-black font-bold' : 'text-black'
            }`}
          >
            Contact
          </Link>

          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center gap-3">
            <Link
              href="/contact"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-300 text-black hover:bg-gray-50 transition-all"
            >
              <FaHeadset className="text-base" />
            </Link>

            <button className="w-10 h-10 rounded-full border border-gray-300 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors">
              <FaGlobe className="text-black" size={16} />
            </button>

            {!user ? (
              <button
                onClick={() => {
                  setShowAuthModal(true);
                  setIsMobileMenuOpen(false);
                }}
                className="bg-black text-white px-5 py-2.5 rounded-lg font-medium text-sm hover:bg-gray-800 transition-colors flex items-center gap-2"
              >
                Sign In
                <span>→</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    router.push('/dashboard');
                    setIsMobileMenuOpen(false);
                  }}
                  className="bg-black text-white px-5 py-2.5 rounded-lg font-medium text-sm hover:bg-gray-800 transition-colors"
                >
                  Dashboard
                </button>
              </div>
            )}
          </div>
            </div>
          )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal 
          autoOpen={showAuthModal}
          hideTriggerButton={true}
          onClose={() => setShowAuthModal(false)}
        />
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