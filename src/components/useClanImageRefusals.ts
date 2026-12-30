import type { ClanImageRefusal } from "#/api/clans";
import { useI18n } from "#/i18n/I18n";
import { useImageRefusals } from "./useImageRefusals";

/** Returns what's wrong with an upload of a clan's icon or background, by the reasons of the API. */
export const useClanImageRefusals = (): Readonly<Record<ClanImageRefusal, string>> => {
  const { t } = useI18n();
  const notTheOwner = t("You haven't joined a clan yet, or you aren't the owner of your current one.");
  return {
    ...useImageRefusals(),
    not_clan_owner: notTheOwner,
    clan_not_found: notTheOwner,
    supporters_only: t("Requires Akatsuki+"),
  };
};
