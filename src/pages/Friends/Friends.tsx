import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { useI18n } from "#/i18n/I18n";
import { useFriends } from "#/queries/friends";
import { FriendsLayout } from "./FriendsLayout";

export const Friends = ({ page }: { page: number }) => {
  const { t } = useI18n();
  const [shownPage, shown] = useShownWhileLoading(page);
  return (
    <FriendsLayout
      title={t("Friends")}
      explanation={t("On this page you can see all of your friends, and unfriend them as you see fit.")}
      to="/friends"
      page={page}
      players={useFriends(shownPage)}
      shown={shown}
    />
  );
};
