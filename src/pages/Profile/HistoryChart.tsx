import { type PointerEvent, type ReactNode, useRef, useState } from "react";
import type { HistoryKind, HistoryPoint } from "#/api/playerHistory";
import { closestPoint, linePath, partsOf, placeTime, placeValues, type Point } from "#/domain/chart";
import { formatNumber } from "#/domain/format";
import { dayLength, formatDay, formatDayOfMonth, formatMonth, recordsTimeZone } from "#/domain/time";
import { type I18n, useI18n } from "#/i18n/I18n";
import "./HistoryChart.css";

const formatValue: Record<HistoryKind, (value: number) => string> = {
  rank: (value) => `#${formatNumber(value)}`,
  pp: (value) => `${formatNumber(value)}pp`,
};

const tickLabel: Record<HistoryKind, (value: number) => string> = {
  rank: (value) => `#${formatNumber(value)}`,
  pp: (value) => formatNumber(value),
};

/** The days with a label are the first, a third and two thirds of the way, and the last, which is today. */
const labelledShares = [0, 1 / 3, 2 / 3] as const;

interface HistoryChartProps {
  kind: HistoryKind;
  /** At least one, the oldest first. */
  points: readonly HistoryPoint[];
  /** How many days it's about, or undefined for all of them. */
  days: number | undefined;
  /** About how many days are between two points */
  daysApart: number;
  /** The best rank, which has a line, or null */
  peak: { rank: number; time: number } | null;
}

/** Over this many days, the days that have a label are months. */
const daysWithDayLabels = 90;

/**
 * A line through the values of each day, with the better ones at the top, and a dot on today. Where nothing is known for
 * days, a dashed line stands in for it. An invisible slider on top of it chooses the day that's described, so it works
 * with a mouse, a finger, the arrow keys and a screen reader.
 */
export const HistoryChart = ({ kind, points, days, daysApart, peak }: HistoryChartProps) => {
  const { t, language } = useI18n();
  const [chosen, setChosen] = useState<number>();
  const isPressed = useRef(false);
  const last = points.length - 1;
  const described = chosen ?? last;
  const first = points[0];
  const day = points[described];
  if (!first || !day) return null;

  const lastTime = points[last]?.time ?? first.time;
  // A history that's shorter than the days starts where it starts, not at the left.
  const times = {
    min: days === undefined ? first.time : Math.min(first.time, lastTime - days * dayLength),
    max: lastTime,
  };
  const { place, ticks } = placeValues(
    [...points.map(({ value }) => value), ...(peak ? [peak.rank] : [])],
    kind,
  );
  const placed = points.map(({ time, value }) => ({ time, x: placeTime(time, times), y: place(value) }));
  const parts = partsOf(placed, daysApart);
  const end = placed[last];
  const dayName = described === last ? t("Today") : formatDay(new Date(day.time), language, recordsTimeZone);
  const isLong = days === undefined || days > daysWithDayLabels;
  const formatLabel = (time: number) =>
    isLong
      ? formatMonth(new Date(time), language, recordsTimeZone)
      : formatDayOfMonth(new Date(time), language);
  const since = formatLabel(first.time);
  /** The day that's the closest to the pointer, as days can be missing. */
  const chooseAt = ({ currentTarget, clientX }: PointerEvent<HTMLInputElement>) => {
    const { left, width } = currentTarget.getBoundingClientRect();
    setChosen(closestPoint((clientX - left) / width, placed));
  };

  return (
    <div className="history-chart">
      <div className="history-chart-values" aria-hidden="true">
        {ticks.map(({ value, y }) => (
          <span key={value} style={{ top: `${y}%` }}>
            {tickLabel[kind](value)}
          </span>
        ))}
      </div>
      <div className="history-chart-plot">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            {/* Over the whole plot, as a line that's level has no height of its own to have a gradient in */}
            <linearGradient
              id="history-chart-gradient"
              gradientUnits="userSpaceOnUse"
              x1="0"
              x2="100"
              y1="0"
              y2="0"
            >
              <stop offset="0" stopColor="var(--home-gradient-start)" />
              <stop offset="1" stopColor="var(--home-gradient-end)" />
            </linearGradient>
            <linearGradient
              id="history-chart-fade"
              gradientUnits="userSpaceOnUse"
              x1="0"
              x2="0"
              y1="0"
              y2="100"
            >
              <stop offset="0" stopColor="var(--home-accent)" stopOpacity="0.32" />
              <stop offset="1" stopColor="var(--home-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map(({ value, y }) => (
            <line key={value} className="history-chart-grid" x1="0" x2="100" y1={y} y2={y} />
          ))}
          {parts.slice(1).map((part, index) => (
            <Gap key={index} from={parts[index]?.at(-1)} to={part[0]} />
          ))}
          {parts.map((part, index) => (
            <Part key={index} points={part} />
          ))}
        </svg>
        {peak && (
          <div className="history-chart-peak" style={{ top: `${place(peak.rank)}%` }} aria-hidden="true">
            <span>
              {t("Best ever: #{{ rank }} · {{ date }}", {
                rank: formatNumber(peak.rank),
                date: formatMonth(new Date(peak.time), language, recordsTimeZone),
              })}
            </span>
          </div>
        )}
        {end && <span className="history-chart-end" style={{ left: `${end.x}%`, top: `${end.y}%` }} />}
        <div className="history-chart-days" aria-hidden="true">
          {labelledShares.map((share) => (
            <span key={share} style={{ left: `${share * 100}%` }}>
              {formatLabel(times.min + share * (times.max - times.min))}
            </span>
          ))}
          <span style={{ left: "100%" }}>{t("Today")}</span>
        </div>
        {chosen !== undefined && (
          <ChosenDay
            point={placed[chosen]}
            name={dayName}
            value={formatValue[kind](day.value)}
            change={<Change kind={kind} from={first.value} to={day.value} since={since} t={t} />}
          />
        )}
        <input
          type="range"
          min={0}
          max={last}
          value={described}
          aria-label={
            days === undefined
              ? t("Rank and pp of all days")
              : t("Rank and pp of the last {{ days }} days", { days })
          }
          aria-valuetext={`${dayName}, ${formatValue[kind](day.value)}`}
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

interface ChangeProps {
  kind: HistoryKind;
  from: number;
  to: number;
  /** The first day, such as "23 Sep". */
  since: string;
  t: I18n["t"];
}

/** Which way a rank went, as in the mockup */
const arrows = { better: "▲", worse: "▼" };

/** How much better or worse a day is than the first. Ranks are better when they're lower. */
const Change = ({ kind, from, to, since, t }: ChangeProps) => {
  const change = kind === "rank" ? from - to : to - from;
  if (change === 0) return t("No change since {{ date }}", { date: since });
  const amount = formatNumber(Math.abs(Math.round(change)));
  if (kind === "pp") {
    return t("{{ pp }}pp since {{ date }}", { pp: `${change > 0 ? "+" : "−"}${amount}`, date: since });
  }
  return `${change > 0 ? arrows.better : arrows.worse} ${t("{{ count }} places since {{ date }}", { count: amount, date: since })}`;
};

/** The line through days that follow each other, and a faint colour below it. A single day is a dot. */
const Part = ({ points }: { points: readonly Point[] }) => {
  const [first] = points;
  if (!first) return null;
  // A circle would be stretched with the chart. The round ends of a line without a length aren't.
  if (points.length === 1) return <path d={`M${first.x} ${first.y}h0`} className="history-chart-dot" />;
  const path = linePath(points);
  return (
    <>
      <path d={`${path}V100H${first.x}Z`} className="history-chart-area" />
      <path d={path} className="history-chart-line" />
    </>
  );
};

/** Days without anything known, between two that are. */
const Gap = ({ from, to }: { from: Point | undefined; to: Point | undefined }) =>
  from && to && <line className="history-chart-gap" x1={from.x} y1={from.y} x2={to.x} y2={to.y} />;

/** Near the edges, the popup is next to the day instead of above it, so that it stays inside of the chart. */
const popupSide = (x: number) => {
  if (x < 15) return " start";
  if (x > 85) return " end";
  return "";
};

interface ChosenDayProps {
  point: Point | undefined;
  name: string;
  value: string;
  change: ReactNode;
}

/** A line and a dot at the day, and what it was, above them. */
const ChosenDay = ({ point, name, value, change }: ChosenDayProps) =>
  point && (
    <div className="history-chart-day" style={{ left: `${point.x}%` }} aria-hidden="true">
      <div className="history-chart-point" style={{ top: `${point.y}%` }} />
      <div className={`history-chart-popup${popupSide(point.x)}`}>
        <div>{name}</div>
        <b>{value}</b>
        <div>{change}</div>
      </div>
    </div>
  );
