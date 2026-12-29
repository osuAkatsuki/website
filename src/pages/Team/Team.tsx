import { type ReactNode, useState } from "react";
import { PlayerCard } from "#/components/PlayerCard";
import { teamBadges } from "#/domain/badges";
import { RichText, useI18n } from "#/i18n/I18n";
import { useBadgeMembers } from "#/queries/badges";
import { PremiumMembers } from "./PremiumMembers";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/player-cards.css";
import "./Team.css";

/** The people behind Akatsuki, and whom it thanks. */
export const Team = () => {
  const { t } = useI18n();
  const [showsMembers, setShowsMembers] = useState(false);

  return (
    <>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Team")}</h1>
          <p className="page-tagline">
            {t(
              "A list of wonderful people who keep Akatsuki running smoothly, and take pride in its community.",
            )}
          </p>
        </div>
      </div>
      <div className="homepage-main">
        <Group badge={teamBadges.directors} title={t("Directors")}>
          {t("They decide where Akatsuki is heading, and come up with ideas for the server.")}
        </Group>
        <Group badge={teamBadges.developers} title={t("Developers")}>
          {t("They build and maintain everything that Akatsuki runs on, and keep the server online.")}
        </Group>
        <Group badge={teamBadges.communityManagers} title={t("Community Managers")}>
          {t("They're in charge of the community, and of the management team too.")}
        </Group>
        <Group badge={teamBadges.accountManagers} title={t("Account Managers")}>
          {t("They look into reports, and take care of restrictions and appeals.")}
        </Group>
        <Group badge={teamBadges.communitySupport} title={t("Community Support")}>
          {t("They answer players' questions, and make sure that everybody feels at home.")}
        </Group>
        <Group badge={teamBadges.designers} title={t("Designers")}>
          {t("They design what Akatsuki looks like.")}
        </Group>
        <Group badge={teamBadges.nominationQuality} title={t("Nomination Quality Assurance")}>
          {t(
            "They help the Beatmap Nominators to do their best, and suggest changes to the Ranking Criteria when it needs them.",
          )}
        </Group>
        <Group badge={teamBadges.beatmapNominators} title={t("Beatmap Nominators")}>
          {t("They take care of everything about beatmaps, such as requests to change a beatmap's status.")}
        </Group>
        <Group badge={teamBadges.socialMediaManagers} title={t("Social Media Managers")}>
          <RichText text="They run Akatsuki's social media, such as our <a href='https://youtube.com/@akatsuki_osu'>YouTube</a> and <a href='https://twitter.com/@akatsuki_osu'>Twitter</a> accounts." />
        </Group>
        <Group badge={teamBadges.scorewatch} title={t("Scorewatch")}>
          {t("They vote on the videos for our YouTube channel, and upload them.")}
        </Group>
        <Group badge={teamBadges.eventManagers} title={t("Event Managers")}>
          {t("They run our tournaments and other events.")}
        </Group>
        <section className="info-card team-thanks">
          <h2>{t("Special thanks")}</h2>
          <p>{t("Here's an additional list of some people who helped us out along the way.")}</p>
          <ul>
            <li>
              <RichText text="<b>Franc[e]sco/lolisamurai</b>, for <a href='https://github.com/Francesco149/oppai-ng'>oppai-ng</a>, used as our osu & taiko pp calculator." />
              <br />
              <RichText text="oppai is licensed under GPL v3. Our implementation can be found <a href='https://github.com/osuAkatsuki/lets/blob/main/pp/rippoppai.py'>here</a>." />
            </li>
            <li>
              <RichText text="<b>Tom94</b>, for <a href='https://github.com/ppy/osu-performance'>osu-performance</a>, used as a reference for our mania pp calculator." />
              <br />
              <RichText text="osu-performance is licensed under AGPL v3. Our implementation can be found <a href='https://github.com/osuAkatsuki/lets/blob/main/pp/wifipiano2.py'>here</a>." />
            </li>
            <li>
              <RichText text="<b><a href='https://ripple.moe'>Ripple</a></b>, for a stable base to build off of - we would not exist without your work." />
            </li>
            <li>
              <RichText text="<b><a href='/u/1776'>Mempler</a></b>, for <b><a href='https://pisstau.be'>pisstau.be</a></b>, and for taking care of the server." />
            </li>
            <li>
              <RichText text="<b><a href='/u/1317'>Ewick</a></b>, for designing Akatsuki's logo." />
            </li>
            <li>
              <RichText
                text="<b><button id='everyone' class='plain'>Everyone</button></b> who has supported Akatsuki with donations."
                onClick={() => {
                  setShowsMembers(true);
                }}
              />
            </li>
          </ul>
          <Thanked />
        </section>
        <p className="team-contact">
          <RichText text="Looking for a means of contacting the team? We have a public <a href='/discord'>Discord</a> for support!" />
        </p>
        {showsMembers && (
          <PremiumMembers
            onClose={() => {
              setShowsMembers(false);
            }}
          />
        )}
      </div>
    </>
  );
};

interface GroupProps {
  badge: number;
  title: string;
  /** What they do. */
  children: ReactNode;
}

/** One team. It's only shown while somebody is in it. */
const Group = ({ badge, title, children }: GroupProps) => {
  const members = useBadgeMembers(badge);
  if (members.length === 0) return null;
  return (
    <section className="team-group">
      <h2 className="page-heading">{title}</h2>
      <p className="team-about">{children}</p>
      <div className="player-grid">
        {members.map((member) => (
          <PlayerCard key={member.id} player={member} />
        ))}
      </div>
    </section>
  );
};

/** Players with the badge of special thanks, if anybody has it. */
const Thanked = () => {
  const members = useBadgeMembers(teamBadges.specialThanks);
  if (members.length === 0) return null;
  return (
    <div className="player-grid team-thanked">
      {members.map((member) => (
        <PlayerCard key={member.id} player={member} />
      ))}
    </div>
  );
};
