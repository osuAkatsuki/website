import { useEffect } from "react";

/** What Chrome, Firefox and Safari say if a file of the website can't be loaded. */
const missingFile =
  /^(Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed)/;

const storageKey = "reloadedAt";
const pause = 10_000;

/**
 * Loads the page again if the error is that one of our files is gone. That happens in pages that were open while a new
 * version was deployed. If it doesn't help, the error is shown.
 */
export const useReloadIfOutdated = (error: unknown) => {
  useEffect(() => {
    if (!(error instanceof Error && missingFile.test(error.message))) return;
    const now = Date.now();
    if (now - Number(sessionStorage.getItem(storageKey)) < pause) return;
    sessionStorage.setItem(storageKey, String(now));
    window.location.reload();
  }, [error]);
};
