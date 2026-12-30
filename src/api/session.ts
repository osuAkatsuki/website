import { z } from "zod/mini";
import { avatarUrls } from "./avatarUrls";
import { get, sendOnly } from "./client";

const sessionUser = z.object({
  id: z.number(),
  username: z.string(),
  country: z.string(),
  avatar_urls: avatarUrls,
  privileges: z.number(),
  favourite_mode: z.literal([0, 1, 2, 3]),
  clan_id: z.number(),
  owns_clan: z.boolean(),
  may_have_userpage: z.boolean(),
  has_free_username_change: z.boolean(),
});

export type SessionUser = z.infer<typeof sessionUser>;

/** Returns who is logged in, or null. */
export const fetchSession = async (): Promise<SessionUser | null> => {
  const { user } = await get("/session", {}, z.object({ user: z.nullable(sessionUser) }));
  return user;
};

export interface Credentials {
  /** Can also be an email address. */
  username: string;
  password: string;
  captcha?: string;
}

export type LogInRefusal =
  | "already_logged_in"
  | "incomplete"
  | "wrong_credentials"
  | "captcha_needed"
  | "too_many_wrong_passwords"
  | "not_verified"
  | "banned_or_locked";

export const logIn = (credentials: Credentials) => sendOnly("/session", credentials);

export const logOut = () => sendOnly("/session/delete", {});
