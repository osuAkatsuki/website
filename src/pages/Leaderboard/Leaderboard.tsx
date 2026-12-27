import { hashKey } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChoiceLink } from "#/components/ChoiceLink";
import { Loading, LoadingRows } from "#/components/Loading";
import { ModeBar } from "#/components/ModeBar";
import { ModFilterPicker } from "#/components/ModFilterPicker";
import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { rankedKeyCounts } from "#/domain/modes";
import { filterModsOf } from "#/domain/mods";
import { defaultSorts } from "#/domain/rankings";
import { useI18n } from "#/i18n/I18n";
import { ClanTable } from "./ClanTable";
import { CountryPicker } from "./CountryPicker";
import { ManiaKeyTable } from "./ManiaKeyTable";
import { PlayTable } from "./PlayTable";
import { PlayerTable } from "./PlayerTable";
import {
  addressOf,
  type ClanRanking,
  clansBy,
  inMode,
  onPage,
  type PlayerRanking,
  playersBy,
  playsWith,
  type Ranking,
  withKeys,
} from "./ranking";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/tabs.css";
import "#/styles/choice-group.css";
import "./Leaderboard.css";

/** The leaderboards of players, of clans and of plays, in all modes. */
export const Leaderboard = ({ ranking }: { ranking: Ranking }) => {
  const { t } = useI18n();
  const [shown, shownState] = useShownWhileLoading(ranking);
  const table = {
    chosenPage: ranking.choice.page,
    linkToPage: (page: number) => addressOf(onPage(ranking, page)),
    shown: shownState,
  };
  return (
    <>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Leaderboards")}</h1>
          <p className="page-tagline">
            {t("Players and clans, ranked by performance, score and first places.")}
            {ranking.choice.variant === 1 && (
              <>
                {" "}
                <Link to="/doc/$slug" params={{ slug: "tablet_filters" }}>
                  {t("Allowed tablet filters")}
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
      <div className="homepage-main">
        <ModeBar chosen={ranking.choice} linkTo={(choice) => addressOf(inMode(ranking, choice))} />
        <section className="info-card leaderboard-card in-order">
          <div className="leaderboard-head">
            <Tabs ranking={ranking} />
            {ranking.of === "players" && (
              <div className="player-filters">
                {ranking.choice.mode === 3 && ranking.choice.sort === "pp" && <KeyPicker ranking={ranking} />}
                <CountryPicker ranking={ranking} />
              </div>
            )}
            {ranking.of === "clans" && <ClanSorts ranking={ranking} />}
            {ranking.of === "plays" && (
              <ModFilterPicker
                possible={filterModsOf(ranking.choice.mode)}
                chosen={ranking.choice.mods}
                linkTo={(mods) => addressOf(playsWith(ranking, mods))}
              />
            )}
          </div>
          <Loading resetKey={hashKey([ranking])} placeholder={<LoadingRows rows={25} />}>
            {shown.of === "players" &&
              (shown.keys ? (
                <ManiaKeyTable keys={shown.keys} choice={shown.choice} {...table} />
              ) : (
                <PlayerTable choice={shown.choice} {...table} />
              ))}
            {shown.of === "clans" && <ClanTable sort={shown.sort} choice={shown.choice} {...table} />}
            {shown.of === "plays" && <PlayTable choice={shown.choice} {...table} />}
          </Loading>
        </section>
      </div>
    </>
  );
};

const Tabs = ({ ranking }: { ranking: Ranking }) => {
  const { t } = useI18n();
  const isPlayersBy = (sort: "pp" | "score") => ranking.of === "players" && ranking.choice.sort === sort;
  return (
    <div className="tabs" role="group" aria-label={t("Leaderboards")}>
      <ChoiceLink {...addressOf(playersBy(ranking, "pp"))} chosen={isPlayersBy("pp")} className="tab">
        {t("Performance")}
      </ChoiceLink>
      <ChoiceLink {...addressOf(playersBy(ranking, "score"))} chosen={isPlayersBy("score")} className="tab">
        {t("Score")}
      </ChoiceLink>
      <ChoiceLink
        {...addressOf(clansBy(ranking, ranking.of === "clans" ? ranking.sort : defaultSorts.clans))}
        chosen={ranking.of === "clans"}
        className="tab"
      >
        {t("Clans")}
      </ChoiceLink>
      <ChoiceLink
        {...addressOf(playsWith(ranking, ranking.of === "plays" ? ranking.choice.mods : undefined))}
        chosen={ranking.of === "plays"}
        className="tab"
      >
        {t("Top plays")}
      </ChoiceLink>
    </div>
  );
};

const ClanSorts = ({ ranking }: { ranking: ClanRanking }) => {
  const { t } = useI18n();
  return (
    <div className="choice-group choice-group-inset" role="group" aria-label={t("Ranked by")}>
      <ChoiceLink {...addressOf(clansBy(ranking, "1s"))} chosen={ranking.sort === "1s"} className="choice">
        {t("First Places")}
      </ChoiceLink>
      <ChoiceLink {...addressOf(clansBy(ranking, "pp"))} chosen={ranking.sort === "pp"} className="choice">
        {t("Performance")}
      </ChoiceLink>
    </div>
  );
};

/** Chooses which mania beatmaps count, all or those with so many keys. */
const KeyPicker = ({ ranking }: { ranking: PlayerRanking }) => {
  const { t } = useI18n();
  return (
    <div className="choice-group choice-group-inset" role="group" aria-label={t("Keys")}>
      <ChoiceLink {...addressOf(withKeys(ranking))} chosen={!ranking.keys} className="choice">
        {t("All")}
      </ChoiceLink>
      {rankedKeyCounts.map((keys) => (
        <ChoiceLink
          key={keys}
          {...addressOf(withKeys(ranking, keys))}
          chosen={ranking.keys === keys}
          className="choice"
        >
          {keys}K
        </ChoiceLink>
      ))}
    </div>
  );
};
