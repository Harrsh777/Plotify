"use client";
import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '@/lib/auth';

// How often to re-check the session while the tab is visible
const SESSION_POLL_INTERVAL_MS = 5000;

const SignedInIndicator: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    let cancelled = false;

    const checkUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (cancelled) return;
        setUser(currentUser);
        setIsVisible(!!currentUser);
      } catch (error) {
        if (cancelled) return;
        setUser(null);
        setIsVisible(false);
      }
    };

    checkUser();

    // Listen for storage changes (when user signs in/out in another tab)
    const handleStorageChange = () => {
      checkUser();
    };

    // Listen for custom login event
    const handleUserLogin = (event: any) => {
      setUser(event.detail);
      setIsVisible(true);
    };

    // Listen for custom logout event
    const handleUserLogout = () => {
      setUser(null);
      setIsVisible(false);
    };

    // Re-check as soon as the user comes back to the tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkUser();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('userLogin', handleUserLogin);
    window.addEventListener('userLogout', handleUserLogout);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Poll for session updates, but skip work while the tab is in the background
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') checkUser();
    }, SESSION_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userLogin', handleUserLogin);
      window.removeEventListener('userLogout', handleUserLogout);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(interval);
    };
  }, []);

  // Don't render until mounted to prevent hydration mismatch
  if (!isMounted || !isVisible || !user) {
    return null;
  }

  return (
    <div className="fixed top-20 right-4 z-40" role="status" aria-live="polite">
      <div className="bg-green-500 text-white px-2 py-1 rounded-lg shadow-md flex items-center space-x-1 animate-fadeIn">
        <div className="w-1 h-1 bg-green-300 rounded-full animate-pulse" aria-hidden="true"></div>
        <span className="text-xs font-medium">
          {user.name || 'User'}
        </span>
      </div>
    </div>
  );
};

export default SignedInIndicator;
