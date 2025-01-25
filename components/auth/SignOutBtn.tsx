"use client";

import React, { useState } from 'react';
import { Button } from '../ui/button';
import { logoutUser } from '@/lib/auth';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

export default function SignOutBtn() {
  const router = useRouter();
  const { user: currentUser, setUser: setCurrentUser, isLoading: loading } = useCurrentUser();
  const [isSigningOut, setIsSigningOut] = useState(false);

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
