import { useI18n } from "#/i18n/I18n";
import { Content } from "./Content";
import { useReloadIfOutdated } from "./useReloadIfOutdated";
import "#/styles/cards.css";
import "./MessagePage.css";

/** What people see when something went wrong that we didn't expect. */
export const ErrorPage = ({ error }: { error: unknown }) => {
  const { t } = useI18n();
  useReloadIfOutdated(error);
  return (
    <Content>
      <div className="message-page">
        <h1 className="page-title">{t("Internal Server Error")}</h1>
        <p className="page-tagline">
          {t(
            "Something went wrong on our side. Please try again, and tell a developer if it keeps happening.",
          )}
        </p>
      </div>
    </Content>
  );
};
