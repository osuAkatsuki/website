import type { Beatmapset, Difficulty } from "#/api/beatmaps";
import { Fact } from "#/components/Fact";
import { StatTile } from "#/components/StatTile";
import { StatTileLine } from "#/components/StatTileLine";
import { formatLength, formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { DifficultyMenu } from "./DifficultyMenu";
import "#/styles/cards.css";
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
          <Fact name={t("Source")}>{set.source || t("N/A")}</Fact>
        </dl>
      </div>
      <dl className="stat-tiles beatmap-tiles">
        <StatTile name={t("Star Difficulty")} value={difficulty.stars.toFixed(2)} />
        <StatTile name={t("Length")} value={formatLength(difficulty.length)}>
          <StatTileLine>
            {t("{{ length }} drain", { length: formatLength(difficulty.hit_length) })}
          </StatTileLine>
        </StatTile>
        <StatTile name={t("BPM")} value={difficulty.bpm} />
        <StatTile name={t("Passes/Plays")} value={formatNumber(difficulty.pass_count)}>
          <StatTileLine>/ {formatNumber(difficulty.play_count)}</StatTileLine>
        </StatTile>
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
