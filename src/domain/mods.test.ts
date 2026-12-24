import { expect, test } from "vitest";
import {
  filterModsOf,
  modFilterBits,
  modFilterOf,
  modFilterText,
  modsOf,
  parseModFilter,
  scoreMultiplier,
  speedOf,
  toggleMod,
} from "./mods";

const acronyms = (bits: number) =>
  modsOf(bits)
    .map((mod) => mod.acronym)
    .join("");

const bits = { NF: 1, TD: 4, HD: 8, HR: 16, SD: 32, DT: 64, RX: 128, HT: 1 << 8, NC: 512, PF: 16384 };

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

test.each([
  ["HDDT", ["HD", "DT"]],
  ["dthd", ["HD", "DT"]],
  ["NM", []],
  ["", undefined],
  ["HDX", undefined],
  ["HDHD", undefined],
  ["HDSD", undefined],
  ["DHDT", undefined],
])("an address with the mods %o filters by %o", (text, mods) => {
  expect(parseModFilter(text)).toEqual(mods);
});

test("mods are written as players do", () => {
  expect(modFilterText(["HD", "DT"])).toBe("HDDT");
  expect(modFilterText([])).toBe("NM");
});

test("a filter has the bits of its mods", () => {
  expect(modFilterBits(["HD", "DT"])).toBe(bits.HD | bits.DT);
  expect(modFilterBits([])).toBe(0);
});

test("a mod can be added and removed, and replaces what it doesn't go with", () => {
  expect(toggleMod([], "DT")).toEqual(["DT"]);
  expect(toggleMod(["DT"], "HD")).toEqual(["HD", "DT"]);
  expect(toggleMod(["HD", "DT"], "HT")).toEqual(["HT", "HD"]);
  expect(toggleMod(["EZ", "DT"], "HR")).toEqual(["DT", "HR"]);
  expect(toggleMod(["HD", "DT"], "HD")).toEqual(["DT"]);
  expect(toggleMod(["HD"], "HD")).toBeUndefined();
  expect(toggleMod(["HD", "DT"], "FI")).toEqual(["FI", "DT"]);
});

test("only plays of mania can be filtered by Fade In", () => {
  expect(filterModsOf(3)).toContain("FI");
  expect(filterModsOf(0)).not.toContain("FI");
  expect(modFilterOf(filterModsOf(3), ["FI", "DT"])).toEqual(["FI", "DT"]);
  expect(modFilterOf(filterModsOf(0), ["FI", "DT"])).toBeUndefined();
  expect(modFilterOf(filterModsOf(0), [])).toEqual([]);
});

test("mods change how fast a beatmap is", () => {
  expect([bits.HD | bits.DT, bits.HT, bits.HR, 0].map(speedOf)).toEqual([1.5, 0.75, 1, 1]);
});
