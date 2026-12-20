// What only a browser can show: nothing moves, menus are on top of everything, and people who can't see the page can use
// it. It opens the website that `vite build` made, on a computer and on a phone.
import axe from "axe-core";
import { type Browser, chromium, type Page as Tab } from "playwright";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { mika, ren } from "./api/data.ts";
import { type Page, pages } from "./pages.ts";
import { startWebsite, userAgent, type VisitorOptions } from "./website.ts";

let website: Awaited<ReturnType<typeof startWebsite>>;
let browser: Browser;

beforeAll(async () => {
  [website, browser] = await Promise.all([startWebsite(), chromium.launch()]);
});

afterAll(async () => {
  await browser.close();
  website.stop();
});

/** Higher than real ones, because shifts only count where they can be seen. */
const screens = {
  computer: { width: 1200, height: 1600 },
  phone: { width: 390, height: 1600 },
} as const;

/** What the page's own script writes down. */
interface Notes {
  shifts: { value: number; moved: string[] }[];
  transitions: number;
}

declare global {
  interface Window {
    notes: Notes;
    axe: typeof axe;
  }
  interface PerformanceEntry {
    value: number;
    sources: { node: Node | null }[];
  }
}

/** Runs in the browser, before everything else on a page. */
const takeNotes = () => {
  window.notes = { shifts: [], transitions: 0 };
  const describeNode = (node: Node | null) =>
    node instanceof Element ? node.outerHTML.slice(0, 120) : (node?.textContent ?? "something");
  new PerformanceObserver((list) => {
    for (const { value, sources } of list.getEntries()) {
      window.notes.shifts.push({ value, moved: sources.map(({ node }) => describeNode(node)) });
    }
  }).observe({ type: "layout-shift", buffered: true });
  const start = document.startViewTransition.bind(document);
  document.startViewTransition = (update) => {
    window.notes.transitions += 1;
    return start(update);
  };
};

const picture = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><path d="M0 0h640v360H0z"/></svg>`;

/** Opens a tab for a new visitor, whose browser reaches nothing but the website and the stand-in for the API. */
const openTab = async (screen: keyof typeof screens, options: VisitorOptions = {}) => {
  const { cookies } = website.visit(options);
  const context = await browser.newContext({
    viewport: screens[screen],
    baseURL: website.origin,
    userAgent,
  });
  await context.addCookies(
    Object.entries(cookies).map(([name, value]) => ({ name, value, url: website.origin })),
  );
  await context.addInitScript(takeNotes);
  context.setDefaultTimeout(10_000);
  const errors: string[] = [];
  /** What the browser itself asked the API for. */
  const asked: string[] = [];

  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === website.origin && !url.pathname.startsWith("/api/")) return route.continue();
    if (url.origin === website.origin || url.host === "c.akatsuki.gg") {
      asked.push(url.pathname + url.search);
      const response = await route.fetch({ url: website.api + url.pathname + url.search });
      return route.fulfill({
        response,
        headers: { ...response.headers(), "access-control-allow-origin": "*" },
      });
    }
    switch (request.resourceType()) {
      case "image":
        return route.fulfill({ contentType: "image/svg+xml", body: picture });
      case "media":
        return route.fulfill({ contentType: "audio/mpeg", body: "" });
      case "stylesheet":
        return route.fulfill({ contentType: "text/css", body: "" });
      default:
        errors.push(`The page wants ${url.href}`);
        return route.abort();
    }
  });

  const tab = await context.newPage();
  tab.on("pageerror", (error) => errors.push(error.message));
  tab.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") errors.push(message.text());
  });
  return { tab, errors, asked, close: () => context.close() };
};

/** Waits until everything is there. */
const settle = async (tab: Tab) => {
  await tab.waitForLoadState("networkidle");
  await tab.waitForFunction(
    () => !document.querySelector(".loading-rows, .navigation-progress.running, [data-shown=outdated]"),
  );
  // Shifts are known a frame later.
  await tab.waitForTimeout(100);
};

/** Returns what moved so far, if people would notice. */
const shiftsOn = async (tab: Tab) => {
  const { shifts } = await tab.evaluate(() => window.notes);
  const total = shifts.reduce((sum, { value }) => sum + value, 0);
  return total > 0.01 ? shifts : [];
};

const violationsOn = async (tab: Tab) => {
  await tab.evaluate(axe.source);
  const violations = await tab.evaluate(async () => {
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
    return (await window.axe.run(document, { runOnly: tags, preload: false })).violations;
  });
  return violations.map(({ id, nodes }) => ({ id, where: nodes.map(({ html }) => html.slice(0, 200)) }));
};

/** Opens the menus one after the other, and returns what's in them that something else covers. */
const coveredInMenus = async (tab: Tab) => {
  const covered: string[] = [];
  // Their whole area has to open them, and not only the text in the middle.
  for (const menu of await tab.locator("#navbar .dropdown:visible").all()) {
    await menu.click({ position: { x: 3, y: 3 } });
    if (!/\bactive\b/.test((await menu.getAttribute("class")) ?? "")) covered.push(await menu.innerText());
    await tab.keyboard.press("Escape");
  }
  const buttons = tab.locator(".dropdown > button:visible, #mobile-menu-toggle:visible");
  for (const button of await buttons.all()) {
    await button.click();
    // They slide in, which takes longer on a busy computer.
    await tab.evaluate(async () => {
      const menus = document.querySelectorAll(".dropdown.active > .menu, .phone-menu-panel");
      const animations = [...menus].flatMap((menu) => menu.getAnimations({ subtree: true }));
      await Promise.all(animations.map(({ finished }) => finished));
    });
    covered.push(
      ...(await tab.evaluate(() => {
        const items = document.querySelectorAll(
          ".dropdown.active > .menu > .item, .phone-menu-panel .single",
        );
        const isOnTop = (item: Element) => {
          const { x, y, width, height } = item.getBoundingClientRect();
          return item.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        };
        if (items.length === 0) return ["This menu doesn't open."];
        return [...items].filter((item) => !isOnTop(item)).map(({ outerHTML }) => outerHTML.slice(0, 200));
      })),
    );
    await button.click();
  }
  return covered;
};

const visitorOf = ({ players }: Page) => (players ? { player: mika } : {});

const wait = (milliseconds: number) =>
  new Promise<undefined>((resolve) => {
    setTimeout(resolve, milliseconds);
  });

/** Parts of a page arrive one after the other, the last ones first. */
const partsFromTheEnd = ({ parts = {} }: Page) => {
  const paths = Object.keys(parts).reverse();
  return (path: string) => wait(paths.indexOf(path) * 250);
};

/** Something to choose on a page, and the menu that it's in. */
const choices: { address: string; choice: string; menu?: string }[] = [
  { address: "/", choice: "Relax" },
  { address: "/leaderboard", choice: "Taiko" },
  { address: "/leaderboard", choice: "Brazil" },
  { address: "/clans", choice: "Taiko" },
  { address: "/clans", choice: "Performance Rankings" },
  { address: "/c/1", choice: "Taiko" },
  { address: "/b/7000002", choice: "Relax" },
  // With the letter that is a star in the font for icons
  { address: "/b/7000002", choice: "osu! Hard ( \uf005 3.97)", menu: ".difficulty-menu > button" },
  { address: `/u/${ren}`, choice: "Relax" },
  { address: `/u/${ren}`, choice: "PP" },
];

describe.each(["computer", "phone"] as const)("on a %s", (screen) => {
  describe.concurrent.each(pages)("$address", (page) => {
    const { address, parts } = page;

    test("opens", async () => {
      const { tab, errors, asked, close } = await openTab(screen, visitorOf(page));
      await tab.goto(address);
      await settle(tab);
      expect(await shiftsOn(tab)).toEqual([]);
      const violations = await violationsOn(tab);
      expect(violations.map(({ id }) => id)).toEqual([]);
      expect(asked, "what the server loaded already").toEqual([]);
      expect(errors).toEqual([]);
      expect(await coveredInMenus(tab)).toEqual([]);
      await close();
    });

    test("comes after another page", async () => {
      const visitor = { ...visitorOf(page), before: partsFromTheEnd(page) };
      const { tab, errors, asked, close } = await openTab(screen, visitor);
      await tab.goto("/patcher");
      await settle(tab);
      await tab.evaluate((next) => {
        window.notes = { shifts: [], transitions: 0 };
        // The router notices it, as if somebody clicked on a link.
        history.pushState({}, "", next);
      }, address);
      await tab.waitForTimeout(500);
      await settle(tab);
      expect(await shiftsOn(tab)).toEqual([]);
      expect(asked.filter((path, index) => asked.indexOf(path) !== index)).toEqual([]);
      expect(errors).toEqual([]);
      expect(await tab.evaluate(() => window.notes.transitions)).toBe(address === "/patcher" ? 0 : 1);
      await close();
    });

    if (!parts) return;

    for (const last of Object.keys(parts)) {
      test(`stays where it is when ${last} comes last`, async () => {
        const before = (path: string) => (path === last ? wait(700) : undefined);
        const { tab, close } = await openTab(screen, { ...visitorOf(page), before });
        await tab.goto(address);
        await settle(tab);
        expect(await shiftsOn(tab)).toEqual([]);
        await close();
      });
    }

    test("says which parts are missing", async () => {
      const before = (path: string) => (path in parts ? "status 500" : undefined);
      const { tab, close } = await openTab(screen, { ...visitorOf(page), before });
      await tab.goto(address);
      // The browser tries it again a few times first.
      const problem = tab.getByText("An error occurred while contacting the Akatsuki API.");
      await problem.filter({ visible: true }).first().waitFor();
      await settle(tab);
      const content = await tab.locator("main").innerHTML();
      expect(Object.values(parts).filter((text) => content.includes(text))).toEqual([]);
      expect(content).not.toContain("Internal Server Error");
      expect(await tab.locator("h1").count()).toBe(1);
      await close();
    });
  });

  test.concurrent("badges have any icon, and other pages only load those that the code has", async () => {
    const { tab, close } = await openTab(screen);
    const fonts: string[] = [];
    tab.on("request", (request) => {
      if (/\/solid-\d/.test(request.url())) fonts.push(request.url());
    });
    await tab.goto("/leaderboard");
    await settle(tab);
    expect(fonts).toEqual([]);
    await tab.goto(`/u/${ren}`);
    await settle(tab);
    const icon = await tab.locator(".badge i").evaluate((element) => {
      const { content, fontFamily, fontWeight } = getComputedStyle(element, "::before");
      return { content, isLoaded: document.fonts.check(`${fontWeight} 14px ${fontFamily}`, content) };
    });
    expect(icon).toEqual({ content: '"\uf186"', isLoaded: true });
    expect(fonts).toHaveLength(1);
    await close();
  });

  test("a profile still has its rank if nobody knows the best one", async () => {
    const before = (path: string) => (path === "/profile-history/peak-rank" ? "status 500" : undefined);
    const { tab, close } = await openTab(screen, { before });
    await tab.goto(`/u/${mika}`);
    const row = tab.locator(".peak-rank");
    await row.getByText("N/A").waitFor();
    expect(await tab.locator(".profile-rank").first().innerText()).toBe("# 7");
    await close();
  });

  test.concurrent.each(choices)("$choice on $address", async ({ address, choice, menu }) => {
    let answers = Promise.resolve(undefined);
    const { tab, errors, close } = await openTab(screen, { player: mika, before: () => answers });
    await tab.goto(address);
    await settle(tab);
    const { promise, resolve: letAnswer } = Promise.withResolvers<undefined>();
    answers = promise;
    await tab.evaluate(() => {
      window.notes = { shifts: [], transitions: 0 };
    });

    if (menu) await tab.click(menu);
    const named = { name: choice, exact: true };
    const link = tab.getByRole("link", named).or(tab.getByRole("button", named)).first();
    // The menu of difficulties has another button with the same name afterwards.
    const chosen = await link.elementHandle();
    await link.click();
    await tab.locator("[data-shown=outdated]").first().waitFor();
    expect(
      (await chosen.getAttribute("aria-current")) ?? (await chosen.getAttribute("aria-pressed")),
    ).toMatch(/true|page/);
    expect(await tab.locator(".loading-rows, .navigation-progress").count()).toBe(0);

    letAnswer(undefined);
    await settle(tab);
    expect(await tab.evaluate(() => window.notes.transitions)).toBe(0);
    expect(await shiftsOn(tab)).toEqual([]);
    expect(errors).toEqual([]);
    await close();
  });
});
