import { z } from "zod/mini";
import { get, sendOnly } from "./client";
import type { PasswordRefusal } from "./registration";

export interface RecoveryRequest {
  /** Can also be an email address. */
  username: string;
  captcha: string;
}

export type RequestRecoveryRefusal = "already_logged_in" | "wrong_captcha";

/** Sends an email with a link to somebody who forgot their password. It doesn't tell if there is such an account. */
export const requestRecovery = (request: RecoveryRequest, language: string) =>
  sendOnly("/password-recovery", request, { language });

/** Returns whose password the key in such a link is for. Refuses with status 404 if it doesn't work anymore. */
export const fetchRecovery = (key: string) =>
  get("/password-recovery", { key }, z.object({ username: z.string() }));

export type FinishRecoveryRefusal = PasswordRefusal | "unknown_key";

export const finishRecovery = (recovery: { key: string; password: string }) =>
  sendOnly("/password-recovery/finish", recovery);
