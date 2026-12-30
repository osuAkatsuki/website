// Asks the website that `vite build` made for every page, and reads the HTML, which is what people see first.
import http from "node:http";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { defaultLanguage, isLanguageCode, languages } from "#/domain/languages";
import { osuAssetsUrl } from "#/domain/urls";
import { createI18n } from "#/i18n/I18n";
import { loadTexts } from "#/i18n/loadTexts";
import { badgeless, beatmapset, mika, nobody, ren } from "./api/data.ts";
import { type Page, pages, redirects } from "./pages.ts";
import { startWebsite, troubles, userAgent, type VisitorOptions } from "./website.ts";

let website: Awaited<ReturnType<typeof startWebsite>>;

beforeAll(async () => {
  website = await startWebsite();
});

afterAll(() => {
  website.stop();
});

/** Returns what each match of a pattern with two groups has in the first group and in the second. */
const pairs = (html: string, pattern: RegExp): Record<string, string> =>
  Object.fromEntries(Array.from(html.matchAll(pattern), ([, name = "", value = ""]) => [name, value]));

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'" };
const decode = (html: string) =>
  html.replaceAll(/&(amp|lt|gt|quot|#x27);/g, (_, name: string) => entities[name] ?? "");

type Visitor = ReturnType<typeof website.visit>;

/** Opens an address as a new visitor, and checks what's true for all of them. `onPart` gets the HTML as it arrives. */
const open = (address: string, options: VisitorOptions = {}, onPart?: (html: string) => void) =>
  openAs(website.visit(options), address, onPart);

/** Like `open`, for a visitor who may have changed something before. */
const openAs = async (visitor: Visitor, address: string, onPart?: (html: string) => void) => {
  const { session, language } = visitor.cookies;
  const headers = {
    cookie: `session=${session}; language=${language}`,
    "user-agent": userAgent,
  };
  const response = await fetch(website.origin + address, { headers, redirect: "manual" });
  let html = "";
  for await (const part of response.body?.pipeThrough(new TextDecoderStream()) ?? []) {
    html += part;
    onPart?.(html);
  }
  // Scripts have the answers of the API for the browser, so a text in them isn't on the page yet.
  const content = decode(html.replaceAll(/<script\b.*?<\/script>|<!-- -->/gs, ""));

  expect(visitor.unknown, "what's missing in tests/api/api.ts").toEqual([]);
  expect([website.api, session].filter((secret) => html.includes(secret))).toEqual([]);
  expect(html.includes("throw 1</script>"), "what people write is a part of the page").toBe(false);
  expect(/\{\{ \w+ \}\}|\bundefined\b|\bNaN\b|\[object \w+\]/.exec(content)).toBeNull();

  expect(
    content.match(/<img [^>]*src="https:\/\/a\.akatsuki\.gg\/(?:\d+\/)?\d+"/g),
    "browsers can keep the avatars",
  ).toBeNull();

  const aboutUs = content.match(/<title>.*?<\/title>|<meta (?:property|name)="[^"]*" content="[^"]*"/g) ?? [];
  expect(
    aboutUs.filter((text) => text.includes("osu!")),
    "titles and descriptions are about Akatsuki, not the game",
  ).toEqual([]);

  return {
    status: response.status,
    leadsTo: response.headers.get("location"),
    title: /<title>(.*?)<\/title>/.exec(content)?.[1],
    /** What search engines show below the title. */
    description: /<meta name="description" content="([^"]*)"/.exec(content)?.[1],
    /** The address that search engines show for the page. */
    canonical: /<link rel="canonical" href="([^"]*)"/.exec(content)?.[1],
    /** The addresses of the same page in other languages, by their codes. */
    alternates: pairs(content, /<link rel="alternate" hrefLang="([^"]*)" href="([^"]*)"/g),
    /** What Discord and others show of a link to the page. */
    preview: pairs(content, /<meta (?:property|name)="((?:og|twitter):\w+)" content="([^"]*)"/g),
    headings: html.split("<h1").length - 1,
    language: /<html lang="(.*?)"/.exec(html)?.[1],
    /** React leaves one of these where it couldn't show something. The browser tries it again. */
    brokenParts: html.split(/<!--\$!-->|\$RX\(/).length - 1,
    asked: new Set(visitor.asked),
    preconnects: [...html.matchAll(/<link rel="preconnect" href="([^"]+)"/g)].map(([, href]) => href),
    lacks: (texts: readonly string[]) => texts.filter((text) => !content.includes(text)),
  };
};

const english = createI18n(defaultLanguage, {});

const languageOf = (address: string) => {
  const language = new URL(address, website.origin).searchParams.get("lang") ?? undefined;
  return isLanguageCode(language) ? language : undefined;
};
const titleOf = ({ title, values }: Page, { t } = english) =>
  title === undefined ? "Akatsuki" : `${t(title, values)} - Akatsuki`;

/** Who sees more of a page. */
const visitorOf = ({ players }: Page) => (players ? { player: mika } : {});

test("keeps idle connections open", async () => {
  const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
  /** Says whether the request went over the connection of the one before it. */
  const ask = () =>
    new Promise<boolean>((resolve, reject) => {
      const request = http.get(`${website.origin}/favicon.ico`, { agent }, (response) => {
        response.resume();
        response.on("end", () => {
          resolve(request.reusedSocket);
        });
      });
      request.on("error", reject);
    });
  await ask();
  // By default, it would close them after 5 seconds, which is shorter than nginx keeps them.
  await new Promise((resolve) => setTimeout(resolve, 6000));
  expect(await ask()).toBe(true);
  agent.destroy();
}, 10_000);

test("keeps idle connections to the services open", async () => {
  await open(`/u/${mika}`);
  const connections = website.openApiConnections();
  expect(connections).toBeGreaterThan(0);
  await new Promise((resolve) => setTimeout(resolve, 6000));
  expect(website.openApiConnections()).toBe(connections);
}, 10_000);

test("shows the minutes of a play time under a day", async () => {
  expect((await open(`/u/${ren}?mode=0`)).lacks(["8d 0h"])).toEqual([]);
  expect((await open(`/u/${ren}?mode=3`)).lacks(["0h 45m"])).toEqual([]);
});

test("shows nominations only of players who have some", async () => {
  expect((await open(`/u/${ren}`)).lacks(["Nominations"])).toEqual([]);
  expect((await open(`/u/${nobody}`)).lacks(["[Insane]", "Nominations"])).toEqual(["Nominations"]);
});

describe.each(pages)("$address", (page) => {
  const { address, guests, players, parts = {}, missing } = page;
  const texts = players ?? guests ?? [];
  const textsOfParts = Object.values(parts);

  test("guests", async () => {
    const opened = await open(address);
    if (!guests) {
      expect(opened.leadsTo).toBe(`/login?redir=${encodeURIComponent(address)}`);
      return;
    }
    // Some parts are only for players.
    const askedFor = Object.entries(parts).filter(([path]) => opened.asked.has(path));
    expect(opened).toMatchObject({ status: 200, title: titleOf(page), headings: 1, brokenParts: 0 });
    expect(opened.lacks([...guests, ...askedFor.map(([, text]) => text)])).toEqual([]);
  });

  test("players", async () => {
    const opened = await open(address, { player: mika });
    if (!players) {
      expect(opened).toMatchObject({ status: 403, title: "Forbidden - Akatsuki", headings: 1 });
      return;
    }
    expect(opened).toMatchObject({ status: 200, title: titleOf(page), headings: 1, brokenParts: 0 });
    expect(opened.lacks([...players, ...textsOfParts])).toEqual([]);
  });

  test.each(troubles)("if the API answers with %s", async (trouble) => {
    const { asked } = await open(address, visitorOf(page));
    for (const failing of asked) {
      const before = (path: string) => (path === failing ? trouble : undefined);
      const opened = await open(address, { ...visitorOf(page), before });
      if (failing in parts) {
        expect(opened, failing).toMatchObject({ status: 200, title: titleOf(page), headings: 1 });
        expect(opened.lacks([...texts, ...textsOfParts])).toEqual([parts[failing]]);
        expect(opened.brokenParts, failing).toBeGreaterThan(0);
      } else {
        expect(opened, failing).toMatchObject({ status: 500, headings: 1 });
        expect(opened.lacks(["Internal Server Error"])).toEqual([]);
      }
    }
  });

  test("doesn't claim something else if the API fails", async () => {
    const answered = [...Object.keys(parts), "/session", "/website"];
    const before = (path: string) => (answered.includes(path) ? undefined : "status 500");
    const { title } = await open(address, { ...visitorOf(page), before });
    expect(title).toBeOneOf([titleOf(page), "Akatsuki"]);
  });

  if (page.parts) {
    test("is there before its parts", async () => {
      const { promise: canAnswer, resolve: letAnswer } = Promise.withResolvers<undefined>();
      const before = (path: string) => (path in parts ? canAnswer : undefined);
      let first: string | undefined;
      // If the page waits for one of its parts, this never ends.
      const opened = await open(address, { ...visitorOf(page), before }, (html) => {
        // What comes behind it isn't shown yet.
        first ??= /<main\b.*<h1\b.*<\/main>/s.exec(html)?.[0];
        if (first) letAnswer(undefined);
      });
      expect(textsOfParts.filter((text) => first?.includes(text))).toEqual([]);
      expect(opened.lacks(textsOfParts)).toEqual([]);
    });
  }

  if (missing) {
    test("something that doesn't exist", async () => {
      const opened = await open(missing.address);
      expect(opened).toMatchObject({ status: 404, title: titleOf(missing), headings: 1 });
    });
  }
});

describe.each(languages)("$name", ({ code }) => {
  test("all pages", async () => {
    for (const page of pages) {
      // The language in an address wins over the one that the visitor chose.
      const language = languageOf(page.address) ?? code;
      const i18n = createI18n(language, await loadTexts(language));
      const opened = await open(page.address, { ...visitorOf(page), language: code });
      expect(opened).toMatchObject({ status: 200, language, title: titleOf(page, i18n), headings: 1 });
      const texts = page.players ?? page.guests ?? [];
      expect(opened.lacks(texts.map((text) => i18n.t(text)))).toEqual([]);
    }
  });
});

describe.each(redirects)("$address", ({ address, leadsTo, forever = false, onlyPlayers = false }) => {
  test("leads to another page", async () => {
    const opened = await open(address, onlyPlayers ? { player: mika } : {});
    expect(opened).toMatchObject({ status: forever ? 301 : 307, leadsTo });
  });

  if (onlyPlayers) {
    test("needs a login first", async () => {
      expect((await open(address)).leadsTo).toBe(`/login?redir=${encodeURIComponent(address)}`);
    });
  }
});

test.each(["/followers", "/settings/profbackground"])("%s needs a privilege", async (address) => {
  const opened = await open(address, { player: ren });
  expect(opened).toMatchObject({ status: 403, title: "Forbidden - Akatsuki", headings: 1 });
});

test.each([
  [
    "may have",
    mika,
    'name="badge_name"',
    "Your custom badge privileges have been revoked by an Administrator.",
  ],
  [
    "lost",
    badgeless,
    "Your custom badge privileges have been revoked by an Administrator.",
    'name="badge_name"',
  ],
])("the settings of a player who %s a custom badge", async (_, player, shown, hidden) => {
  const { lacks } = await open("/settings", { player });
  expect(lacks([shown, hidden])).toEqual([hidden]);
});

test("players without a clan can make one", async () => {
  const opened = await open("/clans/create", { player: nobody });
  expect(opened.lacks(["Clan Tag (1 to 8 characters)"])).toEqual([]);
});

test("pages don't need the game's server", async () => {
  website.gameServer.before = () => "no connection";
  for (const address of ["/", `/u/${mika}`]) {
    expect(await open(address)).toMatchObject({ status: 200, headings: 1 });
  }
  delete website.gameServer.before;
});

test("the game's server says who is online", async () => {
  const opened = await open(`/u/${mika}`);
  expect(opened.lacks(['class="online-status online"'])).toEqual([]);
});

test.each([
  ["/nothing", {}],
  ["/settings/nothing", {}],
  ["/settings/nothing", { player: mika }],
])("%s doesn't exist for %o", async (address, visitor) => {
  const opened = await open(address, visitor);
  expect(opened).toMatchObject({ status: 404, title: "Not Found - Akatsuki", headings: 1 });
});

test("the website says that it runs", async () => {
  const response = await fetch(`${website.origin}/_health`);
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("ok");
});

test.each(["/", `/u/${ren}`, "/b/7000002", "/matches/1"])(
  "%s connects to the covers' server early",
  async (address) => {
    expect((await open(address)).preconnects).toContain(osuAssetsUrl);
  },
);

test.each([
  // The homepage's mode is that of its recent plays.
  ["/?mode=1&rx=1", "/"],
  // A profile's and a clan's modes are those of their statistics.
  [`/u/${ren}?mode=1&rx=1`, `/u/${ren}`],
  ["/c/1?rx=1", "/c/1"],
  ["/doc/tos", "/doc/tos"],
  // Each mode has a leaderboard of players and one of clans, whatever they're sorted by and on any page.
  ["/leaderboard", "/leaderboard?mode=0&rx=0"],
  ["/leaderboard?mode=0&rx=1&sort=score&country=de&p=2", "/leaderboard?mode=0&rx=1"],
  ["/leaderboard?of=clans&mode=1&rx=1&sort=pp&p=2", "/leaderboard?of=clans&mode=1&rx=1"],
  // One of plays too, whatever their mods.
  ["/leaderboard?of=plays&mode=0&rx=1&mods=HDDT&p=2", "/leaderboard?of=plays&mode=0&rx=1"],
  // Relax has no mania, so it's that of Vanilla.
  ["/leaderboard?mode=3&rx=1", "/leaderboard?mode=3&rx=0"],
])("search engines show %s as %s", async (address, canonical) => {
  expect((await open(address)).canonical).toBe(`https://akatsuki.gg${canonical}`);
});

test("a leaderboard without a mode in its address is of the player's favourite one", async () => {
  const visitor = website.visit({ player: mika });
  const settings = {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ favourite_mode: 1 }),
  };
  await visitor.api(new Request(`${website.api}/api/v1/users/self/settings`, settings));
  expect(await openAs(visitor, "/leaderboard?of=clans")).toMatchObject({
    title: "Taiko Vanilla clan leaderboard - Akatsuki",
    canonical: "https://akatsuki.gg/leaderboard?of=clans&mode=1&rx=0",
  });
});

test.each([
  ["HDDT", ["Double Time", "Nightcore"], ["Hard Rock"]],
  ["NM", [beatmapset.title], ["Hidden", "Hard Rock", "Double Time"]],
])("top plays with the mods %s", async (mods, shown, hidden) => {
  const { lacks } = await open(`/leaderboard?of=plays&mods=${mods}`);
  const badges = (names: readonly string[]) =>
    names.map((name) => (name === beatmapset.title ? name : `role="img" aria-label="${name}"`));
  expect(lacks(badges(shown))).toEqual([]);
  expect(lacks(badges(hidden))).toEqual(badges(hidden));
});

test("the leaderboard by performance says who went up or down", async () => {
  const changes = ["Up 3 in 30 days", "Down 1 in 30 days"];
  const byPerformance = await open("/leaderboard", { language: "en" });
  expect(byPerformance.lacks(changes)).toEqual([]);
  // Nobody recorded what the ranks by score were.
  const byScore = await open("/leaderboard?sort=score", { language: "en" });
  expect(byScore.lacks(changes)).toEqual(changes);
});

test.each([
  [
    "/leaderboard?mode=0&rx=1",
    "Relax leaderboard - Akatsuki",
    "The best Relax players on Akatsuki, ranked by pp and by score.",
  ],
  [
    "/leaderboard?of=clans&mode=1&rx=0",
    "Taiko Vanilla clan leaderboard - Akatsuki",
    "The best Taiko Vanilla clans on Akatsuki, ranked by first places and by pp.",
  ],
  [
    `/u/${ren}`,
    "[ Ren ]'s profile - Akatsuki",
    "[ Ren ] is #7 in Vanilla, with 11,993pp and 98.77% accuracy. A player from Germany.",
  ],
  [
    `/u/${ren}?mode=3`,
    "[ Ren ]'s profile - Akatsuki",
    "[ Ren ] hasn't played Mania Vanilla yet. A player from Germany.",
  ],
])("search engines describe %s", async (address, title, description) => {
  expect(await open(address)).toMatchObject({ title, description });
});

describe("an address with a language", () => {
  test("shows the page in that language, whatever the visitor chose", async () => {
    const german = createI18n("de", await loadTexts("de"));
    const opened = await open("/leaderboard?lang=de", { language: "fr" });
    expect(opened).toMatchObject({
      language: "de",
      title: `${german.t("{{ mode }} leaderboard", { mode: "Vanilla" })} - Akatsuki`,
      canonical: "https://akatsuki.gg/leaderboard?mode=0&rx=0&lang=de",
    });
    expect(opened.lacks([german.t("All countries")])).toEqual([]);
  });

  test("is the address without one in English, which is what search engines get there", async () => {
    expect(await open("/doc/tos?lang=en", { language: "fr" })).toMatchObject({
      language: "en",
      canonical: "https://akatsuki.gg/doc/tos",
    });
    expect(await open("/doc/tos")).toMatchObject({
      language: "en",
      canonical: "https://akatsuki.gg/doc/tos",
    });
  });

  test("of a language that we don't have leads to the address without it", async () => {
    expect(await open(`/u/${mika}?mode=1&lang=xx`, { language: "ja" })).toMatchObject({
      status: 307,
      leadsTo: `/u/${mika}?mode=1`,
    });
  });
});

test.each([
  ["/about?lang=de", "/team?lang=de"],
  ["/clans?mode=1&lang=de", "/leaderboard?of=clans&mode=1&lang=de"],
  [`/rx/u/${ren}?lang=de`, `/u/${ren}?rx=1&lang=de`],
  ["/settings?lang=de", "/login?redir=%2Fsettings%3Flang%3Dde&lang=de"],
])("%s keeps its language on the way to %s", async (address, leadsTo) => {
  expect((await open(address, { language: "fr" })).leadsTo).toBe(leadsTo);
});

test("search engines know a page in every language", async () => {
  const { canonical, alternates } = await open(`/u/${ren}?mode=1&lang=zh-TW`);
  const profile = `https://akatsuki.gg/u/${ren}`;
  expect(canonical).toBe(`${profile}?lang=zh-TW`);
  expect(alternates).toEqual({
    ...Object.fromEntries(languages.map(({ code }) => [code, `${profile}?lang=${code}`])),
    en: profile,
    "x-default": profile,
  });
});

test.each(["/", "/leaderboard?of=clans&mode=0&rx=2&p=2", `/u/${ren}`, "/c/2", "/doc/tos"])(
  "a link to %s shows a preview",
  async (address) => {
    const { canonical, preview } = await open(address, { language: "de" });
    expect(canonical).toMatch(/lang=de$/);
    expect(preview["og:url"]).toBe(canonical);
    expect(preview["og:title"]).toMatch(/\S \| Akatsuki$/);
    expect(preview["og:description"]).toMatch(/\S/);
    expect(preview["og:image"]).toMatch(/^https:\/\/\S/);
    expect(preview["twitter:card"]).toBe("summary_large_image");
  },
);

test("the sitemap lists the pages that search engines should know", async () => {
  const { asked } = website.gameServer;
  const response = await fetch(`${website.origin}/sitemap.xml`);
  expect(response.headers.get("content-type")).toBe("application/xml; charset=utf-8");
  const addresses = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) =>
    decode(loc ?? ""),
  );
  expect(addresses).toEqual(
    expect.arrayContaining(
      [
        "/",
        "/beatmaps",
        "/leaderboard?mode=0&rx=0",
        "/leaderboard?mode=0&rx=2",
        "/leaderboard?of=clans&mode=3&rx=0",
        "/doc/tos",
        `/u/${mika}`,
        // The last of the stand-in's 63 players.
        `/u/${nobody + 59}`,
        "/c/2",
      ].map((path) => `https://akatsuki.gg${path}`),
    ),
  );
  // 8 modes with a leaderboard of players, one of clans and one of plays, and nothing twice.
  expect(addresses.filter((address) => address.includes("/leaderboard"))).toHaveLength(24);
  expect(new Set(addresses).size).toBe(addresses.length);

  // It's made once an hour, not for every crawler.
  const askedBefore = asked.length;
  expect((await fetch(`${website.origin}/sitemap.xml`)).status).toBe(200);
  expect(asked.length).toBe(askedBefore);
});

test("pages without covers don't", async () => {
  expect((await open("/doc/tos?lang=en")).preconnects).not.toContain(osuAssetsUrl);
});
