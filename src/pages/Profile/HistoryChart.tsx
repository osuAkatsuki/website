import { useId, useState } from "react";
import type { History, HistoryKind, HistoryPoint } from "#/api/playerHistory";
import { closestPoint, placeValues, type Point, smoothPath } from "#/domain/chart";
import { formatNumber } from "#/domain/format";
import { daysAgo, formatDays } from "#/domain/time";
import { type I18n, useI18n } from "#/i18n/I18n";
import "./HistoryChart.css";

const scales = { rank: { lowest: 1, lowIsTop: true }, pp: { lowest: 0, lowIsTop: false } } as const;

/** The days that have a label, and what it says. The first of 90 days is 89 days ago. */
const labelledDays = [
  { day: 89, label: 90 },
  { day: 60, label: 60 },
  { day: 30, label: 30 },
];

const tickLabel: Record<HistoryKind, (value: number) => string> = {
  rank: (value) => `#${formatNumber(Math.round(value))}`,
  pp: (value) =>
    value >= 1000 ? `${formatNumber(Math.round(value / 1000))}k` : formatNumber(Math.round(value)),
};

/**
 * A line with a point for each day. An invisible slider on top of it chooses the day that's described, so it
 * works with a mouse, a finger, the arrow keys and a screen reader.
 */
export const HistoryChart = ({ history: { kind, points: days } }: { history: History }) => {
  const { t, language } = useI18n();
  const [chosen, setChosen] = useState<number>();
  const today = days.length - 1;
  const described = chosen ?? today;
  const day = days[described];
  if (!day) return null;

  const { points, ticks } = placeValues(
    days.map(({ value }) => value),
    scales[kind],
  );
  // Several can have the same label, such as 8k. Only the highest of them is shown.
  const labels = ticks
    .map(({ value, y }) => ({ label: tickLabel[kind](value), y }))
    .filter(({ label }, index, all) => label !== all[index - 1]?.label);
  const facts = factsAbout(day, kind, t);
  const dayName = described === today ? t("Today") : daysAgo(today - described, language);

  return (
    <div className={`history-chart history-chart-${kind}`}>
      <div className="history-chart-values" aria-hidden="true">
        {labels.map(({ label, y }) => (
          <span key={label} style={{ top: `${y}%` }}>
            {label}
          </span>
        ))}
      </div>
      <div className="history-chart-plot">
        <Line points={points} lowIsTop={scales[kind].lowIsTop} />
        <div className="history-chart-days" aria-hidden="true">
          {labelledDays
            .filter(({ day: ago }) => ago <= today)
            .map(({ day: ago, label }) => (
              <span key={ago} style={{ left: `${points[today - ago]?.x ?? 0}%` }}>
                {formatDays(label, language)}
              </span>
            ))}
          <span style={{ left: `${points[today]?.x ?? 0}%` }}>{t("Today")}</span>
        </div>
        {chosen !== undefined && <ChosenDay point={points[chosen]} name={dayName} facts={facts} />}
        <input
          type="range"
          min={0}
          max={today}
          value={described}
          aria-label={t("Rank and pp of the last 90 days")}
          aria-valuetext={[dayName, ...facts.map(({ name, value }) => `${name}: ${value}`)].join(", ")}
          onChange={(event) => {
            setChosen(event.target.valueAsNumber);
          }}
          onFocus={() => {
            setChosen(described);
          }}
          onBlur={() => {
            setChosen(undefined);
          }}
          onPointerMove={({ currentTarget, clientX }) => {
            const { left, width } = currentTarget.getBoundingClientRect();
            setChosen(closestPoint((clientX - left) / width, days.length));
          }}
          onPointerLeave={() => {
            setChosen(undefined);
          }}
        />
      </div>
    </div>
  );
};

interface Fact {
  name: string;
  value: string;
}

const factsAbout = ({ value, countryRank }: HistoryPoint, kind: HistoryKind, t: I18n["t"]): Fact[] =>
  kind === "rank"
    ? [
        { name: t("Global Rank"), value: `#${formatNumber(value)}` },
        { name: t("Country Rank"), value: `#${countryRank ? formatNumber(countryRank) : t("N/A")}` },
      ]
    : [{ name: t("Performance Points"), value: formatNumber(value) }];

interface LineProps {
  points: readonly Point[];
  lowIsTop: boolean;
}

/** The line, and a faint colour up to the lowest number, which is at the top for ranks. Both are stretched. */
const Line = ({ points, lowIsTop }: LineProps) => {
  const fill = useId();
  const path = smoothPath(points);
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <linearGradient id={fill} x2="0" y2="1">
        <stop stopColor="currentColor" stopOpacity="0.03" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </linearGradient>
      <path d={`${path}V${lowIsTop ? 0 : 100}H0Z`} fill={`url(#${fill})`} />
      <path d={path} fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

interface ChosenDayProps {
  point: Point | undefined;
  name: string;
  facts: readonly Fact[];
}

/** A dot on the line, and what it stands for. */
const ChosenDay = ({ point, name, facts }: ChosenDayProps) =>
  point && (
    <div
      className={`history-chart-day${point.x > 50 ? " right" : ""}`}
      style={{ left: `${point.x}%` }}
      aria-hidden="true"
    >
      <div className="history-chart-point" style={{ top: `${point.y}%` }} />
      <div className="history-chart-popup">
        <div>{name}</div>
        {facts.map((fact) => (
          <p key={fact.name}>
            {fact.name}: <b>{fact.value}</b>
          </p>
        ))}
      </div>
    </div>
  );
