// Checks the addresses in everything that the repository has, also in documents and translations.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter((file) => /\.(ts|tsx|js|json|md|css|html|yml|yaml)$/.test(file) && file !== "pnpm-lock.yaml");

const filesWith = (pattern: RegExp, among: readonly string[] = files) =>
  among.filter((file) => pattern.test(readFileSync(file, "utf8")));

test("nothing leads to the domain that we lost", () => {
  // Written in parts, so that this file doesn't have it either.
  const lost = new RegExp(["akatsuki", "pw"].join("\\."), "i");
  expect(filesWith(lost)).toEqual([]);
});

test("documents and translations link to our pages by their path", () => {
  // As in [rules](https://akatsuki.gg/doc/tos), or <a href='https://akatsuki.gg/team'>. A path works on any address.
  const wholeAddress = /(\]\(|href=['"])https?:\/\/(www\.)?akatsuki\.gg\b/i;
  const texts = files.filter((file) => file.startsWith("docs/") || file.startsWith("src/i18n/translations/"));
  expect(texts.length).toBeGreaterThan(100);
  expect(filesWith(wholeAddress, texts)).toEqual([]);
});
