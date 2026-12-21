import type { ReactNode } from "react";
import { RichText, useI18n } from "#/i18n/I18n";
import "#/styles/cards.css";
import "./Perks.css";

/** What players with Akatsuki+ can do, besides what others see. */
export const Perks = () => {
  const { t } = useI18n();
  return (
    <section className="info-card premium-more">
      <h2>{t("And there's more")}</h2>
      <ul className="premium-perks">
        <Perk icon="id-card" title={t("Change your name anytime")}>
          {t("As often as you like, in your settings. Everybody else can only do it once.")}
        </Perk>
        <Perk icon="user-group" title={t("See who follows you")}>
          {t("Not only how many, but who they are.")}
        </Perk>
        <Perk icon="ranking-star" title={t("Longer leaderboards")}>
          {t("Choose how many scores the game shows, up to 1,000.")}
        </Perk>
        <Perk icon="rotate-left" title={t("Start from scratch")}>
          <RichText text="Looking to go SS-only? Switching to mouse or tablet? Or just want a clean slate? <b>Start fresh</b> with a selective wipe of your stats at any time via a support ticket or email!" />
        </Perk>
      </ul>
    </section>
  );
};

interface PerkProps {
  /** Of Font Awesome. */
  icon: string;
  title: string;
  children: ReactNode;
}

const Perk = ({ icon, title, children }: PerkProps) => (
  <li>
    <i className={`fa-solid fa-${icon}`} aria-hidden="true" />
    <div>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  </li>
);
