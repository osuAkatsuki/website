import { useState } from "react";
import type { PlaysChoice, ScoreList } from "#/api/playerScores";
import { ChosenPart } from "#/components/ChosenPart";
import { Loading, LoadingRows } from "#/components/Loading";
import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useScores } from "#/queries/playerScores";
import { ListOfScores } from "./ListOfScores";
import { MostPlayed } from "./MostPlayed";
import "#/styles/choice-group.css";
import "./Scores.css";

type Tab = Exclude<ScoreList, "pinned"> | "most played";

const tabs: readonly Tab[] = ["best", "first", "recent", "most played"];

/**
 * A player's scores and the beatmaps that they played the most, one list at a time, starting with their best scores. Only
 * the list that is shown is loaded, and the first places, for how many there are.
 */
export const Scores = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("best");
  const names: Record<Tab, string> = {
    best: t("Best"),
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
            {other === "first" && (
              <>
                {" "}
                <Loading placeholder={null} failed={null}>
                  <FirstPlaceCount choice={choice} />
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
            <ListOfScores list={shown.tab} choice={shown.choice} />
          )
        }
      </ChosenPart>
    </section>
  );
};

/** How many first places a player has. It stays until that of another mode is there. */
const FirstPlaceCount = ({ choice }: { choice: PlaysChoice }) => {
  const [shown] = useShownWhileLoading(choice);
  const { total } = useScores("first", shown);
  return total === undefined ? null : <span className="choice-count">{formatNumber(total)}</span>;
};
