"use client";
import React from 'react';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';

// How often to re-check the session while the tab is visible
const SESSION_POLL_INTERVAL_MS = 5000;

const SignedInIndicator: React.FC = () => {
  const { user, isMounted } = useCurrentUser({ pollIntervalMs: SESSION_POLL_INTERVAL_MS });

  // Don't render until mounted to prevent hydration mismatch
  if (!isMounted || !user) {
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
