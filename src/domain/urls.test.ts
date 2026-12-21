import { describe, expect, test } from "vitest";
import { adminPanelUrl, ownPage } from "./urls";

describe("ownPage", () => {
  const from = "/doc/faq?lang=it";
  const pageOf = (address: string) => {
    const url = ownPage(address, from);
    return url && url.pathname + url.search + url.hash;
  };

  test.each([
    ["/", "/"],
    ["/doc/tos", "/doc/tos"],
    ["/login?redir=/settings", "/login?redir=/settings"],
    ["?p=2", "/doc/faq?p=2"],
    ["connection_guide", "/doc/connection_guide"],
    ["/doc/faq#login", "/doc/faq#login"],
    ["/./doc/tos", "/doc/tos"],
    ["/discordians", "/discordians"],
    ["https://akatsuki.gg/u/1001?mode=0", "/u/1001?mode=0"],
    ["https://www.akatsuki.gg/doc/tos", "/doc/tos"],
    ["HTTPS://AKATSUKI.gg", "/"],
  ])("finds %s at %s", (address, page) => {
    expect(pageOf(address)).toBe(page);
  });
  test.each([
    "https://example.com",
    "?lang=en",
    "/u/1001?mode=0&lang=de",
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
    "/./api/v1/ping",
    "/%2e%2e/api/v1/ping",
    "/\\example.com",
    "https://akatsuki.gg/\\example.com",
    "https://exa mple.com",
    "javascript:alert(1)",
  ])("leaves %s to the browser", (address) => {
    expect(ownPage(address, from)).toBeUndefined();
  });
});

test("adminPanelUrl", () => {
  expect(adminPanelUrl("overview")).toBe("https://old.akatsuki.gg/index.php?p=100");
  expect(adminPanelUrl("player", 1001)).toBe("https://old.akatsuki.gg/index.php?p=103&id=1001");
});
