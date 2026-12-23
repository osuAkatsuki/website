import { Link } from "@tanstack/react-router";
import { type ClanLeaderboardChoice, clansPerPage } from "#/api/clans";
import { Pagination } from "#/components/Pagination";
import { RankingTable } from "#/components/RankingTable";
import { formatNumber, formatPercent } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useClansByFirstPlaces, useClansByPerformance } from "#/queries/clans";
import { CompactScore } from "./CompactScore";
import type { ClanSort } from "#/domain/rankings";
import type { RankingTableProps } from "./ranking";

interface ClanTableProps extends RankingTableProps<ClanLeaderboardChoice> {
  sort: ClanSort;
}

/** A page of a leaderboard of clans. The column that it's sorted by is the last. */
export const ClanTable = ({ sort, ...table }: ClanTableProps) =>
  sort === "1s" ? <ByFirstPlaces {...table} /> : <ByPerformance {...table} />;

const ByFirstPlaces = ({
  choice,
  chosenPage,
  linkToPage,
  shown,
}: RankingTableProps<ClanLeaderboardChoice>) => {
  const { t } = useI18n();
  const clans = useClansByFirstPlaces(choice);
  const first = (choice.page - 1) * clansPerPage + 1;
  return (
    <>
      <RankingTable
        shown={shown}
        rows={clans.map(({ clan, ...row }) => ({ ...row, id: clan }))}
        rankOf={(_, index) => first + index}
        rank={{ heading: t("Rank") }}
        name={{ heading: t("Clan"), cell: (clan) => <ClanName clan={clan} choice={choice} /> }}
        rankedBy={{ heading: t("First Places"), cell: ({ count }) => formatNumber(count) }}
      />
      <Pagination page={chosenPage} hasNext={clans.length === clansPerPage} linkTo={linkToPage} />
    </>
  );
};

const ByPerformance = ({
  choice,
  chosenPage,
  linkToPage,
  shown,
}: RankingTableProps<ClanLeaderboardChoice>) => {
  const { t } = useI18n();
  const clans = useClansByPerformance(choice);
  const first = (choice.page - 1) * clansPerPage + 1;
  return (
    <>
      <RankingTable
        shown={shown}
        rows={clans}
        rankOf={(_, index) => first + index}
        rank={{ heading: t("Rank") }}
        name={{ heading: t("Clan"), cell: (clan) => <ClanName clan={clan} choice={choice} /> }}
        middle={[
          { heading: t("Playcount"), cell: ({ chosen_mode }) => formatNumber(chosen_mode.playcount) },
          { heading: t("Accuracy"), cell: ({ chosen_mode }) => formatPercent(chosen_mode.accuracy) },
          {
            heading: t("Score"),
            cell: ({ chosen_mode }) => <CompactScore score={chosen_mode.ranked_score} />,
          },
        ]}
        rankedBy={{
          heading: t("Performance"),
          cell: ({ chosen_mode }) => `${formatNumber(chosen_mode.pp)}pp`,
        }}
      />
      <Pagination page={chosenPage} hasNext={clans.length === clansPerPage} linkTo={linkToPage} />
    </>
  );
};

interface ClanNameProps {
  clan: { id: number; name: string; tag: string };
  choice: ClanLeaderboardChoice;
}

const ClanName = ({ clan: { id, name, tag }, choice }: ClanNameProps) => (
  <div className="ranking-who">
    {tag && <span className="clan-tag">{tag}</span>}
    <Link
      to="/c/$clan"
      params={{ clan: String(id) }}
      search={{ mode: choice.mode, rx: choice.variant }}
      className="ranking-link"
    >
      {name}
    </Link>
  </div>
);
