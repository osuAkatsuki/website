import { useI18n } from "#/i18n/I18n";
import { MessagePage } from "./MessagePage";
import { useReloadIfOutdated } from "./useReloadIfOutdated";

/** What people see when something went wrong that we didn't expect. */
export const ErrorPage = ({ error }: { error: unknown }) => {
  const { t } = useI18n();
  useReloadIfOutdated(error);
  return (
    <MessagePage title={t("Internal Server Error")} action={null}>
      {t("Something went wrong on our side. Please try again, and tell a developer if it keeps happening.")}
    </MessagePage>
  );
};
