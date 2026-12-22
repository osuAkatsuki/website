import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import "./RankChange.css";

interface RankChangeProps {
  /** Above zero if they went up. */
  places: number;
  days: number;
}

/** How many places somebody went up or down, or nothing if they didn't. */
export const RankChange = ({ places, days }: RankChangeProps) => {
  const { t } = useI18n();
  if (places === 0) return null;
  const isUp = places > 0;
  const count = formatNumber(Math.abs(places));
  const inWords = isUp
    ? t("Up {{ count }} in {{ days }} days", { count, days })
    : t("Down {{ count }} in {{ days }} days", { count, days });
  return (
    <span className={`rank-change ${isUp ? "up" : "down"}`} title={inWords}>
      <span aria-hidden="true">
        {isUp ? "▲" : "▼"} {count}
      </span>
      <span className="sr-only">{inWords}</span>
    </span>
  );
};
