import { useCallback, useEffect, useRef, useState } from "react";

export type CopyStatus = "idle" | "copied" | "failed";

/**
 * Copies text to the clipboard and exposes a short-lived status for UI feedback.
 * The status returns to "idle" after `resetMs`, and the pending timer is cleared on unmount
 * so a late timeout can't update an unmounted component.
 */
export function useCopyToClipboard(resetMs: number = 2500) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  useEffect(() => clearTimer, []);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      clearTimer();

      let succeeded = false;
      try {
        await navigator.clipboard.writeText(text);
        succeeded = true;
      } catch {
        succeeded = false;
      }

      setStatus(succeeded ? "copied" : "failed");
      timerRef.current = setTimeout(() => setStatus("idle"), resetMs);
      return succeeded;
    },
    [resetMs]
  );

  const reset = useCallback(() => {
    clearTimer();
    setStatus("idle");
  }, []);

  return { status, copy, reset };
}
