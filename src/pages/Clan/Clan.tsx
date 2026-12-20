import type { ClanStatsChoice } from "#/api/clans";
import { Content } from "#/components/Content";
import { ModeMenus } from "#/components/ModeMenus";
import { PlayerCard } from "#/components/PlayerCard";
import { useI18n } from "#/i18n/I18n";
import { useClan } from "#/queries/clans";
import { ClanHeading } from "./ClanHeading";
import { ClanStatistics } from "./ClanStatistics";
import { Membership } from "./Membership";
import "./Clan.css";

export const Clan = ({ choice }: { choice: ClanStatsChoice }) => {
  const { t } = useI18n();
  const clan = useClan(choice.clanId);
  const owner = clan.members.find(({ id }) => id === clan.owner);
  const others = clan.members.filter((member) => member !== owner);

  return (
    <>
      <ClanHeading clan={clan} />
      <Content>
        <div className="ui container margin">
          <ModeMenus
            chosen={choice}
            menus={["modes", "variants"]}
            menuClassName="bottom attached no-border"
            linkTo={({ mode, variant }) => ({
              to: "/c/$clan",
              params: { clan: String(clan.id) },
              search: { mode, rx: variant },
            })}
          />
          <div className="ui segment">
            <div className="clan-parts ui two column divided stackable grid segment">
              <div className="row">
                <div className="column">
                  <h2 className="ui heading big">{t("Clan Statistics")}</h2>
                  <p>{t("The statistics of the clan.")}</p>
                  <ClanStatistics choice={choice} />
                </div>
                <div className="column">
                  <Membership clan={clan} />
                  <h2 className="ui heading big">{t("Clan Owner")}</h2>
                  <p>{t("The leader of the clan.")}</p>
                  <div className="ui column center aligned stackable grid">
                    {owner && <PlayerCard player={owner} />}
                  </div>
                </div>
              </div>
            </div>
            <div className="ui aligned segment">
              <h2 className="ui heading big">{t("Members")}</h2>
              {others.length === 0 ? (
                <p>{t("No members in this clan. Maybe invite someone?")}</p>
              ) : (
                <div className="ui two column center aligned stackable grid">
                  {others.map((member) => (
                    <PlayerCard key={member.id} player={member} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </Content>
    </>
  );
};
