import { Link } from "@tanstack/react-router";
import { type ClanLeaderboardChoice, clansPerPage } from "#/api/clans";
import { Pagination } from "#/components/Pagination";
import { RankCell } from "#/components/RankCell";
import { formatNumber, formatPercent } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useClansByFirstPlaces, useClansByPerformance } from "#/queries/clans";
import { CompactScore } from "./CompactScore";
import type { ClanSort } from "#/domain/rankings";
import type { RankingTableProps } from "./ranking";
import "#/styles/ranking-table.css";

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
      <table className="ranking-table">
        <thead>
          <tr>
            <th scope="col" className="ranking-rank">
              {t("Rank")}
            </th>
            <th scope="col" className="ranking-name">
              {t("Clan")}
            </th>
            <th scope="col" className="ranking-sorted">
              {t("First Places")}
            </th>
          </tr>
        </thead>
        <tbody {...shown}>
          {clans.map(({ clan: id, name, tag, count }, index) => (
            // With the rank, so that no row slides to another place if the clan is also on the next page.
            <tr key={`${first + index} ${id}`}>
              <RankCell rank={first + index} />
              <ClanName clan={{ id, name, tag }} choice={choice} />
              <td className="ranking-sorted">
                <span className="ranking-value">{formatNumber(count)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
      <table className="ranking-table">
        <thead>
          <tr>
            <th scope="col" className="ranking-rank">
              {t("Rank")}
            </th>
            <th scope="col" className="ranking-name">
              {t("Clan")}
            </th>
            <th scope="col" className="ranking-wide">
              {t("Playcount")}
            </th>
            <th scope="col" className="ranking-wide">
              {t("Accuracy")}
            </th>
            <th scope="col" className="ranking-wide">
              {t("Score")}
            </th>
            <th scope="col" className="ranking-sorted">
              {t("Performance")}
            </th>
          </tr>
        </thead>
        <tbody {...shown}>
          {clans.map(({ id, name, tag, chosen_mode: stats }, index) => (
            <tr key={`${first + index} ${id}`}>
              <RankCell rank={first + index} />
              <ClanName clan={{ id, name, tag }} choice={choice} />
              <td className="ranking-wide">{formatNumber(stats.playcount)}</td>
              <td className="ranking-wide">{formatPercent(stats.accuracy)}</td>
              <td className="ranking-wide">
                <CompactScore score={stats.ranked_score} />
              </td>
              <td className="ranking-sorted">
                <span className="ranking-value">{formatNumber(stats.pp)}pp</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={chosenPage} hasNext={clans.length === clansPerPage} linkTo={linkToPage} />
    </>
  );
};

interface ClanNameProps {
  clan: { id: number; name: string; tag: string };
  choice: ClanLeaderboardChoice;
}

const ClanName = ({ clan: { id, name, tag }, choice }: ClanNameProps) => (
  <th scope="row" className="ranking-name">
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
  </th>
);
