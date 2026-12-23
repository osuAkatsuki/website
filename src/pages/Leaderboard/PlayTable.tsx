import { Link } from "@tanstack/react-router";
import { lastTopPlaysPage, type TopPlay, type TopPlaysChoice, topPlaysPerPage } from "#/api/topPlays";
import { BeatmapName } from "#/components/BeatmapName";
import { EmptyState } from "#/components/EmptyState";
import { FlagLink } from "#/components/FlagLink";
import { ModBadges } from "#/components/ModBadges";
import { Pagination } from "#/components/Pagination";
import { PlusMark } from "#/components/PlusMark";
import { RankingTable } from "#/components/RankingTable";
import { TimeAgo } from "#/components/TimeAgo";
import { formatNumber, formatPercent } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useTopPlays } from "#/queries/topPlays";
import type { RankingTableProps } from "./ranking";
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
      <RankingTable
        className="play-table"
        shown={shown}
        rows={plays}
        rankOf={(_, index) => first + index}
        rank={{ heading: t("Rank") }}
        name={{ heading: t("Beatmap"), cell: (play) => <PlayName play={play} choice={choice} /> }}
        middle={[
          {
            heading: t("Accuracy"),
            cell: accuracyOf,
            note: ({ max_combo }) => `${formatNumber(max_combo)}x`,
          },
          { heading: t("When"), cell: ({ time }) => <TimeAgo date={new Date(time)} /> },
        ]}
        rankedBy={{
          heading: t("Performance"),
          cell: ({ pp }) => `${formatNumber(Math.round(pp))}pp`,
          narrowNote: accuracyOf,
        }}
      />
      <Pagination
        page={chosenPage}
        hasNext={plays.length === topPlaysPerPage && choice.page < lastTopPlaysPage}
        linkTo={linkToPage}
      />
    </>
  );
};

const accuracyOf = ({ accuracy }: TopPlay) => formatPercent(accuracy);

/** The beatmap of a play, with who played it and the mods below its name. */
const PlayName = ({ play, choice }: { play: TopPlay; choice: TopPlaysChoice }) => {
  const { user } = play;
  return (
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
  );
};
