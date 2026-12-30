import type { CSSProperties } from "react";
import type { Clan, ClanStatsChoice } from "#/api/clans";
import { BackgroundPicture } from "#/components/BackgroundPicture";
import { ChosenPart } from "#/components/ChosenPart";
import { joinPolicies } from "#/domain/clans";
import { coverUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useClanPlays } from "#/queries/clans";
import { ClanCrest, clanHue } from "./ClanCrest";
import { Membership } from "./Membership";
import "./ClanHero.css";

interface ClanHeroProps {
  clan: Clan;
  choice: ClanStatsChoice;
}

/**
 * Who the clan is, and what one can do about being in it, on the background that owners with Akatsuki+ can choose, or else
 * on the picture of the beatmap that the clan's best play is on.
 */
export const ClanHero = ({ clan, choice }: ClanHeroProps) => {
  const { t } = useI18n();
  const owner = clan.members.find(({ id }) => id === clan.owner);
  return (
    <section className="clan-hero" style={{ "--clan-hue": clanHue(clan.id) } as CSSProperties}>
      <div className="clan-hero-picture">
        {clan.background_urls ? (
          <BackgroundPicture urls={clan.background_urls} className="clan-background" />
        ) : (
          <ChosenPart choice={choice} placeholder={null} failed={null}>
            {(shown) => <BestPlayCover choice={shown} />}
          </ChosenPart>
        )}
      </div>
      <div className="clan-hero-content">
        <ClanCrest clan={clan} />
        <div className="clan-identity">
          <h1 className="clan-name">
            {clan.name} {clan.tag && <span className="clan-hero-tag">{clan.tag}</span>}
          </h1>
          {clan.description && <p className="clan-description">{clan.description}</p>}
          <div className="clan-meta">
            <span>
              <i className="fa-solid fa-user-group" aria-hidden="true" />
              {t("Members: {{ count }}", { count: clan.members.length })}
            </span>
            {owner && (
              <span title={t("Clan Owner")}>
                <i className="fa-solid fa-crown" aria-hidden="true" />
                <span className="sr-only">{t("Clan Owner")}</span>
                {owner.username}
              </span>
            )}
            <JoinPolicy status={clan.status} />
          </div>
        </div>
        <Membership clan={clan} />
      </div>
    </section>
  );
};

const BestPlayCover = ({ choice }: { choice: ClanStatsChoice }) => {
  const [best] = useClanPlays(choice);
  if (!best) return null;
  // Not an <img>, because some beatmaps have no picture, and browsers would show that it's missing.
  return (
    <div
      className="clan-hero-cover"
      style={{ backgroundImage: `url("${coverUrl(best.beatmap.beatmapset_id, "cover@2x")}")` }}
    />
  );
};

const JoinPolicy = ({ status }: { status: number }) => {
  const { t } = useI18n();
  if (status === joinPolicies.open) return <Policy icon="fa-lock-open" name={t("Open")} />;
  if (status === joinPolicies.inviteOnly) return <Policy icon="fa-envelope" name={t("Invite Only")} />;
  return <Policy icon="fa-lock" name={t("Closed")} />;
};

const Policy = ({ icon, name }: { icon: string; name: string }) => (
  <span>
    <i className={`fa-solid ${icon}`} aria-hidden="true" />
    {name}
  </span>
);
