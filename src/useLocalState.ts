import { useEffect, useState } from 'react';

export type SaveState = { ready: boolean; message: string };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw) as T;
  } catch {
    /* unreadable or blocked storage: fall back to the initial value */
  }
  return fallback;
}

/**
 * State that survives a page reload by writing to localStorage.
 * Returns the value, the setter (value or updater function), and a save status.
 */
export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));
  const [state, setState] = useState<SaveState>({ ready: true, message: 'محفوظة على الجهاز.' });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setState({ ready: true, message: 'محفوظة على الجهاز.' });
    } catch {
      setState({ ready: true, message: 'التخزين غير متاح في هذا المتصفح.' });
    }
  }, [key, value]);

  return [value, setValue, state] as const;
}
