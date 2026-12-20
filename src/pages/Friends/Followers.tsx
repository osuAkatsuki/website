import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { useI18n } from "#/i18n/I18n";
import { useFollowers } from "#/queries/friends";
import { FriendsLayout } from "./FriendsLayout";

export const Followers = ({ page }: { page: number }) => {
  const { t } = useI18n();
  const [shownPage, shown] = useShownWhileLoading(page);
  return (
    <FriendsLayout
      title={t("Followers")}
      explanation={t("On this page you can see all of your followers, and mutual them as you see fit.")}
      to="/followers"
      page={page}
      players={useFollowers(shownPage)}
      shown={shown}
    />
  );
};
