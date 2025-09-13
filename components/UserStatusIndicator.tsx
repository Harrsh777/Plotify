"use client";

import React, { useState, useEffect } from 'react';
import { getCurrentUser, getUserProfile } from '@/lib/auth';

const UserStatusIndicator: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkUser = async () => {
      try {
        const userProfile = await getUserProfile();
        setUser(userProfile);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkUser();
  }, []);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null;
  }

  if (loading || !user) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium shadow-lg border border-green-200">
      ✓ {user.name || 'User'}
    </div>
  );
};

export default UserStatusIndicator;
