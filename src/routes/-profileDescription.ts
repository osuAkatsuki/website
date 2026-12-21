import { countryName, isKnownCountry } from "#/domain/countries";
import { formatNumber, formatPercent } from "#/domain/format";
import { type ModeChoice, modeNamesInTitles, variantNames } from "#/domain/modes";
import type { I18n } from "#/i18n/I18n";

interface Described {
  username: string;
  country: string;
  /** The statistics that the profile shows, in its mode. */
  shown: ModeChoice & { rank: number | null; pp: number; accuracy: number; playcount: number };
}

/** Returns what search engines show below a profile's title: what it shows first, and where the player is from. */
export const describePlayer = (
  { username: player, country, shown }: Described,
  { t, language }: I18n,
): string => {
  const { rank, pp, accuracy, playcount } = shown;
  const values = {
    player,
    mode: modeNamesInTitles[shown.mode],
    variant: variantNames[shown.variant],
    pp: formatNumber(pp),
    accuracy: formatPercent(accuracy),
  };
  const statistics =
    rank !== null
      ? t(
          "{{ player }} is #{{ rank }} in {{ mode }} {{ variant }}, with {{ pp }}pp and {{ accuracy }} accuracy.",
          {
            ...values,
            rank: formatNumber(rank),
          },
        )
      : playcount > 0
        ? t("{{ player }} has {{ pp }}pp and {{ accuracy }} accuracy in {{ mode }} {{ variant }}.", values)
        : t("{{ player }} hasn't played {{ mode }} {{ variant }} yet.", values);
  if (!isKnownCountry(country)) return statistics;
  return `${statistics} ${t("A player from {{ country }}.", { country: countryName(country, language) })}`;
};
