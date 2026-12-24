import { Link } from "@tanstack/react-router";
import type { LeaderboardPlayer } from "#/api/leaderboard";
import { ChosenPart } from "#/components/ChosenPart";
import { Flag } from "#/components/Flag";
import { LoadingRows } from "#/components/Loading";
import { PlusMark } from "#/components/PlusMark";
import { formatNumber } from "#/domain/format";
import type { ModeChoice } from "#/domain/modes";
import { smallAvatarUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useTopPlayers } from "#/queries/leaderboard";
import "#/styles/buttons.css";
import "#/styles/cards.css";
import "./TopPlayers.css";

const shownPlayers = 10;

/** The first players of the leaderboard, which it leads to. */
export const TopPlayers = ({ choice }: { choice: ModeChoice }) => {
  const { t } = useI18n();
  return (
    <section className="info-card home-top">
      <h2>{t("Leaderboards")}</h2>
      <ChosenPart
        choice={choice}
        placeholder={<LoadingRows rows={shownPlayers} className="loading-top-players" />}
      >
        {(shown) => <Players choice={shown} />}
      </ChosenPart>
      <Link
        to="/leaderboard"
        search={{ mode: choice.mode, rx: choice.variant }}
        className="btn-secondary btn-small home-top-more"
      >
        {t("Show more")}
      </Link>
    </section>
  );
};

const Players = ({ choice }: { choice: ModeChoice }) => {
  const { t } = useI18n();
  const players = useTopPlayers(choice).slice(0, shownPlayers);
  if (players.length === 0) return <p className="no-activity">{t("No scores yet")}</p>;
  return (
    <ol className="top-players">
      {players.map((player, index) => (
        <TopPlayer key={player.id} player={player} rank={index + 1} choice={choice} />
      ))}
    </ol>
  );
};

interface TopPlayerProps {
  player: LeaderboardPlayer;
  rank: number;
  choice: ModeChoice;
}

const TopPlayer = ({ player, rank, choice }: TopPlayerProps) => {
  const { id, username, country, chosen_mode } = player;
  return (
    <li>
      <Link
        to="/u/$user"
        params={{ user: String(id) }}
        search={{ mode: choice.mode, rx: choice.variant }}
        className="top-player"
        data-place={rank <= 3 ? rank : undefined}
      >
        <span className="top-player-rank">{rank}</span>
        <img src={smallAvatarUrl(id)} className="top-player-avatar" loading="lazy" alt="" />
        <span className="top-player-name">
          <span>{username}</span>
          <PlusMark player={player} />
        </span>
        <Flag country={country} className="top-player-flag" />
        <span className="top-player-pp">{formatNumber(chosen_mode.pp)}pp</span>
      </Link>
    </li>
  );
};
