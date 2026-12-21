import { lazy, Suspense, useState } from "react";
import type { PlayerScore, PlaysChoice, ScoreList } from "#/api/playerScores";
import { ChosenPart } from "#/components/ChosenPart";
import { Loading, LoadingRows } from "#/components/Loading";
import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useScores } from "#/queries/playerScores";
import { LongList } from "./LongList";
import { MostPlayed } from "./MostPlayed";
import { ScoreTable } from "./ScoreTable";
import "#/styles/tabs.css";
import "./Scores.css";

const ScoreDetails = lazy(() =>
  import("./ScoreDetails").then((module) => ({ default: module.ScoreDetails })),
);

type Tab = Exclude<ScoreList, "pinned"> | "most played";

const tabs: readonly Tab[] = ["best", "first", "recent", "most played"];

/**
 * The scores that a player pinned, if they did, and then their other scores and the beatmaps that they played the most,
 * one list at a time. Only the lists that are shown are loaded.
 */
export const Scores = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("best");
  const [opened, setOpened] = useState<PlayerScore>();
  const names: Record<Tab, string> = {
    best: t("Best"),
    first: t("First Places"),
    recent: t("Recent"),
    "most played": t("Most played"),
  };
  return (
    <>
      <ChosenPart choice={choice} placeholder={<LoadingRows rows={1} className="loading-scores" />}>
        {(shown) => <Pinned choice={shown} onOpen={setOpened} />}
      </ChosenPart>
      <section className="info-card profile-scores">
        <div className="profile-card-heading">
          <h2>{t("Scores")}</h2>
          <div className="tabs" role="group" aria-label={t("Scores")}>
            {tabs.map((other) => (
              <button
                key={other}
                type="button"
                className={`tab${other === tab ? " active" : ""}`}
                aria-pressed={other === tab}
                onClick={() => {
                  setTab(other);
                }}
              >
                {names[other]}
                {other === "first" && " "}
                {other === "first" && (
                  <Loading placeholder={null} failed={null}>
                    <FirstPlacesCount choice={choice} />
                  </Loading>
                )}
              </button>
            ))}
          </div>
        </div>
        <ChosenPart
          choice={{ tab, choice }}
          placeholder={<LoadingRows rows={5} className="loading-scores" />}
        >
          {(shown) =>
            shown.tab === "most played" ? (
              <MostPlayed choice={shown.choice} />
            ) : (
              <Scored list={shown.tab} choice={shown.choice} onOpen={setOpened} />
            )
          }
        </ChosenPart>
      </section>
      {opened && (
        <Suspense>
          <ScoreDetails
            score={opened}
            onClose={() => {
              setOpened(undefined);
            }}
          />
        </Suspense>
      )}
    </>
  );
};

interface ListProps {
  choice: PlaysChoice;
  onOpen: (score: PlayerScore) => void;
}

/** Nothing if there are none. */
const Pinned = ({ choice, onOpen }: ListProps) => {
  const { t } = useI18n();
  const { scores, hasMore, isLoadingMore, loadMore } = useScores("pinned", choice);
  if (scores.length === 0) return null;
  return (
    <section className="info-card profile-scores">
      <h2>{t("Pinned scores")}</h2>
      <LongList isEmpty={false} hasMore={hasMore} isLoadingMore={isLoadingMore} loadMore={loadMore}>
        <ScoreTable scores={scores} choice={choice} numbered={false} onOpen={onOpen} />
      </LongList>
    </section>
  );
};

const Scored = ({ list, choice, onOpen }: ListProps & { list: Exclude<ScoreList, "pinned"> }) => {
  const { scores, hasMore, isLoadingMore, loadMore } = useScores(list, choice);
  return (
    <LongList
      isEmpty={scores.length === 0}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
      loadMore={loadMore}
    >
      <ScoreTable scores={scores} choice={choice} numbered={list === "best"} onOpen={onOpen} />
    </LongList>
  );
};

/** It stays until that of another mode is there. */
const FirstPlacesCount = ({ choice }: { choice: PlaysChoice }) => {
  const [shown] = useShownWhileLoading(choice);
  const { total } = useScores("first", shown);
  return total === undefined ? null : <span className="tab-count">{formatNumber(total)}</span>;
};
