/** As many results as a search shows. */
export const mostResults = 7;

/** Returns which of the results is chosen after an arrow key: the first is 0, and -1 is none, as at the beginning. */
export const chosenAfterKey = (key: "ArrowDown" | "ArrowUp", chosen: number, count: number): number =>
  key === "ArrowDown" ? Math.min(chosen + 1, count - 1) : Math.max(chosen - 1, Math.min(chosen, 0));

/** Returns whether a key is S, or the one in its place if somebody writes with other letters, such as Cyrillic ones. */
export const isSearchKey = ({ key, code }: { key: string; code: string }): boolean =>
  /^[a-z]$/i.test(key) ? key.toLowerCase() === "s" : code === "KeyS";
