import { useLayoutEffect, useSyncExternalStore } from "react";

let missing = 0;
const listeners = new Set<() => void>();

const change = (by: number) => {
  missing += by;
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Counts a placeholder as long as it's on the page. */
export const useCountAsMissing = () => {
  // A layout effect, so that it counts before the navigation that shows it is over.
  useLayoutEffect(() => {
    change(1);
    return () => {
      change(-1);
    };
  }, []);
};

/** Returns whether the page has placeholders for parts that are still loading. */
export const useHasMissingParts = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => missing > 0,
    () => false,
  );
