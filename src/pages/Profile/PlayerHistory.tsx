import { useState } from "react";
import type { HistoryKind } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { ChosenPart } from "#/components/ChosenPart";
import { EmptyState } from "#/components/EmptyState";
import { lastDays } from "#/domain/history";
import { formatDays, formatDaysInFull } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";
import { useHistory } from "#/queries/playerHistory";
import { HistoryChart } from "./HistoryChart";
import "#/styles/choice-group.css";
import "./PlayerHistory.css";

/** profile-history-service has no more than that. */
const dayChoices = [30, 90] as const;

type Days = (typeof dayChoices)[number];

/** How a player's rank or pp changed in the last weeks or months. */
export const PlayerHistory = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const [kind, setKind] = useState<HistoryKind>("rank");
  const [days, setDays] = useState<Days>(90);
  const kinds = [
    { kind: "rank", name: t("Rank") },
    { kind: "pp", name: t("Performance") },
  ] as const;

  return (
    <section className="info-card profile-history">
      <div className="profile-card-heading">
        <h2>{t("History")}</h2>
        <div className="choice-group choice-group-bare history-kinds" role="group" aria-label={t("History")}>
          {kinds.map((other) => (
            <button
              key={other.kind}
              type="button"
              className={`choice${other.kind === kind ? " active" : ""}`}
              aria-pressed={other.kind === kind}
              onClick={() => {
                setKind(other.kind);
              }}
            >
              {other.name}
            </button>
          ))}
        </div>
        <div className="choice-group choice-group-inset history-days">
          {dayChoices.map((other) => (
            <button
              key={other}
              type="button"
              className={`choice${other === days ? " active" : ""}`}
              aria-pressed={other === days}
              onClick={() => {
                setDays(other);
              }}
            >
              <span aria-hidden="true">{formatDays(other, language)}</span>
              <span className="sr-only">{formatDaysInFull(other, language)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="history-chart-container">
        <ChosenPart choice={{ kind, choice }} placeholder={<div className="history-chart" />}>
          {(shown) => <Chart {...shown} days={days} />}
        </ChosenPart>
      </div>
      {kind === "rank" && <p className="history-note">{t("Higher on the chart is a better rank")}</p>}
    </section>
  );
};

interface ChartProps {
  kind: HistoryKind;
  choice: PlaysChoice;
  days: Days;
}

const Chart = ({ kind, choice, days }: ChartProps) => {
  const history = useHistory(kind, choice);
  const points = history ? lastDays(days, history.points) : [];
  return points.length > 0 ? <HistoryChart kind={kind} points={points} days={days} /> : <NoHistory />;
};

const NoHistory = () => {
  const { t } = useI18n();
  return (
    <div className="history-chart no-history">
      <EmptyState
        title={t("No history available")}
        description={t("Play some maps to start tracking progress")}
      />
    </div>
  );
};
