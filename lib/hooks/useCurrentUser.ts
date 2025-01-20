"use client";

import { useCallback, useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";

interface UseCurrentUserOptions {
  /** Re-check the session on this interval while the tab is visible. Off by default. */
  pollIntervalMs?: number;
}

/**
 * Tracks the signed-in user and keeps it in sync with:
 *  - the app's `userLogin` / `userLogout` events,
 *  - sign-in or sign-out in another tab (`storage`),
 *  - the tab becoming visible again,
 *  - an optional polling interval.
 *
 * `isMounted` is false on the first (server-matching) render, so components can
 * return null until it flips and avoid hydration mismatches.
 */
export function useCurrentUser({ pollIntervalMs }: UseCurrentUserOptions = {}) {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  const refresh = useCallback(async (isCancelled: () => boolean = () => false) => {
    try {
      const currentUser = await getCurrentUser();
      if (!isCancelled()) setUser(currentUser);
    } catch {
      if (!isCancelled()) setUser(null);
    } finally {
      if (!isCancelled()) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setIsMounted(true);
    let cancelled = false;
    const isCancelled = () => cancelled;

    refresh(isCancelled);

    const handleLogin = (event: Event) => setUser((event as CustomEvent).detail ?? null);
    const handleLogout = () => setUser(null);
    const handleStorage = () => refresh(isCancelled);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") refresh(isCancelled);
    };

    window.addEventListener("userLogin", handleLogin);
    window.addEventListener("userLogout", handleLogout);
    window.addEventListener("storage", handleStorage);
    document.addEventListener("visibilitychange", handleVisibility);

    const interval = pollIntervalMs
      ? setInterval(() => {
          if (document.visibilityState === "visible") refresh(isCancelled);
        }, pollIntervalMs)
      : null;

    return () => {
      cancelled = true;
      window.removeEventListener("userLogin", handleLogin);
      window.removeEventListener("userLogout", handleLogout);
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (interval) clearInterval(interval);
    };
  }, [refresh, pollIntervalMs]);

  return { user, setUser, isLoading, isMounted };
}
