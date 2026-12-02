'use client';

import { useEffect, useState } from 'react';

const PREFIX = 'legi.view.';

function read<T>(key: string, initial: T): T {
  try {
    const raw = sessionStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : initial;
  } catch {
    return initial;
  }
}

/**
 * useState kept in this tab's sessionStorage: opening a result and pressing
 * Back shows the same view. Views mount after sign-in (no server markup), so
 * the first render may read storage.
 */
export function useSessionState<T>(key: string, initial: T): [T, (next: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => (typeof window === 'undefined' ? initial : read(key, initial)));
  useEffect(() => {
    try {
      sessionStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Private mode or full storage: memory only.
    }
  }, [key, value]);
  return [value, setValue];
}
