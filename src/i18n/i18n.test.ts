import { describe, expect, test } from "vitest";
import { parseRichText } from "./richText";
import { translate } from "./translate";

describe("translate", () => {
  test("fills in values", () => {
    expect(translate({}, "{{ count }} online", { count: 3 })).toBe("3 online");
  });
  test("uses the translation, whose values can be in another order", () => {
    const texts = { "{{ a }} before {{ b }}": "{{ b }} nach {{ a }}" };
    expect(translate(texts, "{{ a }} before {{ b }}", { a: 1, b: 2 })).toBe("2 nach 1");
  });
  test("is English without a translation", () => {
    expect(translate({}, "Scores")).toBe("Scores");
  });
});

describe("parseRichText", () => {
  test("finds tags, links and values", () => {
    expect(parseRichText("Hi <b>{{ player }}</b>,<br>see <a href='/doc/tos'>the rules</a>")).toEqual([
      { kind: "text", text: "Hi " },
      { kind: "element", tag: "b", children: [{ kind: "value", name: "player" }] },
      { kind: "text", text: "," },
      { kind: "element", tag: "br", children: [] },
      { kind: "text", text: "see " },
      { kind: "element", tag: "a", href: "/doc/tos", children: [{ kind: "text", text: "the rules" }] },
    ]);
  });
  test("attributes other than addresses don't count", () => {
    expect(parseRichText("<button id='x' onclick='y()'>Everyone</button>")).toEqual([
      { kind: "element", tag: "button", children: [{ kind: "text", text: "Everyone" }] },
    ]);
  });
  test.each(["<script>x</script>", "<b>open", "closed</b>", "<b><i>crossed</b></i>"])(
    "refuses %s",
    (text) => {
      expect(() => parseRichText(text)).toThrow();
    },
  );
});
