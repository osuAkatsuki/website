import { useState } from "react";
import type { HistoryKind } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { ChosenPart } from "#/components/ChosenPart";
import { EmptyState } from "#/components/EmptyState";
import { useI18n } from "#/i18n/I18n";
import { useHistory } from "#/queries/playerHistory";
import { HistoryChart } from "./HistoryChart";
import "./PlayerHistory.css";

/** How a player's rank or pp changed in the last 90 days. */
export const PlayerHistory = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const [kind, setKind] = useState<HistoryKind>("rank");

  const choices = [
    { choice: "rank", name: t("Rank") },
    { choice: "pp", name: t("PP") },
  ] as const;

  return (
    <div className="ui segment">
      <div className="ui small buttons">
        {choices.map(({ choice, name }) => (
          <button
            key={choice}
            type="button"
            className={`ui button${choice === kind ? " active" : ""}`}
            aria-pressed={choice === kind}
            onClick={() => {
              setKind(choice);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <ChosenPart choice={{ kind, choice }} placeholder={<div className="history-chart" />}>
        {(shown) => <Chart {...shown} />}
      </ChosenPart>
    </div>
  );
};

const Chart = ({ kind, choice }: { kind: HistoryKind; choice: PlaysChoice }) => {
  const history = useHistory(kind, choice);
  return history ? <HistoryChart history={history} /> : <NoHistory />;
};

const NoHistory = () => {
  const { t } = useI18n();
  return (
    <div className="no-history">
      <EmptyState
        title={t("No history available")}
        description={t("Play some maps to start tracking progress")}
      />
    </div>
  );
};
