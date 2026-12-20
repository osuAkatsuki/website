import { hashKey } from "@tanstack/react-query";
import { useDeferredValue } from "react";
import "./useShownWhileLoading.css";

/**
 * For parts of a page that show something about a choice, such as the scores in a mode. It returns the choice that they
 * can show already: after a change that's the last one, until everything about the new one is loaded. So they stay where
 * they are, and are replaced in one step.
 *
 * The other thing it returns are attributes for the element around them, which dims it until then.
 */
export const useShownWhileLoading = <T>(chosen: T) => {
  const shown = useDeferredValue(chosen);
  const isOutdated = hashKey([shown]) !== hashKey([chosen]);
  return [shown, { "data-shown": isOutdated ? "outdated" : "current", "aria-busy": isOutdated }] as const;
};
