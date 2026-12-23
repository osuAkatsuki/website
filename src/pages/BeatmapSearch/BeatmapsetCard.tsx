import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import type { FoundBeatmapset, FoundDifficulty } from "#/api/beatmapSearch";
import { type BeatmapStatus, StatusIcon, useStatusNames } from "#/components/BeatmapStatus";
import { ModBadges } from "#/components/ModBadges";
import { TimeAgo } from "#/components/TimeAgo";
import { formatLength, formatNumber } from "#/domain/format";
import type { Mode } from "#/domain/modes";
import { mostStars, type Range } from "#/domain/searches";
import { starColourOnCards } from "#/domain/starRatings";
import { beatmapsetUrl, coverUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { tagName } from "./StyleChoice";
import "./BeatmapsetCard.css";

/** As many as there's room for on a phone. */
const mostBars = 14;

const mostTagsShown = 3;

/**
 * Returns the different ones, the best first. Approved is the same as ranked, except for its name, and what osu! no
 * longer has isn't ranked there either.
 */
const distinct = (statuses: readonly (BeatmapStatus | 3 | -1)[]): BeatmapStatus[] => {
  const present = statuses.map((status) => (status === 3 ? 2 : status === -1 ? 0 : status));
  return ([2, 5, 4, 0] as const).filter((status) => present.includes(status));
};

interface BeatmapsetCardProps {
  beatmapset: FoundBeatmapset;
  /** The range that was searched for. Difficulties outside of it are dimmed. */
  stars: Range;
  mode: Mode;
  showsPlays: boolean;
}

/** A beatmapset that was found. The whole card leads to the difficulty that fits best what was searched for. */
export const BeatmapsetCard = ({ beatmapset, stars, mode, showsPlays }: BeatmapsetCardProps) => {
  const { t } = useI18n();
  const statusNames = useStatusNames();
  const { id, artist, title, creator, play_count: plays, difficulties, pick } = beatmapset;
  const isInRange = (difficulty: FoundDifficulty) =>
    (difficulty.stars ?? 0) >= stars.min && (stars.max === mostStars || (difficulty.stars ?? 0) <= stars.max);
  const chosen =
    difficulties.find((difficulty) => difficulty.beatmap_id === pick.beatmap_id) ?? difficulties.at(-1);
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
          {pick.pp === null ? (
            <span className="beatmapset-card-facts">
              <Stars difficulties={difficulties} isInRange={isInRange} />
              <Plays count={plays} />
              <Speed length={chosen.hit_length} bpm={chosen.bpm} />
            </span>
          ) : (
            <ForPp
              pick={pick}
              pp={pick.pp}
              difficulty={chosen}
              mode={mode}
              plays={showsPlays ? plays : undefined}
            />
          )}
          {pick.tags.length > 0 && (
            <span className="beatmapset-card-tags" title={t("How players on osu! describe it")}>
              {pick.tags.slice(0, mostTagsShown).map(({ id, name }) => (
                <span key={id}>{tagName(name)}</span>
              ))}
            </span>
          )}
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

interface ForPpProps {
  pick: FoundBeatmapset["pick"];
  pp: number;
  /** Only there if they matter, as there's little room */
  plays: number | undefined;
  difficulty: FoundDifficulty;
  mode: Mode;
}

/** Which difficulty and mods give the most here, and how many players use it for that. */
const ForPp = ({ pick: { mods, stars, popularity }, pp, difficulty, mode, plays }: ForPpProps) => {
  const { t } = useI18n();
  // DT makes it faster and shorter.
  const speed = mods & 64 ? 1.5 : 1;
  const share = `${Math.round(popularity * 100)}%`;
  return (
    <>
      <span className="beatmapset-card-pp">
        <span className="beatmapset-card-pp-value" title={t("With 98% accuracy and no misses")}>
          {formatNumber(Math.round(pp))}pp
        </span>
        <ModBadges mods={mods} mode={mode} />
        <span className="beatmapset-card-pp-difficulty" title={difficulty.name}>
          {difficulty.name}
        </span>
      </span>
      <span className="beatmapset-card-facts">
        {stars !== null && <span style={{ color: starColourOnCards(stars) }}>{stars.toFixed(2)}★</span>}
        {popularity >= 0.005 && (
          <span
            className="beatmapset-card-pp-popularity"
            title={t("{{ share }} of active players have it among their 50 best plays with these mods", {
              share,
            })}
          >
            <i className="fa-solid fa-fire" aria-hidden="true" /> {t("Farmed by {{ share }}", { share })}
          </span>
        )}
        {plays !== undefined && <Plays count={plays} />}
        <Speed length={difficulty.hit_length / speed} bpm={difficulty.bpm * speed} />
      </span>
    </>
  );
};

const Plays = ({ count }: { count: number }) => {
  const { t } = useI18n();
  return (
    <span title={t("Plays on Akatsuki")}>
      <i className="fa-solid fa-play" aria-hidden="true" /> {formatNumber(count)}
    </span>
  );
};

const Speed = ({ length, bpm }: { length: number; bpm: number }) => {
  const { t } = useI18n();
  return (
    <>
      {length > 0 && (
        <span title={t("Length")}>
          <i className="fa-solid fa-clock" aria-hidden="true" /> {formatLength(Math.round(length))}
        </span>
      )}
      {bpm > 0 && (
        <span>
          {formatNumber(Math.round(bpm))} {t("BPM")}
        </span>
      )}
    </>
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
