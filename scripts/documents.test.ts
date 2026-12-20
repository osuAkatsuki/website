import { describe, expect, test } from "vitest";
import { isOutdated, toHtml } from "./documents.ts";

const html = (text: string) => toHtml(`---\ntitle: Test\n---\n${text}`).trim();

describe("toHtml", () => {
  test("leaves the header out", () => {
    expect(html("\n# Hi")).toBe("<h1>Hi</h1>");
  });
  test("curls quotes, but not those in code", () => {
    expect(html(`Don't type "quit", but \`"exit"\``)).toBe(
      "<p>Don’t type “quit”, but <code>&quot;exit&quot;</code></p>",
    );
  });
  test("finds bold text without spaces around it", () => {
    expect(html("在**“设置”**下")).toBe("<p>在<strong>“设置”</strong>下</p>");
  });
  test.each(["<script>alert(1)</script>", "Hi <b>you</b>", "[a](javascript:alert(1))", "[a](//example.com)"])(
    "refuses %s",
    (text) => {
      expect(() => html(text)).toThrow();
    },
  );
  test("refuses documents without a header", () => {
    expect(() => toHtml("# Hi")).toThrow();
  });
});

test("isOutdated compares which version of the English document was translated", () => {
  const english = "---\ntitle: Test\n---\nHi";
  const translation = "---\ntitle: Test\nreference_version: 3da21a68cc1c53ae326a8b72a4643074\n---\nHallo";
  expect(isOutdated(translation, english)).toBe(false);
  expect(isOutdated(translation, `${english}!`)).toBe(true);
});
