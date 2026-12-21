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
import "#/styles/choice-group.css";
import "./Scores.css";

const ScoreDetails = lazy(() =>
  import("./ScoreDetails").then((module) => ({ default: module.ScoreDetails })),
);

type Tab = ScoreList | "most played";

const tabs: readonly Tab[] = ["best", "pinned", "first", "recent", "most played"];

/**
 * A player's scores and the beatmaps that they played the most, one list at a time, starting with their best scores. Only
 * the lists that are shown are loaded, and those that say how many they have.
 */
export const Scores = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("best");
  const [opened, setOpened] = useState<PlayerScore>();
  const names: Record<Tab, string> = {
    best: t("Best"),
    pinned: t("Pinned"),
    first: t("First places"),
    recent: t("Recent"),
    "most played": t("Most played"),
  };
  return (
    <section className="info-card profile-scores">
      <h2 className="sr-only">{t("Scores")}</h2>
      <div
        className="choice-group choice-group-bare profile-score-tabs"
        role="group"
        aria-label={t("Scores")}
      >
        {tabs.map((other) => (
          <button
            key={other}
            type="button"
            className={`choice${other === tab ? " active" : ""}`}
            aria-pressed={other === tab}
            onClick={() => {
              setTab(other);
            }}
          >
            {names[other]}
            {(other === "pinned" || other === "first") && (
              <>
                {" "}
                <Loading placeholder={null} failed={null}>
                  <Count list={other} choice={choice} />
                </Loading>
              </>
            )}
          </button>
        ))}
      </div>
      <ChosenPart choice={{ tab, choice }} placeholder={<LoadingRows rows={5} className="loading-scores" />}>
        {(shown) =>
          shown.tab === "most played" ? (
            <MostPlayed choice={shown.choice} />
          ) : (
            <Scored list={shown.tab} choice={shown.choice} onOpen={setOpened} />
          )
        }
      </ChosenPart>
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
    </section>
  );
};

interface ScoredProps {
  list: ScoreList;
  choice: PlaysChoice;
  onOpen: (score: PlayerScore) => void;
}

const Scored = ({ list, choice, onOpen }: ScoredProps) => {
  const { scores, hasMore, isLoadingMore, loadMore } = useScores(list, choice);
  return (
    <LongList
      isEmpty={scores.length === 0}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
      loadMore={loadMore}
    >
      <ScoreTable scores={scores} choice={choice} onOpen={onOpen} />
    </LongList>
  );
};

/** How many pinned scores or first places a player has. It stays until that of another mode is there. */
const Count = ({ list, choice }: { list: "pinned" | "first"; choice: PlaysChoice }) => {
  const [shown] = useShownWhileLoading(choice);
  const { scores, total, hasMore } = useScores(list, shown);
  // Only first places say how many there are. The pinned ones are all there, unless there are very many.
  const count = list === "first" ? total : hasMore ? undefined : scores.length;
  return count === undefined ? null : <span className="choice-count">{formatNumber(count)}</span>;
};
