import { globSync, readFileSync } from "node:fs";
import ts from "typescript";
import { expect, test } from "vitest";

/** Returns the attributes of all <form> in a file that are written out, such as { method: "post" }. */
const formsIn = (file: string): Record<string, string>[] => {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const forms: Record<string, string>[] = [];
  const visit = (node: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText() === "form"
    ) {
      const attributes = node.attributes.properties.flatMap((attribute) =>
        ts.isJsxAttribute(attribute) && attribute.initializer && ts.isStringLiteral(attribute.initializer)
          ? [[attribute.name.getText(), attribute.initializer.text]]
          : [],
      );
      forms.push(Object.fromEntries(attributes) as Record<string, string>);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return forms;
};

// Browsers send a form themselves if somebody is faster than our scripts. Other methods put passwords into the address.
test("forms never put what was entered into an address", () => {
  const forms = globSync("src/**/*.tsx").flatMap((file) =>
    formsIn(file).map(({ method }) => ({ file, method })),
  );
  expect(forms).not.toEqual([]);
  expect(forms.filter(({ method }) => method !== "post")).toEqual([]);
});
