import { useI18n } from "#/i18n/I18n";
import "./BeatmapStatus.css";

/** The API's numbers for unranked, ranked and loved. */
export type BeatmapStatus = 0 | 2 | 5;

export const useStatusNames = (): Record<BeatmapStatus, string> => {
  const { t } = useI18n();
  return { 0: t("Unranked"), 2: t("Ranked"), 5: t("Loved") };
};

/** The game's icons */
const icons: Record<BeatmapStatus, string> = { 0: "fa-question", 2: "fa-angles-up", 5: "fa-heart" };

export const StatusIcon = ({ status }: { status: BeatmapStatus }) => (
  <i className={`fa-solid ${icons[status]} status-${status}`} aria-hidden="true" />
);
