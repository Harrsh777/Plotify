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
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
    
    const checkUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        setUser(null);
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
      window.removeEventListener('userLogin', handleUserLogin);
      window.removeEventListener('userLogout', handleUserLogout);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await logoutUser();
      toast.success('Signed out successfully!');
      setUser(null);
      router.push('/');
      // Remove the reload to prevent hydration issues
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Failed to sign out');
    }
  };

  // Don't render until mounted
  if (!isMounted || !user) {
    return null;
  }

  return (
    <motion.button
      onClick={handleSignOut}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-6 right-6 z-50 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-2 transition-all duration-300"
    >
      <FaSignOutAlt className="text-sm" />
      <span className="text-sm font-medium">Sign Out</span>
    </motion.button>
  );
};

export default SignOutButton;
