import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useClansByFirstPlaces } from "#/queries/clans";
import { type ClanRankingProps, ClanTable } from "./ClanTable";

export const FirstPlacesTable = ({ choice, ...table }: ClanRankingProps) => {
  const { t } = useI18n();
  return (
    <ClanTable
      choice={choice}
      {...table}
      clans={useClansByFirstPlaces(choice)}
      identify={({ clan: id, tag, name }) => ({ id, name: `[${tag}] ${name}` })}
      columns={[
        {
          title: t("#1 Count"),
          className: "two wide center aligned",
          value: ({ count }) => formatNumber(count),
        },
      ]}
    />
  );
};
