import { useI18n } from "#/i18n/I18n";
import { Content } from "./Content";
import { useReloadIfOutdated } from "./useReloadIfOutdated";

/** What people see when something went wrong that we didn't expect. */
export const ErrorPage = ({ error }: { error: unknown }) => {
  const { t } = useI18n();
  useReloadIfOutdated(error);
  return (
    <Content>
      <div className="ui container">
        <h1 className="sr-only">{t("Internal Server Error")}</h1>
        <div className="ui segment">
          {t(
            "Ooops! Looks like something went really wrong while trying to process your request. Perhaps report this to a developer? Retrying doing what you were trying to do might work, too.",
          )}
        </div>
      </div>
    </Content>
  );
};
