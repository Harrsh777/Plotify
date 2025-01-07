"use client";

import React, { useState, useEffect } from 'react';
import { getUserProfile } from '@/lib/auth';

// Build up to two initials from a display name, e.g. "Harsh Srivastava" -> "HS"
const getInitials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U';

const UserStatusIndicator: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setMounted(true);
    let cancelled = false;

    const checkUser = async () => {
      try {
        const userProfile = await getUserProfile();
        if (!cancelled) setUser(userProfile);
      } catch (error) {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    checkUser();

    // Stay in sync with login/logout without needing a page refresh
    const handleLogin = () => {
      setDismissed(false);
      checkUser();
    };
    const handleLogout = () => setUser(null);

    window.addEventListener('userLogin', handleLogin);
    window.addEventListener('userLogout', handleLogout);

    return () => {
      cancelled = true;
      window.removeEventListener('userLogin', handleLogin);
      window.removeEventListener('userLogout', handleLogout);
    };
  }, []);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null;
  }

  if (loading || !user || dismissed) {
    return null;
  }

  const displayName: string = user.name || 'User';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-green-100 text-green-800 pl-1 pr-2 py-1 rounded-full text-sm font-medium shadow-lg border border-green-200"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-xs font-semibold text-white">
        {getInitials(displayName)}
      </span>
      <span className="max-w-[140px] truncate">Signed in as {displayName}</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss signed-in notice"
        className="ml-1 rounded-full px-1 text-green-700 hover:bg-green-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
      >
        ×
      </button>
    </div>
  );
};

export default UserStatusIndicator;
