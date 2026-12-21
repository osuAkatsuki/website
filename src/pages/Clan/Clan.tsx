import type { ClanStatsChoice } from "#/api/clans";
import { Content } from "#/components/Content";
import { ModeBar } from "#/components/ModeBar";
import { useI18n } from "#/i18n/I18n";
import { useClan } from "#/queries/clans";
import { BestPlays } from "./BestPlays";
import { ClanHero } from "./ClanHero";
import { ClanStatistics } from "./ClanStatistics";
import { Members } from "./Members";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./Clan.css";

export const Clan = ({ choice }: { choice: ClanStatsChoice }) => {
  const { t } = useI18n();
  const clan = useClan(choice.clanId);
  return (
    <Content>
      <div className="homepage-main wide-main clan-main">
        <ClanHero clan={clan} choice={choice} />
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
        <div className="clan-columns">
          <Members clan={clan} choice={choice} />
          <BestPlays clan={clan} choice={choice} />
        </div>
      </div>
    </Content>
  );
};
