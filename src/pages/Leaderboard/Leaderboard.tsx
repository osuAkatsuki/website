import { hashKey } from "@tanstack/react-query";
import { ChoiceLink } from "#/components/ChoiceLink";
import { Content } from "#/components/Content";
import { Loading, LoadingRows } from "#/components/Loading";
import { ModeBar } from "#/components/ModeBar";
import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { defaultSorts } from "#/domain/rankings";
import { useI18n } from "#/i18n/I18n";
import { ClanTable } from "./ClanTable";
import { CountryPicker } from "./CountryPicker";
import { PlayerTable } from "./PlayerTable";
import { addressOf, type ClanRanking, clansBy, inMode, onPage, playersBy, type Ranking } from "./ranking";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/tabs.css";
import "#/styles/choice-group.css";
import "./Leaderboard.css";

/** The leaderboards of players and of clans, in all modes. */
export const Leaderboard = ({ ranking }: { ranking: Ranking }) => {
  const { t } = useI18n();
  const [shown, shownState] = useShownWhileLoading(ranking);
  const table = {
    chosenPage: ranking.choice.page,
    linkToPage: (page: number) => addressOf(onPage(ranking, page)),
    shown: shownState,
  };
  return (
    <Content>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Leaderboards")}</h1>
          <p className="page-tagline">
            {t("Players and clans, ranked by performance, score and first places.")}
          </p>
        </div>
      </div>
      <div className="homepage-main">
        <ModeBar chosen={ranking.choice} linkTo={(choice) => addressOf(inMode(ranking, choice))} />
        <section className="info-card leaderboard-card in-order">
          <div className="leaderboard-head">
            <Tabs ranking={ranking} />
            {ranking.of === "players" ? <CountryPicker ranking={ranking} /> : <ClanSorts ranking={ranking} />}
          </div>
          <Loading resetKey={hashKey([ranking])} placeholder={<LoadingRows rows={25} />}>
            {shown.of === "players" ? (
              <PlayerTable choice={shown.choice} {...table} />
            ) : (
              <ClanTable sort={shown.sort} choice={shown.choice} {...table} />
            )}
          </Loading>
        </section>
      </div>
    </Content>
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
    </div>
  );
};

const ClanSorts = ({ ranking }: { ranking: ClanRanking }) => {
  const { t } = useI18n();
  return (
    <div className="choice-group" role="group" aria-label={t("Ranked by")}>
      <ChoiceLink {...addressOf(clansBy(ranking, "1s"))} chosen={ranking.sort === "1s"} className="choice">
        {t("First Places")}
      </ChoiceLink>
      <ChoiceLink {...addressOf(clansBy(ranking, "pp"))} chosen={ranking.sort === "pp"} className="choice">
        {t("Performance")}
      </ChoiceLink>
    </div>
  );
};
