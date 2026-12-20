import { describe, expect, test } from "vitest";
import { matchLanguage } from "./languages";

describe("matchLanguage", () => {
  test.each([
    [undefined, "en"],
    ["de-AT,de;q=0.9,en;q=0.8", "de"],
    ["en;q=0.5,fr", "fr"],
    ["nb-NO,sv;q=0.5", "sv"],
    ["pt-PT", "pt"],
    ["zh-Hant-HK", "zh-TW"],
    ["zh-TW,zh;q=0.9", "zh-TW"],
    ["zh-CN", "zh"],
    ["de;q=0,pl;q=0.1", "pl"],
    ["*", "en"],
  ])("%s is %s", (header, expected) => {
    expect(matchLanguage(header)).toBe(expected);
  });
});
