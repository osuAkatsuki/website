import type { ReactNode } from "react";
import type { Beatmapset, Difficulty } from "#/api/beatmaps";
import { formatLength, formatNumber } from "#/domain/format";
import { beatmapsetUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { PreviewButton } from "./PreviewButton";
import "./BeatmapInfo.css";

export const BeatmapInfo = ({ set, difficulty }: { set: Beatmapset; difficulty: Difficulty }) => {
  const { t } = useI18n();
  return (
    <div className="ui four column divided stackable grid">
      <div className="row">
        <div className="column">
          <Fact name={t("Artist")}>{set.artist}</Fact>
          <Fact name={t("Title")}>{set.title}</Fact>
          <Fact name={t("Creator")}>{set.creator}</Fact>
          <Fact name={t("Source")}>{set.source}</Fact>
        </div>
        <div className="column">
          <Fact name={t("Circle Size")}>{difficulty.cs}</Fact>
          <Fact name={t("HP Drain")}>{difficulty.hp}</Fact>
          <Fact name={t("Overall Difficulty")}>{difficulty.od}</Fact>
          <Fact name={t("Passes/Plays")}>
            {formatNumber(difficulty.pass_count)} / {formatNumber(difficulty.play_count)}
          </Fact>
        </div>
        <div className="column">
          <Fact name={t("Approach Rate")}>{difficulty.ar}</Fact>
          <Fact name={t("Star Difficulty")}>{difficulty.stars.toFixed(2)}</Fact>
          <Fact name={t("Length")}>
            {formatLength(difficulty.length)} (
            {t("{{ length }} drain", { length: formatLength(difficulty.hit_length) })})
          </Fact>
          <Fact name={t("BPM")}>{difficulty.bpm}</Fact>
        </div>
        <div className="full-centered column">
          <div className="ui vertical buttons">
            <a href={`osu://dl/${set.id}`} className="ui pink labeled icon button">
              <i className="fa-solid fa-download icon" />
              {t("osu!direct")}
            </a>
            <a href={beatmapsetUrl(set.id)} className="ui green labeled icon button">
              <i className="fa-solid fa-download icon" />
              {t("Download")}
            </a>
            <PreviewButton key={set.id} beatmapsetId={set.id} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
  <>
    <b>{name}:</b> {children}
    <br />
  </>
);
