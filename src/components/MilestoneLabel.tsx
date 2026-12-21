import { milestoneAfter } from "#/domain/premium";
import { useI18n } from "#/i18n/I18n";
import "./MilestoneLabel.css";

/** Says how long somebody has supported Akatsuki, once they reached a milestone. It's in the badge of Akatsuki+. */
export const MilestoneLabel = ({ months }: { months: number }) => {
  const { t } = useI18n();
  const milestone = milestoneAfter(months);
  if (!milestone) return null;
  const names = { 6: t("6 months"), 12: t("1 year"), 24: t("2 years") };
  return (
    <span className="milestone-label" data-months={milestone}>
      {names[milestone]}
    </span>
  );
};
