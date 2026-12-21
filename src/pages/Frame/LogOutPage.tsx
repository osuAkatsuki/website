import { ActionButton } from "#/components/ActionButton";
import { Content } from "#/components/Content";
import { MessagePage } from "#/components/MessagePage";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import { useLogOutToHome } from "./useLogOutToHome";
import "#/styles/buttons.css";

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
      <div className="message-page">
        <h1 className="page-title">{t("Log out")}</h1>
        <ActionButton className="btn-primary" busy={isLoggingOut} onClick={logOut}>
          {t("Log out")}
        </ActionButton>
      </div>
    </Content>
  );
};
