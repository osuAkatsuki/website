import type { ReactNode } from "react";
import { MilestoneLabel } from "#/components/MilestoneLabel";
import { milestones } from "#/domain/premium";
import { RichText, useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import "#/styles/cards.css";
import "./Showcase.css";

/** What the samples show that's the same in all languages */
const sampleNames = {
  pp: "727pp",
  players: ["peppermint", "lazybones"],
  clan: "Night Owls",
  clanTag: "OWL",
} as const;

/** What others see of Akatsuki+, each with a small picture of it. */
export const Showcase = () => {
  const { t } = useI18n();
  return (
    <ul className="premium-showcase">
      <Shown
        title={t("Your own background")}
        text={t("A picture, a colour or an animated GIF on top of your profile.")}
      >
        <div className="showcase-backgrounds">
          <span />
          <span />
          <span />
        </div>
      </Shown>
      <Shown title={t("Your own badge")} text={t("Choose its icon, its colour and what it says.")}>
        <BadgeSamples />
      </Shown>
      <Shown
        title={t("Stand out")}
        text={
          <RichText text="A coloured name in the game, a <b>+</b> next to it on our leaderboards, and a role in our Discord." />
        }
      >
        <ChatSample />
      </Shown>
      <Shown title={t("Your own colour")} text={t("For the chart, the bars and the pp on your profile.")}>
        <ColourSamples />
      </Shown>
      <Shown
        title={t("A badge that grows")}
        text={
          <RichText text="Your Akatsuki<sup>+</sup> badge shows for how long you've supported us: 6 months, a year, or two." />
        }
      >
        <MilestoneSamples />
      </Shown>
      <Shown
        title={t("A banner for your clan")}
        text={t("If you own a clan, choose the picture on top of its page.")}
      >
        <ClanSample />
      </Shown>
    </ul>
  );
};

interface ShownProps {
  title: string;
  text: ReactNode;
  /** The picture, which only repeats what the text says */
  children: ReactNode;
}

const Shown = ({ title, text, children }: ShownProps) => (
  <li className="info-card showcase-card">
    <div className="showcase-picture" aria-hidden="true">
      {children}
    </div>
    <div className="showcase-text">
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  </li>
);

const BadgeSamples = () => {
  const { t } = useI18n();
  const samples = [
    { icon: "moon", colour: "#9fd0ff", name: t("Night owl") },
    { icon: "dragon", colour: "#4ade80", name: t("Final boss") },
    { icon: "mug-hot", colour: "#ffb86b", name: t("Powered by coffee") },
    { icon: "ghost", colour: "#d6a8ff", name: t("Missed the last note") },
  ];
  return (
    <div className="showcase-badges">
      {samples.map(({ icon, colour, name }) => (
        <span key={icon}>
          <i className={`fa-solid fa-${icon}`} style={{ color: colour }} /> {name}
        </span>
      ))}
    </div>
  );
};

/** The same chart in three colours */
const ColourSamples = () => (
  <div className="showcase-colours">
    {["#ff7ab8", "#ffc14d", "#4adea8"].map((colour) => (
      <span key={colour} style={{ color: colour }}>
        <svg viewBox="0 0 60 40" preserveAspectRatio="none">
          <path d="M0 34 C10 32 14 22 24 24 S40 12 60 6 V40 H0Z" fill="currentColor" opacity="0.2" />
          <path
            d="M0 34 C10 32 14 22 24 24 S40 12 60 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>
        <b>{sampleNames.pp}</b>
      </span>
    ))}
  </div>
);

const MilestoneSamples = () => (
  <div className="showcase-badges showcase-milestones">
    {[...milestones].reverse().map((months) => (
      <span key={months}>
        <i className="fa-solid fa-heart" /> Akatsuki+ <MilestoneLabel months={months} />
      </span>
    ))}
  </div>
);

const ChatSample = () => {
  const { t } = useI18n();
  const user = useSession();
  return (
    <div className="showcase-chat">
      <p>
        <b>{sampleNames.players[0]}</b> {t("who set that score??")}
      </p>
      <p>
        <b className="showcase-chat-member">{user?.username ?? t("Your name")}</b> {t("that was me :)")}
      </p>
      <p>
        <b>{sampleNames.players[1]}</b> {t("teach me")}
      </p>
    </div>
  );
};

const ClanSample = () => {
  const { t } = useI18n();
  return (
    <div className="showcase-clan">
      <span className="showcase-clan-crest">{sampleNames.clanTag}</span>
      <span>
        <b>{sampleNames.clan}</b>
        <small>
          <i className="fa-solid fa-user-group" /> {t("Members: {{ count }}", { count: 17 })}
        </small>
      </span>
    </div>
  );
};
