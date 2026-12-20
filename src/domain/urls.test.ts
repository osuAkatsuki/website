import { describe, expect, test } from "vitest";
import { adminPanelUrl, isOwnPage } from "./urls";

describe("isOwnPage", () => {
  test.each(["/", "/doc/tos", "/login?redir=/settings", "?lang=en", "/discordians"])(
    "accepts %s",
    (address) => {
      expect(isOwnPage(address)).toBe(true);
    },
  );
  test.each([
    "https://example.com",
    "//example.com",
    "mailto:support@akatsuki.gg",
    "#content",
    "/discord",
    "/api/v1/ping",
    "/web/replays/1",
    "/static/images/logos/logo.png",
  ])("refuses %s", (address) => {
    expect(isOwnPage(address)).toBe(false);
  });
});

test("adminPanelUrl", () => {
  expect(adminPanelUrl("overview")).toBe("https://old.akatsuki.gg/index.php?p=100");
  expect(adminPanelUrl("player", 1001)).toBe("https://old.akatsuki.gg/index.php?p=103&id=1001");
});
