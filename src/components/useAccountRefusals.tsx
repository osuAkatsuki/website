import type { ReactNode } from "react";
import type { PasswordRefusal, UsernameRefusal } from "#/api/registration";
import type { PasswordCheckRefusal } from "#/api/settings";
import { RichText, useI18n } from "#/i18n/I18n";

type AccountRefusal = UsernameRefusal | PasswordRefusal | PasswordCheckRefusal | "wrong_email";

/** Returns what's wrong with a username, an email address or a password, by the reasons of the API. */
export const useAccountRefusals = (): Readonly<Record<AccountRefusal, ReactNode>> => {
  const { t } = useI18n();
  return {
    username_invalid: (
      <RichText text="Your username must contain alphanumerical characters, spaces, or any of <code>_[]-</code>." />
    ),
    username_forbidden: t("You are not allowed to pick that username."),
    username_taken: t("An user with that username already exists!"),
    wrong_email: t("Please use a valid email address."),
    password_too_short: t("Your password is too short! It must be at least 8 characters long."),
    password_too_common: t(
      "Lots of people use that password, so it's one of the first that others would try. Please choose a better one!",
    ),
    wrong_password: t("Wrong password."),
    too_many_password_checks: t("You've tried this too often. Please try again in an hour."),
  };
};
