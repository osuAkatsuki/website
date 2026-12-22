import { z } from "zod/mini";
import { get, send, sendOnly } from "./client";
import type { PasswordRefusal, UsernameRefusal } from "./registration";

const title = z.object({ id: z.string(), title: z.string() });

const settings = z.object({
  email: z.string(),
  favourite_mode: z.literal([0, 1, 2, 3]),
  /** The ID is empty if the player has none. */
  user_title: title,
  eligible_titles: z.array(title),
  /** Whether staff let them have a badge. It's missing as long as the API doesn't say it. */
  may_have_custom_badge: z.optional(z.boolean()),
  /** Only supporters have one. */
  custom_badge: z.object({ name: z.string(), icon: z.string(), show: z.nullable(z.boolean()) }),
  /** The bits of what the player plays with, as in `playStyles`. */
  play_style: z.number(),
  vanilla_pp_leaderboards: z.boolean(),
  /** How many scores the game shows. It's null until the player chooses, which means `usualLeaderboardSize`. */
  leaderboard_size: z.nullable(z.number()),
  /** The colour of the player's profile, or empty without one. */
  accent_colour: z.optional(z.string()),
});

export type Settings = z.infer<typeof settings>;

export const fetchSettings = () => get("/users/self/settings", {}, settings);

/** What's missing stays as it is. */
export interface ChangedSettings {
  favourite_mode: number;
  user_title: string;
  play_style: number;
  vanilla_pp_leaderboards: boolean;
  custom_badge?: Settings["custom_badge"];
  leaderboard_size?: number;
  accent_colour?: string;
}

/** Saves settings, and returns all of them. */
export const saveSettings = (changed: ChangedSettings) => send("/users/self/settings", changed, settings);

export interface ChangedCredentials {
  current_password: string;
  email: string;
  /** Empty to keep the current one. */
  new_password: string;
}

/** What can be wrong with the password that a player has to enter for a change. */
export type PasswordCheckRefusal = "wrong_password" | "too_many_password_checks";

export type CredentialsRefusal =
  PasswordCheckRefusal | PasswordRefusal | "wrong_email" | "email_taken" | "too_many_email_changes";

export const saveCredentials = (changed: ChangedCredentials, language: string) =>
  sendOnly("/users/self/credentials", changed, { language });

export type RenameRefusal = UsernameRefusal | "no_free_username_change";

export const rename = (username: string) => sendOnly("/users/self/username", { username });

/** Makes a new token for the chat over IRC, and returns it. The old one stops working. */
export const makeIrcToken = async () => {
  const { token } = await send("/users/self/irc-token", {}, z.object({ token: z.string() }));
  return token;
};
