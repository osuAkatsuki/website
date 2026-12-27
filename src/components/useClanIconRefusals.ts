import type { ClanIconRefusal } from "#/api/clans";
import { useI18n } from "#/i18n/I18n";
import { useImageRefusals } from "./useImageRefusals";

/** Returns what's wrong with an upload of a clan's icon, by the reasons of the API. */
export const useClanIconRefusals = (): Readonly<Record<ClanIconRefusal, string>> => {
  const { t } = useI18n();
  return {
    ...useImageRefusals(),
    not_clan_owner: t("You haven't joined a clan yet, or you aren't the owner of your current one."),
  };
};
