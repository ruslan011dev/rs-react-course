import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  parse: (value: unknown) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStored(key, initialValue, parse));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // The list stays in memory when storage is full or unavailable.
    }
  }, [key, value]);

  return [value, setValue];
}

function readStored<T>(key: string, initialValue: T, parse: (value: unknown) => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return initialValue;
    }
    return parse(JSON.parse(raw) as unknown);
  } catch {
    return initialValue;
  }
}
