import { Link } from "@tanstack/react-router";
import { lastTopPlaysPage, type TopPlay, type TopPlaysChoice, topPlaysPerPage } from "#/api/topPlays";
import { BeatmapName } from "#/components/BeatmapName";
import { EmptyState } from "#/components/EmptyState";
import { FlagLink } from "#/components/FlagLink";
import { ModBadges } from "#/components/ModBadges";
import { Pagination } from "#/components/Pagination";
import { PlusMark } from "#/components/PlusMark";
import { RankCell } from "#/components/RankCell";
import { TimeAgo } from "#/components/TimeAgo";
import { formatNumber, formatPercent } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useTopPlays } from "#/queries/topPlays";
import type { RankingTableProps } from "./ranking";
import "#/styles/ranking-table.css";
import "./PlayTable.css";

/** A page of the plays with the most pp. */
export const PlayTable = ({ choice, chosenPage, linkToPage, shown }: RankingTableProps<TopPlaysChoice>) => {
  const { t } = useI18n();
  const plays = useTopPlays(choice);
  const first = (choice.page - 1) * topPlaysPerPage + 1;
  if (plays.length === 0 && choice.page === 1) {
    return (
      <div {...shown}>
        <EmptyState title={t("No scores yet")} />
      </div>
    );
  }
  return (
    <>
      <table className="ranking-table play-table">
        <thead>
          <tr>
            <th scope="col" className="ranking-rank">
              {t("Rank")}
            </th>
            <th scope="col" className="ranking-name">
              {t("Beatmap")}
            </th>
            <th scope="col" className="ranking-wide">
              {t("Accuracy")}
            </th>
            <th scope="col" className="ranking-wide">
              {t("When")}
            </th>
            <th scope="col" className="ranking-sorted">
              {t("Performance")}
            </th>
          </tr>
        </thead>
        <tbody {...shown}>
          {plays.map((play, index) => (
            <PlayRow key={`${first + index} ${play.id}`} play={play} rank={first + index} choice={choice} />
          ))}
        </tbody>
      </table>
      <Pagination
        page={chosenPage}
        hasNext={plays.length === topPlaysPerPage && choice.page < lastTopPlaysPage}
        linkTo={linkToPage}
      />
    </>
  );
};

interface PlayRowProps {
  play: TopPlay;
  rank: number;
  choice: TopPlaysChoice;
}

const PlayRow = ({ play, rank, choice }: PlayRowProps) => {
  const { user } = play;
  return (
    <tr>
      <RankCell rank={rank} />
      <th scope="row" className="ranking-name">
        <BeatmapName beatmap={play.beatmap}>
          <div className="play-player">
            <FlagLink
              country={user.country}
              choice={choice}
              className="play-flag-link"
              flagClassName="play-flag"
            />
            <Link
              to="/u/$user"
              params={{ user: String(user.id) }}
              search={{ mode: choice.mode, rx: choice.variant }}
              className="ranking-link"
            >
              {user.username}
            </Link>
            <PlusMark player={user} />
          </div>
          <ModBadges mods={play.mods} mode={play.play_mode} />
        </BeatmapName>
      </th>
      <td className="ranking-wide">
        {formatPercent(play.accuracy)}
        <span className="ranking-level">{formatNumber(play.max_combo)}x</span>
      </td>
      <td className="ranking-wide">
        <TimeAgo date={new Date(play.time)} />
      </td>
      <td className="ranking-sorted">
        <span className="ranking-value">{formatNumber(Math.round(play.pp))}pp</span>
        {/* Phones have no room for the column. */}
        <span className="ranking-detail">{formatPercent(play.accuracy)}</span>
      </td>
    </tr>
  );
};
