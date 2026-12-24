// Starts the website that `vite build` made, with the stand-in for the API behind it.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { defaultLanguage, type LanguageCode } from "#/domain/languages";
import { type Api, createApi } from "./api/api.ts";
import { listen } from "./api/listen.ts";
import { ahead, setClock } from "./clock.ts";

/** What can go wrong with an answer. The website has to cope with all of them. */
export const troubles = ["status 500", "HTML instead of JSON", "no connection"] as const;
type Trouble = (typeof troubles)[number];

/** For search engines and everything else that isn't a browser, the website waits until all parts of a page are there. */
export const userAgent = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36";

export interface VisitorOptions {
  /** Who is logged in. */
  player?: number | undefined;
  language?: LanguageCode;
  /** Runs before each answer, such as the one for "/users/full". It can keep it waiting, or return what goes wrong. */
  before?: (path: string) => Promise<undefined> | Trouble | undefined;
}

interface Visitor extends VisitorOptions {
  api: Api;
  /** What the website asked the API for, in this order. */
  asked: string[];
  /** Those of them that tests/api/api.ts doesn't know. */
  unknown: string[];
}

export const startWebsite = async () => {
  const visitors = new Map<string | undefined, Visitor>();

  /** Makes somebody with an API of their own, who is known by a cookie. */
  const visit = (options: VisitorOptions = {}) => {
    const id = `visitor-${visitors.size}`;
    const visitor: Visitor = { ...options, api: createApi(options.player), asked: [], unknown: [] };
    visitors.set(id, visitor);
    return { ...visitor, cookies: { session: id, language: options.language ?? defaultLanguage } };
  };
  // The website doesn't tell the game's server who is asking.
  const gameServer: Visitor = { api: createApi(), asked: [], unknown: [] };
  visitors.set(undefined, gameServer);

  const api = await listen(async (request) => {
    const cookie = request.headers.get("cookie") ?? "";
    const visitor = visitors.get(/session=([^;]+)/.exec(cookie)?.[1]);
    if (!visitor) throw new Error(`Nobody has this cookie: ${cookie}`);
    const path = new URL(request.url).pathname.slice("/api/v1".length);
    visitor.asked.push(path);
    switch (await visitor.before?.(path)) {
      case "status 500":
        return Response.json({ code: 500 }, { status: 500 });
      case "HTML instead of JSON":
        return new Response("<html>Bad Gateway</html>");
      case "no connection":
        return null;
      case undefined: {
        const answer = await visitor.api(request);
        if (!answer) visitor.unknown.push(`${request.method} ${path}`);
        return answer ?? new Response("", { status: 501 });
      }
    }
  });

  const start = `(${setClock.toString()})(${ahead}); await import("./.output/server/index.mjs");`;
  // With --no-orphans, it also stops if the tests are killed before they can stop it.
  const website = spawn("node_modules/.bin/bun", ["--no-orphans", "--eval", start], {
    env: {
      API_URL: api.origin,
      PROFILE_HISTORY_URL: api.origin,
      GAME_SERVER_URL: api.origin,
      HOST: "127.0.0.1",
      PORT: "0",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  // It logs each failure, and the tests cause many.
  let log = "";
  website.stderr.setEncoding("utf8").on("data", (text: string) => {
    log += text;
  });
  let origin: string | undefined;
  for await (const line of createInterface(website.stdout)) {
    origin = /http:\S+\d/.exec(line)?.[0];
    if (origin) break;
  }
  if (!origin) throw new Error(`The website doesn't start. Was it built?\n${log}`);

  return {
    origin,
    /** Where only the website's server may know it is. */
    api: api.origin,
    /** How many connections the website's server has open to the API and the game server. */
    openApiConnections: api.openConnections,
    visit,
    gameServer,
    stop: () => {
      website.kill();
      api.stop();
    },
  };
};
