import type { CSSProperties, ReactNode } from "react";
import type { Beatmapset, Difficulty } from "#/api/beatmaps";
import { Fact } from "#/components/Fact";
import { formatLength, formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { DifficultyMenu } from "./DifficultyMenu";
import "#/styles/cards.css";
import "#/styles/stat-tiles.css";
import "./BeatmapInfo.css";

/** Mods can make a difficulty's settings as high as this. */
const highestSetting = 11;

/** The chosen difficulty, and what there is to know about it and its beatmapset. */
export const BeatmapInfo = ({ set, difficulty }: { set: Beatmapset; difficulty: Difficulty }) => {
  const { t } = useI18n();
  return (
    <section className="info-card beatmap-info">
      <div className="beatmap-info-head">
        <DifficultyMenu difficulties={set.difficulties} chosen={difficulty} />
        <dl className="facts beatmap-origin">
          <Fact name={t("Creator")}>{set.creator}</Fact>
          {set.source && <Fact name={t("Source")}>{set.source}</Fact>}
        </dl>
      </div>
      <dl className="stat-tiles beatmap-tiles" style={{ "--tiles": 4 } as CSSProperties}>
        <Tile name={t("Star Difficulty")} big>
          {difficulty.stars.toFixed(2)}
        </Tile>
        <Tile
          name={t("Length")}
          detail={t("{{ length }} drain", { length: formatLength(difficulty.hit_length) })}
        >
          {formatLength(difficulty.length)}
        </Tile>
        <Tile name={t("BPM")}>{difficulty.bpm}</Tile>
        <Tile name={t("Passes/Plays")} detail={`/ ${formatNumber(difficulty.play_count)}`}>
          {formatNumber(difficulty.pass_count)}
        </Tile>
      </dl>
      <dl className="beatmap-settings">
        <Setting name={t("Circle Size")} value={difficulty.cs} />
        <Setting name={t("Approach Rate")} value={difficulty.ar} />
        <Setting name={t("Overall Difficulty")} value={difficulty.od} />
        <Setting name={t("HP Drain")} value={difficulty.hp} />
      </dl>
    </section>
  );
};

interface TileProps {
  name: string;
  detail?: string;
  big?: boolean;
  children: ReactNode;
}

const Tile = ({ name, detail, big = false, children }: TileProps) => (
  <div className={`stat-tile${big ? " stat-tile-rank" : ""}`}>
    <dt>{name}</dt>
    <dd>
      <span className="stat-tile-value">{children}</span>
      <span className="stat-tile-line">{detail}</span>
    </dd>
  </div>
);

/** A number with a bar, so that difficulties can be compared at a glance. */
const Setting = ({ name, value }: { name: string; value: number }) => (
  <div className="beatmap-setting">
    <dt>{name}</dt>
    <dd>
      <span className="beatmap-setting-bar" aria-hidden="true">
        <span style={{ width: `${Math.min(value / highestSetting, 1) * 100}%` }} />
      </span>
      {value}
    </dd>
  </div>
);
