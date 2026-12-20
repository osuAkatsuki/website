import { ActionButton } from "#/components/ActionButton";
import { Content } from "#/components/Content";
import { MessagePage } from "#/components/MessagePage";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import { useLogOutToHome } from "./useLogOutToHome";

/** Asks before logging out, because other websites can link to it. */
export const LogOutPage = () => {
  const { t } = useI18n();
  const user = useSession();
  const { logOut, isLoggingOut } = useLogOutToHome();
  if (!user && !isLoggingOut) {
    return <MessagePage title={t("Log out")}>{t("You're already logged out!")}</MessagePage>;
  }
  return (
    <Content>
      <h1 className="sr-only">{t("Log out")}</h1>
      <div className="ui tiny container">
        <div className="ui center aligned segment">
          <ActionButton className="ui primary button" busy={isLoggingOut} onClick={logOut}>
            {t("Log out")}
          </ActionButton>
        </div>
      </div>
    </Content>
  );
};
