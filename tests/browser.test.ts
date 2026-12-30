// What only a browser can show: nothing moves, menus are on top of everything, and people who can't see the page can use
// it. It opens the website that `vite build` made, on a computer and on a phone.
import axe from "axe-core";
import { type Locator, type Browser, chromium, type Page as Tab, type Request } from "playwright";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { languages } from "#/domain/languages";
import { longName, mika, newcomer, ren } from "./api/data.ts";
import { type Page, pages } from "./pages.ts";
import { ahead, setClock } from "./clock.ts";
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

/** A single pixel */
const picturePng =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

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
  await context.addInitScript(setClock, ahead);
  await context.addInitScript(takeNotes);
  context.setDefaultTimeout(10_000);
  context.on("page", countRequests);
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
  const close = async () => {
    // Answers can still be on their way.
    await context.unrouteAll({ behavior: "ignoreErrors" });
    await context.close();
  };
  return { tab, errors, asked, close };
};

const wait = (milliseconds: number) =>
  new Promise<undefined>((resolve) => {
    setTimeout(resolve, milliseconds);
  });

/** How many requests each tab has started, and which of them have no answer yet. */
const requestsOf = new WeakMap<Tab, { started: number; waiting: Set<Request> }>();

const countRequests = (tab: Tab) => {
  const waiting = new Set<Request>();
  const requests = { started: 0, waiting };
  requestsOf.set(tab, requests);
  tab.on("request", (request) => {
    requests.started += 1;
    waiting.add(request);
  });
  tab.on("requestfinished", (request) => waiting.delete(request));
  tab.on("requestfailed", (request) => waiting.delete(request));
};

/** Waits until the page has drawn everything, and has nothing left to do. */
const waitUntilIdle = (tab: Tab) =>
  tab.evaluate(async () => {
    // What was drawn first can lead to something else.
    for (let round = 0; round < 2; round += 1) {
      await new Promise((resolve) => {
        // After a resize, Chromium sometimes doesn't say that it's idle until something else happens.
        requestAnimationFrame(() => requestIdleCallback(resolve, { timeout: 1000 }));
      });
    }
  });

/** Like Playwright's "networkidle", which always waits half a second longer. */
const waitForRequests = async (tab: Tab) => {
  await tab.waitForLoadState();
  const requests = requestsOf.get(tab);
  if (!requests) throw new Error("Nobody counts the requests of this tab.");
  const deadline = Date.now() + 10_000;
  let started: number;
  do {
    while (requests.waiting.size > 0) {
      if (Date.now() > deadline) {
        throw new Error(`No answer: ${[...requests.waiting].map((request) => request.url()).join(", ")}`);
      }
      await wait(10);
    }
    ({ started } = requests);
    await waitUntilIdle(tab);
  } while (requests.started !== started);
};

/** Skips to the end of everything that moves or fades in, and returns if there was nothing. */
const finishAnimations = () => {
  const running = document.getAnimations().filter(
    ({ playState, effect, timeline }) =>
      playState === "running" &&
      effect?.getTiming().iterations !== Infinity &&
      // Not what follows scrolling, which has no end
      timeline === document.timeline,
  );
  for (const animation of running) animation.finish();
  return running.length === 0;
};

/** Waits until everything is there. */
const settle = async (tab: Tab) => {
  await waitForRequests(tab);
  await tab.waitForFunction(
    () => !document.querySelector(".loading-rows, .navigation-progress.running, [data-shown=outdated]"),
  );
  // What fades in is too faint to read until it's there, and accessibility checks would say so.
  await tab.waitForFunction(finishAnimations);
  // Shifts are known a frame later.
  await waitUntilIdle(tab);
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

/** Returns the icons that can't be drawn, as the page doesn't have their style, or no font has them. */
const missingIconsOn = (tab: Tab) =>
  tab.evaluate(async () => {
    const missing: string[] = [];
    for (const icon of document.querySelectorAll('i[class*="fa-"]')) {
      const { content, fontFamily, fontWeight } = getComputedStyle(icon, "::before");
      const fonts = await document.fonts.load(`${fontWeight} 14px ${fontFamily}`, content);
      if (!content.startsWith('"') || fonts.length === 0) missing.push(icon.className);
    }
    return missing;
  });

/** Opens the menus one after the other, and returns what's in them that something else covers. */
const coveredInMenus = async (tab: Tab) => {
  const covered: string[] = [];
  // Their whole area has to open them, and not only the text in the middle.
  for (const menu of await tab.locator("#navbar .menu-dropdown:visible").all()) {
    await menu.click({ position: { x: 3, y: 3 } });
    if (!/\bactive\b/.test((await menu.getAttribute("class")) ?? "")) covered.push(await menu.innerText());
    await tab.keyboard.press("Escape");
  }
  const buttons = tab.locator(".menu-dropdown > button:visible, #mobile-menu-toggle:visible");
  for (const button of await buttons.all()) {
    await button.click();
    // They slide in.
    await tab.waitForFunction(finishAnimations);
    covered.push(
      ...(await tab.evaluate(() => {
        const items = document.querySelectorAll(
          ".menu-dropdown.active > .menu > .item, .phone-menu-panel .single",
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

/** Parts of a page arrive one after the other, the last ones first. */
const partsFromTheEnd = ({ parts = {} }: Page) => {
  const paths = Object.keys(parts).reverse();
  return (path: string) => wait(Math.max(0, paths.indexOf(path)) * 250);
};

/**
 * Something to choose on a page, the menu that it's in, and where it is if its name is there twice. `resizes` says that
 * it shows a list of another length, which moves what's below it. `shows` is a text that's there after the choice.
 */
const choices: {
  address: string;
  choice: string;
  menu?: string;
  within?: string;
  resizes?: true;
  shows?: string;
  /** The page has loaded it already, so nothing is outdated for long enough to see it. */
  isLoaded?: boolean;
}[] = [
  { address: "/", choice: "Relax" },
  { address: "/leaderboard", choice: "Taiko" },
  { address: "/leaderboard", choice: "Score" },
  { address: "/leaderboard", choice: "Clans", resizes: true },
  { address: "/leaderboard", choice: "Top plays", resizes: true },
  { address: "/leaderboard?mode=3", choice: "7K" },
  { address: "/leaderboard?mode=3&keys=4", choice: "Taiko" },
  { address: "/leaderboard?of=plays", choice: "HD", within: ".mod-filter", resizes: true },
  { address: "/leaderboard?of=clans", choice: "Taiko" },
  { address: "/leaderboard?of=clans", choice: "Performance", within: "[aria-label='Ranked by']" },
  { address: "/c/1", choice: "Taiko" },
  { address: "/b/7000002", choice: "Relax" },
  { address: "/b/7000002", choice: "osu! Hard 3.97", menu: ".difficulty-menu > button" },
  // Ren pinned scores in vanilla only.
  { address: `/u/${ren}`, choice: "Relax", resizes: true },
  { address: `/u/${ren}`, choice: "Performance", isLoaded: true },
  { address: `/u/${ren}`, choice: "All", within: ".history-days", shows: "Best ever: #5" },
  { address: `/u/${ren}`, choice: "First places 12", resizes: true, isLoaded: true, shows: "Night Song 41" },
  { address: `/u/${ren}`, choice: "Recent", resizes: true, shows: "Night Song 61" },
  { address: `/u/${ren}`, choice: "Most played", resizes: true, shows: "Night Song 81" },
];

describe.each(["computer", "phone"] as const)("on a %s", (screen) => {
  describe.each(pages)("$address", (page) => {
    const { address, parts } = page;

    test("opens", async () => {
      const { tab, errors, asked, close } = await openTab(screen, visitorOf(page));
      await tab.goto(address);
      // The other tests skip animations. Here they play, and what moves a moment later is noticed too.
      await tab.waitForTimeout(500);
      await settle(tab);
      expect(await shiftsOn(tab)).toEqual([]);
      expect(await missingIconsOn(tab)).toEqual([]);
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

  test("only pages with badges load more icons than our code uses", async () => {
    const { tab, close } = await openTab(screen);
    const loaded: string[] = [];
    tab.on("request", (request) => {
      if (/\/(player-icons|solid-\d+)-/.test(request.url())) loaded.push(request.url());
    });
    await tab.goto("/leaderboard");
    await settle(tab);
    expect(loaded).toEqual([]);
    await tab.goto(`/u/${ren}`);
    await settle(tab);
    expect(await tab.locator(".profile-badge > .player-icon.fa-gavel").count()).toBe(1);
    expect(await missingIconsOn(tab)).toEqual([]);
    // The styles, and only the part of the font with this icon
    expect(loaded).toHaveLength(2);
    await close();
  });

  test("nothing moves when it's known last whether a player is online", async () => {
    const { promise: canAnswer, resolve: letAnswer } = Promise.withResolvers<undefined>();
    const before = (path: string) => (path === "/isOnline" ? canAnswer : undefined);
    const { tab, close } = await openTab(screen, { before });
    await tab.goto("/patcher");
    await settle(tab);
    await tab.evaluate((next) => {
      window.notes = { shifts: [], transitions: 0 };
      history.pushState({}, "", next);
      // The page would only wait a second for the answer, and slow computers need longer to show the rest.
      AbortSignal.timeout = () => new AbortController().signal;
    }, `/u/${mika}`);
    const status = tab.locator(".online-status");
    await status.waitFor({ state: "attached" });
    await tab.waitForFunction(finishAnimations);
    await waitUntilIdle(tab);
    letAnswer(undefined);
    await status.filter({ hasText: "Online" }).waitFor();
    await settle(tab);
    expect(await shiftsOn(tab)).toEqual([]);
    await close();
  });

  test("nothing moves when the icons of badges come last", async () => {
    const { tab, close } = await openTab(screen);
    await tab.route(/\/solid-\d+-/, async (route) => {
      await wait(700);
      await route.fallback();
    });
    await tab.goto(`/u/${ren}`);
    await settle(tab);
    expect(await missingIconsOn(tab)).toEqual([]);
    expect(await shiftsOn(tab)).toEqual([]);
    await close();
  });

  test("a profile still has its rank if nobody knows the best one", async () => {
    const before = (path: string) => (path === "/profile-history/peak-rank" ? "status 500" : undefined);
    const { tab, close } = await openTab(screen, { before });
    await tab.goto(`/u/${mika}`);
    await settle(tab);
    expect(await tab.locator(".stat-tile-value").first().innerText()).toBe("#7");
    expect(await tab.getByText("Best ever").count()).toBe(0);
    await close();
  });

  test("the link to a country's leaderboard says the rank in it", async () => {
    const { tab, close } = await openTab(screen);
    await tab.goto(`/u/${mika}`);
    await settle(tab);
    expect(await tab.getByRole("link", { name: /^Country rank #\d+ Japan$/ }).count()).toBe(1);
    await close();
  });

  test.each(choices)(
    "$choice on $address",
    async ({ address, choice, menu, within, resizes, shows, isLoaded }) => {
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
      const place = within ? tab.locator(within) : tab;
      const link = place.getByRole("link", named).or(place.getByRole("button", named)).first();
      // The menu of difficulties has another button with the same name afterwards.
      const chosen = await link.elementHandle();
      await link.click();
      if (!isLoaded) await tab.locator("[data-shown=outdated]").first().waitFor();
      expect(
        (await chosen.getAttribute("aria-current")) ?? (await chosen.getAttribute("aria-pressed")),
      ).toMatch(/true|page/);
      // Only it says so, among those next to it.
      const marked = await chosen.evaluate(
        (element) =>
          element.closest("[role=group], ul")?.querySelectorAll("[aria-current], [aria-pressed=true]").length,
      );
      expect(marked ?? 1).toBe(1);
      expect(await tab.locator(".loading-rows, .navigation-progress").count()).toBe(0);

      letAnswer(undefined);
      await settle(tab);
      expect(await tab.evaluate(() => window.notes.transitions)).toBe(0);
      if (!resizes) expect(await shiftsOn(tab)).toEqual([]);
      if (shows) await tab.getByText(shows).first().waitFor();
      expect(errors).toEqual([]);
      await close();
    },
  );
});

describe("a choice that was loaded before", () => {
  /** Chooses it, and returns if what's about it fades in. Being dimmed until it's there is a transition instead. */
  const fadesInAfter = async (tab: Tab, choice: string) => {
    const link = await tab.getByRole("link", { name: choice, exact: true }).first().elementHandle();
    return tab.evaluate(async (chosen) => {
      if (!(chosen instanceof HTMLElement)) throw new Error("There's no such choice.");
      chosen.click();
      for (let frame = 0; frame < 20; frame += 1) {
        await new Promise(requestAnimationFrame);
        for (const part of document.querySelectorAll("[data-shown=current]")) {
          const isAnimated = part.getAnimations().some((animation) => !(animation instanceof CSSTransition));
          if (isAnimated && Number(getComputedStyle(part).opacity) < 1) return true;
        }
      }
      return false;
    }, link);
  };

  test.each(["/", "/leaderboard", "/b/7000002", `/u/${ren}`])("fades in on %s", async (address) => {
    const { tab, close } = await openTab("computer");
    await tab.goto(address);
    await settle(tab);
    await tab.getByRole("link", { name: "Relax", exact: true }).first().click();
    await settle(tab);
    expect(await fadesInAfter(tab, "Vanilla")).toBe(true);
    await settle(tab);
    await tab.emulateMedia({ reducedMotion: "reduce" });
    expect(await fadesInAfter(tab, "Relax")).toBe(false);
    await close();
  });
});

describe("another leaderboard", () => {
  /** Where the first rows are, and their columns that every leaderboard has. */
  const placesOn = (tab: Tab, rows: number) =>
    tab.evaluate(
      (count) =>
        [...document.querySelectorAll(".ranking-table > tbody > tr")].slice(0, count).map((row) =>
          [".ranking-rank", ".ranking-name", ".ranking-sorted"].map((column) => {
            const { x, y } = row.querySelector(column)?.getBoundingClientRect() ?? {};
            return [x, y];
          }),
        ),
      rows,
    );

  test.each([
    { width: 1200, rows: 2 },
    { width: 768, rows: 2 },
    // The rows of plays are higher there.
    { width: 390, rows: 1 },
  ])("has its rows in the same place, $width pixels wide", async ({ width, rows }) => {
    const { tab, close } = await openTab("computer");
    await tab.setViewportSize({ width, height: 1600 });
    await tab.goto("/leaderboard");
    await settle(tab);
    const places = await placesOn(tab, rows);
    expect(places).toHaveLength(rows);
    for (const choice of ["Score", "Clans", "Top plays", "Mania", "Performance", "4K"]) {
      await tab.getByRole("link", { name: choice, exact: true }).click();
      await settle(tab);
      expect(await placesOn(tab, rows), choice).toEqual(places);
    }
    await close();
  });
});

describe("the filter for mods on the leaderboard of plays", () => {
  /** On which sides it fades out. */
  const fadesOn = (tab: Tab) =>
    tab.locator(".mod-filter").evaluate(async (filter) => {
      // Fades follow in the next frame.
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const { maskImage } = getComputedStyle(filter);
      if (maskImage === "none") throw new Error("It never fades.");
      const isHidden = (side: string) =>
        getComputedStyle(filter).getPropertyValue(`--hidden-${side}`) !== "0px";
      return { left: isHidden("before"), right: isHidden("after") };
    });
  const scrollTo = (tab: Tab, position: number) =>
    tab.locator(".mod-filter").evaluate((filter, left) => {
      filter.scrollLeft = left;
    }, position);

  test.each(["no-preference", "reduce"] as const)("fades where there's more, motion: %s", async (motion) => {
    const { tab, close } = await openTab("phone");
    await tab.emulateMedia({ reducedMotion: motion });
    await tab.goto("/leaderboard");
    await settle(tab);
    await tab.getByRole("link", { name: "Top plays", exact: true }).click();
    await settle(tab);
    expect(await fadesOn(tab)).toEqual({ left: false, right: true });
    await scrollTo(tab, 45);
    expect(await fadesOn(tab)).toEqual({ left: true, right: true });
    await scrollTo(tab, 1000);
    expect(await fadesOn(tab)).toEqual({ left: true, right: false });
    await close();
  });

  test("doesn't fade where everything fits", async () => {
    const { tab, close } = await openTab("computer");
    await tab.goto("/leaderboard?of=plays");
    await settle(tab);
    expect(await fadesOn(tab)).toEqual({ left: false, right: false });
    await close();
  });
});

describe("an announcement", () => {
  const announcement = (tab: Tab, place: string) => tab.locator(place).filter({ hasText: "Discord server" });

  test.each([
    ["on the homepage", ".homepage-main > .message-bar", "#messages-container > .message-bar"],
    ["on every page", "#messages-container > .message-bar", ".homepage-main > .message-bar"],
  ])("%s stays closed, without closing the other", async (_, place, other) => {
    const { tab, errors, close } = await openTab("computer");
    await tab.goto("/");
    await settle(tab);
    await announcement(tab, place).getByRole("button", { name: "Close", exact: true }).click();
    expect(await announcement(tab, place).count()).toBe(0);
    await tab.reload();
    await settle(tab);
    expect(await announcement(tab, place).count()).toBe(0);
    expect(await announcement(tab, other).count()).toBe(1);
    expect(await shiftsOn(tab)).toEqual([]);
    expect(errors).toEqual([]);
    await close();
  });
});

describe("a new player", () => {
  test("is welcomed as soon as they come back from the game", async () => {
    const { tab, errors, close } = await openTab("computer");
    let inGame = false;
    await tab.route("**/api/v1/registration/verification?*", (route) =>
      route.fulfill({ json: { code: 200, username: "Newcomer", verified: inGame, allowed: true } }),
    );
    await tab.goto(`/register/verify?u=${newcomer}`);
    await settle(tab);
    await tab.getByText("Waiting for you in the game").waitFor();
    inGame = true;
    await tab.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
    // Sooner than the page asks by itself, which is every 5 seconds
    await tab.waitForURL("**/register/welcome?*", { timeout: 3000 });
    await tab.getByRole("heading", { name: "Welcome to Akatsuki, Newcomer!" }).waitFor();
    expect(errors).toEqual([]);
    await close();
  });

  test("can copy what connects them", async () => {
    const { tab, close } = await openTab("computer");
    await tab.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await tab.goto(`/register/verify?u=${newcomer}`);
    await settle(tab);
    await tab.getByRole("button", { name: "Copy" }).click();
    await tab.getByRole("button", { name: "Copied" }).waitFor();
    expect(await tab.evaluate(() => navigator.clipboard.readText())).toBe("-devserver akatsuki.gg");
    await close();
  });
});

describe("what a mod is called", () => {
  test.each([
    ["a beatmap", "/b/7000002"],
    ["a match", "/matches/1"],
    ["a profile", `/u/${mika}`],
  ])("isn't covered or cut off on the page of %s", async (_, address) => {
    const { tab, close } = await openTab("computer");
    await tab.goto(address);
    await settle(tab);
    const mods = tab.locator(".mods :has(> .hover-popup)").filter({ visible: true });
    const count = Math.min(await mods.count(), 5);
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index++) {
      const mod = mods.nth(index);
      await mod.scrollIntoViewIfNeeded();
      await mod.hover();
      const onTop = await mod.locator(".hover-popup").evaluate((popup) => {
        // The pointer goes through it, and so would the search for what's on top.
        popup.style.pointerEvents = "auto";
        const { left, right, top, bottom } = popup.getBoundingClientRect();
        const inset = 4;
        return [left + inset, (left + right) / 2, right - inset].flatMap((x) =>
          [top + inset, bottom - inset].map((y) => popup.contains(document.elementFromPoint(x, y))),
        );
      });
      expect(onTop).toEqual(Array(6).fill(true));
    }
    await close();
  });
});

describe("the navigation bar", () => {
  test.each(
    languages.flatMap(({ code, name }) => [
      { code, name, who: "a visitor", options: {} },
      { code, name, who: "a player", options: { player: longName } },
    ]),
  )("has room for everything of $who in $name", async ({ code, options }) => {
    const { tab, close } = await openTab("computer", { language: code, ...options });
    await tab.goto("/leaderboard");
    // People resize a page that is already there.
    await settle(tab);
    // The narrowest screens for small and for large letters
    for (const width of [769, 993]) {
      await tab.setViewportSize({ width, height: 800 });
      await settle(tab);
      const tooClose = await tab.locator("#navbar :is(a, input, button):visible").evaluateAll((parts) => {
        const leftOf = (part?: Element) =>
          part?.getBoundingClientRect().left ?? document.documentElement.clientWidth;
        return parts
          .filter((part, index) => part.getBoundingClientRect().right > leftOf(parts[index + 1]))
          .map((part) => part.outerHTML);
      });
      expect(tooClose, `${width} pixels`).toEqual([]);
    }
    await close();
  });
});

describe("somebody who logs out", () => {
  test.each(["/settings/password", "/irc"])("isn't on %s anymore, also on a phone", async (address) => {
    const { tab, close } = await openTab("phone", { player: mika });
    await tab.goto(address);
    await settle(tab);
    await tab.click("#mobile-menu-toggle");
    await tab.getByRole("button", { name: "Log out" }).click();
    await tab.getByText("Successfully logged out.").waitFor();
    expect(new URL(tab.url()).pathname).toBe("/");
    await close();
  });

  test("isn't there in other tabs either", async () => {
    const { tab, close } = await openTab("computer", { player: mika });
    await tab.goto("/settings/password");
    await settle(tab);
    const other = await tab.context().newPage();
    await other.goto("/logout");
    await settle(other);
    await other.locator("main").getByRole("button", { name: "Log out" }).click();
    // Nobody has to come back to the first tab for that.
    await tab.waitForURL("**/login?**");
    await close();
  });
});

test("the email is only sent if it was changed since it was saved", async () => {
  const { tab, close } = await openTab("computer", { player: mika });
  await tab.goto("/settings/password");
  await settle(tab);
  const email = await tab.inputValue("[name=email]");
  const save = async () => {
    await tab.fill("[name=current_password]", "12345678");
    const request = tab.waitForRequest("**/users/self/credentials");
    await tab.locator("main form").getByRole("button", { name: "Save" }).click();
    const sent = (await request).postDataJSON() as { email: string };
    // It's empty again once everything is saved.
    await tab.waitForFunction(
      () => !document.querySelector<HTMLInputElement>("[name=current_password]")?.value,
    );
    return sent.email;
  };
  // Changing only the password can't undo what was changed on another device.
  await tab.fill("[name=new_password]", "a-new-password");
  expect(await save()).toBe("");
  await tab.fill("[name=email]", "another@example.com");
  expect(await save()).toBe("another@example.com");
  expect(await save()).toBe("");
  await tab.fill("[name=email]", email);
  expect(await save()).toBe(email);
  await close();
});

test("the player search asks once somebody stops typing, and Enter doesn't wait for that", async () => {
  const { tab, asked, close } = await openTab("computer");
  const searches = () => asked.filter((address) => address.includes("/users/lookup"));
  await tab.goto("/");
  await settle(tab);
  const field = tab.getByRole("combobox", { name: "Looking for someone?" });
  await field.pressSequentially("mika", { delay: 50 });
  const results = tab.getByRole("listbox", { name: "Player" });
  await results.getByRole("option", { name: "Mika" }).first().waitFor();
  expect(searches()).toEqual(["/api/v1/users/lookup?name=mika"]);

  await field.fill("");
  expect(await results.count()).toBe(0);

  await field.fill("nobody at all");
  await tab.getByRole("status").getByText("No Results", { exact: true }).waitFor();

  await field.fill("Mika");
  await field.press("Enter");
  await tab.waitForURL("/u/Mika");
  expect(searches()).toHaveLength(2);
  await close();
});

test("a form that's submitted before our scripts are there is sent once they are", async () => {
  const { tab, close } = await openTab("computer");
  const { promise: canLoad, resolve: letLoad } = Promise.withResolvers<undefined>();
  await tab.route("**/assets/*.js", async (route) => {
    await canLoad;
    await route.continue();
  });
  const logins: unknown[] = [];
  tab.on("request", (request) => {
    if (request.method() === "POST") logins.push(request.postDataJSON());
  });
  await tab.goto("/login", { waitUntil: "commit" });
  await tab.fill("[name=username]", "Mika");
  await tab.fill("[name=password]", "12345678");
  await tab.press("[name=password]", "Enter");
  await tab.locator("form.loading").waitFor();
  expect(await tab.inputValue("[name=username]")).toBe("Mika");
  letLoad(undefined);
  await tab.getByText("Hey Mika! You are now logged in.").waitFor();
  expect(logins).toMatchObject([{ username: "Mika", password: "12345678" }]);
  await close();
});

test("data that was asked for is saved, also from another page", async () => {
  const { promise: canAnswer, resolve: letAnswer } = Promise.withResolvers<undefined>();
  const before = (path: string) => (path === "/users/self/data" ? canAnswer : undefined);
  const { tab, close } = await openTab("computer", { player: mika, before });
  await tab.goto("/settings/data");
  await settle(tab);
  await tab.fill("[name=password]", "12345678");
  await tab.locator("main form").getByRole("button", { name: "Download" }).click();
  await tab.getByRole("link", { name: "Avatar" }).click();
  // The address changes before the page does.
  await tab.locator("[name=password]").waitFor({ state: "detached" });
  const download = tab.waitForEvent("download");
  letAnswer(undefined);
  expect((await download).suggestedFilename()).toBe(`akatsuki-data-${mika}.zip`);
  await close();
});

describe("the settings' menu", () => {
  test("shows the chosen page on a phone", async () => {
    const { tab, close } = await openTab("phone", { player: mika });
    const isChosenShown = () =>
      tab.evaluate(() => {
        const menu = document.querySelector(".settings-menu")?.getBoundingClientRect();
        const chosen = document
          .querySelector('.settings-menu [aria-current="page"]')
          ?.getBoundingClientRect();
        return menu && chosen && chosen.left >= menu.left && chosen.right <= menu.right;
      });
    await tab.goto("/settings/profbackground");
    await settle(tab);
    expect(await isChosenShown()).toBe(true);
    // This link is outside of the menu, which still has to scroll to the page that it leads to.
    await tab.goto("/settings");
    await settle(tab);
    await tab.locator(".settings-content").getByRole("link", { name: "Username" }).click();
    await tab.waitForURL("/settings/username");
    await settle(tab);
    expect(await isChosenShown()).toBe(true);
    await close();
  });

  test("stays when a page is chosen, with the keyboard's focus, and the rest comes in", async () => {
    const { tab, errors, close } = await openTab("computer", { player: mika });
    await tab.goto("/settings");
    await settle(tab);
    const link = tab.locator(".settings-menu").getByRole("link", { name: "Avatar" });
    await link.focus();
    await tab.evaluate(() => {
      document.addEventListener("animationstart", ({ animationName, target, pseudoElement }) => {
        if (animationName !== "fade-up" || pseudoElement || !(target instanceof Element)) return;
        target.setAttribute("data-came-in", target.className);
      });
    });
    await tab.keyboard.press("Enter");
    await tab.getByRole("heading", { level: 1, name: "Avatar" }).waitFor();
    await settle(tab);
    expect(await tab.title()).toBe("Avatar - Akatsuki");
    expect(await link.evaluate((element) => element === document.activeElement)).toBe(true);
    const cameIn = await tab.locator("[data-came-in]").all();
    expect(await Promise.all(cameIn.map((element) => element.getAttribute("data-came-in")))).toEqual([
      "hero-content",
      "settings-content",
    ]);
    expect(errors).toEqual([]);
    await close();
  });

  test("gives way to an error, and to the next page", async () => {
    const before = (path: string) => (path === "/users/self/settings" ? "status 500" : undefined);
    const { tab, close } = await openTab("computer", { player: mika, before });
    await tab.goto("/settings/avatar");
    await settle(tab);
    const menu = tab.locator(".settings-menu");
    await menu.getByRole("link", { name: "Email & Password" }).click();
    await tab.getByRole("heading", { level: 1, name: "Internal Server Error" }).waitFor();
    await settle(tab);
    expect([await menu.count(), await tab.locator("h1").count()]).toEqual([0, 1]);
    await tab.goBack();
    await tab.getByRole("heading", { level: 1, name: "Avatar" }).waitFor();
    await tab.getByRole("link", { name: "Leaderboards" }).click();
    await tab.waitForURL("/leaderboard");
    await settle(tab);
    expect([await menu.count(), await tab.locator("h1").count()]).toEqual([0, 1]);
    await close();
  });
});

test("a profile background is shown before it's saved", async () => {
  const { tab, close, errors } = await openTab("computer", { player: mika });
  await tab.goto("/settings/profbackground");
  await settle(tab);
  const save = tab.getByRole("button", { name: "Save" });
  const picture = tab.locator(".profile-hero-picture");
  const isChosen = (name: string) => tab.getByRole("button", { name }).getAttribute("aria-pressed");
  expect(await isChosen("Solid colour")).toBe("true");
  expect(await save.isDisabled()).toBe(true);

  await tab.getByRole("button", { name: "Image" }).click();
  expect(await save.isDisabled()).toBe(true);
  const file = { name: "new.png", mimeType: "image/png", buffer: Buffer.from(picturePng, "base64") };
  await tab.locator("input[type=file]").setInputFiles(file);
  expect(await picture.getAttribute("src")).toMatch(/^blob:/);
  // It's still there after looking at something else.
  await tab.getByRole("button", { name: "None" }).click();
  expect(await picture.count()).toBe(0);
  await tab.getByRole("button", { name: "Image" }).click();
  await save.click();
  await tab.getByText("Your profile background has been saved.").waitFor();
  expect(await picture.getAttribute("src")).toMatch(/1200\.webp$/);
  expect(await save.isDisabled()).toBe(true);
  expect(await save.evaluate((button) => button === document.activeElement)).toBe(true);

  // Saving something else keeps an image that isn't saved yet.
  await tab.locator("input[type=file]").setInputFiles(file);

  await tab.getByRole("button", { name: "None" }).click();
  await save.click();
  await tab.locator('button[aria-disabled="true"]', { hasText: "Save" }).waitFor();
  expect(await isChosen("None")).toBe("true");
  await tab.getByRole("button", { name: "Image" }).click();
  expect(await picture.getAttribute("src")).toMatch(/^blob:/);
  expect(errors).toEqual([]);
  await close();
});

test("a background colour can be chosen before our scripts are there", async () => {
  const { tab, close } = await openTab("computer", { player: mika });
  const { promise: canLoad, resolve: letLoad } = Promise.withResolvers<undefined>();
  await tab.route(/\.js$/, async (route) => {
    await canLoad;
    await route.fallback();
  });
  await tab.goto("/settings/profbackground", { waitUntil: "commit" });
  await tab.locator("input[type=color]").fill("#ff0000");
  letLoad(undefined);
  await settle(tab);
  expect(await tab.locator(".profile-hero").getAttribute("style")).toContain("#ff0000");
  expect(await tab.getByRole("button", { name: "Save" }).isDisabled()).toBe(false);
  await close();
});

test("the choices of a background fit on narrow phones in every language", async () => {
  const { tab, close } = await openTab("phone", { player: mika });
  await tab.setViewportSize({ width: 320, height: 700 });
  await tab.goto("/settings/profbackground");
  await settle(tab);
  // The longest texts, which are Ukrainian
  const outside = await tab.locator(".background-choices").evaluate((choices) => {
    const texts = ["Немає", "Зображення", "Суцільний колір"];
    const buttons = [...choices.querySelectorAll(".choice")];
    for (const [i, button] of buttons.entries()) button.textContent = texts[i] ?? "";
    const { right } = choices.getBoundingClientRect();
    return buttons.filter((button) => button.getBoundingClientRect().right > right).length;
  });
  expect(outside).toBe(0);
  await close();
});

test("a beatmap leads to the same difficulty on osu!'s website", async () => {
  const { tab, close } = await openTab("computer");
  await tab.goto("/b/7000002");
  await settle(tab);
  expect(await tab.getByRole("link", { name: "View on osu!" }).getAttribute("href")).toBe(
    "https://osu.ppy.sh/beatmaps/7000002",
  );
  await close();
});

/** What each says, without the space after its icon. */
const wordsOf = async (labels: Locator) => (await labels.allInnerTexts()).map((text) => text.trim());

test("a beatmap has its status here and on osu!, and who nominated it", async () => {
  const { tab, close } = await openTab("computer");
  const facts = tab.locator(".beatmap-origin .fact > dd");
  await tab.goto("/b/7000002");
  await settle(tab);
  expect((await wordsOf(facts)).slice(2)).toEqual(["Loved", "Unranked"]);
  expect(await tab.locator(".beatmap-nomination").innerText()).toMatch(/^Nominated .+ by \[ Ren \]$/);
  await tab.goto("/b/7000001");
  await settle(tab);
  expect((await wordsOf(facts)).slice(2)).toEqual(["Ranked", "Ranked"]);
  expect(await tab.locator(".beatmap-nomination").innerText()).toBe("");
  await close();
});

describe.each([320, 640, 801, 961, 1061])("on a screen of %d pixels", (width) => {
  test.each([
    "/b/7000002",
    "/b/7000002?rx=1",
    "/leaderboard",
    "/leaderboard?sort=score",
    "/leaderboard?mode=3&keys=4",
    "/leaderboard?of=clans",
    "/leaderboard?of=clans&sort=pp",
    "/leaderboard?of=plays",
  ])("the ranking on %s fits, and so does what's in it", async (address) => {
    const { tab, close } = await openTab("computer");
    await tab.setViewportSize({ width, height: 1600 });
    await tab.goto(address);
    await settle(tab);
    const tooWide = await tab.locator(".ranking-table").evaluate((table) => {
      const card = (table.parentElement ?? table).getBoundingClientRect();
      // Without the headings, as long words in them are cut short.
      const cells = [...table.querySelectorAll("tbody > tr > *")];
      return [
        ...(card.right > window.innerWidth || table.getBoundingClientRect().right > card.right
          ? ["table"]
          : []),
        ...cells.filter((cell) => cell.scrollWidth > cell.clientWidth).map((cell) => cell.textContent),
      ];
    });
    expect(tooWide).toEqual([]);
    await close();
  });
});

test("a beatmap for taiko only has the leaderboards of taiko", async () => {
  const { tab, close } = await openTab("computer");
  await tab.goto("/b/7000006?rx=1");
  await settle(tab);
  const bar = tab.locator(".mode-bar");
  expect(await bar.getByRole("link", { name: "Vanilla", exact: true }).getAttribute("href")).toBe(
    "/b/7000006?mode=1&rx=0",
  );
  expect(await bar.getByRole("link", { name: "Autopilot", exact: true }).getAttribute("aria-disabled")).toBe(
    "true",
  );
  expect(await bar.getByRole("group", { name: "Mode" }).count()).toBe(0);
  await close();
});

test.each(["computer", "phone"] as const)(
  "scores stay in their card if a name is one long word, on a %s",
  async (screen) => {
    const { tab, close } = await openTab(screen);
    await tab.goto(`/u/${ren}`);
    await settle(tab);
    const table = tab.locator(".profile-score-table", { hasText: "ImaginaryImaginary" }).first();
    expect(
      await table.evaluate((scores) => scores.scrollWidth - (scores.parentElement?.clientWidth ?? 0)),
    ).toBeLessThanOrEqual(0);
    await close();
  },
);

test("pinned scores are above the others, as long as there are any", async () => {
  const { tab, close } = await openTab("computer", { player: mika });
  await tab.goto(`/u/${mika}`);
  await settle(tab);
  const pinned = tab.locator(".profile-pinned");
  expect(await pinned.locator(".profile-score").count()).toBe(1);
  const pin = pinned.getByRole("button", { name: "Pin Score" });
  const offCentre = await pin.evaluate((button) => {
    const [outer, inner] = [button, button.querySelector("i") ?? button].map((element) => {
      const { left, width } = element.getBoundingClientRect();
      return left + width / 2;
    });
    return Math.abs((outer ?? 0) - (inner ?? 0));
  });
  expect(offCentre).toBeLessThan(1);
  await pin.click();
  await pinned.waitFor({ state: "detached" });
  await tab.getByRole("button", { name: "Pin Score" }).first().click();
  await pinned.waitFor();
  await close();
});

test("a player's best scores can all be shown, a few at a time", async () => {
  const { tab, close } = await openTab("computer");
  await tab.goto(`/u/${mika}`);
  await settle(tab);
  const best = tab.locator(".info-card", { has: tab.locator(".profile-score-tabs") });
  const scores = best.locator(".profile-score");
  const names = () => scores.locator("a").allTextContents();
  expect(await scores.count()).toBe(10);
  const first = await names();
  for (const shown of [20, 25]) {
    await best.getByRole("button", { name: "Show more" }).click();
    await scores.nth(shown - 1).waitFor();
    expect(await scores.count()).toBe(shown);
  }
  expect((await names()).slice(0, first.length)).toEqual(first);
  expect(await best.getByRole("button", { name: "Show more" }).count()).toBe(0);
  await close();
});

test("a clan without pictures has its tag and the cover of its best play instead", async () => {
  const { tab, close } = await openTab("computer");
  const pictures = tab.locator(".clan-icon, .clan-background");
  await tab.goto("/c/1");
  await settle(tab);
  expect(await pictures.count()).toBe(2);
  expect(await tab.locator(".clan-hero-cover").count()).toBe(0);
  await tab.goto("/c/2");
  await tab.locator(".clan-hero-cover").waitFor();
  await settle(tab);
  expect(await pictures.count()).toBe(0);
  expect(await tab.locator(".clan-crest").innerText()).toBe("早起き");
  await close();
});

test("the homepage only has plays of the chosen mode", async () => {
  const { tab, close } = await openTab("computer");
  await tab.goto("/?rx=2");
  await settle(tab);
  const plays = tab.locator(".activity-item");
  const before = await plays.allInnerTexts();
  await tab.getByRole("link", { name: "Relax", exact: true }).click();
  await settle(tab);
  const after = await plays.allInnerTexts();
  expect(after).toHaveLength(before.length);
  expect(after.filter((play) => before.includes(play))).toEqual([]);
  await close();
});

test("the colour that a player chose is on their profile", async () => {
  const { tab, close } = await openTab("computer", { player: mika });
  const colourOfChart = async (path: string) => {
    await tab.goto(path);
    await settle(tab);
    return tab.locator(".history-chart").evaluate((chart) => getComputedStyle(chart).color);
  };
  const [own, others] = [await colourOfChart(`/u/${mika}`), await colourOfChart(`/u/${ren}`)];
  expect(own).not.toBe(others);
  await tab.goto("/settings");
  await settle(tab);
  await tab.locator("section", { hasText: "Profile colour" }).getByText("Enable").click();
  await tab.getByRole("button", { name: "Save" }).click();
  await tab.getByText("Your new settings have been saved.").waitFor();
  expect(await colourOfChart(`/u/${mika}`)).toBe(others);
  await close();
});

describe.each(["computer", "phone"] as const)("buying Akatsuki+ on a %s", (screen) => {
  test("shows the whole name of who gets it", async () => {
    const { tab, close } = await openTab(screen, { player: mika });
    await tab.goto("/premium");
    await settle(tab);
    const name = tab.getByLabel("Who gets it?");
    expect(await name.inputValue()).toBe("Mika");
    expect(await name.evaluate((field) => field.scrollWidth <= field.clientWidth)).toBe(true);
    await close();
  });
});

/** Marks the page, which a link that loads the whole website again would forget. */
const mark = (tab: Tab) =>
  tab.evaluate(() => {
    document.documentElement.dataset["marked"] = "";
  });
const isMarked = (tab: Tab) => tab.evaluate(() => "marked" in document.documentElement.dataset);

describe("links to our pages in documents and userpages", () => {
  test("keep the website when they're paths", async () => {
    const { tab, errors, close } = await openTab("computer");
    await tab.goto("/doc/faq");
    await settle(tab);
    await mark(tab);
    await tab.locator(".docs-text a[href='/doc/connection_guide']").first().click();
    await tab.waitForURL("**/doc/connection_guide");
    await settle(tab);
    expect(await isMarked(tab)).toBe(true);
    expect(errors).toEqual([]);
    await close();
  });

  test("keep the website when they're whole addresses", async () => {
    const { tab, errors, close } = await openTab("computer", { player: mika });
    await tab.goto(`/u/${mika}`);
    await settle(tab);
    await tab.evaluate(async (other) => {
      const data = `<a href='https://akatsuki.gg/u/${other}'>A friend</a>`;
      await fetch("/api/v1/users/self/userpage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ data }),
      });
    }, ren);
    await tab.reload();
    await settle(tab);
    await mark(tab);
    await tab.getByRole("link", { name: "A friend" }).click();
    await tab.waitForURL(`**/u/${ren}**`);
    await settle(tab);
    expect(await isMarked(tab)).toBe(true);
    expect(errors).toEqual([]);
    await close();
  });
});

describe("an address in another language", () => {
  const language = (tab: Tab) => tab.evaluate(() => document.documentElement.lang);

  test("loads the website again in that language, and Back leads to the page as it was", async () => {
    const { tab, errors, close } = await openTab("computer", { language: "de" });
    await tab.goto("/doc/tos");
    await settle(tab);
    await mark(tab);
    await tab.locator(".docs-translated a").click();
    await tab.waitForURL((url) => url.search === "?lang=en");
    await settle(tab);
    expect(await isMarked(tab)).toBe(false);
    expect(await language(tab)).toBe("en");
    await tab.goBack();
    await tab.waitForURL((url) => url.search === "");
    await settle(tab);
    expect(await language(tab)).toBe("de");
    expect(errors).toEqual([]);
    await close();
  });

  test("is kept by the links of the page", async () => {
    const { tab, errors, close } = await openTab("computer", { language: "fr" });
    await tab.goto("/leaderboard?lang=de");
    await settle(tab);
    await mark(tab);
    await tab.getByRole("link", { name: "Taiko" }).click();
    await tab.waitForURL((url) => url.searchParams.get("mode") === "1");
    await settle(tab);
    expect(await isMarked(tab)).toBe(true);
    expect(new URL(tab.url()).searchParams.get("lang")).toBe("de");
    await tab.reload();
    await settle(tab);
    expect(await language(tab)).toBe("de");
    expect(errors).toEqual([]);
    await close();
  });

  test("gives way to the language that the visitor chooses", async () => {
    const { tab, errors, close } = await openTab("computer");
    await tab.goto("/leaderboard?mode=1&lang=de");
    await settle(tab);
    await tab.locator("#language-selector select").selectOption("fr");
    await tab.waitForURL((url) => url.pathname === "/leaderboard" && url.search === "?mode=1");
    await settle(tab);
    expect(await language(tab)).toBe("fr");
    expect(errors).toEqual([]);
    await close();
  });
});

describe.each(["computer", "phone"] as const)("the leaderboard of a country, on a %s", (screen) => {
  test("is chosen in the list of countries", async () => {
    const { tab, errors, asked, close } = await openTab(screen);
    await tab.goto("/leaderboard");
    await settle(tab);
    const button = tab.getByRole("button", { name: "All countries" });
    // The list starts loading before the click.
    await button.hover();
    await expect
      .poll(() => asked.some((path) => path.startsWith("/api/v1/leaderboard/countries")))
      .toBe(true);
    await button.click();
    const countries = tab.getByRole("dialog", { name: "All countries" });
    await countries.getByRole("link", { name: "Brazil", exact: true }).click();
    await tab.waitForURL(/[?&]country=br(&|$)/);
    await settle(tab);
    expect(await countries.count()).toBe(0);
    await tab.getByRole("button", { name: "Brazil" }).click();
    const chosen = tab.getByRole("dialog").getByRole("link", { name: "Brazil", exact: true });
    expect(await chosen.getAttribute("aria-current")).toMatch(/true|page/);
    expect(errors).toEqual([]);
    await close();
  });
});

describe("the search for beatmaps", () => {
  const searchesIn = (asked: readonly string[]) =>
    asked
      .filter((path) => path.startsWith("/api/v1/beatmapsets/search?"))
      .map((path) => Object.fromEntries(new URLSearchParams(path.split("?")[1])));
  const starSlider = (tab: Tab) => tab.getByRole("group", { name: "Star Difficulty" });

  test("starts once somebody stops typing, and on the first page", async () => {
    const { tab, errors, asked, close } = await openTab("computer");
    await tab.goto("/beatmaps?p=2");
    await settle(tab);
    const field = tab.getByRole("searchbox", { name: "Search beatmaps" });
    await field.pressSequentially("song 12", { delay: 50 });
    await tab.waitForURL("/beatmaps?q=song+12&mode=0");
    await settle(tab);
    expect(searchesIn(asked).map(({ q, p }) => ({ q, p }))).toEqual([{ q: "song 12", p: "1" }]);
    expect(await tab.locator(".beatmapset-card-title").allInnerTexts()).toEqual(["Night Song 12"]);
    expect(await field.evaluate((element) => element === document.activeElement)).toBe(true);
    expect(errors).toEqual([]);
    await close();
  });

  test.each(["computer", "phone"] as const)(
    "moves the nearest thumb to where the range of stars is pressed, on a %s",
    async (screen) => {
      const { tab, errors, asked, close } = await openTab(screen);
      await tab.goto("/beatmaps");
      await settle(tab);
      const track = starSlider(tab).locator(".range-slider-track");
      await track.scrollIntoViewIfNeeded();
      const placeOf = async (stars: number) => {
        const box = await track.boundingBox();
        if (!box) throw new Error("The slider isn't there.");
        return [box.x + 9 + ((box.width - 18) * stars) / 10, box.y + box.height / 2] as const;
      };
      const range = () => starSlider(tab).locator(".range-slider-value").allInnerTexts();
      const drag = async (from: number, to: number) => {
        await tab.mouse.move(...(await placeOf(from)));
        await tab.mouse.down();
        await tab.mouse.move(...(await placeOf(to)), { steps: 3 });
        await tab.mouse.up();
      };

      await tab.mouse.click(...(await placeOf(3)));
      expect(await range()).toEqual(["3.0★", "10+★"]);
      await tab.mouse.click(...(await placeOf(8)));
      expect(await range()).toEqual(["3.0★", "8.0★"]);
      // They can't pass each other.
      await drag(3, 9.5);
      expect(await range()).toEqual(["8.0★", "8.0★"]);
      // At the same place, the way that they're dragged decides.
      await drag(8, 6);
      expect(await range()).toEqual(["6.0★", "8.0★"]);
      await tab.waitForURL("/beatmaps?mode=0&min=6&max=8");
      await settle(tab);
      expect(searchesIn(asked).at(-1)).toMatchObject({ min_stars: "6", max_stars: "8" });

      await tab.keyboard.press("ArrowLeft");
      await tab.waitForURL("/beatmaps?mode=0&min=5.9&max=8");
      expect(errors).toEqual([]);
      await close();
    },
  );

  test("lets go of a thumb even if the browser didn't say that the button was", async () => {
    const { tab, errors, close } = await openTab("computer");
    await tab.goto("/beatmaps");
    await settle(tab);
    const box = await starSlider(tab).locator(".range-slider-track").boundingBox();
    if (!box) throw new Error("The slider isn't there.");
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await tab.evaluate(() => {
      for (const type of ["pointerup", "lostpointercapture"]) {
        window.addEventListener(
          type,
          (event) => {
            event.stopImmediatePropagation();
          },
          true,
        );
      }
    });
    await tab.mouse.move(box.x + 9, y);
    await tab.mouse.down();
    await tab.mouse.move(x, y, { steps: 3 });
    await tab.mouse.move(x, y + 150);
    await tab.mouse.up();
    await tab.mouse.move(x + 60, y, { steps: 3 });
    expect(await starSlider(tab).locator(".range-slider-value").allInnerTexts()).toEqual(["5.0★", "10+★"]);
    await tab.waitForURL("/beatmaps?mode=0&min=5");
    expect(errors).toEqual([]);
    await close();
  });

  test("shows every status that a set has on osu!", async () => {
    const { tab, close } = await openTab("computer");
    await tab.goto("/beatmaps?q=song%208");
    await settle(tab);
    const card = tab.locator(".beatmapset-card", { hasText: /^Night Song 8(?!\d)/ });
    expect(await wordsOf(card.locator(".beatmapset-card-osu > span"))).toEqual(["Loved", "Unranked"]);
    await close();
  });

  test("shows a set that osu! no longer has as unranked there", async () => {
    const { tab, close } = await openTab("computer");
    await tab.goto("/beatmaps?q=song%206");
    await settle(tab);
    const card = tab.locator(".beatmapset-card", { hasText: /^Night Song 6(?!\d)/ });
    expect(await wordsOf(card.locator(".beatmapset-card-osu > span"))).toEqual(["Unranked"]);
    await close();
  });

  test("downloads a set with the browser or the game", async () => {
    const { tab, close } = await openTab("computer");
    await tab.goto("/beatmaps?q=song%208");
    await settle(tab);
    const card = tab.locator(".beatmapset-card", { hasText: /^Night Song 8(?!\d)/ });
    const addresses = await card
      .locator(".beatmapset-card-downloads > a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    const [, id] = /(\d+)$/.exec(addresses[0] ?? "") ?? [];
    expect(addresses).toEqual([`https://beatmaps.akatsuki.gg/api/d/${id}`, `osu://dl/${id}`]);
    await close();
  });

  test("explains what the mouse is on, and leads to the beatmap from there too", async () => {
    const { tab, close } = await openTab("computer");
    await tab.goto("/beatmaps?sort=plays");
    await settle(tab);
    const card = tab.locator(".beatmapset-card").first();
    const covered = await card.locator("[title]").evaluateAll((explained) =>
      explained.flatMap((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const found = document.elementFromPoint(x + width / 2, y + height / 2)?.closest("[title]");
        return found === element ? [] : [element.getAttribute("title")];
      }),
    );
    expect(covered).toEqual([]);
    await card.getByTitle("Plays on Akatsuki").click();
    await tab.waitForURL(/\/b\/\d+/);
    await close();
  });

  test.each(["computer", "phone"] as const)("finds up to three styles at once, on a %s", async (screen) => {
    const { tab, errors, asked, close } = await openTab(screen);
    await tab.goto("/beatmaps");
    await settle(tab);
    const styles = tab.getByRole("group", { name: "Style" });
    await styles.getByRole("link", { name: "tech" }).click();
    await tab.waitForURL("/beatmaps?mode=0&tags=15");
    await settle(tab);
    // Now it's sorted by how well the style fits.
    expect(searchesIn(asked).at(-1)).toMatchObject({ tags: "15", sort: "match", p: "1" });

    await styles.getByRole("button", { name: "More styles" }).click();
    await tab.getByRole("searchbox", { name: "Search styles" }).fill("EDGE jumps");
    const rows = tab.locator(".style-row");
    expect(await rows.locator("b").allInnerTexts()).toEqual(["cross-screen"]);
    await rows.first().click();
    await tab.waitForURL("/beatmaps?mode=0&tags=15-52");
    await styles.getByRole("link", { name: "alt" }).click();
    await tab.waitForURL("/beatmaps?mode=0&tags=15-52-34");
    await settle(tab);
    expect(await tab.getByText("You can choose three styles at once.").count()).toBe(1);
    await styles.getByText("jumps", { exact: true }).click({ force: true });
    await tab.waitForTimeout(300);
    expect(new URL(tab.url()).search).toBe("?mode=0&tags=15-52-34");

    // Those that aren't among the main ones can also be removed.
    await styles.getByRole("link", { name: "cross-screen" }).click();
    await tab.waitForURL("/beatmaps?mode=0&tags=15-34");
    expect(errors).toEqual([]);
    await close();
  });

  test("shows the pp with the chosen mods, and leaves both out for loved beatmaps", async () => {
    const { tab, errors, asked, close } = await openTab("computer");
    await tab.goto("/beatmaps?minpp=300&mods=HR");
    await settle(tab);
    const card = tab.locator(".beatmapset-card").first();
    expect(await card.locator(".beatmapset-card-pp-value").innerText()).toBe("300pp");
    expect(await tab.getByRole("group", { name: "pp", exact: true }).count()).toBe(1);
    const mods = tab.getByRole("group", { name: "Mods" });
    await mods.getByRole("link", { name: "HD" }).click();
    await tab.waitForURL("/beatmaps?mode=0&mods=HDHR&minpp=300");
    await mods.getByRole("link", { name: "DT" }).click();
    await tab.waitForURL("/beatmaps?mode=0&mods=HDDTHR&minpp=300");
    await settle(tab);
    expect(searchesIn(asked).at(-1)).toMatchObject({ mods: "88" });
    // The game doesn't allow it with HR.
    await mods.getByRole("link", { name: "EZ" }).click();
    await tab.waitForURL("/beatmaps?mode=0&mods=EZHDDT&minpp=300");
    await tab.getByRole("group", { name: "Status" }).getByRole("link", { name: "Loved" }).click();
    await tab.waitForURL("/beatmaps?mode=0&status=loved");
    await settle(tab);
    expect(searchesIn(asked).at(-1)).toEqual({
      ...{ mode: "0", playstyle: "0", status: "loved", sort: "newest", p: "1", l: "24" },
    });
    expect(await tab.getByRole("group", { name: "pp", exact: true }).count()).toBe(0);
    expect(await tab.locator(".beatmapset-card-pp").count()).toBe(0);
    expect(errors).toEqual([]);
    await close();
  });

  test("finds mania beatmaps with so many keys, and forgets the keys for other modes", async () => {
    const { tab, errors, asked, close } = await openTab("computer");
    await tab.goto("/beatmaps?mode=3&mods=DT");
    await settle(tab);
    await tab.getByRole("group", { name: "Keys" }).getByRole("link", { name: "7K" }).click();
    await tab.waitForURL("/beatmaps?mode=3&mods=DT&keys=7");
    await settle(tab);
    expect(searchesIn(asked).at(-1)).toMatchObject({ mode: "3", keys: "7", p: "1" });
    expect(await tab.locator(".beatmapset-card-title").first().innerText()).toBe("Night Song 3");
    await tab.getByRole("link", { name: "Taiko" }).click();
    await tab.waitForURL("/beatmaps?mode=1&mods=DT");
    await settle(tab);
    expect(searchesIn(asked).at(-1)).not.toHaveProperty("keys");
    expect(await tab.getByRole("group", { name: "Keys" }).count()).toBe(0);
    expect(errors).toEqual([]);
    await close();
  });

  test("doesn't ask for beatmaps that the mouse only passes", async () => {
    const { tab, asked, close } = await openTab("computer");
    await tab.goto("/beatmaps");
    await settle(tab);
    for (const card of (await tab.locator(".beatmapset-card").all()).slice(0, 3)) {
      await card.hover();
      await tab.waitForTimeout(200);
    }
    expect(asked.filter((path) => path.startsWith("/api/v1/beatmapset?"))).toEqual([]);
    await close();
  });

  test("leaves the stars as they were when a finger on the slider scrolls the page", async () => {
    const { tab, asked, close } = await openTab("phone");
    await tab.goto("/beatmaps?mode=0&min=3");
    await settle(tab);
    const track = starSlider(tab).locator(".range-slider-track");
    const pointer = { pointerId: 1, button: 0, bubbles: true };
    // A browser only takes over a real touch, so this sends what it does then.
    await track.evaluate((element) => {
      element.setPointerCapture = () => undefined;
    });
    const { x, width } = (await track.boundingBox()) ?? { x: 0, width: 0 };
    await track.dispatchEvent("pointerdown", { ...pointer, clientX: x + width / 2 });
    expect(await starSlider(tab).locator(".range-slider-value").first().innerText()).toBe("5.0★");
    await track.dispatchEvent("pointercancel", pointer);
    await tab.waitForTimeout(500);
    expect(await starSlider(tab).locator(".range-slider-value").allInnerTexts()).toEqual(["3.0★", "10+★"]);
    expect(searchesIn(asked)).toEqual([]);
    await close();
  });

  test("doesn't keep anybody from leaving right after typing", async () => {
    const { tab, close } = await openTab("computer");
    await tab.goto("/beatmaps");
    await settle(tab);
    // The next page takes longer than the pause after which the text would be searched.
    await tab.route("**/api/v1/**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      await route.continue();
    });
    await tab.getByRole("searchbox", { name: "Search beatmaps" }).fill("song 12");
    await tab.getByRole("link", { name: "Leaderboards" }).first().click();
    await tab.waitForURL(/\/leaderboard/);
    await tab.waitForTimeout(500);
    expect(new URL(tab.url()).pathname).toBe("/leaderboard");
    await close();
  });

  test("searches for numbers from the address, and leads back from a page after the last one", async () => {
    const { tab, errors, close } = await openTab("computer");
    await tab.goto("/beatmaps?q=12&p=99");
    await settle(tab);
    expect(await tab.getByRole("searchbox", { name: "Search beatmaps" }).inputValue()).toBe("12");
    await tab.locator(".beatmap-search").getByRole("link", { name: "Page 1" }).click();
    await tab.waitForURL("/beatmaps?q=%2212%22&mode=0");
    await settle(tab);
    expect(await tab.locator(".beatmapset-card-title").allInnerTexts()).toEqual(["Night Song 12"]);
    expect(errors).toEqual([]);
    await close();
  });
});

describe("the leaderboards", () => {
  const currentIn = (tab: Tab, place: string) => tab.locator(`${place} [aria-current]`).allTextContents();

  test("by score ask for the players with the most score", async () => {
    const { tab, errors, asked, close } = await openTab("computer");
    await tab.goto("/leaderboard");
    await settle(tab);
    await tab.locator(".tabs").getByRole("link", { name: "Score", exact: true }).click();
    await settle(tab);
    expect(asked.filter((path) => path.startsWith("/api/v1/leaderboard?"))).toEqual([
      "/api/v1/leaderboard?mode=0&rx=0&sort=score&p=1&l=50",
    ]);
    const scores = await tab.locator("tbody .ranking-sorted .sr-only").allTextContents();
    const numbers = scores.map((score) => Number(score.replaceAll(",", "")));
    expect(numbers.length).toBeGreaterThan(1);
    expect(numbers).toEqual(numbers.toSorted((a, b) => b - a));
    expect(errors).toEqual([]);
    await close();
  });

  test.each([
    ["/leaderboard?mode=0&rx=0&sort=score&p=2", ["Vanilla", "osu!", "Score"]],
    ["/leaderboard?mode=3&rx=0&keys=7", ["Vanilla", "Mania", "Performance", "7K"]],
    // Only mania has key counts, and only by pp.
    ["/leaderboard?mode=1&keys=7", ["Vanilla", "Taiko", "Performance"]],
    ["/leaderboard?mode=3&keys=7&sort=score", ["Vanilla", "Mania", "Score"]],
    ["/leaderboard?of=clans&mode=0&rx=0&sort=pp", ["Vanilla", "osu!", "Clans", "Performance"]],
    // A sort that clans don't have counts as missing.
    ["/leaderboard?of=clans&sort=score", ["Vanilla", "osu!", "Clans", "First Places"]],
  ])("on %s say only what's chosen is current", async (address, chosen) => {
    const { tab, errors, close } = await openTab("computer");
    await tab.goto(address);
    await settle(tab);
    expect(await currentIn(tab, "main")).toEqual(chosen);
    expect(await currentIn(tab, "#navbar")).toEqual(["Leaderboards"]);
    expect(errors).toEqual([]);
    await close();
  });
});

test("the patcher's pictures without and with it can be compared", async () => {
  const { tab, errors, close } = await openTab("computer");
  await tab.goto("/patcher");
  await settle(tab);
  const comparison = tab.getByRole("slider", { name: "Compare without and with the patcher" });
  const shownFrom = () =>
    tab
      .getByAltText("With the patcher, a red cross marks the miss")
      .evaluate((image) => getComputedStyle(image).clipPath);
  const before = await shownFrom();
  await comparison.focus();
  await tab.keyboard.press("End");
  expect(await comparison.inputValue()).toBe("100");
  expect(await shownFrom()).not.toBe(before);
  expect(errors).toEqual([]);
  await close();
});
