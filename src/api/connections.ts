import { z } from "zod/mini";
import { get, sendOnly } from "./client";

/** A player's account on another website. */
const account = z.object({
  id: z.string(),
  /** Empty if we don't know it. */
  username: z.string(),
});

export type Account = z.infer<typeof account>;

/** Those that aren't linked are null. */
const connections = z.object({
  discord: z.nullable(account),
  twitch: z.nullable(account),
  osu: z.nullable(account),
});

export const services = ["discord", "twitch", "osu"] as const;
export type Service = (typeof services)[number];

export const fetchConnections = () => get("/users/self/connections", {}, connections);

export const unlink = (service: Service) => sendOnly(`/users/self/connections/unlink-${service}`, {});

/** Returns the address that sends the player to another website to log in there, which links the account. */
export const linkUrl = (service: Service) => `/api/v1/${service}/link`;
