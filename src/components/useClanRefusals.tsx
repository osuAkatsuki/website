import type { ReactNode } from "react";
import type { ChangeClanRefusal } from "#/api/clans";
import { RichText, useI18n } from "#/i18n/I18n";

/** Returns what's wrong with a clan's name or tag, by the reasons of the API. */
export const useClanRefusals = (): Readonly<Record<ChangeClanRefusal, ReactNode>> => {
  const { t } = useI18n();
  return {
    name_invalid: (
      <RichText text="Your clans name must contain alphanumerical characters, spaces, or any of <code>_[]-</code>." />
    ),
    name_taken: t("A clan with that name already exists!"),
    tag_invalid: t("Enter a clan tag of 1–8 letters, numbers, spaces, or the characters _[]-."),
    tag_taken: t("A clan with that tag already exists!"),
  };
};
