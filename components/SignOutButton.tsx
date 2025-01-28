'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaSignOutAlt } from 'react-icons/fa';
import { logoutUser, getCurrentUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

const SignOutButton: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
    // Ignore the async result if the component unmounts first
    let cancelled = false;

    const checkUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!cancelled) setUser(currentUser);
      } catch (error) {
        if (!cancelled) setUser(null);
      }
    };

    checkUser();

    // Listen for login/logout events
    const handleUserLogin = (event: any) => {
      setUser(event.detail);
    };

    const handleUserLogout = () => {
      setUser(null);
    };

    window.addEventListener('userLogin', handleUserLogin);
    window.addEventListener('userLogout', handleUserLogout);

    return () => {
      cancelled = true;
      window.removeEventListener('userLogin', handleUserLogin);
      window.removeEventListener('userLogout', handleUserLogout);
    };
  }, []);

  const handleSignOut = async () => {
    // Guard against double clicks while the request is in flight
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await logoutUser();
      toast.success('Signed out successfully!', { toastId: 'sign-out-success' });
      setUser(null);
      router.push('/');
      // Remove the reload to prevent hydration issues
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Failed to sign out', { toastId: 'sign-out-error' });
    } finally {
      setIsSigningOut(false);
    }
  };

  // Don't render until mounted
  if (!isMounted || !user) {
    return null;
  }

  return (
    <motion.button
      type="button"
      onClick={handleSignOut}
      disabled={isSigningOut}
      aria-busy={isSigningOut}
      aria-label="Sign out"
      whileHover={{ scale: isSigningOut ? 1 : 1.05 }}
      whileTap={{ scale: isSigningOut ? 1 : 0.95 }}
      className="fixed bottom-6 right-6 z-50 bg-red-500 hover:bg-red-600 disabled:cursor-wait disabled:opacity-70 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-2 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:ring-offset-2"
    >
      <FaSignOutAlt className="text-sm" aria-hidden="true" />
      <span className="text-sm font-medium">{isSigningOut ? 'Signing out...' : 'Sign Out'}</span>
    </motion.button>
  );
};

export default SignOutButton;
