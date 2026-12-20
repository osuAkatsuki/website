import { useI18n } from "#/i18n/I18n";
import { MessagePage } from "./MessagePage";

interface NotFoundPageProps {
  /** What should be at the address. */
  what?: "page" | "player" | "clan" | "beatmap" | "match" | "recovery";
}

/** What people see at an address that nothing has, or nothing anymore. */
export const NotFoundPage = ({ what = "page" }: NotFoundPageProps) => {
  const { t } = useI18n();
  switch (what) {
    case "player":
      return <MessagePage title={t("User not found")}>{t("That user could not be found.")}</MessagePage>;
    case "clan":
      return <MessagePage title={t("Clan not found")}>{t("That clan could not be found.")}</MessagePage>;
    case "beatmap":
      return <MessagePage title={t("Beatmap not found.")}>{t("Beatmap could not be found.")}</MessagePage>;
    case "match":
      return (
        <MessagePage title={t("Match not found.")} picture="matches">
          {t("Match could not be found.")}
        </MessagePage>
      );
    case "recovery":
      return (
        <MessagePage title={t("Reset password")}>
          {t("That key could not be found. Perhaps it expired?")}
        </MessagePage>
      );
    case "page":
      return (
        <MessagePage title={t("Not Found")} picture="not-found">
          {t("We're sorry, but we were unable to find the content you were looking for!")}
        </MessagePage>
      );
  }
};
