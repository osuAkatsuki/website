import { describe, expect, test } from "vitest";
import { adminPanelUrl, ownPage } from "./urls";

describe("ownPage", () => {
  test.each([
    ["/", "/"],
    ["/doc/tos", "/doc/tos"],
    ["/login?redir=/settings", "/login?redir=/settings"],
    ["?lang=en", "?lang=en"],
    ["/discordians", "/discordians"],
    ["https://akatsuki.gg/u/1001?mode=0", "/u/1001?mode=0"],
    ["https://www.akatsuki.gg/doc/tos", "/doc/tos"],
    ["https://AKATSUKI.gg", "/"],
  ])("finds %s at %s", (address, page) => {
    expect(ownPage(address)).toBe(page);
  });
  test.each([
    "https://example.com",
    "https://akatsuki.gg.example.com/u/1",
    "https://a.akatsuki.gg/1001",
    "http://akatsuki.gg/u/1",
    "//example.com",
    "mailto:support@akatsuki.gg",
    "#content",
    "/discord",
    "https://akatsuki.gg/discord",
    "/api/v1/ping",
    "/web/replays/1",
    "/d/1",
    "/static/images/logos/logo.png",
  ])("leaves %s to the browser", (address) => {
    expect(ownPage(address)).toBeUndefined();
  });
});

test("adminPanelUrl", () => {
  expect(adminPanelUrl("overview")).toBe("https://old.akatsuki.gg/index.php?p=100");
  expect(adminPanelUrl("player", 1001)).toBe("https://old.akatsuki.gg/index.php?p=103&id=1001");
});
