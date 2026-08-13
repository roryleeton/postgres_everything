"use client";

import { useEffect, useState } from "react";

/**
 * Returns `value` after it has stopped changing for `delayMs`.
 *
 * Used to keep the search bar from firing a request on every keystroke. Note
 * this debounces the *value*, not the request — cancelling in-flight requests
 * is the caller's job.
 *
 * @param value - The rapidly-changing value to debounce.
 * @param delayMs - Quiet period, in milliseconds, before the value settles.
 * @returns The most recent value that stayed unchanged for `delayMs`.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
