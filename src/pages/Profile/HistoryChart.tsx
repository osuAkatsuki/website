import { type PointerEvent, useId, useRef, useState } from "react";
import type { HistoryKind, HistoryPoint } from "#/api/playerHistory";
import {
  closestPoint,
  labelledDays,
  partsOf,
  placeTime,
  placeValues,
  type Point,
  smoothPath,
} from "#/domain/chart";
import { formatNumber } from "#/domain/format";
import { dayLength, formatDay, formatDayOfMonth, recordsTimeZone } from "#/domain/time";
import { type I18n, useI18n } from "#/i18n/I18n";
import "./HistoryChart.css";

const tickLabel: Record<HistoryKind, (value: number) => string> = {
  rank: (value) => `#${formatNumber(value)}`,
  pp: (value) => formatNumber(value),
};

interface HistoryChartProps {
  kind: HistoryKind;
  /** At least one, the oldest first. */
  points: readonly HistoryPoint[];
  /** How many days it's about. */
  days: number;
}

/**
 * A line through the values of each day, with the better ones at the top. Where nothing is known for days, a dashed line
 * stands in for it. An invisible slider on top of it chooses the day that's described, so it works with a mouse, a
 * finger, the arrow keys and a screen reader.
 */
export const HistoryChart = ({ kind, points, days }: HistoryChartProps) => {
  const { t, language } = useI18n();
  const [chosen, setChosen] = useState<number>();
  const isPressed = useRef(false);
  const fill = useId();
  const last = points.length - 1;
  const described = chosen ?? last;
  const first = points[0];
  const day = points[described];
  if (!first || !day) return null;

  const lastTime = points[last]?.time ?? first.time;
  // A history that's shorter than the days starts where it starts, not at the left.
  const times = { min: Math.min(first.time, lastTime - days * dayLength), max: lastTime };
  const { place, ticks } = placeValues(
    points.map(({ value }) => value),
    kind,
  );
  const placed = points.map(({ time, value }) => ({ time, x: placeTime(time, times), y: place(value) }));
  const parts = partsOf(placed);
  const facts = factsAbout(day, kind, t);
  /** The day that's the closest to the pointer, as days can be missing. */
  const chooseAt = ({ currentTarget, clientX }: PointerEvent<HTMLInputElement>) => {
    const { left, width } = currentTarget.getBoundingClientRect();
    setChosen(closestPoint((clientX - left) / width, placed));
  };
  const dayName = described === last ? t("Today") : formatDay(new Date(day.time), language, recordsTimeZone);

  return (
    <div className={`history-chart history-chart-${kind}`}>
      <div className="history-chart-values" aria-hidden="true">
        {ticks.map(({ value, y }) => (
          <span key={value} style={{ top: `${y}%` }}>
            {tickLabel[kind](value)}
          </span>
        ))}
      </div>
      <div className="history-chart-plot">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <linearGradient id={fill} x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity="0.12" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          {ticks.map(({ value, y }) => (
            <line key={value} className="history-chart-grid" x1="0" x2="100" y1={y} y2={y} />
          ))}
          {parts.slice(1).map((part, index) => (
            <Gap key={index} from={parts[index]?.at(-1)} to={part[0]} />
          ))}
          {parts.map((part, index) => (
            <Part key={index} points={part} fill={fill} />
          ))}
        </svg>
        <div className="history-chart-days" aria-hidden="true">
          {labelledDays(times).map((labelled) => (
            <span key={labelled} style={{ left: `${placeTime(labelled, times)}%` }}>
              {formatDayOfMonth(new Date(labelled), language)}
            </span>
          ))}
        </div>
        {chosen !== undefined && <ChosenDay point={placed[chosen]} name={dayName} facts={facts} />}
        <input
          type="range"
          min={0}
          max={last}
          value={described}
          aria-label={t("Rank and pp of the last {{ days }} days", { days })}
          aria-valuetext={[dayName, ...facts.map(({ name, value }) => `${name}: ${value}`)].join(", ")}
          onChange={(event) => {
            // Its own idea of what's under the pointer has evenly spaced days.
            if (!isPressed.current) setChosen(event.target.valueAsNumber);
          }}
          onPointerDown={(event) => {
            isPressed.current = true;
            chooseAt(event);
          }}
          onPointerUp={() => {
            isPressed.current = false;
          }}
          onPointerCancel={() => {
            isPressed.current = false;
          }}
          onFocus={() => {
            setChosen(described);
          }}
          onBlur={() => {
            setChosen(undefined);
          }}
          onPointerMove={chooseAt}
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
        { name: t("Country Rank"), value: countryRank ? `#${formatNumber(countryRank)}` : t("N/A") },
      ]
    : [{ name: t("Performance Points"), value: formatNumber(value) }];

/** The line through days that follow each other, and a faint colour below it. A single day is a dot. */
const Part = ({ points, fill }: { points: readonly Point[]; fill: string }) => {
  const [first] = points;
  const last = points.at(-1);
  if (!first || !last) return null;
  // A circle would be stretched with the chart. The round ends of a line without a length aren't.
  if (points.length === 1) return <path d={`M${first.x} ${first.y}h0`} className="history-chart-dot" />;
  const path = smoothPath(points);
  return (
    <>
      <path d={`${path}V100H${first.x}Z`} fill={`url(#${fill})`} />
      <path d={path} className="history-chart-line" />
    </>
  );
};

/** Days without anything known, between two that are. */
const Gap = ({ from, to }: { from: Point | undefined; to: Point | undefined }) =>
  from && to && <line className="history-chart-gap" x1={from.x} y1={from.y} x2={to.x} y2={to.y} />;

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
