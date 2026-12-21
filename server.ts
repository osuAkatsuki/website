import type { NitroServerEntry } from "nitro/types";
import { Agent, setGlobalDispatcher } from "undici";

/**
 * The server keeps idle connections to akatsuki-api, profile-history-service and the game server for an hour, instead
 * of Node's 4 seconds, after which every request opened a new one. Each of them keeps idle connections for longer, so
 * this side closes them first.
 */
const serviceIdleTimeout = 60 * 60 * 1000;
setGlobalDispatcher(
  new Agent({ keepAliveTimeout: serviceIdleTimeout, keepAliveMaxTimeout: serviceIdleTimeout }),
);

/**
 * Options of the Node server that Nitro starts. TanStack Start answers every request; this only sets how the server
 * treats connections. nginx keeps idle connections to the website open for an hour, and has to close them before the
 * website does.
 */
export default {
  node: { keepAliveTimeout: 2 * 60 * 60 * 1000 },
} satisfies NitroServerEntry;
