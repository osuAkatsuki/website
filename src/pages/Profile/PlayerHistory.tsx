import { useState } from "react";
import type { HistoryKind, HistorySpan } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { ChosenPart } from "#/components/ChosenPart";
import { EmptyState } from "#/components/EmptyState";
import { lastDays } from "#/domain/history";
import { formatDays, formatDaysInFull, formatYears, formatYearsInFull } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";
import { useHistory, useLoadedPeakRank } from "#/queries/playerHistory";
import { HistoryChart } from "./HistoryChart";
import "#/styles/choice-group.css";
import "./PlayerHistory.css";

/** What profile-history-service is asked for, and how many days are shown of it, or all of them. */
const ranges = {
  "30d": { span: "recent", days: 30 },
  "90d": { span: "recent", days: 90 },
  "1y": { span: "year", days: 365 },
  all: { span: "all", days: undefined },
} as const satisfies Record<string, { span: HistorySpan; days: number | undefined }>;

type Range = keyof typeof ranges;

/** How a player's rank or pp changed in the last weeks or months. */
export const PlayerHistory = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const [kind, setKind] = useState<HistoryKind>("rank");
  const [range, setRange] = useState<Range>("90d");
  const names: Record<Range, { short: string; long: string }> = {
    "30d": { short: formatDays(30, language), long: formatDaysInFull(30, language) },
    "90d": { short: formatDays(90, language), long: formatDaysInFull(90, language) },
    "1y": { short: formatYears(1, language), long: formatYearsInFull(1, language) },
    all: { short: t("All"), long: t("All") },
  };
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
          {(Object.keys(ranges) as Range[]).map((other) => (
            <button
              key={other}
              type="button"
              className={`choice${other === range ? " active" : ""}`}
              aria-pressed={other === range}
              onClick={() => {
                setRange(other);
              }}
            >
              <span aria-hidden="true">{names[other].short}</span>
              <span className="sr-only">{names[other].long}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="history-chart-container">
        <ChosenPart choice={{ kind, choice, range }} placeholder={<div className="history-chart" />}>
          {(shown) => <Chart {...shown} />}
        </ChosenPart>
      </div>
      {kind === "rank" && <p className="history-note">{t("Higher on the chart is a better rank")}</p>}
    </section>
  );
};

interface ChartProps {
  kind: HistoryKind;
  choice: PlaysChoice;
  range: Range;
}

const Chart = ({ kind, choice, range }: ChartProps) => {
  const { span, days } = ranges[range];
  const history = useHistory(kind, choice, span);
  // All of a player's ranks have the best one, as a line.
  const peak = useLoadedPeakRank(choice);
  if (!history) return <NoHistory />;
  const points = days === undefined ? history.points : lastDays(days, history.points);
  return points.length > 0 ? (
    <HistoryChart
      kind={kind}
      points={points}
      days={days}
      daysApart={history.daysApart}
      peak={kind === "rank" && range === "all" ? peak : null}
    />
  ) : (
    <NoHistory />
  );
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
