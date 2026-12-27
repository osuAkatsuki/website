import { z } from "zod/mini";
import { get, orNull, send } from "./client";

const registration = z.object({
  open: z.boolean(),
  /** Whether the visitor's address or browser belongs to an account already. */
  has_account: z.boolean(),
});

/** Returns whether the visitor can make an account. */
export const fetchRegistration = () => get("/registration", {}, registration);

export interface NewAccount {
  username: string;
  email: string;
  password: string;
  captcha: string;
}

/** What can be wrong with a name that somebody wants to have. */
export type UsernameRefusal = "username_invalid" | "username_forbidden" | "username_taken";

/** What can be wrong with a new password. */
export type PasswordRefusal = "password_too_short" | "password_too_common";

export type RegistrationRefusal =
  | UsernameRefusal
  | PasswordRefusal
  | "already_logged_in"
  | "closed"
  | "username_mixes_underscores_and_spaces"
  | "wrong_key"
  | "wrong_email"
  | "wrong_captcha"
  | "not_possible";

/** Makes an account, and returns its ID. It has to be verified by logging in with the game. */
export const register = async (account: NewAccount) => {
  const { user_id } = await send("/registration", account, z.object({ user_id: z.number() }));
  return user_id;
};

const verification = z.object({
  username: z.string(),
  verified: z.boolean(),
  /** False if the game found out that the person had an account already. */
  allowed: z.boolean(),
});

/** Returns whether a new account was verified, or null if it wasn't made in this browser. */
export const fetchVerification = (userId: number) =>
  orNull(get("/registration/verification", { user_id: userId }, verification), "not_yours");
