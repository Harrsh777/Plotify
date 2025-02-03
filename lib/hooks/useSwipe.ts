import { useRef } from "react";

interface UseSwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  /** Minimum horizontal travel, in px, before a touch counts as a swipe */
  thresholdPx?: number;
}

/**
 * Horizontal swipe detection for touch screens.
 * Spread the returned handlers onto the element that should react to swipes.
 */
export function useSwipe({ onSwipeLeft, onSwipeRight, thresholdPx = 50 }: UseSwipeOptions) {
  const startX = useRef<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current === null) return;

    const deltaX = e.changedTouches[0].clientX - startX.current;
    startX.current = null;

    if (Math.abs(deltaX) < thresholdPx) return;
    if (deltaX < 0) onSwipeLeft?.();
    else onSwipeRight?.();
  };

  return { onTouchStart, onTouchEnd };
}
