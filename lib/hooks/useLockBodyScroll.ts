import { useEffect } from "react";

/**
 * Prevents the page behind a modal from scrolling while `locked` is true.
 *
 * The previous overflow value is restored on cleanup, so nested or repeated
 * locks don't leave the page stuck in a non-scrollable state.
 */
export function useLockBodyScroll(locked: boolean = true): void {
  useEffect(() => {
    if (!locked) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [locked]);
}
