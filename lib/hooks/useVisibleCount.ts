import { useEffect, useState } from "react";

export interface CountBreakpoint {
  /** Applies while window.innerWidth is below this value (px) */
  below: number;
  count: number;
}

// Mirrors the Tailwind sm / md / lg breakpoints used across the site
export const DEFAULT_CARD_BREAKPOINTS: CountBreakpoint[] = [
  { below: 640, count: 1 },
  { below: 768, count: 2 },
  { below: 1024, count: 3 },
];

/**
 * Returns how many cards a carousel should show for the current window width.
 * Renders with `fallback` first (so server and client markup match), then updates after mount.
 */
export function useVisibleCount(
  breakpoints: CountBreakpoint[] = DEFAULT_CARD_BREAKPOINTS,
  fallback: number = 4
): number {
  const [count, setCount] = useState(fallback);

  useEffect(() => {
    const update = () => {
      const match = breakpoints.find((bp) => window.innerWidth < bp.below);
      setCount(match ? match.count : fallback);
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [breakpoints, fallback]);

  return count;
}
