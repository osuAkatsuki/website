import { expect, test } from "vitest";
import { usernamePattern } from "./accounts";

// This is how browsers read the pattern of an input. They ignore those that aren't valid.
const pattern = new RegExp(`^(?:${usernamePattern})$`, "v");

test.each(["Aika", "ab", "fifteen letters", "[toy]_-"])("%s can be a username", (name) => {
  expect(pattern.test(name)).toBe(true);
});

test.each(["a", "sixteen  letters", "Ä ä", "a<b>", ""])("%j can't", (name) => {
  expect(pattern.test(name)).toBe(false);
});
