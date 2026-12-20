import { hashKey } from "@tanstack/react-query";
import { useState } from "react";
import { type LeaderboardChoice, playersPerPage } from "#/api/leaderboard";
import { ChoiceLink } from "#/components/ChoiceLink";
import { Content } from "#/components/Content";
import { Dialog } from "#/components/Dialog";
import { Flag } from "#/components/Flag";
import { Loading, LoadingRows } from "#/components/Loading";
import { ModeMenus } from "#/components/ModeMenus";
import { Pagination } from "#/components/Pagination";
import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { countryName } from "#/domain/countries";
import { useI18n } from "#/i18n/I18n";
import { useCountries, useLeaderboard } from "#/queries/leaderboard";
import { PlayerRow } from "./PlayerRow";
import "#/styles/leaderboard-table.css";
import "./Leaderboard.css";

/** As many as fit into a row. The others are in a popup. */
const countriesInRow = 11;

export const Leaderboard = ({ choice }: { choice: LeaderboardChoice }) => {
  const { t } = useI18n();
  const { sort } = choice;
  return (
    <Content heading={{ title: t("Leaderboard"), picture: "leaderboard" }}>
      <div className="ui container akat-box in-order">
        <ModeMenus
          chosen={choice}
          menus={["variants", "modes"]}
          linkTo={({ mode, variant }) => ({ to: "/leaderboard", search: { mode, rx: variant, sort } })}
        />
        <Loading placeholder={<LoadingRows rows={25} />} failed={null}>
          <CountryMenu choice={choice} />
        </Loading>
        <Loading resetKey={hashKey([choice])} placeholder={<LoadingRows rows={25} />}>
          <Players choice={choice} />
        </Loading>
      </div>
    </Content>
  );
};

const Players = ({ choice: chosen }: { choice: LeaderboardChoice }) => {
  const { t } = useI18n();
  const [choice, shown] = useShownWhileLoading(chosen);
  const players = useLeaderboard(choice);
  const { mode, variant, sort, country, page } = choice;

  const pagination = (
    <tr>
      <td colSpan={5}>
        <Pagination
          page={chosen.page}
          hasNext={players.length === playersPerPage}
          linkTo={(next) => ({
            to: "/leaderboard",
            search: { mode, rx: variant, sort, country, p: next },
          })}
        />
      </td>
    </tr>
  );

  return (
    <table className="ui table leaderboard-table">
      <thead>
        {pagination}
        <tr>
          <th className="t-heading">
            <span className="sr-only">{t("Rank")}</span>
          </th>
          <th className="t-heading t-player">
            <span className="sr-only">{t("Player")}</span>
          </th>
          <th className="t-heading center aligned">
            {sort === "score" ? t("Score (Performance)") : t("Performance (Score)")}
          </th>
          <th className="t-heading center aligned">{t("Accuracy")}</th>
          <th className="t-heading center aligned">{t("Playcount")}</th>
        </tr>
      </thead>
      <tbody {...shown}>
        {players.map((player, index) => {
          const rank = (page - 1) * playersPerPage + index + 1;
          // With the rank, so that nobody's row slides to another place if they're also on the next leaderboard.
          return <PlayerRow key={`${rank} ${player.id}`} player={player} rank={rank} choice={choice} />;
        })}
      </tbody>
      <tfoot>{pagination}</tfoot>
    </table>
  );
};

const CountryMenu = ({ choice: { mode, variant, sort, country: chosen } }: { choice: LeaderboardChoice }) => {
  const { t, language } = useI18n();
  const countries = useCountries();
  const [open, setOpen] = useState(false);
  const title = t("All countries");
  const close = () => {
    setOpen(false);
  };
  const propsFor = (country: string) => ({
    to: "/leaderboard" as const,
    search: { mode, rx: variant, sort, country: country.toLowerCase() },
    chosen: country.toLowerCase() === chosen,
  });

  return (
    <div className="ui twelve item stackable menu" id="country-menu">
      {countries.slice(0, countriesInRow).map((country) => (
        <ChoiceLink key={country} {...propsFor(country)} className="item">
          <Flag country={country} />
        </ChoiceLink>
      ))}
      <button
        type="button"
        className="plain item"
        aria-label={title}
        onClick={() => {
          setOpen(true);
        }}
      >
        ...
      </button>
      {open && (
        <Dialog label={title} onClose={close}>
          <div className="ui four column grid">
            {countries.map((country) => (
              <ChoiceLink key={country} {...propsFor(country)} className="column camouflaged" onClick={close}>
                <Flag country={country} className="new-flag fixed--flag--margin" decorative />{" "}
                {countryName(country, language)}
              </ChoiceLink>
            ))}
          </div>
        </Dialog>
      )}
    </div>
  );
};
