import type { NitroServerEntry } from "nitro/types";

declare const Bun:
  | {
      FetchSession: new (options: { keepAlive: { idleTimeout: number } }) => {
        fetch: typeof globalThis.fetch;
      };
    }
  | undefined;

/**
 * The server keeps idle connections to akatsuki-api, profile-history-service and the game server for an hour, instead
 * of Bun's 5 minutes. Each of them keeps idle connections for longer, so this side closes them first. `pnpm dev` runs on
 * Node, which doesn't have this.
 */
if (typeof Bun !== "undefined") {
  const session = new Bun.FetchSession({ keepAlive: { idleTimeout: 60 * 60 } });
  globalThis.fetch = session.fetch.bind(session);
}

/**
 * Options of the server that Nitro starts. TanStack Start answers every request; this only sets how the server treats
 * connections. nginx keeps idle connections to the website open for an hour, and has to close them before the website
 * does.
 */
export default {
  node: { keepAliveTimeout: 2 * 60 * 60 * 1000 },
} satisfies NitroServerEntry;
