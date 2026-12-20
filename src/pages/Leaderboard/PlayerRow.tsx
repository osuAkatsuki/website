import { Link } from "@tanstack/react-router";
import type { LeaderboardPlayer, LeaderboardChoice } from "#/api/leaderboard";
import { FlagLink } from "#/components/FlagLink";
import { ScoreAndPp } from "#/components/ScoreAndPp";
import { formatNumber, formatPercent } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";

interface PlayerRowProps {
  player: LeaderboardPlayer;
  rank: number;
  choice: LeaderboardChoice;
}

export const PlayerRow = ({ player, rank, choice }: PlayerRowProps) => {
  const { t } = useI18n();
  const { mode, variant, sort } = choice;
  const { id, username, country, chosen_mode: stats } = player;
  return (
    <tr className="l-player">
      <td>#{rank}</td>
      <td>
        <div className="flag-container">
          <FlagLink country={country} choice={choice} flagClassName="new-flag nopad" />
          <Link to="/u/$user" params={{ user: String(id) }} search={{ mode, rx: variant }}>
            {username}
          </Link>
        </div>
      </td>
      <td className="center aligned">
        <ScoreAndPp score={stats.ranked_score} pp={stats.pp} scoreFirst={sort === "score"} />
      </td>
      <td className="center aligned">{formatPercent(stats.accuracy)}</td>
      <td className="center aligned">
        {formatNumber(stats.playcount)} <i>({t("lv. {{ level }}", { level: stats.level.toFixed(0) })})</i>
      </td>
    </tr>
  );
};
