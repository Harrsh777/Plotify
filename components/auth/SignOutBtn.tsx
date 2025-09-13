"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { logoutUser, getCurrentUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

export default function SignOutBtn() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await getCurrentUser();
        setCurrentUser(user);
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleSignOut = async () => {
    try {
      await logoutUser();
      toast.success("Signed out successfully!", { theme: "colored" });
      router.refresh();
    } catch (error) {
      toast.error("Error signing out", { theme: "colored" });
    }
  };

  if (loading || !currentUser) {
    return null;
  }

  return (
    <Button 
      onClick={handleSignOut}
      variant="outline"
      className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors"
    >
      Sign Out
    </Button>
  );
}