import { type CSSProperties, useState } from "react";
import { useI18n } from "#/i18n/I18n";
import missesHidden from "./misses-hidden.avif";
import missesShown from "./misses-shown.avif";
import "./MissComparison.css";

/** The same moment of a play without and with the patcher, with a line between them that can be dragged. */
export const MissComparison = () => {
  const { t } = useI18n();
  const [position, setPosition] = useState(50);
  return (
    <div className="miss-comparison" style={{ "--share": position / 100 } as CSSProperties}>
      <img
        src={missesHidden}
        alt={t("Without the patcher, nothing shows the miss")}
        width="960"
        height="540"
        loading="lazy"
      />
      <img
        className="miss-comparison-after"
        src={missesShown}
        alt={t("With the patcher, a red cross marks the miss")}
        width="960"
        height="540"
        loading="lazy"
      />
      <span className="miss-comparison-label">{t("Without")}</span>
      <span className="miss-comparison-label miss-comparison-label-after">{t("With the patcher")}</span>
      <input
        type="range"
        min="0"
        max="100"
        value={position}
        aria-label={t("Compare without and with the patcher")}
        onChange={(event) => {
          setPosition(event.currentTarget.valueAsNumber);
        }}
      />
    </div>
  );
};
