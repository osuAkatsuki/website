import { useI18n } from "#/i18n/I18n";
import "./BeatmapStatus.css";

/** The API's numbers for unranked, ranked, qualified and loved. Only osu! has qualified ones. */
export type BeatmapStatus = 0 | 2 | 4 | 5;

/** Approved is the same as ranked, except for its name, and what osu! no longer has isn't ranked there either. */
export const shownStatus = (status: BeatmapStatus | 3 | -1): BeatmapStatus =>
  status === 3 ? 2 : status === -1 ? 0 : status;

export const useStatusNames = (): Record<BeatmapStatus, string> => {
  const { t } = useI18n();
  return { 0: t("Unranked"), 2: t("Ranked"), 4: t("Qualified"), 5: t("Loved") };
};

/** The game's icons. Unranked goes without its question mark. */
const icons: Record<Exclude<BeatmapStatus, 0>, string> = {
  2: "fa-angles-up",
  4: "fa-check",
  5: "fa-heart",
};

export const StatusIcon = ({ status }: { status: BeatmapStatus }) =>
  status !== 0 && <i className={`fa-solid ${icons[status]} status-${status}`} aria-hidden="true" />;
