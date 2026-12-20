import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { type ClanLeaderboardChoice, clansPerPage } from "#/api/clans";
import { Pagination } from "#/components/Pagination";
import type { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { useI18n } from "#/i18n/I18n";
import "./ClanTable.css";

export interface ClanRankingProps {
  choice: ClanLeaderboardChoice;
  /** The page that was chosen, which can still be loading. */
  chosenPage: number;
  linkToPage: (page: number) => LinkProps;
  /** Says if the clans are still those of the last choice. */
  shown: ReturnType<typeof useShownWhileLoading>[1];
}

interface ClanTableProps<Clan> extends ClanRankingProps {
  clans: readonly Clan[];
  /** What's shown about the clans, after the rank and the name. */
  columns: readonly { title: string; className: string; value: (clan: Clan) => ReactNode }[];
  identify: (clan: Clan) => { id: number; name: string };
}

/** A page of a ranking of clans. */
export const ClanTable = <Clan,>({
  choice,
  chosenPage,
  linkToPage,
  shown,
  clans,
  columns,
  identify,
}: ClanTableProps<Clan>) => {
  const { t } = useI18n();
  const { mode, variant, page } = choice;

  const pagination = (
    <tr>
      <td colSpan={2 + columns.length}>
        <Pagination page={chosenPage} hasNext={clans.length === clansPerPage} linkTo={linkToPage} />
      </td>
    </tr>
  );

  return (
    <table className="ui table clan-table">
      <thead>
        {pagination}
        <tr>
          <th className="one wide l-head">
            <span className="sr-only">{t("Rank")}</span>
          </th>
          <th className="eleven wide l-head">
            <span className="sr-only">{t("Clan")}</span>
          </th>
          {columns.map(({ title, className }) => (
            <th key={title} className={`${className} l-head`}>
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody {...shown}>
        {clans.map((clan, index) => {
          const { id, name } = identify(clan);
          const rank = (page - 1) * clansPerPage + index + 1;
          return (
            // With the rank, so that no row slides to another place if the clan is also in the next ranking.
            <tr key={`${rank} ${id}`} className="l-clan">
              <td>#{rank}</td>
              <td>
                <Link
                  to="/c/$clan"
                  params={{ clan: String(id) }}
                  search={{ mode, rx: variant }}
                  title={t("View clan")}
                >
                  {name}
                </Link>
              </td>
              {columns.map(({ title, value }) => (
                <td key={title} className="center aligned">
                  {value(clan)}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
      <tfoot>{pagination}</tfoot>
    </table>
  );
};
