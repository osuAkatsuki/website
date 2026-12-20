import { expect, test } from "vitest";
import { iconClasses } from "./badges";

test.each(["fa-solid fa-heart", "fa-spin-pulse fa-graduation-cap", "grey fa-trophy", "angle double right"])(
  "%s is an icon",
  (entered) => {
    expect(iconClasses(entered)).toBe(entered);
  },
);

test.each([
  ["what isn't a class", '" heart outline " , pink ,', "heart outline pink"],
  ["what would cover the page", "ui active page dimmer", "active page dimmer"],
  ["our own classes", "popup-dialog heart", "heart"],
  ["everything else", "<script> a;b", ""],
])("leaves out %s", (_, entered, classes) => {
  expect(iconClasses(entered)).toBe(classes);
});
