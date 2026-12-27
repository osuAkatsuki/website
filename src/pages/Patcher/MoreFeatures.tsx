import { useI18n } from "#/i18n/I18n";
import "./MoreFeatures.css";

/** Everything else that the patcher adds, in short. */
export const MoreFeatures = () => {
  const { t } = useI18n();
  return (
    <>
      <h2 className="page-heading">{t("And more")}</h2>
      <ul className="more-features">
        <Feature icon="bullseye" text={t("Your unstable rate, and misses on the hit error bar")} />
        <Feature icon="ranking-star" text={t("How a play changed your rank, accuracy and pp")} />
        <Feature icon="music" text={t("Double Time, Nightcore and Half Time heard in song select")} />
        <Feature icon="volume-xmark" text={t("Nightcore without its extra beat")} />
        <Feature icon="circle-dot" text={t("Circles that disappear as soon as you hit them")} />
        <Feature icon="eye" text={t("Your mods in view while you play")} />
        <Feature icon="list" text={t("Relax and Autopilot leaderboards in song select")} />
        <Feature icon="copy" text={t("The mods of any score, with one click")} />
      </ul>
    </>
  );
};

const Feature = ({ icon, text }: { icon: string; text: string }) => (
  <li>
    <i className={`fa-solid fa-${icon}`} />
    {text}
  </li>
);
