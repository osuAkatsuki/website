import type { ReactNode } from "react";
import type { Beatmapset, Difficulty } from "#/api/beatmaps";
import { formatLength, formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { DifficultyMenu } from "./DifficultyMenu";
import "#/styles/cards.css";
import "./BeatmapInfo.css";

/** The chosen difficulty, and what there is to know about it and its beatmapset. */
export const BeatmapInfo = ({ set, difficulty }: { set: Beatmapset; difficulty: Difficulty }) => {
  const { t } = useI18n();
  return (
    <section className="info-card beatmap-info">
      <DifficultyMenu difficulties={set.difficulties} chosen={difficulty} />
      <dl className="beatmap-facts">
        <Fact name={t("Artist")}>{set.artist}</Fact>
        <Fact name={t("Title")}>{set.title}</Fact>
        <Fact name={t("Creator")}>{set.creator}</Fact>
        <Fact name={t("Source")}>{set.source}</Fact>
        <Fact name={t("Circle Size")}>{difficulty.cs}</Fact>
        <Fact name={t("HP Drain")}>{difficulty.hp}</Fact>
        <Fact name={t("Overall Difficulty")}>{difficulty.od}</Fact>
        <Fact name={t("Approach Rate")}>{difficulty.ar}</Fact>
        <Fact name={t("Star Difficulty")}>{difficulty.stars.toFixed(2)}</Fact>
        <Fact name={t("Length")}>
          {formatLength(difficulty.length)} (
          {t("{{ length }} drain", { length: formatLength(difficulty.hit_length) })})
        </Fact>
        <Fact name={t("BPM")}>{difficulty.bpm}</Fact>
        <Fact name={t("Passes/Plays")}>
          {formatNumber(difficulty.pass_count)} / {formatNumber(difficulty.play_count)}
        </Fact>
      </dl>
    </section>
  );
};

const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="beatmap-fact">
    <dt>{name}</dt>
    <dd>{children}</dd>
  </div>
);
