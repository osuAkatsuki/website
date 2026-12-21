import type { ClanStatsChoice } from "#/api/clans";
import { Content } from "#/components/Content";
import { ModeBar } from "#/components/ModeBar";
import { PlayerCard } from "#/components/PlayerCard";
import { useI18n } from "#/i18n/I18n";
import { useClan } from "#/queries/clans";
import { ClanHero } from "./ClanHero";
import { ClanStatistics } from "./ClanStatistics";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/player-cards.css";
import "./Clan.css";

export const Clan = ({ choice }: { choice: ClanStatsChoice }) => {
  const { t } = useI18n();
  const clan = useClan(choice.clanId);
  const owner = clan.members.find(({ id }) => id === clan.owner);
  const others = clan.members.filter((member) => member !== owner);

  return (
    <Content>
      <ClanHero clan={clan} />
      <div className="homepage-main">
        <ModeBar
          chosen={choice}
          linkTo={({ mode, variant }) => ({
            to: "/c/$clan",
            params: { clan: String(clan.id) },
            search: { mode, rx: variant },
          })}
        />
        <section className="info-card clan-statistics" aria-label={t("Clan Statistics")}>
          <ClanStatistics choice={choice} />
        </section>
        {owner && (
          <section className="clan-owner">
            <h2 className="page-heading">{t("Clan Owner")}</h2>
            <div className="player-grid">
              <PlayerCard player={owner} />
            </div>
          </section>
        )}
        <section>
          <h2 className="page-heading">{t("Members")}</h2>
          {others.length === 0 ? (
            <p className="clan-empty">{t("No members in this clan. Maybe invite someone?")}</p>
          ) : (
            <div className="player-grid">
              {others.map((member) => (
                <PlayerCard key={member.id} player={member} />
              ))}
            </div>
          )}
        </section>
      </div>
    </Content>
  );
};
