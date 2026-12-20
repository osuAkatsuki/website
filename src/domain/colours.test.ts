import { expect, test } from "vitest";
import { isColour, withSixDigits } from "./colours";

test.each(["#abc", "#A0b1C2"])("%s is a colour", (text) => {
  expect(isColour(text)).toBe(true);
});

test.each(["", "red", "#abcd", "#abc;position:fixed", "#abc\n", "url(https://example.com)"])(
  "%j isn't a colour",
  (text) => {
    expect(isColour(text)).toBe(false);
  },
);

test.each([
  ["#f6a", "#ff66aa"],
  ["#12ABef", "#12ABef"],
])("%s is %s", (colour, expected) => {
  expect(withSixDigits(colour)).toBe(expected);
});
