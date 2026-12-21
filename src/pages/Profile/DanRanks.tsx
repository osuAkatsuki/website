import type { PlaysChoice } from "#/api/playerScores";
import type { Dan } from "#/api/profile";
import { Loading, LoadingRows } from "#/components/Loading";
import { useI18n } from "#/i18n/I18n";
import { useDans } from "#/queries/profile";
import "#/styles/hover-popup.css";
import "./DanRanks.css";

/** The courses with long notes (LN) are ladders of their own. */
const ladders: readonly { ladder: Dan["ladder"]; label: string }[] = [
  { ladder: "4k", label: "4K" },
  { ladder: "4k_ln", label: "4K LN" },
  { ladder: "7k", label: "7K" },
  { ladder: "7k_ln", label: "7K LN" },
];

/** The highest dan that a player has in each ladder. They only exist in mania. */
export const DanRanks = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  if (choice.mode !== 3) return null;
  return (
    <section className="info-card profile-dans">
      <h2>{t("Dan ranks")}</h2>
      <p>{t("Earned by passing a dan course without pausing")}</p>
      <Loading placeholder={<LoadingRows rows={2} />}>
        <Ladders playerId={choice.playerId} />
      </Loading>
    </section>
  );
};

const Ladders = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  const dans = useDans(playerId);
  return (
    <dl className="profile-dan-ladders">
      {ladders.map(({ ladder, label }) => {
        const dan = dans.find((dan) => dan.ladder === ladder);
        return (
          <div key={ladder}>
            <dt>{label}</dt>
            {dan ? <DanRank dan={dan} /> : <dd className="no-dan">{t("None yet")}</dd>}
          </div>
        );
      })}
    </dl>
  );
};

const DanRank = ({ dan: { ladder, level, name, symbol, granted } }: { dan: Dan }) => {
  const { t } = useI18n();
  return (
    <dd>
      {symbol && ladder === "4k" ? (
        <img src={`/static/images/dans/dan-4k-${level}.png`} alt="" />
      ) : (
        symbol && <span aria-hidden="true">{symbol}</span>
      )}
      {name}
      {granted && (
        <>
          <span className="sr-only"> ({t("Verified by staff")})</span>
          <span className="hover-popup" aria-hidden="true">
            {t("Verified by staff")}
          </span>
        </>
      )}
    </dd>
  );
};
