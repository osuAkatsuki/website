import { hashKey } from "@tanstack/react-query";
import type { ClanLeaderboardChoice } from "#/api/clans";
import { ChoiceLink } from "#/components/ChoiceLink";
import { Content } from "#/components/Content";
import { Loading, LoadingRows } from "#/components/Loading";
import { ModeMenus } from "#/components/ModeMenus";
import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { useI18n } from "#/i18n/I18n";
import { FirstPlacesTable } from "./FirstPlacesTable";
import { PerformanceTable } from "./PerformanceTable";

/** By the number of first places, or by performance. */
type ClanSort = "1s" | "pp";

interface ClanLeaderboardProps {
  sort: ClanSort;
  choice: ClanLeaderboardChoice;
}

export const ClanLeaderboard = ({ sort, choice }: ClanLeaderboardProps) => {
  const { t } = useI18n();
  const { mode, variant, page } = choice;
  const [ranking, shown] = useShownWhileLoading({ sort, choice });
  const Table = ranking.sort === "1s" ? FirstPlacesTable : PerformanceTable;
  const sortLink = (other: ClanSort) => ({
    to: "/clans" as const,
    search: { mode, rx: variant, sort: other },
    chosen: other === sort,
    className: "item",
  });

  return (
    <Content heading={{ title: t("Clans"), picture: "team" }}>
      <div className="ui container akat-box">
        <ModeMenus
          chosen={choice}
          menus={["modes", "variants"]}
          linkTo={({ mode, variant }) => ({ to: "/clans", search: { mode, rx: variant, sort } })}
        />
        <div className="ui two item menu">
          <ChoiceLink {...sortLink("1s")}>{t("#1 Rankings")}</ChoiceLink>
          <ChoiceLink {...sortLink("pp")}>{t("Performance Rankings")}</ChoiceLink>
        </div>
        <Loading resetKey={hashKey([ranking])} placeholder={<LoadingRows rows={25} />}>
          <Table
            choice={ranking.choice}
            chosenPage={page}
            linkToPage={(next) => ({ to: "/clans", search: { mode, rx: variant, sort, p: next } })}
            shown={shown}
          />
        </Loading>
      </div>
    </Content>
  );
};
