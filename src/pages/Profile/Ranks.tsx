import type { PlaysChoice } from "#/api/playerScores";
import { type Profile, statisticsOf } from "#/api/profile";
import { Flag } from "#/components/Flag";
import { Loading } from "#/components/Loading";
import { useTimeZone } from "#/components/useTimeZone";
import { formatNumber } from "#/domain/format";
import { formatDay } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";
import { usePeakRank } from "#/queries/playerHistory";
import "./Ranks.css";

interface RanksProps {
  profile: Profile;
  choice: PlaysChoice;
}

/** A player's global rank and the one in their country. */
export const Ranks = ({ profile, choice }: RanksProps) => {
  const { t } = useI18n();
  const { country } = profile;
  const ranks = statisticsOf(profile, choice.mode, choice.variant);
  const show = (rank: number | null) => (rank === null ? t("N/A") : formatNumber(rank));
  const globalRank = show(ranks.global_leaderboard_rank);
  const withoutPeak = <GlobalRank rank={globalRank} />;
  return (
    <div className="profile-rank-container">
      <Loading
        // The rank itself is known already, so it doesn't wait for the rest.
        key={`${choice.mode} ${choice.variant}`}
        placeholder={withoutPeak}
        failed={withoutPeak}
      >
        <GlobalRankWithPeak rank={globalRank} choice={choice} />
      </Loading>
      <div className="profile-rank">
        <Flag country={country} className="new-flag profile-rank-flag" />#{" "}
        {show(ranks.country_leaderboard_rank)}
      </div>
    </div>
  );
};

const GlobalRankWithPeak = ({ rank, choice }: { rank: string; choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const timeZone = useTimeZone();
  const peak = usePeakRank(choice);
  if (!peak) return <GlobalRank rank={rank} />;
  const date = formatDay(new Date(peak.captured_at), language, timeZone);
  return (
    <GlobalRank
      rank={rank}
      tooltip={t("Peak rank: #{{ rank }} on {{ date }}", { rank: formatNumber(peak.rank), date })}
    />
  );
};

const GlobalRank = ({ rank, tooltip }: { rank: string; tooltip?: string }) => (
  <div className="profile-rank" data-tooltip={tooltip}>
    <i className="fa fa-globe" aria-hidden="true" /># {rank}
  </div>
);
