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
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchUser = async () => {
      try {
        const user = await getCurrentUser();
        if (!cancelled) setCurrentUser(user);
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUser();

    // Keep the button in sync with auth changes made elsewhere on the page
    const handleLogin = (event: any) => setCurrentUser(event.detail ?? null);
    const handleLogout = () => setCurrentUser(null);

    window.addEventListener('userLogin', handleLogin);
    window.addEventListener('userLogout', handleLogout);

    return () => {
      cancelled = true;
      window.removeEventListener('userLogin', handleLogin);
      window.removeEventListener('userLogout', handleLogout);
    };
  }, []);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await logoutUser();
      toast.success("Signed out successfully!", { theme: "colored" });
      setCurrentUser(null);
      router.refresh();
    } catch (error) {
      toast.error("Error signing out", { theme: "colored" });
    } finally {
      setIsSigningOut(false);
    }
  };

  if (loading || !currentUser) {
    return null;
  }

  return (
    <Button
      onClick={handleSignOut}
      disabled={isSigningOut}
      aria-busy={isSigningOut}
      variant="outline"
      className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors"
    >
      {isSigningOut ? 'Signing out...' : 'Sign Out'}
    </Button>
  );
}
