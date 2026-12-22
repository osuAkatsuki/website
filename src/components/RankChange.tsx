import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import "./RankChange.css";

interface RankChangeProps {
  /** Above zero if they went up. It's not for who stayed where they were. */
  places: number;
  days: number;
  /** Where there's no room for the days, they're only in the tooltip. */
  short?: boolean;
}

/** How many places somebody went up or down. Arrows say which way, and only screen readers hear the words. */
export const RankChange = ({ places, days, short = false }: RankChangeProps) => {
  const { t } = useI18n();
  const isUp = places > 0;
  const count = formatNumber(Math.abs(places));
  const inWords = isUp
    ? t("Up {{ count }} in {{ days }} days", { count, days })
    : t("Down {{ count }} in {{ days }} days", { count, days });
  return (
    <span className={`rank-change ${isUp ? "up" : "down"}`} title={short ? inWords : undefined}>
      <span aria-hidden="true">
        {isUp ? "▲" : "▼"} {short ? count : t("{{ count }} in {{ days }} days", { count, days })}
      </span>
      <span className="sr-only">{inWords}</span>
    </span>
  );
};
