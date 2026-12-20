import { expect, test } from "vitest";
import { formatCompact } from "./format";

test.each([
  [0, "0"],
  [999, "999"],
  [12_345, "12.3K"],
  [96_412_883_120, "96.4B"],
  [1_004_220_118_337, "1T"],
])("formats %d in short as %s", (value, short) => {
  expect(formatCompact(value)).toBe(short);
});
