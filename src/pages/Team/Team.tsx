import { type ReactNode, useState } from "react";
import { Content } from "#/components/Content";
import { PlayerCard } from "#/components/PlayerCard";
import { teamBadges } from "#/domain/badges";
import { RichText, useI18n } from "#/i18n/I18n";
import { useBadgeMembers } from "#/queries/badges";
import { PremiumMembers } from "./PremiumMembers";
import "./Team.css";

/** The people behind Akatsuki, and whom it thanks. */
export const Team = () => {
  const { t } = useI18n();
  const [showsMembers, setShowsMembers] = useState(false);

  return (
    <Content heading={{ title: t("Team"), picture: "team" }}>
      <div className="ui container">
        <div className="ui segments">
          <div className="ui center aligned segment">
            <p className="team-intro">
              {t(
                "A list of wonderful people who keep Akatsuki running smoothly, and take pride in its community.",
              )}
            </p>
          </div>
          <Group badge={teamBadges.productManagement} title={t("Product Management Team")}>
            {t("Responsible for envisioning Akatsuki's future, and creating ideas to shape the server.")}
          </Group>
          <Group badge={teamBadges.productDevelopment} title={t("Product Development Team")}>
            {t(
              "Responsible for implementing and maintaining Akatsuki's infrastructure - they keep the server running, and take care of its maintenance.",
            )}
          </Group>
          <Group badge={teamBadges.communityManagement} title={t("Community Management Team")}>
            {t("Responsible for not only the community but also the management team itself.")}
          </Group>
          <Group badge={teamBadges.communitySupport} title={t("Community Support Team")}>
            {t(
              "Responsible for assisting players with their inquiries and overseeing the community's well-being.",
            )}
          </Group>
          <Group badge={teamBadges.nominationQuality} title={t("Nomination Quality Assurance Team")}>
            {t(
              "They ensure that the Beatmap Nomination team is running at its best performance and promote changes to the Ranking Criteria when deemed necessary.",
            )}
          </Group>
          <Group badge={teamBadges.beatmapNomination} title={t("Beatmap Nomination Team")}>
            {t("Responsible for handling all beatmap related inquiries; such as beatmaps status requests.")}
          </Group>
          <Group badge={teamBadges.socialMedia} title={t("Social Media Management Team")}>
            <RichText text="Responsible for managing Akatsuki's social media, such as our <a href='https://youtube.com/@akatsuki_osu'>YouTube</a> and <a href='https://twitter.com/@akatsuki_osu'>Twitter</a> accounts." />
          </Group>
        </div>
        <div className="ui segments">
          <Group badge={teamBadges.specialThanks} title={t("Special thanks")}>
            {t("Here's an additional list of some people who helped us out along the way.")}
          </Group>
          <div className="ui segment">
            <ul className="ui list">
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
                  text="<b><button id='everyone' class='plain clickable'>Everyone</button></b> who has supported Akatsuki with donations."
                  onClick={() => {
                    setShowsMembers(true);
                  }}
                />
              </li>
            </ul>
          </div>
        </div>
        <RichText text="Looking for a means of contacting the team? We have a public <a href='/discord'>Discord</a> for support!" />
        {showsMembers && (
          <PremiumMembers
            onClose={() => {
              setShowsMembers(false);
            }}
          />
        )}
      </div>
    </Content>
  );
};

interface GroupProps {
  badge: number;
  title: string;
  /** What they do. */
  children: ReactNode;
}

const Group = ({ badge, title, children }: GroupProps) => {
  const members = useBadgeMembers(badge);
  return (
    <div className="ui center aligned segment">
      <h2 className="ui heading big">{title}</h2>
      <p>{children}</p>
      {members.length > 0 && (
        <div className="ui two column center aligned stackable grid">
          {members.map((member) => (
            <PlayerCard key={member.id} player={member} />
          ))}
        </div>
      )}
    </div>
  );
};
