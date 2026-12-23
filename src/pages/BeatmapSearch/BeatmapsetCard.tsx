import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import type { FoundBeatmapset, FoundDifficulty } from "#/api/beatmapSearch";
import { type BeatmapStatus, StatusIcon, useStatusNames } from "#/components/BeatmapStatus";
import { TimeAgo } from "#/components/TimeAgo";
import { formatLength, formatNumber } from "#/domain/format";
import { mostStars, type StarRange } from "#/domain/searches";
import { starColourOnCards } from "#/domain/starRatings";
import { beatmapsetUrl, coverUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import "./BeatmapsetCard.css";

/** As many as there's room for on a phone. */
const mostBars = 14;

/** Returns the different ones, the best first. Approved is the same as ranked, except for its name. */
const distinct = (statuses: readonly (BeatmapStatus | 3 | null)[]): BeatmapStatus[] => {
  const present = statuses.map((status) => (status === 3 ? 2 : status));
  return ([2, 5, 4, 0] as const).filter((status) => present.includes(status));
};

interface BeatmapsetCardProps {
  beatmapset: FoundBeatmapset;
  /** The range that was searched for. Difficulties outside of it are dimmed. */
  stars: StarRange;
}

/** A beatmapset that was found. The whole card leads to its hardest difficulty, of those in the range. */
export const BeatmapsetCard = ({ beatmapset, stars }: BeatmapsetCardProps) => {
  const { t } = useI18n();
  const statusNames = useStatusNames();
  const { id, artist, title, creator, play_count: plays, difficulties } = beatmapset;
  const isInRange = (difficulty: FoundDifficulty) =>
    (difficulty.stars ?? 0) >= stars.min && (stars.max === mostStars || (difficulty.stars ?? 0) <= stars.max);
  const chosen = difficulties.findLast(isInRange) ?? difficulties.at(-1);
  if (!chosen) return null;
  const statuses = distinct(difficulties.map(({ status }) => status));
  return (
    <li className="beatmapset-card" style={{ "--cover": `url("${coverUrl(id, "card")}")` } as CSSProperties}>
      <div className="beatmapset-card-text">
        <Link
          to="/b/$beatmapId"
          params={{ beatmapId: String(chosen.beatmap_id) }}
          // The whole card is the link, so the mouse passes many of them, and each would ask osu! about the beatmap.
          preload={false}
          className="beatmapset-card-link"
        >
          <span className="beatmapset-card-title" title={`${artist} - ${title}`}>
            {title}
          </span>
          <span className="beatmapset-card-artist">{artist}</span>
          {creator && (
            <span className="beatmapset-card-details">
              <RichText text="mapped by <b>{{ mapper }}</b>" values={{ mapper: creator }} />
            </span>
          )}
          <span className="beatmapset-card-statuses">
            {statuses.map((status) => (
              <span key={status} className={`beatmapset-card-status status-${status}`}>
                <StatusIcon status={status} /> {statusNames[status]}
              </span>
            ))}
            <OsuStatuses statuses={distinct(difficulties.map(({ osu_status: status }) => status))} />
          </span>
          <span className="beatmapset-card-facts">
            <Stars difficulties={difficulties} isInRange={isInRange} />
            <span title={t("Plays on Akatsuki")}>
              <i className="fa-solid fa-play" aria-hidden="true" /> {formatNumber(plays)}
            </span>
            {chosen.hit_length > 0 && (
              <span title={t("Length")}>
                <i className="fa-solid fa-clock" aria-hidden="true" /> {formatLength(chosen.hit_length)}
              </span>
            )}
            {chosen.bpm > 0 && (
              <span>
                {formatNumber(chosen.bpm)} {t("BPM")}
              </span>
            )}
          </span>
        </Link>
        <Nomination beatmapset={beatmapset} />
      </div>
      <a
        className="beatmapset-card-download"
        href={beatmapsetUrl(id)}
        aria-label={t("Download {{ title }}", { title })}
        title={t("Download")}
      >
        <i className="fa-solid fa-download" aria-hidden="true" />
      </a>
    </li>
  );
};

/** osu! can also love only some of the difficulties. */
const OsuStatuses = ({ statuses }: { statuses: readonly BeatmapStatus[] }) => {
  const names = useStatusNames();
  if (statuses.length === 0) return null;
  return (
    <span className="beatmapset-card-status beatmapset-card-osu">
      {"osu!:"}
      {statuses.map((status) => (
        <span key={status}>
          <StatusIcon status={status} /> {names[status]}
        </span>
      ))}
    </span>
  );
};

interface StarsProps {
  difficulties: readonly FoundDifficulty[];
  isInRange: (difficulty: FoundDifficulty) => boolean;
}

/** A bar for each difficulty in its colour, and from how many to how many stars they have. */
const Stars = ({ difficulties, isInRange }: StarsProps) => {
  // osu! gives 0 stars to those that it can't rate.
  const rated = difficulties.flatMap((difficulty) =>
    difficulty.stars ? [{ ...difficulty, stars: difficulty.stars }] : [],
  );
  const [easiest, hardest] = [rated[0], rated.at(-1)];
  if (!easiest || !hardest) return null;
  const hidden = Math.max(rated.length - mostBars, 0);
  const range = [easiest.stars.toFixed(2), hardest.stars.toFixed(2)];
  return (
    <span className="beatmapset-card-stars">
      <span className="beatmapset-card-bars" aria-hidden="true">
        {hidden > 0 && `+${hidden}`}
        {rated.slice(hidden).map((difficulty) => (
          <span
            key={difficulty.beatmap_id}
            className={isInRange(difficulty) ? undefined : "outside"}
            style={{ background: starColourOnCards(difficulty.stars) }}
            title={`${difficulty.name} ${difficulty.stars.toFixed(2)}★`}
          />
        ))}
      </span>
      {[...new Set(range)].join(" – ")}★
    </span>
  );
};

const Nomination = ({ beatmapset }: { beatmapset: FoundBeatmapset }) => {
  const { nominated_by: nominator, nominated_at: at } = beatmapset;
  const time = at !== null && <TimeAgo date={new Date(at)} />;
  const player = nominator && (
    <Link to="/u/$user" params={{ user: String(nominator.id) }}>
      {nominator.username}
    </Link>
  );
  if (!time && !player) return null;
  return (
    <span className="beatmapset-card-details beatmapset-card-nomination">
      {time && player && <RichText text="Nominated {{ time }} by {{ player }}" values={{ time, player }} />}
      {time && !player && <RichText text="Nominated {{ time }}" values={{ time }} />}
      {!time && player && <RichText text="Nominated by {{ player }}" values={{ player }} />}
    </span>
  );
};
