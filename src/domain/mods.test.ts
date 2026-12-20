import { expect, test } from "vitest";
import { modsOf, scoreMultiplier } from "./mods";

const acronyms = (bits: number) =>
  modsOf(bits)
    .map((mod) => mod.acronym)
    .join("");

const bits = { NF: 1, TD: 4, HD: 8, HR: 16, SD: 32, DT: 64, RX: 128, NC: 512, PF: 16384 };

test("no mods", () => {
  expect(modsOf(0)).toEqual([]);
});

test("mods are shown by type, then alphabetically", () => {
  expect(acronyms(bits.HR | bits.HD | bits.DT)).toBe("DTHDHR");
  expect(acronyms(bits.TD | bits.RX | bits.HD | bits.NF)).toBe("NFHDRXTD");
});

test("Nightcore and Perfect replace what they include", () => {
  expect(acronyms(bits.NC | bits.DT)).toBe("NC");
  expect(acronyms(bits.PF | bits.SD)).toBe("PF");
});

test("multipliers are multiplied, and depend on the mode", () => {
  const mods = modsOf(bits.HD | bits.HR);
  expect(scoreMultiplier(mods, 0)).toBe(1.12);
  expect(scoreMultiplier(mods, 2)).toBe(1.19);
});

test("there's no multiplier with Relax", () => {
  expect(scoreMultiplier(modsOf(bits.HD | bits.RX), 0)).toBeUndefined();
});
