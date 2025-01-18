import { useCallback, useEffect, useRef, useState } from "react";

const SWIPE_THRESHOLD_PX = 50;

/**
 * Shared state for "N cards visible at a time" carousels.
 *
 * Tracks the first visible card, clamps it whenever the viewport changes how many cards
 * fit, and provides ready-made keyboard and touch-swipe handlers.
 */
export function useCarouselIndex(totalItems: number, visibleCount: number) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const maxIndex = Math.max(totalItems - visibleCount, 0);
  const totalPages = Math.max(Math.ceil(totalItems / visibleCount), 1);
  const activePage = Math.min(Math.floor(currentIndex / visibleCount), totalPages - 1);

  // Keep the index valid when the viewport (and visibleCount) changes
  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const goTo = useCallback(
    (index: number) => setCurrentIndex(Math.min(Math.max(index, 0), maxIndex)),
    [maxIndex]
  );
  const next = useCallback(
    () => setCurrentIndex((prev) => Math.min(prev + 1, maxIndex)),
    [maxIndex]
  );
  const prev = useCallback(() => setCurrentIndex((p) => Math.max(p - 1, 0)), []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > SWIPE_THRESHOLD_PX) {
      if (deltaX < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  return {
    currentIndex,
    maxIndex,
    totalPages,
    activePage,
    goTo,
    next,
    prev,
    onKeyDown,
    onTouchStart,
    onTouchEnd,
  };
}
