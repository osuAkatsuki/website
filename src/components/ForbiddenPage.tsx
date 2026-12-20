import { useI18n } from "#/i18n/I18n";
import { MessagePage } from "./MessagePage";

interface ForbiddenPageProps {
  /** Whether the page is for people who aren't logged in. Otherwise the player isn't allowed to see it. */
  forGuests: boolean;
}

/** What players see on pages that aren't for them. */
export const ForbiddenPage = ({ forGuests }: ForbiddenPageProps) => {
  const { t } = useI18n();
  return (
    <MessagePage title={t("Forbidden")}>
      {forGuests ? t("You're already logged in!") : t("Nice try, but this page isn't for you.")}
    </MessagePage>
  );
};
