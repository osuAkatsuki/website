import { hashKey } from "@tanstack/react-query";
import { useDeferredValue, useLayoutEffect, useRef } from "react";
import "./useShownWhileLoading.css";

/**
 * For parts of a page that show something about a choice, such as the scores in a mode. It returns the choice that they
 * can show already: after a change that's the last one, until everything about the new one is loaded. So they stay where
 * they are, and are replaced in one step.
 *
 * The other thing it returns are attributes for the element around them. They dim it until then, and let it fade in with
 * every new choice, even if that was loaded before.
 */
export const useShownWhileLoading = <T>(chosen: T) => {
  const shown = useDeferredValue(chosen);
  const shownKey = hashKey([shown]);
  const isOutdated = shownKey !== hashKey([chosen]);
  const ref = useFadeIn(shownKey);
  return [
    shown,
    { ref, "data-shown": isOutdated ? "outdated" : "current", "aria-busy": isOutdated },
  ] as const;
};

/** Lets an element fade in when the key changes, but not when the page begins, as that has a transition of its own. */
const useFadeIn = (key: string) => {
  const ref = useRef<HTMLDivElement & HTMLTableSectionElement>(null);
  const lastKey = useRef(key);
  useLayoutEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // From as dim as something outdated is. Without an end, it leads to what the styles say by then.
    ref.current?.animate([{ opacity: 0.35, offset: 0 }], { duration: 200, easing: "ease-out" });
  }, [key]);
  return ref;
};
