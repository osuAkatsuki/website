import { useEffect, useState } from "react";

/** Returns a text once it hasn't changed for a while, in milliseconds. Until then, it's the one before. */
export const useDebouncedValue = (value: string, pause: number): string => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, pause);
    return () => {
      clearTimeout(timer);
    };
  }, [value, pause]);
  return debounced;
};
