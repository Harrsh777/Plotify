"use client";
import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '@/lib/auth';

const SignedInIndicator: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const checkUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        setIsVisible(!!currentUser);
      } catch (error) {
        setUser(null);
        setIsVisible(false);
      }
    };

    checkUser();

    // Listen for storage changes (when user signs in/out in another tab)
    const handleStorageChange = () => {
      checkUser();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Listen for custom login event
    const handleUserLogin = (event: any) => {
      console.log('SignedInIndicator - User login event received:', event.detail);
      setUser(event.detail);
      setIsVisible(true);
    };
    
    // Listen for custom logout event
    const handleUserLogout = () => {
      console.log('SignedInIndicator - User logout event received');
      setUser(null);
      setIsVisible(false);
    };
    
    window.addEventListener('userLogin', handleUserLogin);
    window.addEventListener('userLogout', handleUserLogout);
    
    // Check periodically for session updates
    const interval = setInterval(checkUser, 5000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userLogin', handleUserLogin);
      window.removeEventListener('userLogout', handleUserLogout);
      clearInterval(interval);
    };
  }, []);

  // Don't render until mounted to prevent hydration mismatch
  if (!isMounted || !isVisible || !user) {
    return null;
  }

  return (
    <div className="fixed top-16 right-4 z-40">
      <div className="bg-green-500 text-white px-2 py-1 rounded-md shadow-lg flex items-center space-x-1 animate-fadeIn">
        <div className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse"></div>
        <span className="text-xs font-medium">
          <span className="font-bold">{user.name || 'User'}</span>
        </span>
      </div>
    </div>
  );
};

export default SignedInIndicator;
